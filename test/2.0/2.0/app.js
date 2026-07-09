const STORAGE_KEY = "huishi_elder_meal_assistant_v1";
const FAMILY_BIND_CODE = "HS-2688";
const AI_API_BASE = window.location.protocol === "file:" ? "http://127.0.0.1:8787/api" : "/api";
const AI_MODEL_TIMEOUT_MS = 45000;
const GUIDE_VERSION = 7;

const CONDITIONS = [
  {
    id: "hypertension",
    name: "高血压",
    redline: "盐少于 5g/天",
    short: "限盐",
    group: "常见慢病",
  },
  {
    id: "diabetes",
    name: "2型糖尿病",
    redline: "少糖，主食定量",
    short: "控糖",
    group: "常见慢病",
  },
  {
    id: "hyperlipidemia",
    name: "高血脂",
    redline: "少油脂，少肥肉",
    short: "少油",
    group: "常见慢病",
  },
  {
    id: "gout",
    name: "痛风",
    redline: "避开高嘌呤",
    short: "低嘌呤",
    group: "常见慢病",
  },
  {
    id: "kidney",
    name: "慢性肾病",
    redline: "盐和蛋白质需谨慎",
    short: "护肾",
    group: "常见慢病",
  },
  {
    id: "osteoporosis",
    name: "骨质疏松",
    redline: "注意钙和蛋白质",
    short: "补钙",
    group: "常见慢病",
  },
  {
    id: "coronary",
    name: "冠心病/脑血管病",
    redline: "少盐少油，稳血脂",
    short: "护心脑",
    group: "其他需注意",
  },
  {
    id: "fatty_liver",
    name: "脂肪肝",
    redline: "少油少糖，少酒",
    short: "护肝",
    group: "其他需注意",
  },
  {
    id: "reflux",
    name: "胃病/反酸",
    redline: "少油腻，少刺激",
    short: "护胃",
    group: "其他需注意",
  },
  {
    id: "gallbladder",
    name: "胆囊疾病",
    redline: "少油炸，少肥肉",
    short: "少油腻",
    group: "其他需注意",
  },
  {
    id: "constipation",
    name: "便秘",
    redline: "多蔬菜，补水分",
    short: "补纤维",
    group: "其他需注意",
  },
  {
    id: "anemia",
    name: "贫血",
    redline: "注意蛋白和铁",
    short: "补营养",
    group: "其他需注意",
  },
  {
    id: "sarcopenia",
    name: "肌少症/体力弱",
    redline: "蛋白质要足量",
    short: "补蛋白",
    group: "其他需注意",
  },
  {
    id: "chewing",
    name: "咀嚼或吞咽困难",
    redline: "软烂小块，少呛咳",
    short: "软食",
    group: "其他需注意",
  },
];

const ACTIVITY_LEVELS = [
  {
    id: "low",
    label: "少于 15 分钟",
    desc: "大多坐着，偶尔在家走动",
    factor: 1.2,
  },
  {
    id: "light",
    label: "15-30 分钟",
    desc: "慢走、买菜或轻家务",
    factor: 1.3,
  },
  {
    id: "medium",
    label: "30-60 分钟",
    desc: "每天散步，能微微出汗",
    factor: 1.38,
  },
  {
    id: "active",
    label: "60-90 分钟",
    desc: "散步加家务，活动较多",
    factor: 1.48,
  },
  {
    id: "high",
    label: "90 分钟以上",
    desc: "规律锻炼或经常外出活动",
    factor: 1.55,
  },
];

const GOALS = [
  { id: "glucose", name: "我想控糖" },
  { id: "pressure", name: "我想稳血压" },
  { id: "muscle", name: "我想增肌" },
  { id: "weight", name: "我想控体重" },
];

const DIALECT_PROFILES = {
  "zh-CN": { label: "普通话", lang: "zh-CN", native: true },
  "yue-Hant-HK": { label: "粤语", lang: "yue-Hant-HK", native: true },
  "zh-CN-sichuan": { label: "四川话", lang: "zh-CN", native: false },
  "wuu-CN": { label: "上海话", lang: "zh-CN", native: false },
  "nan-min": { label: "闽南语", lang: "zh-TW", native: false },
  "hak-CN": { label: "客家话", lang: "zh-CN", native: false },
  "xiang-CN": { label: "湖南话", lang: "zh-CN", native: false },
  "hubei-CN": { label: "湖北话", lang: "zh-CN", native: false },
  "henan-CN": { label: "河南话", lang: "zh-CN", native: false },
  "shandong-CN": { label: "山东话", lang: "zh-CN", native: false },
  "dongbei-CN": { label: "东北话", lang: "zh-CN", native: false },
  "shanxi-CN": { label: "陕西话", lang: "zh-CN", native: false },
  "tianjin-CN": { label: "天津话", lang: "zh-CN", native: false },
  "nanjing-CN": { label: "南京话", lang: "zh-CN", native: false },
  "suzhou-CN": { label: "苏州话", lang: "zh-CN", native: false },
  "wenzhou-CN": { label: "温州话", lang: "zh-CN", native: false },
};

const DIALECT_CORRECTIONS = [
  ["热干面条", "热干面"],
  ["热感面", "热干面"],
  ["热杆面", "热干面"],
  ["豆将", "豆浆"],
  ["豆江", "豆浆"],
  ["白米饭", "米饭"],
  ["青莱", "青菜"],
  ["青才", "青菜"],
  ["红烧柔", "红烧肉"],
  ["西蓝花", "西兰花"],
  ["鸡凶肉", "鸡胸肉"],
  ["牛乃", "牛奶"],
  ["虾子", "虾"],
  ["虾仁", "虾"],
  ["花生米", "花生"],
  ["猪干", "猪肝"],
  ["活锅", "火锅"],
  ["涮锅", "火锅"],
  ["暖锅", "火锅"],
  ["打边炉", "火锅"],
  ["烧柔", "红烧肉"],
  ["五花柔", "红烧肉"],
  ["青叶菜", "青菜"],
];

const FOOD_DB = [
  {
    name: "热干面",
    aliases: ["热干面", "干面", "芝麻酱面"],
    baseGram: 250,
    unit: "碗",
    color: "#b89162",
    nutrients: { kcal: 520, protein: 15, fat: 18, carbs: 78, salt: 3.2, fiber: 4 },
    flags: ["highSalt", "highCarb", "sesame"],
  },
  {
    name: "豆浆",
    aliases: ["豆浆", "豆奶"],
    baseGram: 250,
    unit: "杯",
    color: "#d8c6a2",
    nutrients: { kcal: 105, protein: 7, fat: 4, carbs: 10, salt: 0.2, fiber: 1 },
    flags: ["soy"],
  },
  {
    name: "米饭",
    aliases: ["米饭", "白饭", "饭"],
    baseGram: 150,
    unit: "碗",
    color: "#eee7d7",
    nutrients: { kcal: 175, protein: 4, fat: 0.5, carbs: 39, salt: 0, fiber: 0.5 },
    flags: ["highCarb"],
  },
  {
    name: "杂粮饭",
    aliases: ["杂粮饭", "糙米饭", "粗粮饭"],
    baseGram: 120,
    unit: "碗",
    color: "#b79a73",
    nutrients: { kcal: 165, protein: 5, fat: 1.2, carbs: 34, salt: 0, fiber: 3.8 },
    flags: ["wholeGrain"],
  },
  {
    name: "青菜",
    aliases: ["青菜", "小白菜", "绿叶菜", "蔬菜", "菜叶", "菜叶子", "青叶菜", "菜心"],
    baseGram: 150,
    unit: "盘",
    color: "#7f9878",
    nutrients: { kcal: 35, protein: 3, fat: 0.4, carbs: 5, salt: 0.4, fiber: 3.5 },
    flags: ["vegetable"],
  },
  {
    name: "红烧肉",
    aliases: ["红烧肉", "五花肉", "肥肉", "烧肉", "卤肉"],
    baseGram: 90,
    unit: "份",
    color: "#8f5d4e",
    nutrients: { kcal: 420, protein: 14, fat: 36, carbs: 8, salt: 1.8, fiber: 0 },
    flags: ["highFat", "highSalt"],
  },
  {
    name: "豆腐",
    aliases: ["豆腐", "嫩豆腐", "老豆腐"],
    baseGram: 100,
    unit: "份",
    color: "#e4dcc8",
    nutrients: { kcal: 90, protein: 8, fat: 5, carbs: 3, salt: 0.1, fiber: 0.4 },
    flags: ["soy", "protein"],
  },
  {
    name: "西兰花",
    aliases: ["西兰花", "西蓝花", "花椰菜"],
    baseGram: 150,
    unit: "份",
    color: "#789270",
    nutrients: { kcal: 52, protein: 5, fat: 0.6, carbs: 8, salt: 0.2, fiber: 5 },
    flags: ["vegetable", "calcium"],
  },
  {
    name: "清蒸鲈鱼",
    aliases: ["鲈鱼", "鱼", "鱼肉", "清蒸鱼", "清蒸鲈鱼"],
    baseGram: 100,
    unit: "份",
    color: "#c9d5d8",
    nutrients: { kcal: 125, protein: 20, fat: 4, carbs: 0, salt: 0.6, fiber: 0 },
    flags: ["protein", "mediumPurine"],
  },
  {
    name: "去皮鸡胸肉",
    aliases: ["鸡胸肉", "去皮鸡胸肉", "鸡肉"],
    baseGram: 100,
    unit: "份",
    color: "#d2ad92",
    nutrients: { kcal: 150, protein: 27, fat: 3, carbs: 0, salt: 0.3, fiber: 0 },
    flags: ["protein"],
  },
  {
    name: "水煮蛋",
    aliases: ["鸡蛋", "水煮蛋", "白煮蛋", "蛋"],
    baseGram: 55,
    unit: "个",
    color: "#d8bc74",
    nutrients: { kcal: 75, protein: 6.5, fat: 5, carbs: 0.6, salt: 0.2, fiber: 0 },
    flags: ["protein"],
  },
  {
    name: "低脂牛奶",
    aliases: ["牛奶", "低脂牛奶", "奶", "鲜奶"],
    baseGram: 200,
    unit: "杯",
    color: "#eee9dd",
    nutrients: { kcal: 95, protein: 6.8, fat: 3, carbs: 9.5, salt: 0.2, fiber: 0 },
    flags: ["lactose", "calcium"],
  },
  {
    name: "花生",
    aliases: ["花生", "花生米"],
    baseGram: 30,
    unit: "小把",
    color: "#a8865b",
    nutrients: { kcal: 175, protein: 7.5, fat: 14, carbs: 6, salt: 0.3, fiber: 2.5 },
    flags: ["peanut", "highFat", "mediumPurine"],
  },
  {
    name: "虾",
    aliases: ["虾", "虾子", "虾仁", "大虾", "河虾", "海虾"],
    baseGram: 100,
    unit: "份",
    color: "#c48576",
    nutrients: { kcal: 100, protein: 20, fat: 1.5, carbs: 1, salt: 0.7, fiber: 0 },
    flags: ["shrimp", "seafood", "highPurine"],
  },
  {
    name: "动物内脏",
    aliases: ["动物内脏", "猪肝", "鸡肝", "腰花", "内脏"],
    baseGram: 80,
    unit: "份",
    color: "#6f4742",
    nutrients: { kcal: 135, protein: 18, fat: 5, carbs: 3, salt: 0.8, fiber: 0 },
    flags: ["highPurine"],
  },
  {
    name: "火锅",
    aliases: ["火锅", "涮锅", "暖锅", "打边炉", "麻辣烫", "麻辣锅"],
    baseGram: 300,
    unit: "份",
    color: "#9d5a4e",
    nutrients: { kcal: 620, protein: 26, fat: 42, carbs: 35, salt: 5.2, fiber: 4 },
    flags: ["highSalt", "highFat", "spicy"],
  },
  {
    name: "咸菜",
    aliases: ["咸菜", "腌菜", "榨菜"],
    baseGram: 50,
    unit: "份",
    color: "#7d8454",
    nutrients: { kcal: 24, protein: 1, fat: 0.2, carbs: 4, salt: 3.5, fiber: 1.2 },
    flags: ["highSalt", "pickle"],
  },
];

const MEAL_SAMPLES = {
  family: [
    { name: "米饭", grams: 120 },
    { name: "青菜", grams: 150 },
    { name: "红烧肉", grams: 90 },
    { name: "豆腐", grams: 100 },
    { name: "西兰花", grams: 120 },
  ],
  breakfast: [
    { name: "热干面", grams: 250 },
    { name: "豆浆", grams: 250 },
  ],
  risk: [
    { name: "火锅", grams: 300 },
    { name: "虾", grams: 100 },
    { name: "花生", grams: 30 },
    { name: "动物内脏", grams: 80 },
    { name: "咸菜", grams: 50 },
  ],
};

const DEFAULT_STATE = {
  mode: "elder",
  screen: "home",
  guideSeen: false,
  guideVersionSeen: 0,
  familyGuard: true,
  familyMembers: [],
  selectedReportDate: "",
  mealRecords: [],
  trackingFeedback: null,
  profile: {
    age: 68,
    sex: "female",
    height: 160,
    weight: 62,
    activity: "medium",
    conditions: ["hypertension", "diabetes"],
    allergies: ["花生"],
    goals: ["glucose", "pressure"],
    personalNeeds: "",
    aiProfile: null,
  },
};

const GUIDE_STEPS = [
  {
    kicker: "第一步",
    title: "先建立健康档案",
    text: "请先看这里。勾选高血压、糖尿病等慢病，再填过敏食物。以后系统会先避开这些红线。",
    screen: "profile",
    highlight: "#conditionGrid",
    action: "下一步",
  },
  {
    kicker: "第二步",
    title: "吃饭时，从这两个大按钮开始",
    text: "以后吃完饭，就点“说说我吃了啥”，或者点“拍一拍餐盘”。不用找复杂菜单。",
    screen: "home",
    highlight: ".quick-actions",
    action: "下一步",
  },
  {
    kicker: "第三步",
    title: "最后只看红、黄、绿",
    text: "识别完成后主要看这里：红色先停下，黄色少吃或下顿调整，绿色说明这顿整体稳妥。",
    screen: "photo",
    highlight: "#photoResult",
    sample: "risk",
    action: "开始使用",
  },
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

let state = loadState();
let currentPhotoItems = [];
let currentVoiceItems = [];
let pendingConfirmAction = null;
let toastTimer = null;
let recognition = null;
let listening = false;
let mediaRecorder = null;
let mediaStream = null;
let recordedChunks = [];
let aiConfig = {
  aiEnabled: false,
  textEnabled: false,
  imageEnabled: false,
  speechEnabled: false,
  ttsEnabled: false,
  textModel: "",
  visionModel: "",
  speechModel: "",
  ttsModel: "",
  ttsVoice: "",
};
let guideStepIndex = 0;
let guidePointerToken = 0;
let resultSpeechAudio = null;
let resultSpeechUtterance = null;
let resultSpeechToken = 0;

document.addEventListener("DOMContentLoaded", init);

function init() {
  state.mode = "elder";
  if (screenMode(state.screen) === "family") state.screen = "home";
  renderProfileControls();
  bindEvents();
  syncProfileForm();
  renderAll();
  resetPhotoStage();
  renderSpeechCapability();
  loadAiConfig();
  analyzeVoice(false);
  applyMode("elder");
  if (shouldShowFirstUseGuide()) state.screen = "home";
  goToScreen(state.screen || "home", false);
  maybeShowFirstUseGuide();
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return deepMerge(DEFAULT_STATE, saved || {});
  } catch {
    return cloneValue(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function deepMerge(base, patch) {
  const output = cloneValue(base);
  Object.keys(patch || {}).forEach((key) => {
    if (patch[key] && typeof patch[key] === "object" && !Array.isArray(patch[key])) {
      output[key] = deepMerge(output[key] || {}, patch[key]);
    } else {
      output[key] = patch[key];
    }
  });
  return output;
}

function cloneValue(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

async function loadAiConfig() {
  try {
    const response = await fetch(`${AI_API_BASE}/config`, { cache: "no-store" });
    if (!response.ok) throw new Error("config unavailable");
    const data = await response.json();
    aiConfig = {
      aiEnabled: Boolean(data.aiEnabled),
      textEnabled: Boolean(data.textEnabled),
      imageEnabled: Boolean(data.imageEnabled),
      speechEnabled: Boolean(data.speechEnabled),
      ttsEnabled: Boolean(data.ttsEnabled),
      textModel: data.textModel || "",
      visionModel: data.visionModel || "",
      speechModel: data.speechModel || "",
      ttsModel: data.ttsModel || "",
      ttsVoice: data.ttsVoice || "",
    };
  } catch {
    aiConfig = {
      aiEnabled: false,
      textEnabled: false,
      imageEnabled: false,
      speechEnabled: false,
      ttsEnabled: false,
      textModel: "",
      visionModel: "",
      speechModel: "",
      ttsModel: "",
      ttsVoice: "",
    };
  }

  renderSpeechCapability();
  if ($("#photoConfidenceStatus")) {
    updatePhotoStatus(
      aiConfig.imageEnabled
        ? "可以拍照了。拍完整饭菜照片，系统会帮您看这一餐。"
        : "可以先试拍照片。现在没有连接智能识别，只会做简单提醒。",
      aiConfig.imageEnabled ? "ok" : "warn",
    );
  }
}

async function fetchAiJson(path, payload) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), AI_MODEL_TIMEOUT_MS);
  try {
    const response = await fetch(`${AI_API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "ai request failed");
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}

function buildAiProfileContext() {
  const aiProfile = normalizePersonalProfile(state.profile.aiProfile);
  return {
    conditions: state.profile.conditions.map((id) => CONDITIONS.find((item) => item.id === id)?.name).filter(Boolean),
    allergies: state.profile.allergies,
    goals: state.profile.goals.map((id) => GOALS.find((item) => item.id === id)?.name).filter(Boolean),
    personalNeeds: state.profile.personalNeeds || "",
    personalRules: {
      redlines: aiProfile.redlines.slice(0, 8),
      avoidFoods: aiProfile.avoidFoods.slice(0, 12),
      preferFoods: aiProfile.preferFoods.slice(0, 12),
      trackingTargets: aiProfile.trackingTargets.slice(0, 8),
    },
  };
}

function bindEvents() {
  $("#guideButton").addEventListener("click", () => openGuideModal());
  $("#modeSwitchButton").addEventListener("click", () => switchMode(state.mode === "family" ? "elder" : "family"));

  $$(".bottom-nav button").forEach((button) => {
    button.addEventListener("click", () => goToScreen(button.dataset.screen));
  });

  $$("[data-go]").forEach((button) => {
    button.addEventListener("click", () => goToScreen(button.dataset.go));
  });

  $("#profileForm").addEventListener("input", (event) => {
    if (event.target.id !== "allergyInput") updateProfileFromForm();
  });
  $("#profileForm").addEventListener("change", (event) => {
    if (event.target.id !== "allergyInput") updateProfileFromForm();
  });

  $("#addAllergyButton").addEventListener("click", addAllergy);
  $$("[data-add-allergy]").forEach((button) => {
    button.addEventListener("click", () => addAllergyValue(button.dataset.addAllergy));
  });
  $("#allergyInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addAllergy();
    }
  });
  $("#analyzeProfileButton").addEventListener("click", analyzePersonalProfile);
  $("#refreshTrackingButton").addEventListener("click", () => refreshTrackingFeedback(true));

  $("#micButton").addEventListener("click", toggleSpeechInput);
  $("#analyzeVoiceButton").addEventListener("click", () => analyzeVoice(true));

  $$("#screen-voice [data-sample]").forEach((button) => {
    button.addEventListener("click", () => {
      $("#voiceText").value = button.dataset.sample;
      showConfirm(`您是不是想说：${button.dataset.sample}`, () => analyzeVoice(true));
    });
  });

  $$("#screen-photo [data-meal]").forEach((button) => {
    button.addEventListener("click", () => selectMealSample(button.dataset.meal, true));
  });

  $("#photoInput").addEventListener("change", handlePhotoUpload);
  $("#photoGalleryInput").addEventListener("change", handlePhotoUpload);
  $("#bindFamilyButton").addEventListener("click", bindFamilyMember);
  $("#bindingCodeInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      bindFamilyMember();
    }
  });
  $("#sendReminderButton").addEventListener("click", () => {
    showToast("已模拟发送：记得补一下今天吃了什么");
  });

  $("#closeConfirm").addEventListener("click", closeConfirm);
  $("#confirmEdit").addEventListener("click", closeConfirm);
  $("#confirmYes").addEventListener("click", () => {
    const action = pendingConfirmAction;
    closeConfirm();
    if (action) action();
  });

  $("#closeRiskModal").addEventListener("click", closeRiskModal);
  $("#closeGuide").addEventListener("click", closeGuideModal);
  $("#nextGuide").addEventListener("click", nextGuideStep);
  $("#stopSpeechButton").addEventListener("click", () => stopResultSpeech("已停止朗读"));
}

function renderProfileControls() {
  $("#activityGrid").innerHTML = ACTIVITY_LEVELS.map((level) => {
    return `
      <label class="activity-tile">
        <input type="radio" name="activity" value="${level.id}" />
        <span><strong>${level.label}</strong><small>${level.desc}</small></span>
      </label>
    `;
  }).join("");

  const conditionGroups = ["常见慢病", "其他需注意"];
  $("#conditionGrid").innerHTML = conditionGroups
    .map((group) => {
      const conditions = CONDITIONS.filter((condition) => condition.group === group);
      if (!conditions.length) return "";
      return `
        <div class="condition-group-title">${group}</div>
        ${conditions
          .map((condition) => {
            return `
              <label class="condition-tile">
                <input type="checkbox" name="condition" value="${condition.id}" />
                <span>${condition.name}<small>${condition.redline}</small></span>
              </label>
            `;
          })
          .join("")}
      `;
    })
    .join("");

  $("#goalGrid").innerHTML = GOALS.map((goal) => {
    return `
      <label class="goal-tile">
        <input type="checkbox" name="goal" value="${goal.id}" />
        <span>${goal.name}</span>
      </label>
    `;
  }).join("");
}

function syncProfileForm() {
  const profile = state.profile;
  $("#ageInput").value = profile.age;
  $("#sexInput").value = profile.sex;
  $("#heightInput").value = profile.height;
  $("#weightInput").value = profile.weight;
  $("#personalNeedsInput").value = profile.personalNeeds || "";
  const profileActivity = ACTIVITY_LEVELS.some((level) => level.id === profile.activity) ? profile.activity : "medium";
  $$("#profileForm [name='activity']").forEach((input) => {
    input.checked = input.value === profileActivity;
  });
  $$("#profileForm [name='condition']").forEach((input) => {
    input.checked = profile.conditions.includes(input.value);
  });
  $$("#profileForm [name='goal']").forEach((input) => {
    input.checked = profile.goals.includes(input.value);
  });
  $("#familyGuardInput").checked = Boolean(state.familyGuard);
}

function updateProfileFromForm() {
  state.profile.age = Number($("#ageInput").value || 0);
  state.profile.sex = $("#sexInput").value;
  state.profile.height = Number($("#heightInput").value || 0);
  state.profile.weight = Number($("#weightInput").value || 0);
  state.profile.activity = $("#profileForm [name='activity']:checked")?.value || "medium";
  state.profile.conditions = $$("#profileForm [name='condition']:checked").map((input) => input.value);
  state.profile.goals = $$("#profileForm [name='goal']:checked").map((input) => input.value);
  state.profile.personalNeeds = normalizeText($("#personalNeedsInput").value).slice(0, 600);
  state.familyGuard = $("#familyGuardInput").checked;
  saveState();
  renderAll();
  if (currentVoiceItems.length) renderMealResult(currentVoiceItems, "#voiceResult", false);
  if (currentPhotoItems.length) renderPhotoAnalysis(false);
}

function addAllergy() {
  const input = $("#allergyInput");
  const value = normalizeText(input.value);
  if (!value) {
    setAllergyStatus("请先输入一个食物名，例如花生、乳糖或虾。", "warn");
    input.focus();
    showToast("请先输入要加入黑名单的食物");
    return;
  }
  addAllergyValue(value);
  input.value = "";
}

function addAllergyValue(value) {
  const parts = value
    .split(/[、,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (!parts.length) return;
  const existing = new Set(state.profile.allergies);
  const fresh = parts.filter((item) => !existing.has(item));
  if (!fresh.length) {
    setAllergyStatus(`${parts.join("、")} 已经在黑名单里。`, "warn");
    showToast("黑名单里已经有这个食物");
    return;
  }

  state.profile.allergies = unique([...state.profile.allergies, ...fresh]);
  saveState();
  renderAll();
  renderPhotoAnalysis(false);
  renderMealResult(currentVoiceItems, "#voiceResult", false);
  setAllergyStatus(`已加入黑名单：${fresh.join("、")}。`, "ok");
  showToast(`已加入黑名单：${fresh.join("、")}`);
}

function removeAllergy(value) {
  state.profile.allergies = state.profile.allergies.filter((item) => item !== value);
  saveState();
  renderAll();
  renderPhotoAnalysis(false);
  renderMealResult(currentVoiceItems, "#voiceResult", false);
  setAllergyStatus(`已移除：${value}。`, "ok");
}

function setAllergyStatus(text, tone = "ok") {
  const node = $("#allergyStatus");
  if (!node) return;
  node.textContent = text;
  node.classList.toggle("is-warn", tone === "warn");
  node.classList.toggle("is-ok", tone !== "warn");
}

function renderAll() {
  renderToday();
  renderGuideButton();
  renderRiskBanner();
  renderTrafficSummary();
  renderMarketList();
  renderAllergies();
  renderAiProfileCard();
  renderBmi();
  renderGuard();
  renderBindingPanel();
  renderWeekReport();
}

function renderToday() {
  const date = new Date();
  const text = new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(date);
  $("#todayText").textContent = text;
}

function renderGuideButton() {
  const button = $("#guideButton");
  button.hidden = !shouldShowFirstUseGuide();
  button.setAttribute("aria-label", "查看首次使用指引");
}

function renderRiskBanner() {
  const conditions = state.profile.conditions
    .map((id) => CONDITIONS.find((item) => item.id === id))
    .filter(Boolean);
  const allergies = state.profile.allergies;
  const aiProfile = normalizePersonalProfile(state.profile.aiProfile);
  const banner = $("#riskBanner");

  if (!conditions.length && !allergies.length && !aiProfile.redlines.length) {
    banner.className = "risk-banner is-calm";
    banner.innerHTML = `
      <strong>需注意：暂无慢病或过敏黑名单</strong>
      <div class="risk-tags"><span class="risk-tag">可在档案中补充</span></div>
    `;
    return;
  }

  banner.className = "risk-banner";
  const conditionTags = conditions.map((item) => `<span class="risk-tag">${escapeHtml(item.name)}：${escapeHtml(item.short)}</span>`);
  const allergyTags = allergies.map((item) => `<span class="risk-tag">过敏：${escapeHtml(item)}</span>`);
  const aiTags = aiProfile.redlines.slice(0, 3).map((item) => `<span class="risk-tag">个人：${escapeHtml(item)}</span>`);
  banner.innerHTML = `
    <strong>需注意的慢病/过敏原</strong>
    <div class="risk-tags">${[...conditionTags, ...allergyTags, ...aiTags].join("")}</div>
  `;
}

function renderTrafficSummary() {
  const hypertension = state.profile.conditions.includes("hypertension");
  const diabetes = state.profile.conditions.includes("diabetes");
  const allergyText = state.profile.allergies.length ? state.profile.allergies.join("、") : "无";
  const cards = [
    {
      level: "red",
      label: "禁",
      symbol: "×",
      title: "绝对避开",
      text: `过敏黑名单：${allergyText}`,
    },
    {
      level: "yellow",
      label: "慎",
      symbol: "!",
      title: "今天重点看",
      text: `${hypertension ? "盐分" : "油盐"}、${diabetes ? "主食量" : "蔬菜量"}、高风险食材`,
    },
    {
      level: "green",
      label: "可",
      symbol: "✓",
      title: "优先选择",
      text: "清蒸鱼、绿叶菜、半碗杂粮饭",
    },
  ];

  $("#trafficSummary").innerHTML = cards
    .map(
      (card) => `
        <div class="traffic-card ${card.level}">
          <span class="status-dot" data-symbol="${card.symbol}" aria-label="${card.label}">${card.label}</span>
          <div><strong>${card.title}</strong><p>${card.text}</p></div>
        </div>
      `,
    )
    .join("");
}

function renderMarketList() {
  const personalAvoid = normalizePersonalProfile(state.profile.aiProfile).avoidFoods;
  const suggestions = [
    { name: "冬瓜", reason: "清淡，适合少盐做汤或清炒" },
    { name: "西兰花", reason: "膳食纤维足，配鱼肉更均衡" },
    { name: "鲈鱼", reason: "蛋白质足，清蒸更稳妥" },
    { name: "番茄", reason: "做法简单，油盐容易控制" },
  ].filter((item) => {
    const food = getFood(item.name);
    return !isAllergicName(item.name) && !personalAvoid.some((rule) => food && matchesPersonalFoodRule(food, rule));
  });

  $("#marketList").innerHTML = suggestions
    .slice(0, 3)
    .map(
      (item) => `
        <div class="market-item">
          <strong>${item.name}</strong>
          <span>${item.reason}</span>
        </div>
      `,
    )
    .join("");
}

function renderAllergies() {
  const chips = state.profile.allergies;
  $("#allergyChips").innerHTML = chips.length
    ? chips
        .map(
          (item) => `
            <span class="chip">${escapeHtml(item)}
              <button type="button" aria-label="删除${escapeHtml(item)}" data-remove-allergy="${escapeHtml(item)}">
                <svg aria-hidden="true"><use href="#icon-close"></use></svg>
              </button>
            </span>
          `,
        )
        .join("")
    : `<span class="small-pill">暂无黑名单</span>`;

  $$("[data-remove-allergy]").forEach((button) => {
    button.addEventListener("click", () => removeAllergy(button.dataset.removeAllergy));
  });
}

function renderAiProfileCard() {
  const profile = normalizePersonalProfile(state.profile.aiProfile);
  const card = $("#aiProfileCard");
  if (!profile.summary && !profile.redlines.length && !profile.mealRules.length) {
    card.innerHTML = `
      <div class="ai-empty">
        <strong>还没有生成个人注意事项</strong>
        <span>可填写医生交代、特殊病情、口味习惯或咀嚼情况，再点“生成个人注意事项”。</span>
      </div>
    `;
    return;
  }

  card.innerHTML = `
    <div class="ai-profile-summary">
      <strong>${escapeHtml(profile.summary || "已生成个人饮食注意事项")}</strong>
      <span>${escapeHtml(profile.updatedAt ? `更新于 ${formatDateTime(profile.updatedAt)}` : "已保存到个人档案")}</span>
    </div>
    ${renderAiProfileSection("必须注意", profile.redlines, "red")}
    ${renderAiProfileSection("少吃或避开", profile.avoidFoods, "yellow")}
    ${renderAiProfileSection("优先选择", profile.preferFoods, "green")}
    ${renderAiProfileSection("每餐这样搭配", profile.mealRules, "neutral")}
    ${renderAiProfileSection("持续追踪", profile.trackingTargets, "neutral")}
    ${profile.familyNote ? `<p class="family-note">${escapeHtml(profile.familyNote)}</p>` : ""}
    <small>${escapeHtml(profile.disclaimer || "此建议仅作饮食提醒，不能替代医生医嘱。")}</small>
  `;
}

function renderAiProfileSection(title, items, tone) {
  if (!items.length) return "";
  return `
    <div class="ai-profile-section ${tone}">
      <strong>${title}</strong>
      <ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
  `;
}

async function analyzePersonalProfile() {
  updateProfileFromForm();
  const button = $("#analyzeProfileButton");
  button.disabled = true;
  setAiProfileStatus(aiConfig.textEnabled ? "正在请 AI 整理个人饮食档案..." : "当前未连接 AI，先生成基础个人档案。", "ok");

  try {
    const records = getReportRecords().slice(-14);
    const payload = {
      profile: buildDetailedProfileContext(),
      personalNeeds: state.profile.personalNeeds || "",
      records,
    };
    const result = aiConfig.textEnabled ? await fetchAiJson("/profile-advice", payload) : buildLocalPersonalProfile();
    state.profile.aiProfile = {
      ...normalizePersonalProfile(result),
      updatedAt: new Date().toISOString(),
      source: aiConfig.textEnabled ? "AI 分析" : "本地基础规则",
    };
    saveState();
    renderAll();
    setAiProfileStatus("已生成个人饮食注意事项，后续语音和拍照判断会一起参考。", "ok");
  } catch (error) {
    state.profile.aiProfile = {
      ...buildLocalPersonalProfile(),
      updatedAt: new Date().toISOString(),
      source: "本地基础规则",
    };
    saveState();
    renderAll();
    setAiProfileStatus("AI 暂时不可用，已先用本地规则生成基础档案。", "warn");
  } finally {
    button.disabled = false;
  }
}

function setAiProfileStatus(text, tone = "ok") {
  const node = $("#aiProfileStatus");
  if (!node) return;
  node.textContent = text;
  node.classList.toggle("is-warn", tone === "warn");
  node.classList.toggle("is-ok", tone !== "warn");
}

function buildLocalPersonalProfile() {
  const profile = state.profile;
  const conditionItems = profile.conditions.map((id) => CONDITIONS.find((item) => item.id === id)).filter(Boolean);
  const conditionNames = conditionItems.map((item) => item.name);
  const redlines = [
    ...conditionItems.map((item) => `${item.name}：${item.redline}`),
    ...profile.allergies.map((item) => `过敏黑名单：${item}，建议完全避开。`),
  ];
  const avoidFoods = unique([
    ...profile.allergies,
    ...(profile.conditions.includes("hypertension") ? ["咸菜", "腌制菜", "浓汤", "重口味外卖"] : []),
    ...(profile.conditions.includes("diabetes") ? ["甜饮料", "大份米饭", "甜点", "含糖豆浆"] : []),
    ...(profile.conditions.includes("gout") ? ["动物内脏", "火锅汤", "啤酒", "大量海鲜"] : []),
    ...(profile.conditions.includes("hyperlipidemia") || profile.conditions.includes("fatty_liver") ? ["肥肉", "油炸食物", "奶油点心"] : []),
    ...(profile.conditions.includes("kidney") ? ["高盐食物", "加工肉", "浓肉汤"] : []),
    ...(profile.conditions.includes("reflux") ? ["油腻食物", "辛辣刺激", "过饱"] : []),
  ]);
  const preferFoods = unique([
    "清蒸鱼",
    "绿叶菜",
    "西兰花",
    "豆腐",
    "杂粮饭半碗",
    ...(profile.conditions.includes("osteoporosis") ? ["低脂牛奶", "鸡蛋"] : []),
    ...(profile.conditions.includes("chewing") ? ["软烂蔬菜", "切小块的瘦肉"] : []),
  ]);
  const mealRules = unique([
    "每餐先看有没有过敏食物，再看盐、油和主食量。",
    profile.conditions.includes("diabetes") ? "主食尽量固定在半碗到一小碗，少喝甜饮料。" : "",
    profile.conditions.includes("hypertension") ? "一天尽量清淡，少放酱油、咸菜和汤汁。" : "",
    profile.conditions.includes("kidney") ? "肾病饮食要按医生医嘱控制盐和蛋白质。" : "",
    profile.conditions.includes("chewing") ? "饭菜尽量软烂、小块，吃饭时慢一点。" : "",
  ]);
  const trackingTargets = unique([
    "近 7 天红色警告次数",
    "盐分偏高次数",
    "主食量偏多次数",
    "蔬菜是否经常不足",
    ...(profile.conditions.includes("sarcopenia") ? ["蛋白质是否经常偏少"] : []),
  ]);
  return {
    summary: conditionNames.length ? `重点关注：${conditionNames.slice(0, 4).join("、")}。` : "已根据个人情况生成基础饮食提醒。",
    redlines: redlines.slice(0, 8),
    avoidFoods: avoidFoods.slice(0, 12),
    preferFoods: preferFoods.slice(0, 12),
    mealRules: mealRules.filter(Boolean).slice(0, 8),
    trackingTargets: trackingTargets.slice(0, 8),
    familyNote: "家人端重点看红色警告、连续漏记和盐分/主食趋势。",
    disclaimer: "此建议仅作饮食提醒，不能替代医生医嘱。",
  };
}

function normalizePersonalProfile(value) {
  const data = value && typeof value === "object" ? value : {};
  return {
    summary: String(data.summary || "").trim(),
    redlines: stringList(data.redlines, 8),
    avoidFoods: stringList(data.avoidFoods, 12),
    preferFoods: stringList(data.preferFoods, 12),
    mealRules: stringList(data.mealRules, 8),
    trackingTargets: stringList(data.trackingTargets, 8),
    familyNote: String(data.familyNote || "").trim(),
    disclaimer: String(data.disclaimer || "此建议仅作饮食提醒，不能替代医生医嘱。").trim(),
    updatedAt: data.updatedAt || "",
    source: data.source || "",
  };
}

function buildDetailedProfileContext() {
  const activity = ACTIVITY_LEVELS.find((level) => level.id === state.profile.activity);
  return {
    age: state.profile.age,
    sex: state.profile.sex === "male" ? "男" : "女",
    height: state.profile.height,
    weight: state.profile.weight,
    activity: activity ? `${activity.label}，${activity.desc}` : "未填写",
    conditions: state.profile.conditions.map((id) => CONDITIONS.find((item) => item.id === id)?.name).filter(Boolean),
    allergies: state.profile.allergies,
    goals: state.profile.goals.map((id) => GOALS.find((item) => item.id === id)?.name).filter(Boolean),
    personalNeeds: state.profile.personalNeeds || "",
  };
}

function renderBmi() {
  const { height, weight, age, sex, activity } = state.profile;
  const meters = height / 100;
  const bmi = meters > 0 ? weight / (meters * meters) : 0;
  const bmrBase = sex === "male" ? 10 * weight + 6.25 * height - 5 * age + 5 : 10 * weight + 6.25 * height - 5 * age - 161;
  const factor = ACTIVITY_LEVELS.find((level) => level.id === activity)?.factor || 1.38;
  const calories = Math.max(0, Math.round(bmrBase * factor));
  const bmiLabel = bmi < 18.5 ? "偏瘦" : bmi < 24 ? "正常" : bmi < 28 ? "超重" : "肥胖";

  $("#bmiCard").innerHTML = `
    <div class="bmi-grid">
      <div class="bmi-tile"><span>BMI</span><strong>${bmi ? bmi.toFixed(1) : "--"} · ${bmiLabel}</strong></div>
      <div class="bmi-tile"><span>估算日需能量</span><strong>${calories || "--"} kcal</strong></div>
    </div>
  `;
}

function renderGuard() {
  const members = getBoundMembers();
  if (!state.familyGuard) {
    $("#guardStatus").textContent = "未开启异常饮食提醒。";
    $("#shareCode").textContent = "开启后显示家人绑定码。";
    return;
  }

  $("#guardStatus").textContent = members.length
    ? `已绑定 ${members.length} 位家人，红色警告和连续漏记会自动同步。`
    : "已开启守护，等待家人输入绑定码。";
  $("#shareCode").innerHTML = `
    <span>家人绑定码</span>
    <strong>${FAMILY_BIND_CODE}</strong>
    <small>${members.length ? `已绑定：${members.map((member) => escapeHtml(member.name)).join("、")}` : "请把此码告诉家人，用于添加家庭成员。"}</small>
  `;
}

function bindFamilyMember() {
  const input = $("#bindingCodeInput");
  const code = normalizeBindingCode(input.value);
  if (!code) {
    updateBindingStatus("请先输入长辈端显示的绑定码。", "warn");
    input.focus();
    return;
  }

  if (code !== normalizeBindingCode(FAMILY_BIND_CODE)) {
    updateBindingStatus("绑定码不正确，请让长辈打开档案页核对。", "warn");
    showToast("绑定码不正确");
    return;
  }

  const members = getBoundMembers();
  if (members.some((member) => normalizeBindingCode(member.code) === code)) {
    updateBindingStatus("这位长辈已经绑定过了。", "warn");
    showToast("已绑定过这位长辈");
    return;
  }

  const member = buildCurrentElderMember(FAMILY_BIND_CODE);
  state.familyMembers = [...members, member];
  state.familyGuard = true;
  $("#familyGuardInput").checked = true;
  input.value = "";
  saveState();
  renderAll();
  updateBindingStatus(`已添加：${member.name}。现在可以查看每日饮食状况和周报。`, "ok");
  showToast(`已添加家庭成员：${member.name}`);
}

function buildCurrentElderMember(code) {
  const relation = state.profile.sex === "male" ? "爸爸" : "妈妈";
  return {
    id: "elder-primary",
    code,
    name: relation,
    age: state.profile.age,
    addedAt: formatDateKey(new Date()),
  };
}

function getBoundMembers() {
  return Array.isArray(state.familyMembers) ? state.familyMembers : [];
}

function getPrimaryBoundMember() {
  return getBoundMembers()[0] || null;
}

function normalizeBindingCode(value) {
  return normalizeText(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function renderBindingPanel() {
  const members = getBoundMembers();
  $("#boundMemberList").innerHTML = members.length
    ? members
        .map(
          (member) => `
            <div class="bound-member">
              <div>
                <strong>${escapeHtml(member.name)} · ${escapeHtml(member.age)} 岁</strong>
                <span>绑定码 ${escapeHtml(member.code)} · 已同步饮食记录</span>
              </div>
              <span class="small-pill">已绑定</span>
            </div>
          `,
        )
        .join("")
    : `
      <div class="bound-member is-empty">
        <div>
          <strong>尚未添加家庭成员</strong>
          <span>输入长辈端档案页显示的绑定码后，才会显示饮食数据。</span>
        </div>
      </div>
    `;
}

function updateBindingStatus(text, tone = "ok") {
  const node = $("#bindingStatus");
  if (!node) return;
  node.textContent = text;
  node.classList.toggle("is-warn", tone === "warn");
  node.classList.toggle("is-ok", tone !== "warn");
}

function renderWeekReport() {
  if (!state.selectedReportDate) state.selectedReportDate = formatDateKey(new Date());
  const records = getReportRecords();
  const last7Keys = Array.from({ length: 7 }, (_, index) => formatDateKey(addDays(new Date(), index - 6)));
  const last7Records = records.filter((record) => last7Keys.includes(record.date));
  const redCount = last7Records.reduce((sum, record) => sum + record.evaluation.red.length, 0);
  const yellowCount = last7Records.reduce((sum, record) => sum + record.evaluation.yellow.length, 0);
  const score = averageScore(last7Records);

  $("#weekScore").textContent = score || "--";
  $("#weekSummary").textContent = score
    ? `近 7 天记录 ${last7Records.length} 餐，${redCount} 条红色警告，${yellowCount} 条黄色提醒。`
    : "近 7 天暂无记录，先用语音或拍照记录一餐。";

  renderWeekBars(records, last7Keys);
  renderReportCalendar(records);
  renderDayDetail(records);
  renderScoreRules();
  renderTrackingFeedback(records);

  const members = getBoundMembers();
  const alerts = state.familyGuard && members.length
    ? [
        ["红色食物", "检测到过敏或高嘌呤食物时，立即提醒家人。"],
        ["漏记提醒", "连续两餐未记录时，发送温和提醒。"],
        ["盐分趋势", "三天内多次盐分偏高，生成少盐建议。"],
      ]
    : state.familyGuard
      ? [["等待绑定", "请让家人在家人端输入绑定码，绑定后即可接收异常饮食提醒。"]]
    : [["守护未开启", "开启后可同步异常饮食提醒和周报。"]];

  $("#familyAlerts").innerHTML = alerts
    .map(
      ([title, text]) => `
        <div class="family-alert">
          <strong>${title}</strong>
          <span>${text}</span>
        </div>
      `,
    )
    .join("");
  renderFamilyDashboard(records);
}

function renderFamilyDashboard(records = getReportRecords()) {
  const boundMember = getPrimaryBoundMember();
  if (!boundMember) {
    $("#familyStatusTitle").textContent = "尚未绑定长辈";
    $("#familySyncStatus").textContent = "输入长辈端绑定码后开始同步。";
    $("#familyScore").textContent = "--";
    $("#familyMetrics").innerHTML = [
      ["今日记录", "待绑定", "green"],
      ["红色警告", "待绑定", "green"],
      ["黄色提醒", "待绑定", "green"],
    ]
      .map(
        ([label, value, level]) => `
          <div class="family-metric ${level}">
            <span>${label}</span>
            <strong>${value}</strong>
          </div>
        `,
      )
      .join("");
    $("#guardianToday").innerHTML = `
      <div class="guardian-empty">
        <strong>请先添加家庭成员</strong>
        <span>输入长辈端档案页的绑定码后，即可查看每日饮食状况。</span>
      </div>
    `;
    $("#familyAlertCount").textContent = "0 条";
    $("#guardianAlerts").innerHTML = `
      <div class="guardian-empty">
        <strong>暂无预警</strong>
        <span>绑定后，过敏冲突、高盐趋势和漏记提醒会显示在这里。</span>
      </div>
    `;
    return;
  }

  const last7Keys = Array.from({ length: 7 }, (_, index) => formatDateKey(addDays(new Date(), index - 6)));
  const last7Records = records.filter((record) => last7Keys.includes(record.date));
  const todayKey = formatDateKey(new Date());
  const todayRecords = records.filter((record) => record.date === todayKey);
  const redCount = last7Records.reduce((sum, record) => sum + record.evaluation.red.length, 0);
  const yellowCount = last7Records.reduce((sum, record) => sum + record.evaluation.yellow.length, 0);
  const highSaltCount = last7Records.filter((record) => sumNutrients(record.items).salt >= 3).length;
  const score = averageScore(last7Records);
  const latest = records[records.length - 1];

  $("#familyStatusTitle").textContent = `${boundMember.name} · ${boundMember.age} 岁`;
  $("#familyScore").textContent = score || "--";
  $("#familySyncStatus").textContent = latest ? `最近同步：${formatReadableDate(latest.date)} ${latest.time}` : "最近同步：暂无记录";
  $("#familyMetrics").innerHTML = [
    ["今日记录", `${todayRecords.length} 餐`, "green"],
    ["红色警告", `${redCount} 条`, redCount ? "red" : "green"],
    ["黄色提醒", `${yellowCount} 条`, yellowCount ? "yellow" : "green"],
  ]
    .map(
      ([label, value, level]) => `
        <div class="family-metric ${level}">
          <span>${label}</span>
          <strong>${value}</strong>
        </div>
      `,
    )
    .join("");

  $("#guardianToday").innerHTML = todayRecords.length
    ? todayRecords
        .map((record) => {
          const issue = record.evaluation.red[0] || record.evaluation.yellow[0] || "这餐整体平稳。";
          const foodText = record.items.map((item) => `${item.food.name} ${Math.round(item.grams)}g`).join("、");
          return `
            <article class="today-meal-card ${record.level}">
              <div>
                <strong>${escapeHtml(record.time)} · ${escapeHtml(record.source)}</strong>
                <span>${escapeHtml(foodText)}</span>
                <p>${escapeHtml(issue)}</p>
              </div>
              <span class="meal-score">${record.score}</span>
            </article>
          `;
        })
        .join("")
    : `
      <div class="guardian-empty">
        <strong>今天还没有饮食记录</strong>
        <span>可以点“发送温和提醒”，提醒长辈用语音或拍照补记。</span>
      </div>
    `;

  const alerts = buildGuardianAlerts(last7Records, highSaltCount);
  $("#familyAlertCount").textContent = `${alerts.length} 条`;
  $("#guardianAlerts").innerHTML = alerts.length
    ? alerts.map(renderGuardianAlert).join("")
    : `
      <div class="guardian-empty">
        <strong>近 7 天没有高优先级异常</strong>
        <span>继续保持记录，家人端会优先显示红色和连续趋势。</span>
      </div>
    `;
}

function buildGuardianAlerts(records, highSaltCount) {
  const alerts = [];
  records.forEach((record) => {
    record.evaluation.red.forEach((text) => {
      alerts.push({ level: "red", title: "红色饮食风险", text, date: record.date, time: record.time });
    });
  });
  if (highSaltCount >= 2) {
    alerts.push({
      level: "yellow",
      title: "盐分趋势偏高",
      text: `近 7 天有 ${highSaltCount} 餐盐分偏高，建议和长辈沟通少汤汁、少腌菜。`,
      date: formatDateKey(new Date()),
      time: "趋势",
    });
  }
  if (!records.some((record) => record.date === formatDateKey(new Date()))) {
    alerts.push({
      level: "yellow",
      title: "今日尚未记录",
      text: "可以发送一次温和提醒，让长辈补记今天吃了什么。",
      date: formatDateKey(new Date()),
      time: "待确认",
    });
  }
  return alerts.slice(0, 4);
}

function renderGuardianAlert(alert) {
  const symbol = alert.level === "red" ? "×" : "!";
  return `
    <article class="guardian-alert ${alert.level}">
      <span class="status-dot" data-symbol="${symbol}" aria-label="${alert.level === "red" ? "禁" : "慎"}"></span>
      <div>
        <strong>${escapeHtml(alert.title)}</strong>
        <span>${escapeHtml(formatReadableDate(alert.date))} · ${escapeHtml(alert.time)}</span>
        <p>${escapeHtml(alert.text)}</p>
      </div>
    </article>
  `;
}

function getReportRecords() {
  const savedRecords = Array.isArray(state.mealRecords) ? state.mealRecords : [];
  return [...buildDemoRecords(), ...savedRecords]
    .map(hydrateReportRecord)
    .filter(Boolean)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

function buildDemoRecords() {
  const plans = [
    { offset: 6, time: "08:10", source: "早餐", items: [["热干面", 180], ["豆浆", 200]] },
    { offset: 6, time: "12:25", source: "午餐", items: [["青菜", 160], ["清蒸鲈鱼", 100], ["杂粮饭", 90]] },
    { offset: 5, time: "18:30", source: "晚餐", items: [["米饭", 120], ["红烧肉", 70], ["青菜", 120]] },
    { offset: 4, time: "12:10", source: "午餐", items: [["豆腐", 100], ["西兰花", 150], ["杂粮饭", 90]] },
    { offset: 3, time: "19:05", source: "晚餐", items: [["火锅", 220], ["虾", 80], ["咸菜", 30]] },
    { offset: 2, time: "08:20", source: "早餐", items: [["水煮蛋", 55], ["低脂牛奶", 200]] },
    { offset: 1, time: "12:35", source: "午餐", items: [["去皮鸡胸肉", 100], ["西兰花", 150], ["米饭", 90]] },
  ];

  return plans.map((plan, index) => ({
    id: `demo-${plan.offset}-${index}`,
    date: formatDateKey(addDays(new Date(), -plan.offset)),
    time: plan.time,
    source: plan.source,
    demo: true,
    items: plan.items.map(([name, grams]) => ({ name, grams })),
  }));
}

function hydrateReportRecord(record) {
  const items = (record.items || [])
    .map((item) => {
      const food = getFood(item.name);
      if (!food) return null;
      return { food, grams: Number(item.grams || food.baseGram) };
    })
    .filter(Boolean);
  if (!items.length) return null;

  const evaluation = evaluateMeal(items);
  const score = mealSafetyScore(evaluation, items);
  return {
    ...record,
    items,
    evaluation,
    score,
    level: scoreToLevel(score),
  };
}

function recordMeal(source, items) {
  if (!items.length) return;
  const now = new Date();
  const record = {
    id: `${now.getTime()}-${Math.round(Math.random() * 1000)}`,
    date: formatDateKey(now),
    time: new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false }).format(now),
    source,
    items: items.map((item) => ({ name: item.food.name, grams: Math.round(item.grams) })),
  };
  state.mealRecords = [...(Array.isArray(state.mealRecords) ? state.mealRecords : []), record].slice(-90);
  state.selectedReportDate = record.date;
  state.trackingFeedback = {
    ...buildLocalTrackingFeedback(getReportRecords()),
    updatedAt: new Date().toISOString(),
    source: "本地追踪",
  };
  saveState();
  renderWeekReport();
}

function mealSafetyScore(evaluation, items) {
  const totals = sumNutrients(items);
  const vegetableGrams = items
    .filter((item) => item.food.flags.includes("vegetable"))
    .reduce((sum, item) => sum + item.grams, 0);
  let score = 100;
  score -= evaluation.red.length * 20;
  score -= evaluation.yellow.length * 7;
  if (totals.salt >= 5) score -= 10;
  else if (totals.salt >= 3) score -= 4;
  if (state.profile.conditions.includes("diabetes") && totals.carbs >= 80) score -= 5;
  if (vegetableGrams < 100) score -= 4;
  return Math.max(40, Math.min(100, Math.round(score)));
}

function averageScore(records) {
  if (!records.length) return 0;
  return Math.round(records.reduce((sum, record) => sum + record.score, 0) / records.length);
}

function renderWeekBars(records, dateKeys) {
  const byDate = groupRecordsByDate(records);
  $("#weekBars").innerHTML = dateKeys
    .map((dateKey) => {
      const dayRecords = byDate.get(dateKey) || [];
      const score = averageScore(dayRecords);
      const level = score ? scoreToLevel(score) : "empty";
      return `
        <div class="week-bar ${score ? "" : "is-empty"}">
          <strong>${weekDayLabel(dateKey)}</strong>
          <span class="bar-track"><span class="bar-fill ${level}" style="width: ${score || 12}%"></span></span>
          <span>${score || "--"}</span>
        </div>
      `;
    })
    .join("");
}

function renderReportCalendar(records) {
  const byDate = groupRecordsByDate(records);
  const today = new Date();
  const todayKey = formatDateKey(today);
  const start = addDays(startOfWeek(today), -21);
  const days = Array.from({ length: 28 }, (_, index) => addDays(start, index));
  $("#calendarMonthLabel").textContent = `${formatMonthText(days[0])} - ${formatMonthText(days[days.length - 1])}`;
  $("#reportCalendar").innerHTML = `
    ${["一", "二", "三", "四", "五", "六", "日"].map((day) => `<span class="calendar-weekday">${day}</span>`).join("")}
    ${days
      .map((date) => {
        const dateKey = formatDateKey(date);
        const dayRecords = byDate.get(dateKey) || [];
        const score = averageScore(dayRecords);
        const future = dateKey > todayKey;
        const selected = dateKey === state.selectedReportDate;
        const level = score ? scoreToLevel(score) : "empty";
        return `
          <button class="calendar-day ${level} ${selected ? "is-selected" : ""} ${future ? "is-disabled" : ""}" type="button" data-report-date="${dateKey}" ${future ? "disabled" : ""}>
            <span>${date.getDate()}</span>
            <strong>${score || ""}</strong>
          </button>
        `;
      })
      .join("")}
  `;

  $$("[data-report-date]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedReportDate = button.dataset.reportDate;
      saveState();
      renderWeekReport();
    });
  });
}

function renderDayDetail(records) {
  const selectedKey = state.selectedReportDate || formatDateKey(new Date());
  const dayRecords = (groupRecordsByDate(records).get(selectedKey) || []).sort((a, b) => a.time.localeCompare(b.time));
  const title = `${formatReadableDate(selectedKey)} ${weekDayLabel(selectedKey)}`;
  if (!dayRecords.length) {
    $("#dayDetail").innerHTML = `
      <div class="day-empty">
        <strong>${title}</strong>
        <span>这天暂无饮食记录。用语音或拍照记录后，会自动出现在这里。</span>
      </div>
    `;
    return;
  }

  $("#dayDetail").innerHTML = `
    <div class="day-detail-heading">
      <strong>${title}</strong>
      <span class="small-pill">${dayRecords.length} 餐</span>
    </div>
    ${dayRecords
      .map((record) => {
        const issues = [...record.evaluation.red, ...record.evaluation.yellow];
        const foodText = record.items.map((item) => `${item.food.name} ${Math.round(item.grams)}g`).join("、");
        return `
          <article class="meal-record ${record.level}">
            <div>
              <strong>${escapeHtml(record.time)} · ${escapeHtml(record.source)}</strong>
              <span>${escapeHtml(foodText)}</span>
            </div>
            <span class="meal-score">${record.score}</span>
            <p>${escapeHtml(issues[0] || "这餐未发现明显慢病或过敏冲突。")}</p>
          </article>
        `;
      })
      .join("")}
  `;
}

function renderScoreRules() {
  const rules = [
    ["基础分", "每餐从 100 分开始。"],
    ["红色警告", "过敏冲突、高嘌呤禁忌、盐分或碳水明显越线，每条扣 20 分。"],
    ["黄色提醒", "高盐、高油、高碳、肾病谨慎等提醒，每条扣 7 分。"],
    ["个人档案", "AI 或本地规则整理出的少吃/避开食物，会加入黄色提醒；过敏和明确禁忌仍按红色处理。"],
    ["营养修正", "盐分达到 3g/5g、控糖人群碳水偏高、蔬菜不足会再扣 4-10 分。"],
    ["周安全分", "近 7 天所有已记录餐次取平均；未记录日期显示为空，不伪造分数。"],
  ];
  $("#scoreRules").innerHTML = rules
    .map(
      ([title, text]) => `
        <div class="score-rule">
          <strong>${title}</strong>
          <span>${text}</span>
        </div>
      `,
    )
    .join("");
}

function renderTrackingFeedback(records = getReportRecords()) {
  const target = $("#trackingFeedback");
  if (!target) return;
  const recent = records.slice(-21);
  if (!recent.length) {
    target.innerHTML = `
      <div class="guardian-empty">
        <strong>还没有足够记录</strong>
        <span>用语音或拍照记录几餐后，这里会看出盐分、主食、红黄提醒等趋势。</span>
      </div>
    `;
    return;
  }

  const feedback = normalizeTrackingFeedback(state.trackingFeedback) || buildLocalTrackingFeedback(recent);
  target.innerHTML = `
    <div class="tracking-summary">
      <strong>${escapeHtml(feedback.summary)}</strong>
      <span>${escapeHtml(feedback.updatedAt ? `${feedback.source || "追踪反馈"} · ${formatDateTime(feedback.updatedAt)}` : "根据最近记录自动生成")}</span>
    </div>
    ${renderTrackingSection("做得好的地方", feedback.positives, "green")}
    ${renderTrackingSection("需要留意", feedback.watch, "yellow")}
    ${renderTrackingSection("接下来这样做", feedback.nextActions, "neutral")}
    ${feedback.familyNote ? `<p class="family-note">${escapeHtml(feedback.familyNote)}</p>` : ""}
  `;
}

function renderTrackingSection(title, items, tone) {
  if (!items.length) return "";
  return `
    <div class="tracking-section ${tone}">
      <strong>${title}</strong>
      <ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
  `;
}

async function refreshTrackingFeedback(forceAi = false) {
  const button = $("#refreshTrackingButton");
  const records = getReportRecords().slice(-21);
  if (!records.length) {
    showToast("先记录几餐后再看追踪反馈");
    renderTrackingFeedback(records);
    return;
  }

  button.disabled = true;
  try {
    const result = forceAi && aiConfig.textEnabled
      ? await fetchAiJson("/tracking-feedback", {
          profile: buildDetailedProfileContext(),
          personalProfile: normalizePersonalProfile(state.profile.aiProfile || buildLocalPersonalProfile()),
          records,
        })
      : buildLocalTrackingFeedback(records);
    state.trackingFeedback = {
      ...normalizeTrackingFeedback(result),
      updatedAt: new Date().toISOString(),
      source: forceAi && aiConfig.textEnabled ? "AI 追踪" : "本地追踪",
    };
    saveState();
    renderTrackingFeedback(records);
    showToast("已更新追踪反馈");
  } catch {
    state.trackingFeedback = {
      ...buildLocalTrackingFeedback(records),
      updatedAt: new Date().toISOString(),
      source: "本地追踪",
    };
    saveState();
    renderTrackingFeedback(records);
    showToast("AI 暂时不可用，已用本地记录更新反馈");
  } finally {
    button.disabled = false;
  }
}

function buildLocalTrackingFeedback(records) {
  const recent = records.slice(-21);
  const redCount = recent.reduce((sum, record) => sum + record.evaluation.red.length, 0);
  const yellowCount = recent.reduce((sum, record) => sum + record.evaluation.yellow.length, 0);
  const highSaltCount = recent.filter((record) => sumNutrients(record.items).salt >= 3).length;
  const highCarbCount = recent.filter((record) => sumNutrients(record.items).carbs >= 65).length;
  const lowVegCount = recent.filter((record) => {
    const vegetableGrams = record.items
      .filter((item) => item.food.flags.includes("vegetable"))
      .reduce((sum, item) => sum + item.grams, 0);
    return vegetableGrams < 150;
  }).length;
  const score = averageScore(recent);
  const positives = [];
  const watch = [];
  const nextActions = [];

  if (score >= 82) positives.push("近几餐整体比较稳，安全分保持在较好水平。");
  if (!redCount) positives.push("最近记录里没有红色高风险提醒。");
  if (highSaltCount >= 2) watch.push(`最近有 ${highSaltCount} 餐盐分偏高。`);
  if (state.profile.conditions.includes("diabetes") && highCarbCount >= 2) watch.push(`最近有 ${highCarbCount} 餐主食量偏多。`);
  if (lowVegCount >= Math.ceil(recent.length / 2)) watch.push("蔬菜经常不够，容易影响饱腹感和膳食纤维。");
  if (redCount) watch.push(`最近有 ${redCount} 条红色警告，要优先复盘具体食物。`);

  if (highSaltCount >= 2) nextActions.push("接下来 2 天尽量选清蒸、水煮、少汤汁，咸菜和酱料先少碰。");
  if (state.profile.conditions.includes("diabetes") && highCarbCount >= 2) nextActions.push("主食先按半碗到一小碗，豆浆和饮品尽量选无糖。");
  if (lowVegCount >= Math.ceil(recent.length / 2)) nextActions.push("每天至少加一盘绿叶菜或西兰花，油盐少一些。");
  if (!nextActions.length) nextActions.push("继续保持记录，下一餐按“半碗主食 + 一掌心蛋白 + 一盘蔬菜”搭配。");

  return {
    summary: `最近 ${recent.length} 餐：${redCount} 条红色、${yellowCount} 条黄色，平均安全分 ${score || "--"}。`,
    positives: positives.length ? positives : ["已经开始持续记录，这是改善饮食最重要的一步。"],
    watch: watch.length ? watch : ["暂时没有明显连续风险，继续观察盐分、主食和蔬菜量。"],
    nextActions,
    familyNote: redCount || highSaltCount >= 2 ? "家人可重点提醒少盐、避开红色食物，并帮助补记漏掉的餐次。" : "家人端可继续查看周报，不需要频繁打扰长辈。",
  };
}

function normalizeTrackingFeedback(value) {
  if (!value || typeof value !== "object") return null;
  return {
    summary: String(value.summary || "").trim() || "已根据最近记录生成追踪反馈。",
    positives: stringList(value.positives, 5),
    watch: stringList(value.watch, 5),
    nextActions: stringList(value.nextActions, 5),
    familyNote: String(value.familyNote || "").trim(),
    updatedAt: value.updatedAt || "",
    source: value.source || "",
  };
}

function groupRecordsByDate(records) {
  const grouped = new Map();
  records.forEach((record) => {
    if (!grouped.has(record.date)) grouped.set(record.date, []);
    grouped.get(record.date).push(record);
  });
  return grouped;
}

function scoreToLevel(score) {
  if (score < 65) return "red";
  if (score < 82) return "yellow";
  return "green";
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  next.setDate(next.getDate() + amount);
  return next;
}

function startOfWeek(date) {
  const next = addDays(date, 0);
  const offset = (next.getDay() + 6) % 7;
  return addDays(next, -offset);
}

function weekDayLabel(dateKey) {
  const date = parseDateKey(dateKey);
  const todayKey = formatDateKey(new Date());
  if (dateKey === todayKey) return "今天";
  return new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(date);
}

function formatMonthText(date) {
  return new Intl.DateTimeFormat("zh-CN", { month: "long" }).format(date);
}

function formatReadableDate(dateKey) {
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" }).format(parseDateKey(dateKey));
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function switchMode(mode) {
  const nextMode = mode === "family" ? "family" : "elder";
  applyMode(nextMode);
  goToScreen(nextMode === "family" ? "family" : "home");
}

function applyMode(mode) {
  const nextMode = mode === "family" ? "family" : "elder";
  state.mode = nextMode;
  const shell = $(".app-shell");
  if (shell) shell.dataset.mode = nextMode;
  const eyebrow = $("#modeEyebrow");
  if (eyebrow) eyebrow.textContent = nextMode === "family" ? "家人守护面板" : "长辈膳食管家";
  const modeButton = $("#modeSwitchButton");
  const modeText = $("#modeSwitchText");
  if (modeButton && modeText) {
    const label = nextMode === "family" ? "长辈端" : "家人端";
    modeText.textContent = label;
    modeButton.setAttribute("aria-label", `切换到${label}`);
  }
}

function screenMode(screen) {
  const modes = {
    home: "elder",
    voice: "elder",
    photo: "elder",
    family: "family",
    week: "family",
    profile: "both",
  };
  return modes[screen] || "elder";
}

function goToScreen(screen, persist = true) {
  const next = $(`#screen-${screen}`) ? screen : "home";
  const mode = screenMode(next);
  if (mode !== "both" && mode !== state.mode) applyMode(mode);
  else applyMode(state.mode || "elder");
  $$(".screen").forEach((section) => {
    section.classList.toggle("is-active", section.id === `screen-${next}`);
  });
  $$(".bottom-nav button").forEach((button) => {
    const roleMatches = !button.dataset.roleNav || button.dataset.roleNav === state.mode;
    const active = roleMatches && button.dataset.screen === next;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  state.screen = next;
  if (persist) saveState();
  $("#mainContent").focus({ preventScroll: true });
}

async function toggleSpeechInput() {
  if (listening) {
    stopRecognition();
    return;
  }

  if (mediaRecorder?.state === "recording") {
    stopDialectRecording();
    return;
  }

  const profile = getDialectProfile();
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!profile.native || !SpeechRecognition) {
    await startDialectRecording(profile);
    return;
  }

  const stream = await requestMicrophoneAccess();
  if (!stream) return;
  stopMediaStream(stream);

  recognition = new SpeechRecognition();
  recognition.lang = profile.lang;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    listening = true;
    $("#micButton").classList.add("is-listening");
    $("#micButtonText").textContent = "正在听";
    updateVoiceStatus(`正在使用${profile.label}模式，请说清食物和份量。`, "ok");
  };
  recognition.onerror = (event) => {
    stopRecognition();
    const message = speechErrorMessage(event?.error);
    updateVoiceStatus(message, "warn");
    renderVoiceSystemMessage("没有完成语音识别", message);
    showToast(message);
  };
  recognition.onresult = (event) => {
    const transcript = normalizeDialectMealText(event.results[0][0].transcript);
    $("#voiceText").value = transcript;
    stopRecognition();
    updateVoiceStatus(`已识别为：${transcript}`, "ok");
    showConfirm(`您是不是想说：${transcript}`, () => analyzeVoice(true));
  };
  recognition.onend = stopRecognition;
  try {
    recognition.start();
  } catch {
    stopRecognition();
    updateVoiceStatus("语音识别启动失败，请检查麦克风权限后重试。", "warn");
  }
}

function stopRecognition() {
  listening = false;
  $("#micButton").classList.remove("is-listening");
  $("#micButtonText").textContent = "点我说话";
  if (recognition) {
    recognition.onend = null;
    try {
      recognition.stop();
    } catch {
      // Already stopped.
    }
  }
  recognition = null;
}

function getDialectProfile() {
  if (aiConfig.speechEnabled) return { label: "普通话和常见方言", lang: "zh-CN", native: false };
  return DIALECT_PROFILES["zh-CN"];
}

function renderSpeechCapability() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const profile = getDialectProfile();
  if (!isMicrophoneSecureContext()) {
    updateVoiceStatus("当前是 file:// 或非安全环境，手机浏览器通常不会开放麦克风。请用 HTTPS、小程序容器或本机 localhost 测试。", "warn");
    return;
  }

  if (aiConfig.speechEnabled) {
    updateVoiceStatus("直接点下方按钮说话。系统会自动识别普通话和常见方言，再让您确认文字。", "ok");
    return;
  }

  if (profile.native) {
    updateVoiceStatus(
      SpeechRecognition
        ? "直接点下方按钮说话。当前会尝试普通话识别，首次使用会请求麦克风权限。"
        : "当前环境还不能直接听懂语音。请直接修改识别文字，或换到小程序/手机端测试。",
      SpeechRecognition ? "ok" : "warn",
    );
    return;
  }

  updateVoiceStatus(
    aiConfig.speechEnabled
      ? `${profile.label}已接入云端方言模型。首次点击麦克风会请求权限，停止录音后转成文字。`
      : "当前还不能自动听懂方言。请直接修改识别文字，或换到小程序/手机端测试。",
    aiConfig.speechEnabled ? "ok" : "warn",
  );
}

async function requestMicrophoneAccess() {
  if (!isMicrophoneSecureContext()) {
    updateVoiceStatus("麦克风需要 HTTPS、小程序容器或 localhost。当前 file:// 页面无法稳定申请手机麦克风。", "warn");
    renderVoiceSystemMessage("需要安全环境", "请把页面部署到 HTTPS，或用小程序/移动端容器测试麦克风权限。");
    return null;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    updateVoiceStatus("当前环境不能请求麦克风权限。请直接修改识别文字，或在 HTTPS/小程序环境测试语音。", "warn");
    renderVoiceSystemMessage("麦克风权限不可用", "浏览器没有开放麦克风能力，本次不会启动语音识别。");
    return null;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return stream;
  } catch (error) {
    const denied = error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError";
    const message = denied ? "麦克风权限被拒绝，请允许麦克风后再试。" : "没有检测到可用麦克风，请检查设备后再试。";
    updateVoiceStatus(message, "warn");
    renderVoiceSystemMessage("无法使用麦克风", message);
    return null;
  }
}

function isMicrophoneSecureContext() {
  const { protocol, hostname } = window.location;
  if (protocol === "file:") return false;
  return window.isSecureContext || protocol === "https:" || hostname === "localhost" || hostname === "127.0.0.1";
}

async function checkMicrophonePermission() {
  const stream = await requestMicrophoneAccess();
  if (!stream) return;
  stopMediaStream(stream);
  updateVoiceStatus(
    aiConfig.speechEnabled
      ? "麦克风权限可用。普通话/粤语可尝试原生识别；方言录音会发送到模型代理转文字。"
      : "麦克风权限可用。当前会先尝试听懂普通话。",
    "ok",
  );
  renderVoiceSystemMessage(
    "麦克风权限正常",
    aiConfig.speechEnabled ? "现在可以直接说话，停止后系统会把语音转成文字。" : "如果没有听清，可以直接修改识别文字。",
  );
  showToast("麦克风权限可用");
}

function focusKeyboardVoiceInput(quiet = false) {
  const input = $("#voiceText");
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
  if (!quiet) {
    updateVoiceStatus("已定位到识别文字框。可以直接修改错字或补充份量。", "ok");
    showToast("可以直接修改识别文字");
  }
}

async function startDialectRecording(profile) {
  if (!window.MediaRecorder) {
    updateVoiceStatus("当前浏览器不能录音。请直接修改识别文字，或换到小程序/手机端测试。", "warn");
    renderVoiceSystemMessage("录音不可用", "此浏览器缺少 MediaRecorder 能力，无法采集方言音频。");
    focusKeyboardVoiceInput();
    return;
  }

  const stream = await requestMicrophoneAccess();
  if (!stream) return;

  mediaStream = stream;
  recordedChunks = [];
  try {
    mediaRecorder = new MediaRecorder(stream);
  } catch {
    stopMediaStream(stream);
    updateVoiceStatus("当前浏览器不支持这种录音格式，请直接修改识别文字。", "warn");
    return;
  }

  mediaRecorder.ondataavailable = (event) => {
    if (event.data?.size) recordedChunks.push(event.data);
  };
  mediaRecorder.onstop = () => handleRecordedAudio(profile);
  mediaRecorder.start();
  $("#micButton").classList.add("is-listening");
  $("#micButtonText").textContent = "录音中，再点停止";
  updateVoiceStatus(
    aiConfig.speechEnabled
      ? "录音中。再点一下停止，系统会把语音转成文字。"
      : "录音中。当前还不能自动听懂，请停止后直接修改识别文字。",
    aiConfig.speechEnabled ? "ok" : "warn",
  );
}

function stopDialectRecording() {
  if (mediaRecorder?.state === "recording") {
    mediaRecorder.stop();
  }
  $("#micButton").classList.remove("is-listening");
  $("#micButtonText").textContent = "点我说话";
}

async function handleRecordedAudio(profile) {
  const blob = new Blob(recordedChunks, { type: mediaRecorder?.mimeType || "audio/webm" });
  stopMediaStream(mediaStream);
  mediaStream = null;
  mediaRecorder = null;
  recordedChunks = [];

  if (!aiConfig.speechEnabled) {
    updateVoiceStatus("这次还没有自动听懂。请直接修改识别文字。", "warn");
    renderVoiceSystemMessage("暂时没有听懂", `已经收到您的声音，但当前还不能自动转文字。请在文字框里补充吃了什么。`);
    focusKeyboardVoiceInput(true);
    return;
  }

  try {
    const transcript = await uploadDialectAudio(blob, profile);
    $("#voiceText").value = normalizeDialectMealText(transcript);
    updateVoiceStatus(`已听成：${$("#voiceText").value}`, "ok");
    showConfirm(`您是不是想说：${$("#voiceText").value}`, () => analyzeVoice(true));
  } catch {
    updateVoiceStatus("这次没有听清，请直接修改识别文字。", "warn");
    renderVoiceSystemMessage("没有听清", "录音已完成，但没有得到可用文字。请在文字框里补充吃了什么。");
  }
}

async function uploadDialectAudio(blob, profile) {
  const audio = await blobToDataUrl(blob);
  const data = await fetchAiJson("/speech-dialect", {
    audio,
    dialect: profile.label,
    lang: profile.lang,
  });
  if (!data?.transcript) throw new Error("missing transcript");
  return data.transcript;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function stopMediaStream(stream) {
  stream?.getTracks?.().forEach((track) => track.stop());
}

function updateVoiceStatus(text, tone = "ok") {
  const node = $("#voiceCapabilityStatus");
  if (!node) return;
  node.textContent = text;
  node.classList.toggle("is-warn", tone === "warn");
  node.classList.toggle("is-ok", tone !== "warn");
}

function speechErrorMessage(error) {
  const messages = {
    "not-allowed": "麦克风权限被拒绝，请允许麦克风后再试。",
    "service-not-allowed": "当前浏览器禁止使用语音识别服务，请换到小程序或 HTTPS 环境。",
    "no-speech": "没有听到清楚语音，请靠近麦克风再说一次。",
    "audio-capture": "没有检测到可用麦克风，请检查设备。",
    "language-not-supported": "当前浏览器不支持所选方言，请改选普通话，或上线时接入专业方言识别服务。",
    network: "语音识别服务连接失败，请检查网络或改用文字输入。",
    aborted: "语音识别已取消。",
  };
  return messages[error] || "没有听清，请再说一次或改用文字输入。";
}

function renderVoiceSystemMessage(title, text) {
  $("#voiceResult").innerHTML = `
    <article class="result-card yellow">
      <div class="result-heading"><span class="status-dot" data-symbol="!" aria-label="慎">慎</span><h3>${escapeHtml(title)}</h3></div>
      <p>${escapeHtml(text)}</p>
    </article>
  `;
}

function normalizeDialectMealText(text) {
  let output = normalizeText(text);
  DIALECT_CORRECTIONS.forEach(([from, to]) => {
    output = output.replaceAll(from, to);
  });
  return output;
}

async function analyzeVoice(showModal) {
  let text = normalizeDialectMealText($("#voiceText").value);
  $("#voiceText").value = text;
  let parsed = parseMealText(text);

  if (showModal && aiConfig.textEnabled && text) {
    try {
      updateVoiceStatus("正在理解食物和份量。", "ok");
      const aiResult = await parseMealTextWithAI(text);
      const aiItems = itemsFromAiFoodItems(aiResult.items);
      if (aiResult.normalizedText) {
        text = normalizeDialectMealText(aiResult.normalizedText);
        $("#voiceText").value = text;
      }
      if (aiItems.length) {
        parsed = {
          items: aiItems,
          missing: Array.isArray(aiResult.missingPortion) ? aiResult.missingPortion.map(normalizeText).filter(Boolean) : [],
        };
        updateVoiceStatus("已看懂这顿饭，下面按健康档案做红黄绿判断。", "ok");
      }
    } catch {
      showToast("智能识别暂不可用，已用本地食物库判断");
    }
  }

  if (!parsed.items.length) {
    $("#voiceResult").innerHTML = `
      <article class="result-card yellow">
        <div class="result-heading"><span class="status-dot" data-symbol="!" aria-label="慎">慎</span><h3>没有识别到常见食物</h3></div>
        <p>可以试试说食物名和份量，例如“一碗热干面、一杯豆浆”。</p>
      </article>
    `;
    return;
  }

  currentVoiceItems = parsed.items;
  const finishVoiceAnalysis = () => {
    renderMealResult(currentVoiceItems, "#voiceResult", showModal);
    if (showModal) recordMeal("语音记餐", currentVoiceItems);
  };

  if (parsed.missing.length) {
    showConfirm(`您是不是想说：${text}。${parsed.missing.join("、")}按常见一份估算。`, () => {
      finishVoiceAnalysis();
    });
    return;
  }
  finishVoiceAnalysis();
}

async function parseMealTextWithAI(text) {
  return fetchAiJson("/meal-text", {
    text,
    dialect: getDialectProfile().label,
    profile: buildAiProfileContext(),
    knownFoods: FOOD_DB.map((food) => ({ name: food.name, aliases: food.aliases, defaultGrams: food.baseGram })),
  });
}

function parseMealText(text) {
  const items = [];
  const missing = [];
  FOOD_DB.forEach((food) => {
    const alias = food.aliases.find((item) => text.includes(item));
    if (!alias) return;
    const grams = estimateGrams(text, alias, food);
    if (!grams.explicit) missing.push(food.name);
    items.push({ food, grams: grams.value });
  });

  return { items: mergeDuplicateItems(items), missing };
}

function estimateGrams(text, alias, food) {
  const index = text.indexOf(alias);
  const snippet = text.slice(Math.max(0, index - 8), Math.min(text.length, index + alias.length + 8));
  const gramMatch = snippet.match(/(\d{2,3})\s*(克|g)/i);
  if (gramMatch) {
    return { value: Number(gramMatch[1]), explicit: true };
  }

  const patterns = [
    { re: /半(碗|杯|份|盘|个|小把)/, factor: 0.5 },
    { re: /(一|1)(碗|杯|份|盘|个|小把)/, factor: 1 },
    { re: /(两|二|2)(碗|杯|份|盘|个|小把)/, factor: 2 },
    { re: /(三|3)(碗|杯|份|盘|个|小把)/, factor: 3 },
    { re: /少量|一点/, factor: 0.5 },
  ];

  const found = patterns.find((pattern) => pattern.re.test(snippet));
  if (found) return { value: Math.round(food.baseGram * found.factor), explicit: true };
  return { value: food.baseGram, explicit: false };
}

function mergeDuplicateItems(items) {
  const merged = new Map();
  items.forEach((item) => {
    const current = merged.get(item.food.name);
    if (current) current.grams += item.grams;
    else merged.set(item.food.name, { ...item });
  });
  return Array.from(merged.values());
}

function selectMealSample(key, showModal) {
  const sample = MEAL_SAMPLES[key] || MEAL_SAMPLES.family;
  currentPhotoItems = sample.map((item) => ({ food: getFood(item.name), grams: item.grams })).filter((item) => item.food);
  $("#photoPreview").hidden = true;
  $("#mealCanvas").hidden = false;
  $("#photoEmptyState").hidden = true;
  updatePhotoStageLabel("示例餐盘");
  updatePhotoStatus("这是示例饭菜。您也可以直接拍照，上传自己的饭菜照片。", "ok");
  drawMealCanvas(currentPhotoItems);
  renderPhotoAnalysis(showModal);
}

function resetPhotoStage() {
  currentPhotoItems = [];
  $("#photoPreview").hidden = true;
  $("#mealCanvas").hidden = true;
  $("#photoEmptyState").hidden = false;
  updatePhotoStageLabel("");
  $("#detectedFoods").innerHTML = `
    <div class="detected-food">
      <div><strong>等待上传照片</strong><span>拍清楚饭菜后，这里会告诉您看到了什么。</span></div>
      <span class="food-chip yellow">等待</span>
    </div>
  `;
  $("#nutritionRings").innerHTML = "";
  $("#photoResult").innerHTML = "";
}

function handlePhotoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const imageData = String(reader.result || "");
    $("#photoPreview").src = imageData;
    $("#photoPreview").hidden = false;
    $("#mealCanvas").hidden = true;
    $("#photoEmptyState").hidden = true;
    updatePhotoStageLabel("您上传的照片");
    currentPhotoItems = [];

    try {
      const image = await loadImage(imageData);
      const check = evaluatePhotoMealConfidence(image);
      if (aiConfig.imageEnabled) {
        updatePhotoStatus("正在看这张照片，请稍等。", "ok");
        try {
          const aiResult = await recognizeMealPhoto(imageData);
          const rawConfidence = Number(aiResult?.confidence);
          const confidence = Number.isFinite(rawConfidence) ? rawConfidence : aiResult?.isFood ? 0.68 : 0;
          if (!aiResult?.isFood || confidence < 0.45) {
            renderPhotoNotRecognized({
              score: confidence || check.score,
              reasons: normalizeAiReasons(aiResult, check),
            });
            return;
          }

          const aiItems = itemsFromAiFoodItems(aiResult.items);
          if (aiItems.length) {
            currentPhotoItems = aiItems;
            updatePhotoStatus("已看清这顿饭。下面是按您的健康档案给出的提醒。", "ok");
            renderPhotoAnalysis(true);
            return;
          }

          renderPhotoNeedsConfirmation({
            score: confidence || check.score,
            reasons: [aiResult?.note || "这张像是饭菜，但还没看清具体吃了什么"],
          });
          return;
        } catch {
          showToast("现在智能识别不太稳定，先用简单方式判断");
        }
      }

      if (check.score < 0.32) {
        renderPhotoNotRecognized(check);
        return;
      }

      if (check.score < 0.48) {
        renderPhotoNotRecognized(check);
        return;
      }
      renderPhotoNeedsConfirmation(check);
    } catch {
      renderPhotoNotRecognized({ score: 0, reasons: ["图片读取失败"] });
    }
  };
  reader.readAsDataURL(file);
}

async function recognizeMealPhoto(imageData) {
  return fetchAiJson("/food-image", {
    image: imageData,
    profile: buildAiProfileContext(),
    knownFoods: FOOD_DB.map((food) => ({ name: food.name, aliases: food.aliases, defaultGrams: food.baseGram })),
  });
}

function normalizeAiReasons(aiResult, localCheck) {
  const reasons = [];
  if (Array.isArray(aiResult?.warnings)) reasons.push(...aiResult.warnings.map(normalizeText).filter(Boolean));
  if (aiResult?.note) reasons.push(aiResult.note);
  if (!reasons.length) reasons.push("这张照片不是清晰的饭菜照片");
  if (localCheck?.reasons?.length) reasons.push(...localCheck.reasons);
  return unique(reasons).slice(0, 3);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function evaluatePhotoMealConfidence(image) {
  const canvas = document.createElement("canvas");
  const size = 96;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  let colorful = 0;
  let warm = 0;
  let green = 0;
  let neutralPlate = 0;
  let darkOrBright = 0;
  let centerFoodLike = 0;
  let centerPixels = 0;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const saturation = max === 0 ? 0 : (max - min) / max;
      const brightness = max / 255;
      const isWarm = r > g * 1.05 && g >= b * 0.75 && brightness > 0.25;
      const isGreen = g > r * 1.05 && g > b * 1.05 && brightness > 0.22;
      const isNeutral = saturation < 0.18 && brightness > 0.55;
      const dx = x - size / 2;
      const dy = y - size / 2;
      const inCenter = (dx * dx) / 1600 + (dy * dy) / 1150 < 1;

      if (saturation > 0.22 && brightness > 0.18) colorful += 1;
      if (isWarm) warm += 1;
      if (isGreen) green += 1;
      if (isNeutral) neutralPlate += 1;
      if (brightness < 0.12 || brightness > 0.94) darkOrBright += 1;
      if (inCenter) {
        centerPixels += 1;
        if (isWarm || isGreen || (saturation > 0.18 && brightness > 0.18)) centerFoodLike += 1;
      }
    }
  }

  const total = size * size;
  const colorfulRatio = colorful / total;
  const foodColorRatio = (warm + green) / total;
  const plateRatio = neutralPlate / total;
  const centerRatio = centerPixels ? centerFoodLike / centerPixels : 0;
  const unusableRatio = darkOrBright / total;
  let score = 0;
  score += Math.min(colorfulRatio / 0.34, 1) * 0.25;
  score += Math.min(foodColorRatio / 0.24, 1) * 0.3;
  score += Math.min(centerRatio / 0.42, 1) * 0.3;
  score += Math.min(plateRatio / 0.38, 1) * 0.15;
  score -= Math.min(unusableRatio / 0.38, 1) * 0.2;
  score = Math.max(0, Math.min(1, score));

  const reasons = [];
  if (foodColorRatio < 0.08) reasons.push("食物常见色块不足");
  if (centerRatio < 0.22) reasons.push("画面中心不像餐盘主体");
  if (unusableRatio > 0.42) reasons.push("照片过暗、过曝或主体不清");
  if (!reasons.length) reasons.push("检测到疑似餐食色块，但无法确认具体食物");

  return { score, reasons };
}

function renderPhotoNotRecognized(check) {
  clearPhotoAnalysis();
  const reason = friendlyPhotoReason(check.reasons);
  updatePhotoStatus(`${reason}请重新拍一张完整饭菜照片。`, "warn");
  $("#detectedFoods").innerHTML = `
    <div class="detected-food">
      <div><strong>这张不像饭菜</strong><span>请对准饭菜重新拍，尽量拍清楚、拍完整。</span></div>
      <span class="food-chip red">重拍</span>
    </div>
  `;
  $("#photoResult").innerHTML = `
    <article class="result-card red">
      <div class="result-heading"><span class="status-dot" data-symbol="×" aria-label="重拍">重</span><h3>请重新上传</h3></div>
      <p>这张照片没有看清饭菜。为了避免给错提醒，本次不做饮食判断。</p>
    </article>
  `;
}

function renderPhotoNeedsConfirmation(check) {
  clearPhotoAnalysis();
  updatePhotoStatus("这张像是饭菜，但还没看清具体吃了什么。您可以用语音补充一下。", "warn");
  $("#detectedFoods").innerHTML = `
    <div class="detected-food">
      <div><strong>需要您补充一句</strong><span>比如说：“我吃了半碗米饭、一盘青菜”。</span></div>
      <span class="food-chip yellow">补充</span>
    </div>
  `;
  $("#photoResult").innerHTML = `
    <article class="result-card yellow">
      <div class="result-heading"><span class="status-dot" data-symbol="!" aria-label="慎">慎</span><h3>需要确认食物</h3></div>
      <p>这张照片还不能准确判断吃了什么。请重新拍清楚，或到“说说我吃了啥”补充食物名称。</p>
    </article>
  `;
}

function friendlyPhotoReason(reasons = []) {
  const text = reasons.join(" ");
  if (text.includes("过暗") || text.includes("过曝") || text.includes("不清")) return "照片有点模糊或光线不好。";
  if (text.includes("中心") || text.includes("主体")) return "照片里没有看清饭菜。";
  if (text.includes("色块") || text.includes("不是清晰餐食")) return "这张照片不像是饭菜。";
  return "这张照片没有看清饭菜。";
}

function clearPhotoAnalysis() {
  $("#nutritionRings").innerHTML = "";
  renderWeekReport();
}

function updatePhotoStatus(text, tone = "ok") {
  const node = $("#photoConfidenceStatus");
  if (!node) return;
  node.textContent = text;
  node.classList.toggle("is-warn", tone === "warn");
  node.classList.toggle("is-ok", tone !== "warn");
}

function updatePhotoStageLabel(text) {
  const node = $("#photoStageLabel");
  if (node) node.textContent = text;
}

function drawMealCanvas(items) {
  const canvas = $("#mealCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#eae5dd";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#f7f3ed";
  ctx.beginPath();
  ctx.ellipse(width / 2, height / 2 + 12, 270, 170, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#cbbbab";
  ctx.lineWidth = 8;
  ctx.stroke();

  const placements = [
    [96, 82, 190, 116],
    [328, 68, 210, 126],
    [174, 236, 180, 124],
    [396, 232, 186, 124],
    [76, 248, 110, 92],
  ];

  items.forEach((item, index) => {
    const [x, y, w, h] = placements[index % placements.length];
    const level = itemRiskLevel(item);
    ctx.fillStyle = item.food.color;
    roundRect(ctx, x, y, w, h, 26);
    ctx.fill();

    ctx.lineWidth = level === "red" ? 8 : level === "yellow" ? 6 : 3;
    ctx.strokeStyle = level === "red" ? "#a85858" : level === "yellow" ? "#d9bc8c" : "#84a889";
    ctx.stroke();

    ctx.fillStyle = level === "red" ? "#5e2525" : "#2c2c2c";
    ctx.font = "700 26px PingFang SC, Microsoft YaHei, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(item.food.name, x + w / 2, y + h / 2 + 8);
  });

  ctx.fillStyle = "#2c2c2c";
  ctx.font = "700 22px PingFang SC, Microsoft YaHei, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("需重点注意", 28, height - 26);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function renderPhotoAnalysis(showModal) {
  if (!currentPhotoItems.length) return;
  renderDetectedFoods(currentPhotoItems);
  renderNutritionRings(sumNutrients(currentPhotoItems));
  renderMealResult(currentPhotoItems, "#photoResult", showModal);
  if (showModal) recordMeal("拍照识别", currentPhotoItems);
  drawMealCanvasIfVisible();
  renderWeekReport();
}

function drawMealCanvasIfVisible() {
  if (!$("#mealCanvas").hidden) drawMealCanvas(currentPhotoItems);
}

function renderDetectedFoods(items) {
  $("#detectedFoods").innerHTML = items
    .map((item) => {
      const level = itemRiskLevel(item);
      const label = level === "red" ? "禁" : level === "yellow" ? "慎" : "可";
      return `
        <div class="detected-food">
          <div><strong>${item.food.name}</strong><span>约 ${Math.round(item.grams)}g</span></div>
          <span class="food-chip ${level}">${label}</span>
        </div>
      `;
    })
    .join("");
}

function renderNutritionRings(totals) {
  const targets = [
    ["热量", "kcal", totals.kcal, 650, "#967259"],
    ["蛋白质", "g", totals.protein, 25, "#84a889"],
    ["脂肪", "g", totals.fat, 22, "#d9bc8c"],
    ["碳水", "g", totals.carbs, 80, "#83634a"],
    ["盐分", "g", totals.salt, 5, "#a85858"],
    ["膳食纤维", "g", totals.fiber, 8, "#84a889"],
  ];

  $("#nutritionRings").innerHTML = targets
    .map(([label, unit, value, target, color]) => {
      const percent = Math.round((value / target) * 100);
      const degree = Math.min(percent, 140) * 3.6;
      const display = unit === "kcal" ? Math.round(value) : value.toFixed(1);
      return `
        <div class="ring" aria-label="${label} ${display}${unit}，参考 ${target}${unit}">
          <span class="ring-visual" style="--ring-color: ${color}; --ring-deg: ${degree}deg"></span>
          <strong>${display}${unit}</strong>
          <span>${label} · ${percent}%</span>
        </div>
      `;
    })
    .join("");
}

function renderMealResult(items, targetSelector, showModal) {
  if (!items.length) return;
  const evaluation = evaluateMeal(items);
  const target = $(targetSelector);
  target.innerHTML = buildResultCards(evaluation);

  if (showModal && evaluation.red.length) {
    const first = evaluation.red[0];
    openRiskModal(first);
    if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
  }

  if (showModal) {
    readMealResult(evaluation);
  }
}

function buildResultCards(evaluation) {
  const safetyLevel = evaluation.red.length ? "red" : evaluation.yellow.length ? "yellow" : "green";
  const safetyLabel = safetyLevel === "red" ? "禁" : safetyLevel === "yellow" ? "慎" : "可";
  const safetySymbol = safetyLevel === "red" ? "×" : safetyLevel === "yellow" ? "!" : "✓";
  const safetyTitle = safetyLevel === "red" ? "安全警告" : safetyLevel === "yellow" ? "安全提醒" : "这顿安全";
  const safetyItems = evaluation.red.length ? evaluation.red : evaluation.yellow.length ? evaluation.yellow : evaluation.green;

  return `
    <article class="result-card ${safetyLevel}">
      <div class="result-heading"><span class="status-dot" data-symbol="${safetySymbol}" aria-label="${safetyLabel}">${safetyLabel}</span><h3>${safetyTitle}</h3></div>
      ${listHtml(safetyItems)}
    </article>
    <article class="result-card yellow">
      <div class="result-heading"><span class="status-dot" data-symbol="!" aria-label="评价">评</span><h3>营养评价</h3></div>
      ${listHtml(evaluation.nutrition)}
    </article>
    <article class="result-card green">
      <div class="result-heading"><span class="status-dot" data-symbol="✓" aria-label="调整">调</span><h3>下一餐调整</h3></div>
      ${listHtml(evaluation.advice)}
    </article>
  `;
}

function listHtml(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function evaluateMeal(items) {
  const totals = sumNutrients(items);
  const red = [];
  const yellow = [];
  const green = [];
  const nutrition = [];
  const advice = [];
  const profile = state.profile;
  const conditions = profile.conditions;

  items.forEach((item) => {
    const allergyHits = getAllergyHits(item.food);
    if (allergyHits.length) {
      red.push(`本餐含有或疑似含有 ${item.food.name}，与过敏黑名单“${allergyHits.join("、")}”冲突。`);
    }

    if (conditions.includes("gout") && item.food.flags.includes("highPurine")) {
      red.push(`${item.food.name}属于高嘌呤食物，痛风人群不建议食用。`);
    }

    if (conditions.includes("hypertension") && item.food.flags.includes("highSalt")) {
      yellow.push(`${item.food.name}盐分偏高，下一餐需明显少盐。`);
    }

    if (conditions.includes("hyperlipidemia") && item.food.flags.includes("highFat")) {
      yellow.push(`${item.food.name}油脂偏高，高血脂人群建议少量。`);
    }

    if (conditions.includes("kidney") && (item.food.flags.includes("highSalt") || item.food.flags.includes("highPurine"))) {
      yellow.push(`${item.food.name}对肾病饮食不够稳妥，建议按医嘱控制份量。`);
    }

    if (conditions.includes("coronary") && (item.food.flags.includes("highSalt") || item.food.flags.includes("highFat"))) {
      yellow.push(`${item.food.name}对心脑血管不够清淡，建议少量并减少汤汁和肥肉。`);
    }

    if (conditions.includes("fatty_liver") && (item.food.flags.includes("highFat") || item.food.flags.includes("highCarb"))) {
      yellow.push(`${item.food.name}油脂或主食量偏高，脂肪肝人群建议控制份量。`);
    }

    if (conditions.includes("gallbladder") && item.food.flags.includes("highFat")) {
      yellow.push(`${item.food.name}油脂偏高，胆囊不舒服时建议少吃。`);
    }

    if (conditions.includes("reflux") && item.food.flags.includes("highFat")) {
      yellow.push(`${item.food.name}偏油腻，胃胀或反酸时建议少量。`);
    }
  });

  if (conditions.includes("hypertension") || conditions.includes("coronary")) {
    if (totals.salt >= 5) red.push(`本餐盐分约 ${totals.salt.toFixed(1)}g，已达到或超过建议日限 5g。`);
    else if (totals.salt >= 3) yellow.push(`本餐盐分约 ${totals.salt.toFixed(1)}g，今天剩余餐次要清淡。`);
  }

  if (conditions.includes("diabetes")) {
    if (totals.carbs >= 95) red.push(`本餐碳水约 ${Math.round(totals.carbs)}g，控糖压力较大。`);
    else if (totals.carbs >= 65) yellow.push(`本餐碳水约 ${Math.round(totals.carbs)}g，主食量建议下一餐减半。`);
  }

  if (conditions.includes("fatty_liver") && totals.fat > 30) {
    yellow.push("本餐油脂偏高，脂肪肝人群建议下一餐改清蒸或水煮。");
  }

  applyPersonalMealRules(items, red, yellow);

  if (!red.length && !yellow.length) {
    green.push("这顿未发现过敏黑名单或明显慢病冲突。");
  }

  const vegetableGrams = items
    .filter((item) => item.food.flags.includes("vegetable"))
    .reduce((sum, item) => sum + item.grams, 0);

  if (totals.protein < 18) nutrition.push("蛋白质偏少。");
  else nutrition.push(`蛋白质约 ${totals.protein.toFixed(1)}g，基本够一餐需要。`);

  if (vegetableGrams < 150) nutrition.push("蔬菜偏少。");
  else nutrition.push(`蔬菜约 ${Math.round(vegetableGrams)}g，膳食纤维更稳。`);

  if (totals.fat > 30) nutrition.push("脂肪偏高，容易增加餐后负担。");
  if (totals.fiber >= 8) nutrition.push("膳食纤维达标。");
  if (!items.some((item) => item.food.flags.includes("calcium"))) nutrition.push("钙来源偏少。");

  if (conditions.includes("constipation") && vegetableGrams < 150) {
    yellow.push("您记录了便秘，本餐蔬菜偏少，今天要补一份绿叶菜并多喝水。");
  }

  if ((conditions.includes("anemia") || conditions.includes("sarcopenia")) && totals.protein < 18) {
    yellow.push("蛋白质偏少，贫血或体力弱时这顿营养不够扎实。");
  }

  if (red.some((item) => item.includes("过敏"))) {
    advice.push("先停止食用疑似过敏食物，并保留包装或菜品信息。");
  }
  if (totals.salt >= 3) {
    advice.push("下一餐选清蒸、白灼或水煮，少放酱油、汤汁和腌制菜。");
  }
  if (conditions.includes("diabetes") && totals.carbs >= 65) {
    advice.push("下一餐主食控制在半碗，优先杂粮饭或南瓜、玉米等替换部分米面。");
  }
  if (totals.protein < 18 && !conditions.includes("kidney")) {
    const proteinChoice = firstSafe(["水煮蛋", "低脂牛奶", "去皮鸡胸肉"]);
    if (proteinChoice) advice.push(`加餐可选 ${proteinChoice}，补一点优质蛋白。`);
  }
  if (vegetableGrams < 150) {
    advice.push("下一餐加一盘绿叶菜或西兰花，油盐少一些。");
  }
  if (conditions.includes("chewing")) {
    advice.push("咀嚼或吞咽不方便时，把肉菜切小、煮软，吃饭时慢一点。");
  }
  if (!advice.length) {
    advice.push("明天午餐可选清蒸鲈鱼 100g、蒜蓉西兰花 150g、杂粮饭半碗。");
  }
  const substitute = firstSafe(["去皮鸡胸肉", "豆腐"]);
  if (substitute) advice.push(`不想吃鱼时，可用 ${substitute} 替代。`);

  return {
    red: unique(red),
    yellow: unique(yellow),
    green: unique(green),
    nutrition: unique(nutrition),
    advice: unique(advice),
  };
}

function applyPersonalMealRules(items, red, yellow) {
  const profile = normalizePersonalProfile(state.profile.aiProfile);
  if (!profile.avoidFoods.length && !profile.redlines.length) return;
  const avoidHits = [];
  items.forEach((item) => {
    profile.avoidFoods.forEach((rule) => {
      if (matchesPersonalFoodRule(item.food, rule)) avoidHits.push(`${item.food.name}（${rule}）`);
    });
  });
  unique(avoidHits)
    .slice(0, 3)
    .forEach((hit) => {
      yellow.push(`个人档案提醒需少吃或避开：${hit}。`);
    });

  if (profile.redlines.some((rule) => /过敏|禁用|禁止|绝对|立即停止/.test(rule))) {
    items.forEach((item) => {
      profile.redlines.forEach((rule) => {
        if (matchesPersonalFoodRule(item.food, rule)) red.push(`个人档案红线提醒：${item.food.name} 与“${rule}”可能冲突。`);
      });
    });
  }
}

function matchesPersonalFoodRule(food, rule) {
  const text = String(rule || "").toLowerCase();
  if (!text) return false;
  const names = [food.name, ...food.aliases].map((item) => item.toLowerCase());
  if (names.some((name) => text.includes(name) || name.includes(text))) return true;
  if ((text.includes("咸") || text.includes("高盐") || text.includes("腌") || text.includes("汤汁")) && food.flags.includes("highSalt")) return true;
  if ((text.includes("油") || text.includes("肥") || text.includes("炸") || text.includes("奶油")) && food.flags.includes("highFat")) return true;
  if ((text.includes("甜") || text.includes("糖") || text.includes("主食") || text.includes("米面") || text.includes("碳水")) && food.flags.includes("highCarb")) return true;
  if ((text.includes("嘌呤") || text.includes("内脏") || text.includes("火锅汤")) && food.flags.includes("highPurine")) return true;
  if ((text.includes("乳糖") || text.includes("牛奶")) && food.flags.includes("lactose")) return true;
  if (text.includes("花生") && food.flags.includes("peanut")) return true;
  if ((text.includes("虾") || text.includes("海鲜")) && food.flags.includes("shrimp")) return true;
  return false;
}

function sumNutrients(items) {
  const totals = { kcal: 0, protein: 0, fat: 0, carbs: 0, salt: 0, fiber: 0 };
  items.forEach((item) => {
    const ratio = item.grams / item.food.baseGram;
    Object.keys(totals).forEach((key) => {
      totals[key] += item.food.nutrients[key] * ratio;
    });
  });
  return totals;
}

function itemRiskLevel(item) {
  if (getAllergyHits(item.food).length) return "red";
  if (state.profile.conditions.includes("gout") && item.food.flags.includes("highPurine")) return "red";
  if (state.profile.conditions.includes("hypertension") && item.food.flags.includes("highSalt")) return "yellow";
  if (state.profile.conditions.includes("diabetes") && item.food.flags.includes("highCarb")) return "yellow";
  if (state.profile.conditions.includes("hyperlipidemia") && item.food.flags.includes("highFat")) return "yellow";
  if (state.profile.conditions.includes("coronary") && (item.food.flags.includes("highSalt") || item.food.flags.includes("highFat"))) return "yellow";
  if (state.profile.conditions.includes("fatty_liver") && (item.food.flags.includes("highFat") || item.food.flags.includes("highCarb"))) return "yellow";
  if (state.profile.conditions.includes("gallbladder") && item.food.flags.includes("highFat")) return "yellow";
  if (state.profile.conditions.includes("reflux") && item.food.flags.includes("highFat")) return "yellow";
  if (normalizePersonalProfile(state.profile.aiProfile).avoidFoods.some((rule) => matchesPersonalFoodRule(item.food, rule))) return "yellow";
  return "green";
}

function getAllergyHits(food) {
  const haystack = [food.name, ...food.aliases, ...food.flags].join(" ").toLowerCase();
  return state.profile.allergies.filter((item) => {
    const needle = item.toLowerCase();
    if (haystack.includes(needle)) return true;
    if (needle.includes("乳糖") && food.flags.includes("lactose")) return true;
    if (needle.includes("花生") && food.flags.includes("peanut")) return true;
    if (needle.includes("虾") && food.flags.includes("shrimp")) return true;
    return false;
  });
}

function isAllergicName(name) {
  const food = getFood(name);
  if (!food) return state.profile.allergies.some((item) => name.includes(item));
  return getAllergyHits(food).length > 0;
}

function firstSafe(names) {
  return names.find((name) => !isAllergicName(name));
}

function getFood(name) {
  return FOOD_DB.find((food) => food.name === name || food.aliases.includes(name));
}

function matchFood(name) {
  const normalized = normalizeText(name);
  if (!normalized) return null;
  const exact = getFood(normalized);
  if (exact) return exact;
  return FOOD_DB.find((food) => {
    const names = [food.name, ...food.aliases];
    return names.some((alias) => normalized.includes(alias) || alias.includes(normalized));
  });
}

function itemsFromAiFoodItems(items) {
  if (!Array.isArray(items)) return [];
  const mapped = items
    .map((item) => {
      const rawName = item?.name || item?.food || item?.label || "";
      const food = matchFood(rawName);
      if (!food) return null;
      const grams = Number(item?.grams || item?.weightGrams || item?.amountGrams || item?.estimatedGrams);
      const safeGrams = Number.isFinite(grams) && grams > 0 ? Math.max(10, Math.min(900, grams)) : food.baseGram;
      return { food, grams: safeGrams };
    })
    .filter(Boolean);
  return mergeDuplicateItems(mapped);
}

function showConfirm(text, action) {
  pendingConfirmAction = action;
  $("#confirmText").textContent = text;
  $("#confirmSheet").hidden = false;
  $("#confirmYes").focus();
}

function closeConfirm() {
  pendingConfirmAction = null;
  $("#confirmSheet").hidden = true;
}

function openRiskModal(text) {
  $("#riskModalText").textContent = text;
  $("#riskModal").hidden = false;
  $("#closeRiskModal").focus();
}

function closeRiskModal() {
  $("#riskModal").hidden = true;
}

async function readMealResult(evaluation) {
  const text = buildSpeechSummary(evaluation);
  if (!text) return;

  stopResultSpeech("", false);
  const token = ++resultSpeechToken;
  showSpeechControl("正在准备朗读");

  try {
    if (aiConfig.ttsEnabled) {
      const data = await fetchAiJson("/tts-speech", { text });
      if (token !== resultSpeechToken) return;
      await playSpeechAudio(data.audio, token);
      return;
    }
  } catch {
    if (token !== resultSpeechToken) return;
  }

  speakWithSystemVoice(text, token);
}

function buildSpeechSummary(evaluation) {
  const level = evaluation.red.length ? "red" : evaluation.yellow.length ? "yellow" : "green";
  const safety = evaluation.red[0] || evaluation.yellow[0] || evaluation.green[0] || "这顿整体安全。";
  const nutrition = evaluation.nutrition[0] || "";
  const advice = evaluation.advice[0] || "";
  const prefix = level === "red" ? "慧食红色提醒，请先停一下。" : level === "yellow" ? "慧食黄色提醒，这顿需要注意。" : "慧食提醒，这顿整体稳妥。";
  return compactSpeechText(`${prefix}${safety}营养评价：${nutrition}下一餐建议：${advice}`);
}

function compactSpeechText(text) {
  return normalizeText(text)
    .replace(/\s+/g, "")
    .replace(/。+/g, "。")
    .slice(0, 240);
}

function showSpeechControl(text) {
  const control = $("#speechControl");
  $("#speechControlText").textContent = text;
  control.hidden = false;
}

function hideSpeechControl() {
  $("#speechControl").hidden = true;
}

async function playSpeechAudio(audioDataUrl, token) {
  if (!audioDataUrl) throw new Error("missing audio");
  resultSpeechAudio = new Audio(audioDataUrl);
  resultSpeechAudio.onplay = () => {
    if (token === resultSpeechToken) showSpeechControl("AI 正在朗读结果");
  };
  resultSpeechAudio.onended = () => {
    if (token === resultSpeechToken) hideSpeechControl();
  };
  resultSpeechAudio.onerror = () => {
    if (token === resultSpeechToken) hideSpeechControl();
  };
  await resultSpeechAudio.play();
}

function speakWithSystemVoice(text, token) {
  if (!("speechSynthesis" in window)) {
    hideSpeechControl();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  resultSpeechUtterance = utterance;
  utterance.lang = "zh-CN";
  utterance.rate = 0.9;
  utterance.onstart = () => {
    if (token === resultSpeechToken) showSpeechControl("正在朗读结果");
  };
  utterance.onend = () => {
    if (token === resultSpeechToken) hideSpeechControl();
  };
  utterance.onerror = () => {
    if (token === resultSpeechToken) hideSpeechControl();
  };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function stopResultSpeech(message = "", announce = true) {
  resultSpeechToken += 1;
  if (resultSpeechAudio) {
    resultSpeechAudio.pause();
    resultSpeechAudio.currentTime = 0;
    resultSpeechAudio = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  resultSpeechUtterance = null;
  hideSpeechControl();
  if (message && announce) showToast(message);
}

function shouldShowFirstUseGuide() {
  return Number(state.guideVersionSeen || 0) < GUIDE_VERSION;
}

function maybeShowFirstUseGuide() {
  if (!shouldShowFirstUseGuide()) return;
  window.setTimeout(() => openGuideModal(), 450);
}

function openGuideModal() {
  guideStepIndex = 0;
  document.body.classList.add("guide-active");
  $("#guideModal").classList.add("guide-tour");
  $("#guideModal").hidden = false;
  renderGuideStep();
  $("#nextGuide").focus({ preventScroll: true });
}

function nextGuideStep() {
  if (guideStepIndex < GUIDE_STEPS.length - 1) {
    guideStepIndex += 1;
    renderGuideStep();
    $("#nextGuide").focus({ preventScroll: true });
    return;
  }
  closeGuideModal();
}

function closeGuideModal() {
  $("#guideModal").hidden = true;
  $("#guideModal").classList.remove("guide-tour");
  document.body.classList.remove("guide-active");
  clearGuideHighlights();
  state.guideSeen = true;
  state.guideVersionSeen = GUIDE_VERSION;
  saveState();
  renderGuideButton();
}

function renderGuideStep() {
  const step = GUIDE_STEPS[guideStepIndex] || GUIDE_STEPS[0];
  applyGuideStep(step);
  $("#guideStepNumber").textContent = String(guideStepIndex + 1);
  $("#guideStepKicker").textContent = step.kicker;
  $("#guideStepTitle").textContent = step.title;
  $("#guideStepText").textContent = step.text;
  $("#nextGuide").textContent = step.action;
  $("#guideProgress").innerHTML = GUIDE_STEPS.map((_, index) => `<span class="${index === guideStepIndex ? "is-active" : ""}"></span>`).join("");
}

function applyGuideStep(step) {
  clearGuideHighlights();
  const pointerToken = guidePointerToken;
  if (step.screen) goToScreen(step.screen, false);
  if (step.sample) selectMealSample(step.sample, false);

  window.setTimeout(() => {
    const target = step.highlight ? $(step.highlight) : null;
    if (!target || pointerToken !== guidePointerToken || $("#guideModal").hidden) return;
    target.classList.add("guide-highlight");
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      if (pointerToken === guidePointerToken && !$("#guideModal").hidden) positionGuidePointer(target);
    }, 420);
  }, 120);
}

function clearGuideHighlights() {
  guidePointerToken += 1;
  const arrow = $("#guideArrow");
  const modal = $("#guideModal");
  if (arrow) arrow.hidden = true;
  if (modal) modal.classList.remove("is-card-top");
  $$(".guide-highlight").forEach((node) => node.classList.remove("guide-highlight"));
}

function positionGuidePointer(target) {
  const arrow = $("#guideArrow");
  const modal = $("#guideModal");
  if (!arrow || !modal || !target) return;

  const rect = target.getBoundingClientRect();
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const placeBelow = rect.top < 96;
  const left = Math.max(16, Math.min(viewportWidth - 126, rect.left + 14));
  const top = placeBelow ? Math.min(viewportHeight - 90, rect.bottom + 10) : Math.max(86, rect.top - 56);

  arrow.style.left = `${left}px`;
  arrow.style.top = `${top}px`;
  arrow.classList.toggle("is-below", placeBelow);
  arrow.hidden = false;
  modal.classList.toggle("is-card-top", rect.bottom > viewportHeight * 0.52);
}

function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function normalizeText(value) {
  return String(value || "").trim();
}

function unique(items) {
  return Array.from(new Set(items.filter(Boolean)));
}

function stringList(value, limit = 8) {
  return (Array.isArray(value) ? value : [])
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, limit);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
