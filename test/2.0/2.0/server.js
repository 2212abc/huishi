const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const ROOT = __dirname;
const ENV_PATH = path.join(ROOT, ".env.local");
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const STATIC_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

loadLocalEnv();

const config = {
  apiKey: process.env.OMNIGATE_API_KEY || "",
  baseUrl: stripTrailingSlash(process.env.OMNIGATE_BASE_URL || "https://api.ominigate.ai/v1"),
  textModel: process.env.OMNIGATE_TEXT_MODEL || "gpt-4o-mini",
  visionModel: process.env.OMNIGATE_VISION_MODEL || "gpt-4o",
  speechModel: process.env.OMNIGATE_SPEECH_MODEL || "whisper-1",
  ttsModel: process.env.OMNIGATE_TTS_MODEL || "tts-1",
  ttsVoice: process.env.OMNIGATE_TTS_VOICE || "alloy",
  openRouterApiKey: process.env.OPENROUTER_API_KEY || "",
  openRouterBaseUrl: stripTrailingSlash(process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1"),
  openRouterSpeechModel: process.env.OPENROUTER_SPEECH_MODEL || "qwen/qwen3-asr-flash-2026-02-10",
  baiduApiKey: process.env.BAIDU_API_KEY || "",
  baiduSecretKey: process.env.BAIDU_SECRET_KEY || "",
  baiduDishUrl: process.env.BAIDU_DISH_URL || "https://aip.baidubce.com/rest/2.0/image-classify/v2/dish",
};

let baiduTokenCache = { accessToken: "", expiresAt: 0 };

const server = http.createServer(async (req, res) => {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname === "/api/config" && req.method === "GET") {
      const textEnabled = Boolean(config.apiKey);
      const imageEnabled = Boolean(config.baiduApiKey && config.baiduSecretKey) || Boolean(config.apiKey);
      const speechEnabled = Boolean(config.openRouterApiKey) || Boolean(config.apiKey);
      const ttsEnabled = Boolean(config.apiKey);
      sendJson(res, 200, {
        aiEnabled: textEnabled || imageEnabled || speechEnabled || ttsEnabled,
        textEnabled,
        imageEnabled,
        speechEnabled,
        ttsEnabled,
        textModel: config.textModel,
        visionModel: config.baiduApiKey && config.baiduSecretKey ? "baidu-dish" : config.visionModel,
        speechModel: config.openRouterApiKey ? config.openRouterSpeechModel : config.speechModel,
        ttsModel: config.ttsModel,
        ttsVoice: config.ttsVoice,
      });
      return;
    }

    if (url.pathname === "/api/meal-text" && req.method === "POST") {
      requireApiKey();
      const body = await readJson(req, 2 * 1024 * 1024);
      const result = await parseMealText(body);
      sendJson(res, 200, result);
      return;
    }

    if (url.pathname === "/api/food-image" && req.method === "POST") {
      requireImageProvider();
      const body = await readJson(req, 16 * 1024 * 1024);
      const result = await recognizeFoodImage(body);
      sendJson(res, 200, result);
      return;
    }

    if (url.pathname === "/api/speech-dialect" && req.method === "POST") {
      requireSpeechProvider();
      const body = await readJson(req, 16 * 1024 * 1024);
      const result = await transcribeDialect(body);
      sendJson(res, 200, result);
      return;
    }

    if (url.pathname === "/api/tts-speech" && req.method === "POST") {
      requireApiKey();
      const body = await readJson(req, 512 * 1024);
      const result = await synthesizeSpeech(body);
      sendJson(res, 200, result);
      return;
    }

    if (url.pathname === "/api/profile-advice" && req.method === "POST") {
      requireApiKey();
      const body = await readJson(req, 2 * 1024 * 1024);
      const result = await generateProfileAdvice(body);
      sendJson(res, 200, result);
      return;
    }

    if (url.pathname === "/api/tracking-feedback" && req.method === "POST") {
      requireApiKey();
      const body = await readJson(req, 2 * 1024 * 1024);
      const result = await generateTrackingFeedback(body);
      sendJson(res, 200, result);
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") {
      serveStatic(url.pathname, res, req.method === "HEAD");
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    const status = error.statusCode || 500;
    sendJson(res, status, { error: error.publicMessage || "Model service failed" });
  }
});

server.listen(PORT, HOST, () => {
  const displayHost = HOST === "0.0.0.0" ? "127.0.0.1" : HOST;
  process.stdout.write(`HuiShi prototype server running at http://${displayHost}:${PORT}\n`);
});

function loadLocalEnv() {
  if (!fs.existsSync(ENV_PATH)) return;
  const lines = fs.readFileSync(ENV_PATH, "utf8").split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const index = trimmed.indexOf("=");
    if (index === -1) return;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = value;
  });
}

function stripTrailingSlash(value) {
  return String(value || "").replace(/\/+$/, "");
}

function requireApiKey() {
  if (config.apiKey) return;
  const error = new Error("missing api key");
  error.statusCode = 500;
  error.publicMessage = "OMNIGATE_API_KEY is not configured";
  throw error;
}

function requireSpeechProvider() {
  if (config.openRouterApiKey || config.apiKey) return;
  const error = new Error("missing speech api key");
  error.statusCode = 500;
  error.publicMessage = "OPENROUTER_API_KEY is not configured";
  throw error;
}

function requireImageProvider() {
  if ((config.baiduApiKey && config.baiduSecretKey) || config.apiKey) return;
  const error = new Error("missing image api key");
  error.statusCode = 500;
  error.publicMessage = "BAIDU_API_KEY and BAIDU_SECRET_KEY are not configured";
  throw error;
}

async function parseMealText(body) {
  const text = String(body.text || "").trim();
  if (!text) return { normalizedText: "", items: [], missingPortion: [], note: "empty text" };
  const knownFoods = compactKnownFoods(body.knownFoods);
  const profile = compactProfile(body.profile);
  const data = await callChatJson(config.textModel, [
    {
      role: "system",
      content:
        "You convert Chinese elder meal descriptions into strict JSON. Extract only food names and estimated gram weights. Do not provide medical advice.",
    },
    {
      role: "user",
      content: [
        `Dialect: ${body.dialect || "Chinese"}`,
        `Health profile for context only: ${JSON.stringify(profile)}`,
        `Known food database names: ${knownFoods}`,
        `Meal sentence: ${text}`,
        'Return JSON only: {"normalizedText":"...","items":[{"name":"food name in Chinese","grams":150,"confidence":0.86}],"missingPortion":["food without portion"],"note":"short Chinese note"}',
      ].join("\n"),
    },
  ]);

  return normalizeMealTextResult(data, text);
}

async function recognizeFoodImage(body) {
  const image = String(body.image || "");
  if (!image.startsWith("data:image/")) {
    const error = new Error("invalid image");
    error.statusCode = 400;
    error.publicMessage = "Image must be a data URL";
    throw error;
  }

  if (config.baiduApiKey && config.baiduSecretKey) {
    return recognizeFoodImageWithBaidu(image);
  }

  const knownFoods = compactKnownFoods(body.knownFoods);
  const profile = compactProfile(body.profile);
  const data = await callChatJson(config.visionModel, [
    {
      role: "system",
      content:
        "You are a food image recognition model for an elder meal assistant. Be conservative: if the image is not clearly food, set isFood=false and do not invent dishes.",
    },
    {
      role: "user",
      content: [
        {
          type: "text",
          text: [
            `Health profile for context only: ${JSON.stringify(profile)}`,
            `Known food database names: ${knownFoods}`,
            'Inspect the image. Return JSON only: {"isFood":true,"confidence":0.82,"items":[{"name":"food name in Chinese","grams":120,"confidence":0.76}],"warnings":["short Chinese warning"],"note":"short Chinese note"}.',
            "If the photo is a person, room, document, object, animal, scenery, screenshot, or unclear plate, return isFood=false, confidence below 0.45, and empty items.",
          ].join("\n"),
        },
        { type: "image_url", image_url: { url: image } },
      ],
    },
  ]);

  return normalizeFoodImageResult(data);
}

async function transcribeDialect(body) {
  const audio = String(body.audio || "");
  if (!audio.startsWith("data:audio/")) {
    const error = new Error("invalid audio");
    error.statusCode = 400;
    error.publicMessage = "Audio must be a data URL";
    throw error;
  }

  if (config.openRouterApiKey) {
    return transcribeDialectWithOpenRouter(audio, body);
  }

  const { blob, filename } = dataUrlToBlob(audio);
  const form = new FormData();
  form.append("model", config.speechModel);
  form.append("file", blob, filename);
  form.append("language", "zh");
  form.append("prompt", `这是一段${body.dialect || "中文方言"}饮食记录，请尽量转写成普通中文食物名称和份量。`);

  const response = await fetchWithTimeout(`${config.baseUrl}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}` },
    body: form,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throwModelError(response, payload);
  return { transcript: payload.text || payload.transcript || "" };
}

async function transcribeDialectWithOpenRouter(audio, body) {
  const { base64, format } = dataUrlToParts(audio);
  const response = await fetchWithTimeout(`${config.openRouterBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.openRouterApiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": `http://${HOST}:${PORT}`,
      "X-Title": "HuiShi Elder Meal Assistant",
    },
    body: JSON.stringify({
      model: config.openRouterSpeechModel,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: [
                `请把这段${body.dialect || "中文方言"}饮食录音转写成普通话中文。`,
                "只返回转写文本，不要解释，不要加标点以外的说明。",
                "重点保留食物名称、数量、单位和做法。",
              ].join("\n"),
            },
            { type: "input_audio", input_audio: { data: base64, format } },
          ],
        },
      ],
      temperature: 0,
      max_tokens: 600,
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throwModelError(response, payload);
  return { transcript: extractMessageText(payload).trim() };
}

async function recognizeFoodImageWithBaidu(image) {
  const token = await getBaiduAccessToken();
  const { base64 } = dataUrlToParts(image);
  const params = new URLSearchParams();
  params.set("image", base64);
  params.set("top_num", "5");
  params.set("filter_threshold", "0.6");
  const response = await fetchWithTimeout(`${config.baiduDishUrl}?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error_code) {
    throwModelError(response, {
      message: payload.error_msg || `Baidu dish recognition failed: ${payload.error_code || response.status}`,
    });
  }
  return normalizeBaiduDishResult(payload);
}

async function getBaiduAccessToken() {
  if (baiduTokenCache.accessToken && Date.now() < baiduTokenCache.expiresAt) return baiduTokenCache.accessToken;
  const url = new URL("https://aip.baidubce.com/oauth/2.0/token");
  url.searchParams.set("grant_type", "client_credentials");
  url.searchParams.set("client_id", config.baiduApiKey);
  url.searchParams.set("client_secret", config.baiduSecretKey);
  const response = await fetchWithTimeout(url.toString(), { method: "POST" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) {
    throwModelError(response, { message: payload.error_description || payload.error || "Baidu access token failed" });
  }
  baiduTokenCache = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + Math.max(60, Number(payload.expires_in || 2592000) - 300) * 1000,
  };
  return baiduTokenCache.accessToken;
}

async function synthesizeSpeech(body) {
  const input = String(body.text || "").trim().slice(0, 420);
  if (!input) {
    const error = new Error("empty speech input");
    error.statusCode = 400;
    error.publicMessage = "Speech text is empty";
    throw error;
  }

  const response = await fetchWithTimeout(`${config.baseUrl}/audio/speech`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.ttsModel,
      voice: body.voice || config.ttsVoice,
      input,
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const payload = await response.json().catch(async () => ({ message: await response.text().catch(() => "") }));
    throwModelError(response, payload);
  }

  const mimeType = response.headers.get("content-type") || "audio/mpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    audio: `data:${mimeType};base64,${buffer.toString("base64")}`,
    mimeType,
  };
}

async function generateProfileAdvice(body) {
  const profile = compactProfile(body.profile);
  const personalNeeds = String(body.personalNeeds || "").trim().slice(0, 900);
  const records = compactRecords(body.records);
  const data = await callChatJson(config.textModel, [
    {
      role: "system",
      content:
        "You are a cautious Chinese elder nutrition assistant. Create practical diet reminders for an elder profile. Use plain Chinese. Do not diagnose, prescribe medicine, or claim to replace doctors.",
    },
    {
      role: "user",
      content: [
        `Profile: ${JSON.stringify(profile)}`,
        `Personal needs, doctor instructions, medications, preferences, symptoms: ${personalNeeds || "none"}`,
        `Recent meal records: ${JSON.stringify(records)}`,
        'Return JSON only: {"summary":"一句话总结","redlines":["必须注意的饮食红线"],"avoidFoods":["建议少吃或避开的食物/做法"],"preferFoods":["更适合优先选择的食物/做法"],"mealRules":["每餐怎么搭配，必须具体可执行"],"trackingTargets":["后续需要持续观察的指标"],"familyNote":"给家人的一句提醒","disclaimer":"简短说明不能替代医生医嘱"}',
      ].join("\n"),
    },
  ]);

  return normalizeProfileAdvice(data);
}

async function generateTrackingFeedback(body) {
  const profile = compactProfile(body.profile);
  const personalProfile = normalizeProfileAdvice(body.personalProfile || {});
  const records = compactRecords(body.records);
  const data = await callChatJson(config.textModel, [
    {
      role: "system",
      content:
        "You are a Chinese elder meal tracking assistant. Read recent records and produce concise follow-up feedback. Use plain language and avoid medical diagnosis.",
    },
    {
      role: "user",
      content: [
        `Profile: ${JSON.stringify(profile)}`,
        `Personal diet profile: ${JSON.stringify(personalProfile)}`,
        `Recent meal records: ${JSON.stringify(records)}`,
        'Return JSON only: {"summary":"近7天一句话反馈","positives":["做得好的地方"],"watch":["需要注意的趋势"],"nextActions":["接下来1-3天具体怎么吃"],"familyNote":"给家人的提醒"}',
      ].join("\n"),
    },
  ]);

  return normalizeTrackingFeedback(data);
}

async function callChatJson(model, messages) {
  const body = {
    model,
    messages,
    temperature: 0.1,
    max_tokens: 1200,
    response_format: { type: "json_object" },
  };
  let { response, payload } = await postChatCompletions(body);
  if (!response.ok && response.status === 400) {
    const fallbackBody = { ...body };
    delete fallbackBody.response_format;
    ({ response, payload } = await postChatCompletions(fallbackBody));
  }
  if (!response.ok) throwModelError(response, payload);
  const content = payload.choices?.[0]?.message?.content || payload.output_text || "";
  return extractJson(content);
}

async function postChatCompletions(body) {
  const response = await fetchWithTimeout(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  return { response, payload };
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Number(process.env.OMNIGATE_TIMEOUT_MS || 45000));
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function throwModelError(response, payload) {
  const error = new Error(payload.error?.message || payload.message || "model request failed");
  error.statusCode = response.status >= 400 && response.status < 500 ? 502 : 500;
  error.publicMessage = payload.error?.message || payload.message || "Model provider returned an error";
  throw error;
}

function extractJson(content) {
  if (typeof content === "object" && content !== null) return content;
  const text = String(content || "").trim();
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return {};
    return JSON.parse(match[0]);
  }
}

function normalizeMealTextResult(data, fallbackText) {
  const items = Array.isArray(data.items) ? data.items : [];
  return {
    normalizedText: String(data.normalizedText || fallbackText || "").trim(),
    items: items.map((item) => ({
      name: String(item.name || item.food || item.label || "").trim(),
      grams: safeNumber(item.grams || item.weightGrams || item.amountGrams || item.estimatedGrams, 0),
      confidence: clamp01(item.confidence, 0.6),
    })).filter((item) => item.name),
    missingPortion: Array.isArray(data.missingPortion) ? data.missingPortion.map(String).filter(Boolean) : [],
    note: String(data.note || "").trim(),
  };
}

function normalizeFoodImageResult(data) {
  const items = Array.isArray(data.items) ? data.items : [];
  return {
    isFood: Boolean(data.isFood),
    confidence: clamp01(data.confidence, data.isFood ? 0.6 : 0),
    items: items.map((item) => ({
      name: String(item.name || item.food || item.label || "").trim(),
      grams: safeNumber(item.grams || item.weightGrams || item.amountGrams || item.estimatedGrams, 0),
      confidence: clamp01(item.confidence, 0.55),
    })).filter((item) => item.name),
    warnings: Array.isArray(data.warnings) ? data.warnings.map(String).filter(Boolean) : [],
    note: String(data.note || "").trim(),
  };
}

function normalizeBaiduDishResult(data) {
  const result = Array.isArray(data.result) ? data.result : [];
  const items = result
    .map((item) => ({
      name: String(item.name || "").trim(),
      grams: 120,
      confidence: clamp01(item.probability, 0.55),
    }))
    .filter((item) => item.name && item.name !== "非菜" && item.confidence >= 0.2)
    .slice(0, 5);
  const confidence = items.reduce((max, item) => Math.max(max, item.confidence), 0);
  return {
    isFood: items.length > 0 && confidence >= 0.35,
    confidence,
    items,
    warnings: [],
    note: items.length ? "百度云菜品识别结果，重量为默认估算值，请按实际份量调整。" : "没有识别到明确菜品。",
  };
}

function compactKnownFoods(foods) {
  if (!Array.isArray(foods)) return "";
  return foods
    .slice(0, 80)
    .map((food) => [food.name, ...(Array.isArray(food.aliases) ? food.aliases.slice(0, 6) : [])].filter(Boolean).join("/"))
    .filter(Boolean)
    .join(", ");
}

function compactProfile(profile) {
  return {
    age: safeNumber(profile?.age, 0),
    sex: String(profile?.sex || ""),
    activity: String(profile?.activity || ""),
    conditions: Array.isArray(profile?.conditions) ? profile.conditions.slice(0, 20) : [],
    allergies: Array.isArray(profile?.allergies) ? profile.allergies.slice(0, 20) : [],
    goals: Array.isArray(profile?.goals) ? profile.goals.slice(0, 8) : [],
    personalNeeds: String(profile?.personalNeeds || "").slice(0, 900),
  };
}

function normalizeProfileAdvice(data) {
  return {
    summary: String(data.summary || "").trim().slice(0, 160),
    redlines: stringList(data.redlines, 8),
    avoidFoods: stringList(data.avoidFoods, 12),
    preferFoods: stringList(data.preferFoods, 12),
    mealRules: stringList(data.mealRules, 8),
    trackingTargets: stringList(data.trackingTargets, 8),
    familyNote: String(data.familyNote || "").trim().slice(0, 180),
    disclaimer: String(data.disclaimer || "此建议仅作饮食提醒，不能替代医生医嘱。").trim().slice(0, 180),
  };
}

function normalizeTrackingFeedback(data) {
  return {
    summary: String(data.summary || "").trim().slice(0, 180),
    positives: stringList(data.positives, 5),
    watch: stringList(data.watch, 5),
    nextActions: stringList(data.nextActions, 5),
    familyNote: String(data.familyNote || "").trim().slice(0, 180),
  };
}

function compactRecords(records) {
  if (!Array.isArray(records)) return [];
  return records.slice(-21).map((record) => ({
    date: String(record.date || ""),
    time: String(record.time || ""),
    source: String(record.source || ""),
    score: safeNumber(record.score, 0),
    level: String(record.level || ""),
    foods: Array.isArray(record.items)
      ? record.items.slice(0, 12).map((item) => ({
          name: String(item.food?.name || item.name || ""),
          grams: safeNumber(item.grams, 0),
        }))
      : [],
    red: Array.isArray(record.evaluation?.red) ? record.evaluation.red.slice(0, 4) : [],
    yellow: Array.isArray(record.evaluation?.yellow) ? record.evaluation.yellow.slice(0, 4) : [],
  }));
}

function stringList(value, limit) {
  return (Array.isArray(value) ? value : [])
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, limit);
}

function safeNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clamp01(value, fallback) {
  const number = safeNumber(value, fallback);
  return Math.max(0, Math.min(1, number));
}

function dataUrlToBlob(dataUrl) {
  const { mime, base64 } = dataUrlToParts(dataUrl);
  const buffer = Buffer.from(base64, "base64");
  const blob = new Blob([buffer], { type: mime });
  const extension = mime.includes("mp4") ? "m4a" : mime.includes("mpeg") ? "mp3" : mime.includes("wav") ? "wav" : "webm";
  return { blob, filename: `meal-voice.${extension}` };
}

function dataUrlToParts(dataUrl) {
  const match = String(dataUrl || "").match(/^data:([^;,]+)(?:;[^,]*)?,(.*)$/);
  if (!match) {
    const error = new Error("invalid data url");
    error.statusCode = 400;
    error.publicMessage = "Invalid uploaded data";
    throw error;
  }
  const mime = match[1] || "application/octet-stream";
  const base64 = match[2] || "";
  const subtype = mime.split("/")[1] || "";
  const format = subtype.split(";")[0].replace("x-", "") || "webm";
  return { mime, base64, format: format === "mpeg" ? "mp3" : format };
}

function extractMessageText(payload) {
  const content = payload.choices?.[0]?.message?.content || payload.output_text || payload.text || "";
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text || part?.content || ""))
      .join("")
      .trim();
  }
  return String(content || "");
}

function readJson(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        const error = new Error("payload too large");
        error.statusCode = 413;
        error.publicMessage = "Uploaded data is too large";
        reject(error);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        const error = new Error("invalid json");
        error.statusCode = 400;
        error.publicMessage = "Invalid JSON";
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function serveStatic(requestPath, res, headOnly = false) {
  const decoded = decodeURIComponent(requestPath);
  const relative = decoded === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const filePath = path.resolve(ROOT, relative);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(res, 404, { error: "Not found" });
      return;
    }
    const type = STATIC_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    if (headOnly) {
      res.end();
      return;
    }
    res.end(content);
  });
}

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
