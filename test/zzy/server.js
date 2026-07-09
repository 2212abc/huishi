const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8000);
const API_KEY = process.env.OPENAI_API_KEY || readLocalApiKey();
const OPENAI_BASE_URL = normalizeBaseUrl(process.env.OPENAI_BASE_URL || "https://api.openai.com/v1");
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const OPENROUTER_BASE_URL = normalizeBaseUrl(process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1");
const BAIDU_DISH_ACCESS_TOKEN = process.env.BAIDU_DISH_ACCESS_TOKEN || "";
const BAIDU_API_KEY = process.env.BAIDU_API_KEY || "";
const BAIDU_SECRET_KEY = process.env.BAIDU_SECRET_KEY || "";
const BAIDU_TOKEN_URL = process.env.BAIDU_TOKEN_URL || "https://aip.baidubce.com/oauth/2.0/token";
const BAIDU_DISH_URL = process.env.BAIDU_DISH_URL || "https://aip.baidubce.com/rest/2.0/image-classify/v2/dish";
const VISION_MODEL = process.env.FOOD_VISION_MODEL || "baidu-dish";
const TRANSCRIBE_MODEL = process.env.OPENROUTER_ASR_MODEL || "qwen/qwen3-asr-flash-2026-02-10";
let baiduTokenCache = BAIDU_DISH_ACCESS_TOKEN ? { token: BAIDU_DISH_ACCESS_TOKEN, expiresAt: Number.POSITIVE_INFINITY } : null;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === "POST" && url.pathname === "/api/food-vision") {
      await handleFoodVision(req, res);
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/transcribe") {
      await handleTranscribe(req, res);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/health") {
      sendJson(res, 200, {
        ok: true,
        provider: "openrouter-asr+baidu-dish",
        openrouterBaseUrl: OPENROUTER_BASE_URL,
        baiduDishUrl: BAIDU_DISH_URL,
        hasApiKey: Boolean(API_KEY),
        hasOpenRouterKey: Boolean(OPENROUTER_API_KEY),
        hasBaiduDishToken: Boolean(BAIDU_DISH_ACCESS_TOKEN),
        hasBaiduApiKey: Boolean(BAIDU_API_KEY),
        hasBaiduSecretKey: Boolean(BAIDU_SECRET_KEY),
        visionModel: VISION_MODEL,
        transcribeModel: TRANSCRIBE_MODEL,
      });
      return;
    }
    serveStatic(url.pathname, res);
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Server error" });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`慧食助手已启动：http://127.0.0.1:${PORT}/`);
});

async function handleFoodVision(req, res) {
  const body = await readJson(req);
  const { image, knownFoods = [] } = body;
  if (!image || !image.data || !image.mime) {
    sendJson(res, 400, { error: "Missing image data" });
    return;
  }

  requireBaiduCredentials();
  const result = await requestBaiduDish(image, knownFoods);
  sendJson(res, 200, normalizeVisionResult(result));
}

async function handleTranscribe(req, res) {
  const body = await readJson(req);
  const { audio } = body;
  if (!audio || !audio.data || !audio.mime) {
    sendJson(res, 400, { error: "Missing audio data" });
    return;
  }

  requireOpenRouterKey();

  const bytes = Buffer.from(audio.data, "base64");
  const form = new FormData();
  form.append("model", TRANSCRIBE_MODEL);
  form.append("language", "zh");
  form.append("prompt", "这是一段中文或中国方言饮食记录，请保留食物名和份量，例如：一碗热干面，一杯豆浆。");
  form.append("file", new Blob([bytes], { type: audio.mime }), audio.filename || "speech.webm");

  const response = await fetch(`${OPENROUTER_BASE_URL}/audio/transcriptions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "HTTP-Referer": "http://127.0.0.1:8001/",
      "X-Title": "Huishi Elder Meal Assistant",
    },
    body: form,
  });

  const data = await response.json();
  if (!response.ok) {
    sendJson(res, response.status, { error: data.error?.message || data.message || "OpenRouter transcription request failed" });
    return;
  }
  sendJson(res, 200, { text: data.text || data.output_text || data.choices?.[0]?.message?.content || "" });
}

async function requestBaiduDish(image, knownFoods) {
  const accessToken = await getBaiduAccessToken();
  const params = new URLSearchParams();
  params.set("image", image.data);
  params.set("top_num", "5");
  params.set("baike_num", "0");

  const url = `${BAIDU_DISH_URL}?access_token=${encodeURIComponent(accessToken)}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error_code) {
    throw new Error(data.error_msg || data.error_description || `Baidu dish request failed: ${response.status}`);
  }

  const results = Array.isArray(data.result) ? data.result : [];
  const items = results.map((item) => {
    const rawName = String(item.name || item.keyword || "").trim();
    return {
      rawName,
      matchedName: matchKnownFood(rawName, knownFoods),
      grams: estimateDishGrams(rawName),
      confidence: Number(item.probability || item.score || 0.5),
    };
  });

  return {
    confidence: items.reduce((max, item) => Math.max(max, item.confidence), 0),
    summary: items.length ? `百度菜品识别到：${items.map((item) => item.rawName).join("、")}` : "百度菜品识别未返回菜品。",
    items,
  };
}

function matchKnownFood(rawName, knownFoods) {
  if (!rawName) return null;
  const normalized = rawName.toLowerCase();
  const match = (knownFoods || []).find((food) => {
    const names = [food.name, ...(Array.isArray(food.aliases) ? food.aliases : [])];
    return names.some((name) => {
      const next = String(name || "").toLowerCase();
      return normalized.includes(next) || next.includes(normalized);
    });
  });
  return match?.name || null;
}

function estimateDishGrams(name) {
  if (/汤|粥|羹/.test(name)) return 250;
  if (/饭|面|粉|饺|包|馒头/.test(name)) return 180;
  if (/菜|瓜|豆|菇|笋|椒|西兰花|番茄|青/.test(name)) return 150;
  if (/肉|鱼|虾|鸡|鸭|牛|羊|蛋/.test(name)) return 120;
  return 150;
}

function serveStatic(urlPath, res) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const relative = cleanPath === "/" ? "index.html" : cleanPath.replace(/^\/+/, "");
  const filePath = path.resolve(ROOT, relative);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(content);
  });
}

function readLocalApiKey() {
  try {
    const file = JSON.parse(fs.readFileSync(path.join(ROOT, "auth.json"), "utf8"));
    return file.OPENAI_API_KEY || "";
  } catch {
    return "";
  }
}

function normalizeBaseUrl(value) {
  return String(value || "https://api.openai.com/v1").replace(/\/+$/, "");
}

function requireApiKey() {
  if (!API_KEY) {
    const error = new Error("Missing OPENAI_API_KEY. Set it in the environment before starting server.js.");
    error.statusCode = 500;
    throw error;
  }
}

function requireOpenRouterKey() {
  if (!OPENROUTER_API_KEY) {
    throw new Error("Missing OPENROUTER_API_KEY. Set it before starting server.js.");
  }
}

function requireBaiduCredentials() {
  if (BAIDU_DISH_ACCESS_TOKEN) return;
  if (!BAIDU_API_KEY || !BAIDU_SECRET_KEY) {
    throw new Error("Missing Baidu credentials. Set BAIDU_API_KEY and BAIDU_SECRET_KEY, or set BAIDU_DISH_ACCESS_TOKEN.");
  }
}

async function getBaiduAccessToken() {
  const now = Date.now();
  if (baiduTokenCache && baiduTokenCache.expiresAt - now > 60_000) {
    return baiduTokenCache.token;
  }

  const params = new URLSearchParams();
  params.set("grant_type", "client_credentials");
  params.set("client_id", BAIDU_API_KEY);
  params.set("client_secret", BAIDU_SECRET_KEY);

  const response = await fetch(BAIDU_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || `Baidu token request failed: ${response.status}`);
  }

  baiduTokenCache = {
    token: data.access_token,
    expiresAt: now + Math.max(60, Number(data.expires_in || 2592000) - 300) * 1000,
  };
  return baiduTokenCache.token;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 30 * 1024 * 1024) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function parseJsonFromText(text) {
  const trimmed = String(text || "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (!match) return {};
    return JSON.parse(match[0]);
  }
}

function normalizeVisionResult(result) {
  const items = Array.isArray(result.items) ? result.items : [];
  return {
    confidence: clampNumber(result.confidence, 0, 1, 0),
    summary: String(result.summary || "AI 已完成餐食识别。"),
    items: items
      .map((item) => ({
        rawName: String(item.rawName || item.name || "").trim(),
        matchedName: item.matchedName ? String(item.matchedName).trim() : null,
        grams: Math.max(20, Math.min(900, Math.round(Number(item.grams) || 100))),
        confidence: clampNumber(item.confidence, 0, 1, 0.5),
      }))
      .filter((item) => item.rawName || item.matchedName),
  };
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}
