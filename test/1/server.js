const http = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join, normalize } = require("node:path");

const PORT = Number(process.env.PORT || 9000);
const ROOT = __dirname;

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_ASR_MODEL = process.env.OPENROUTER_ASR_MODEL || "qwen/qwen3-asr-flash-2026-02-10";
const BAIDU_API_KEY = process.env.BAIDU_API_KEY;
const BAIDU_SECRET_KEY = process.env.BAIDU_SECRET_KEY;
const BAIDU_DISH_URL = process.env.BAIDU_DISH_URL || "https://aip.baidubce.com/rest/2.0/image-classify/v2/dish";

let baiduTokenCache = { token: "", expiresAt: 0 };

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

const server = http.createServer(async (req, res) => {
  try {
    setCors(res);
    if (req.method === "OPTIONS") return send(res, 204, "");
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "POST" && url.pathname === "/qwen3-asr") {
      return handleAsr(req, res);
    }
    if (req.method === "POST" && url.pathname === "/food-analyzer") {
      return handleFoodAnalyzer(req, res);
    }
    if (req.method === "GET") {
      return serveStatic(url.pathname, res);
    }
    return sendJson(res, 405, { error: "method_not_allowed" });
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: "server_error", message: error.message });
  }
});

async function handleAsr(req, res) {
  if (!OPENROUTER_API_KEY) {
    return sendJson(res, 500, { error: "missing_openrouter_api_key" });
  }

  const form = await requestFormData(req);
  const audio = form.get("audio");
  const lang = form.get("lang") || "zh-CN";
  if (!audio || typeof audio === "string") {
    return sendJson(res, 400, { error: "missing_audio" });
  }

  const audioBuffer = Buffer.from(await audio.arrayBuffer());
  const format = audio.type.includes("wav") ? "wav" : audio.type.includes("mp3") ? "mp3" : "webm";
  const prompt = `请把这段音频转写为${lang}文本。只返回转写文本，不要解释。`;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://127.0.0.1:9000",
      "X-Title": "Huishi AI"
    },
    body: JSON.stringify({
      model: OPENROUTER_ASR_MODEL,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "input_audio",
              input_audio: {
                data: audioBuffer.toString("base64"),
                format
              }
            }
          ]
        }
      ]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return sendJson(res, response.status, { error: "openrouter_error", detail: data });
  }

  const text = data.choices?.[0]?.message?.content || data.text || "";
  return sendJson(res, 200, { text: Array.isArray(text) ? text.map((item) => item.text || "").join("") : String(text).trim() });
}

async function handleFoodAnalyzer(req, res) {
  if (!BAIDU_API_KEY || !BAIDU_SECRET_KEY) {
    return sendJson(res, 500, { error: "missing_baidu_credentials" });
  }

  const form = await requestFormData(req);
  const image = form.get("image");
  if (!image || typeof image === "string") {
    return sendJson(res, 400, { error: "missing_image" });
  }

  const token = await getBaiduAccessToken();
  const imageBuffer = Buffer.from(await image.arrayBuffer());
  const params = new URLSearchParams({
    image: imageBuffer.toString("base64"),
    top_num: "5",
    filter_threshold: "0.5"
  });

  const response = await fetch(`${BAIDU_DISH_URL}?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error_code) {
    return sendJson(res, response.status || 502, { error: "baidu_error", detail: data });
  }

  const foods = (data.result || []).map((item) => ({
    name: item.name,
    confidence: Number(item.probability || item.score || 0.82),
    calories: Number(item.calorie) || undefined
  })).filter((item) => item.name);

  return sendJson(res, 200, { foods, raw: data });
}

async function getBaiduAccessToken() {
  const now = Date.now();
  if (baiduTokenCache.token && baiduTokenCache.expiresAt > now + 60_000) {
    return baiduTokenCache.token;
  }

  const params = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: BAIDU_API_KEY,
    client_secret: BAIDU_SECRET_KEY
  });
  const response = await fetch(`https://aip.baidubce.com/oauth/2.0/token?${params}`);
  const data = await response.json();
  if (!response.ok || !data.access_token) {
    throw new Error(`Baidu token failed: ${JSON.stringify(data)}`);
  }

  baiduTokenCache = {
    token: data.access_token,
    expiresAt: now + Number(data.expires_in || 2592000) * 1000
  };
  return baiduTokenCache.token;
}

async function requestFormData(req) {
  const webRequest = new Request(`http://127.0.0.1:${PORT}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: req,
    duplex: "half"
  });
  return webRequest.formData();
}

async function serveStatic(pathname, res) {
  const safePath = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const filePath = normalize(join(ROOT, safePath));
  if (!filePath.startsWith(ROOT)) {
    return sendJson(res, 403, { error: "forbidden" });
  }

  try {
    const body = await readFile(filePath);
    return send(res, 200, body, mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream");
  } catch {
    return sendJson(res, 404, { error: "not_found" });
  }
}

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}

function sendJson(res, status, data) {
  return send(res, status, JSON.stringify(data), "application/json; charset=utf-8");
}

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Huishi AI running at http://127.0.0.1:${PORT}`);
});
