const STORAGE_KEY = "huishi_elder_meal_assistant_v1";

const CONDITIONS = [
  {
    id: "hypertension",
    name: "高血压",
    redline: "盐少于 5g/天",
    short: "限盐",
  },
  {
    id: "diabetes",
    name: "2型糖尿病",
    redline: "少糖，主食定量",
    short: "控糖",
  },
  {
    id: "hyperlipidemia",
    name: "高血脂",
    redline: "少油脂，少肥肉",
    short: "少油",
  },
  {
    id: "gout",
    name: "痛风",
    redline: "避开高嘌呤",
    short: "低嘌呤",
  },
  {
    id: "kidney",
    name: "慢性肾病",
    redline: "盐和蛋白质需谨慎",
    short: "护肾",
  },
  {
    id: "osteoporosis",
    name: "骨质疏松",
    redline: "注意钙和蛋白质",
    short: "补钙",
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
  screen: "home",
  voiceOn: true,
  familyGuard: true,
  selectedReportDate: "",
  mealRecords: [],
  profile: {
    age: 68,
    sex: "female",
    height: 160,
    weight: 62,
    activity: "medium",
    conditions: ["hypertension", "diabetes"],
    allergies: ["花生"],
    goals: ["glucose", "pressure"],
  },
};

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
let mediaChunks = [];

document.addEventListener("DOMContentLoaded", init);

function init() {
  renderProfileControls();
  bindEvents();
  syncProfileForm();
  selectMealSample("family", false);
  renderAll();
  renderSpeechCapability();
  analyzeVoice(false);
  goToScreen(state.screen || "home", false);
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

function bindEvents() {
  $$(".bottom-nav button").forEach((button) => {
    button.addEventListener("click", () => goToScreen(button.dataset.screen));
  });

  $$("[data-go]").forEach((button) => {
    button.addEventListener("click", () => goToScreen(button.dataset.go));
  });

  $("#voiceToggle").addEventListener("click", () => {
    state.voiceOn = !state.voiceOn;
    saveState();
    renderVoiceToggle();
    showToast(state.voiceOn ? "语音朗读已开启" : "语音朗读已关闭");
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

  $("#micButton").addEventListener("click", toggleSpeechInput);
  $("#dialectSelect").addEventListener("change", renderSpeechCapability);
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
}

function renderProfileControls() {
  $("#conditionGrid").innerHTML = CONDITIONS.map((condition) => {
    return `
      <label class="condition-tile">
        <input type="checkbox" name="condition" value="${condition.id}" />
        <span>${condition.name}<small>${condition.redline}</small></span>
      </label>
    `;
  }).join("");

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
  $$("#profileForm [name='activity']").forEach((input) => {
    input.checked = input.value === profile.activity;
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
  renderVoiceToggle();
  renderRiskBanner();
  renderTrafficSummary();
  renderMarketList();
  renderAllergies();
  renderBmi();
  renderGuard();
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

function renderVoiceToggle() {
  const button = $("#voiceToggle");
  button.classList.toggle("is-on", state.voiceOn);
  button.setAttribute("aria-pressed", String(state.voiceOn));
  button.setAttribute("aria-label", state.voiceOn ? "关闭语音朗读" : "开启语音朗读");
}

function renderRiskBanner() {
  const conditions = state.profile.conditions
    .map((id) => CONDITIONS.find((item) => item.id === id))
    .filter(Boolean);
  const allergies = state.profile.allergies;
  const banner = $("#riskBanner");

  if (!conditions.length && !allergies.length) {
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
  banner.innerHTML = `
    <strong>需注意的慢病/过敏原</strong>
    <div class="risk-tags">${[...conditionTags, ...allergyTags].join("")}</div>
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
  const suggestions = [
    { name: "冬瓜", reason: "清淡，适合少盐做汤或清炒" },
    { name: "西兰花", reason: "膳食纤维足，配鱼肉更均衡" },
    { name: "鲈鱼", reason: "蛋白质足，清蒸更稳妥" },
    { name: "番茄", reason: "做法简单，油盐容易控制" },
  ].filter((item) => !isAllergicName(item.name));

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

function renderBmi() {
  const { height, weight, age, sex, activity } = state.profile;
  const meters = height / 100;
  const bmi = meters > 0 ? weight / (meters * meters) : 0;
  const bmrBase = sex === "male" ? 10 * weight + 6.25 * height - 5 * age + 5 : 10 * weight + 6.25 * height - 5 * age - 161;
  const factor = { low: 1.2, medium: 1.38, high: 1.55 }[activity] || 1.38;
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
  $("#guardStatus").textContent = state.familyGuard ? "已开启异常饮食提醒。" : "未开启异常饮食提醒。";
  $("#shareCode").textContent = state.familyGuard ? "家人绑定码：HS-2688" : "开启后显示家人绑定码。";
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

  const alerts = state.familyGuard
    ? [
        ["红色食物", "检测到过敏或高嘌呤食物时，立即提醒家人。"],
        ["漏记提醒", "连续两餐未记录时，发送温和提醒。"],
        ["盐分趋势", "三天内多次盐分偏高，生成少盐建议。"],
      ]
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
  const last7Keys = Array.from({ length: 7 }, (_, index) => formatDateKey(addDays(new Date(), index - 6)));
  const last7Records = records.filter((record) => last7Keys.includes(record.date));
  const todayKey = formatDateKey(new Date());
  const todayRecords = records.filter((record) => record.date === todayKey);
  const redCount = last7Records.reduce((sum, record) => sum + record.evaluation.red.length, 0);
  const yellowCount = last7Records.reduce((sum, record) => sum + record.evaluation.yellow.length, 0);
  const highSaltCount = last7Records.filter((record) => sumNutrients(record.items).salt >= 3).length;
  const score = averageScore(last7Records);
  const latest = records[records.length - 1];

  $("#familyScore").textContent = score || "--";
  $("#familySyncStatus").textContent = latest ? `最近同步：${formatReadableDate(latest.date)} ${latest.time}` : "最近同步：暂无记录";
  $("#familyMetrics").innerHTML = [
    ["今日记录", `${todayRecords.length} 餐`, "green"],
    ["红色警告", `${redCount} 条`, redCount ? "red" : "green"],
    ["黄色提醒", `${yellowCount} 条`, yellowCount ? "yellow" : "green"],
    ["盐分偏高", `${highSaltCount} 次`, highSaltCount ? "yellow" : "green"],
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

  $("#guardianTimeline").innerHTML = records
    .slice(-5)
    .reverse()
    .map((record) => {
      const issue = record.evaluation.red[0] || record.evaluation.yellow[0] || "未发现明显慢病或过敏冲突。";
      const foodText = record.items.map((item) => item.food.name).join("、");
      return `
        <article class="guardian-event ${record.level}">
          <div>
            <strong>${escapeHtml(formatReadableDate(record.date))} ${escapeHtml(record.time)} · ${escapeHtml(record.source)}</strong>
            <span>${escapeHtml(foodText)}</span>
            <p>${escapeHtml(issue)}</p>
          </div>
          <span class="meal-score">${record.score}</span>
        </article>
      `;
    })
    .join("");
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

function goToScreen(screen, persist = true) {
  const next = $(`#screen-${screen}`) ? screen : "home";
  $$(".screen").forEach((section) => {
    section.classList.toggle("is-active", section.id === `screen-${next}`);
  });
  $$(".bottom-nav button").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.screen === next);
    button.setAttribute("aria-current", button.dataset.screen === next ? "page" : "false");
  });
  state.screen = next;
  if (persist) saveState();
  $("#mainContent").focus({ preventScroll: true });
}

async function toggleSpeechInput() {
  if (listening) {
    stopAiRecording();
    return;
  }

  const micReady = await requestMicrophoneAccess();
  if (!micReady) return;

  const profile = getDialectProfile();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaChunks = [];
    mediaRecorder = new MediaRecorder(stream, { mimeType: pickAudioMimeType() });
    mediaRecorder.ondataavailable = (event) => {
      if (event.data?.size) mediaChunks.push(event.data);
    };
    mediaRecorder.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      await transcribeRecording(profile);
    };
    mediaRecorder.start();
    listening = true;
    $("#micButton").classList.add("is-listening");
    $("#micButtonText").textContent = "点击结束";
    updateVoiceStatus(`正在录音，结束后用 AI 语音模型识别${profile.label}饮食内容。`, "ok");
  } catch (error) {
    stopAiRecording();
    updateVoiceStatus("录音启动失败，请检查浏览器麦克风权限。", "warn");
    renderVoiceSystemMessage("无法开始录音", error.message || "请允许麦克风后再试。");
  }
}

function stopRecognition() {
  stopAiRecording();
}

function stopAiRecording() {
  listening = false;
  $("#micButton").classList.remove("is-listening");
  $("#micButtonText").textContent = "按住说话";
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  mediaRecorder = null;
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

function pickAudioMimeType() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/wav"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

async function transcribeRecording(profile) {
  if (!mediaChunks.length) {
    updateVoiceStatus("没有录到有效声音，请再试一次。", "warn");
    return;
  }

  updateVoiceStatus("正在调用 AI 语音模型识别，请稍候。", "ok");
  try {
    const blob = new Blob(mediaChunks, { type: mediaChunks[0].type || "audio/webm" });
    const payload = {
      dialect: profile.label,
      audio: {
        mime: blob.type || "audio/webm",
        filename: `speech.${audioExtension(blob.type)}`,
        data: await blobToBase64(blob),
      },
    };
    const result = await postJson("/api/transcribe", payload);
    const transcript = normalizeDialectMealText(result.text);
    if (!transcript) throw new Error("AI 没有返回文字。");
    $("#voiceText").value = transcript;
    updateVoiceStatus(`AI 已识别为：${transcript}`, "ok");
    showConfirm(`您是不是想说：${transcript}`, () => analyzeVoice(true));
  } catch (error) {
    updateVoiceStatus(`AI 语音识别失败：${error.message}`, "warn");
    renderVoiceSystemMessage("AI 语音识别失败", "请确认 server.js 已启动，并且 OPENAI_API_KEY 可用；也可以先用文字输入。");
  } finally {
    mediaChunks = [];
  }
}

function audioExtension(mime) {
  if (mime.includes("mp4")) return "mp4";
  if (mime.includes("wav")) return "wav";
  return "webm";
}

function getDialectProfile() {
  return DIALECT_PROFILES[$("#dialectSelect").value] || DIALECT_PROFILES["zh-CN"];
}

function renderSpeechCapability() {
  const profile = getDialectProfile();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    updateVoiceStatus("当前浏览器不能录音；文字输入和样例判断仍可用。", "warn");
    return;
  }

  updateVoiceStatus(`${profile.label}将通过本地服务调用 AI 语音模型识别。首次点击麦克风时，浏览器会请求权限。`, "ok");
}

async function requestMicrophoneAccess() {
  if (!navigator.mediaDevices?.getUserMedia) {
    updateVoiceStatus("当前环境不能请求麦克风权限。请使用文字输入，或在 HTTPS/小程序环境测试语音。", "warn");
    renderVoiceSystemMessage("麦克风权限不可用", "浏览器没有开放麦克风能力，本次不会启动语音识别。");
    return false;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return true;
  } catch (error) {
    const denied = error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError";
    const message = denied ? "麦克风权限被拒绝，请允许麦克风后再试。" : "没有检测到可用麦克风，请检查设备后再试。";
    updateVoiceStatus(message, "warn");
    renderVoiceSystemMessage("无法使用麦克风", message);
    return false;
  }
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

function analyzeVoice(showModal) {
  const text = normalizeDialectMealText($("#voiceText").value);
  $("#voiceText").value = text;
  const parsed = parseMealText(text);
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
  updatePhotoStatus("正在使用内置餐盘样例演示完整识别流程。真实上传照片会先做置信度检查。", "ok");
  drawMealCanvas(currentPhotoItems);
  renderPhotoAnalysis(showModal);
}

function handlePhotoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    $("#photoPreview").src = reader.result;
    $("#photoPreview").hidden = false;
    $("#mealCanvas").hidden = true;
    currentPhotoItems = [];

    try {
      updatePhotoStatus("正在调用 AI 食物识别，请稍候。", "ok");
      const image = await loadImage(reader.result);
      const check = evaluatePhotoMealConfidence(image);
      if (check.score < 0.48) {
        renderPhotoNotRecognized(check);
        return;
      }

      const result = await recognizeFoodPhoto(reader.result);
      currentPhotoItems = normalizeAiFoodItems(result.items);
      if (!currentPhotoItems.length) {
        renderPhotoNeedsConfirmation({
          score: result.confidence || check.score,
          reasons: [result.summary || "AI 没有识别到可用食物项"],
        });
        return;
      }
      updatePhotoStatus(`AI 识别完成：${result.summary || `共 ${currentPhotoItems.length} 项食物`}。`, "ok");
      renderPhotoAnalysis(true);
    } catch (error) {
      updatePhotoStatus(`AI 食物识别失败：${error.message}`, "warn");
      renderPhotoNeedsConfirmation({ score: 0.5, reasons: ["请确认 server.js 已启动，并且 OPENAI_API_KEY 可用"] });
    }
  };
  reader.readAsDataURL(file);
}

async function recognizeFoodPhoto(dataUrl) {
  const [header, data] = dataUrl.split(",");
  const mime = header.match(/^data:(.*?);base64$/)?.[1] || "image/jpeg";
  return postJson("/api/food-vision", {
    image: { mime, data },
    knownFoods: FOOD_DB.map((food) => ({
      name: food.name,
      aliases: food.aliases,
    })),
  });
}

function normalizeAiFoodItems(items) {
  return (items || [])
    .map((item) => {
      const food = getFood(item.matchedName) || getFood(item.rawName) || createEstimatedFood(item.rawName || item.matchedName);
      if (!food) return null;
      return { food, grams: Math.max(20, Math.min(900, Math.round(Number(item.grams) || food.baseGram))) };
    })
    .filter(Boolean);
}

function createEstimatedFood(name) {
  const cleanName = normalizeText(name);
  if (!cleanName) return null;
  return {
    name: cleanName,
    aliases: [cleanName],
    baseGram: 100,
    unit: "份",
    color: "#c9b79a",
    nutrients: estimateNutrientsByName(cleanName),
    flags: estimateFlagsByName(cleanName),
  };
}

function estimateNutrientsByName(name) {
  const flags = estimateFlagsByName(name);
  if (flags.includes("vegetable")) return { kcal: 45, protein: 3, fat: 1.5, carbs: 7, salt: 0.5, fiber: 3.5 };
  if (flags.includes("highFat")) return { kcal: 360, protein: 15, fat: 28, carbs: 8, salt: 1.4, fiber: 0.5 };
  if (flags.includes("highCarb")) return { kcal: 180, protein: 4, fat: 1, carbs: 40, salt: 0.2, fiber: 1.2 };
  if (flags.includes("protein")) return { kcal: 150, protein: 18, fat: 7, carbs: 2, salt: 0.7, fiber: 0 };
  return { kcal: 150, protein: 7, fat: 6, carbs: 16, salt: 0.8, fiber: 1.5 };
}

function estimateFlagsByName(name) {
  const flags = [];
  if (/菜|青|瓜|豆角|西兰花|番茄|菠菜|生菜|蘑菇|菌/.test(name)) flags.push("vegetable");
  if (/饭|面|粉|粥|馒头|包子|饺|饼|土豆|红薯|玉米/.test(name)) flags.push("highCarb");
  if (/肉|鱼|虾|蛋|鸡|鸭|牛|羊|豆腐/.test(name)) flags.push("protein");
  if (/五花|肥|炸|煎|烧肉|扣肉|培根/.test(name)) flags.push("highFat");
  if (/咸|腌|酱|卤|火锅|泡菜|榨菜|咸菜/.test(name)) flags.push("highSalt");
  if (/虾|蟹|贝|海鲜|动物内脏|猪肝/.test(name)) flags.push("highPurine");
  if (/虾/.test(name)) flags.push("shrimp");
  if (/花生/.test(name)) flags.push("peanut");
  if (/奶|牛乳|酸奶|芝士/.test(name)) flags.push("lactose");
  return unique(flags);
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
  updatePhotoStatus(`餐盘置信度 ${(check.score * 100).toFixed(0)}%，未达到判断阈值。${check.reasons.join("；")}。`, "warn");
  $("#detectedFoods").innerHTML = `
    <div class="detected-food">
      <div><strong>未识别到可信餐食</strong><span>请重新拍摄完整餐盘，或改用语音说明食物。</span></div>
      <span class="food-chip red">不判断</span>
    </div>
  `;
  $("#photoResult").innerHTML = `
    <article class="result-card red">
      <div class="result-heading"><span class="status-dot" data-symbol="×" aria-label="禁">禁</span><h3>已停止自动判断</h3></div>
      <p>这张照片可能不是餐食或主体不清。为了避免误报慢病/过敏风险，本次不生成营养建议。</p>
    </article>
  `;
}

function renderPhotoNeedsConfirmation(check) {
  clearPhotoAnalysis();
  updatePhotoStatus(`餐盘置信度 ${(check.score * 100).toFixed(0)}%。疑似餐食，但本地原型不能确认具体菜名。`, "warn");
  $("#detectedFoods").innerHTML = `
    <div class="detected-food">
      <div><strong>疑似餐食，待确认</strong><span>${escapeHtml(check.reasons.join("；"))}。</span></div>
      <span class="food-chip yellow">待确认</span>
    </div>
  `;
  $("#photoResult").innerHTML = `
    <article class="result-card yellow">
      <div class="result-heading"><span class="status-dot" data-symbol="!" aria-label="慎">慎</span><h3>需要确认食物</h3></div>
      <p>为了提高精准度，上传真实照片不会再套用默认菜品。请用语音补充“我吃了什么”，或接入真实 AI 食物识别后再输出慢病建议。</p>
    </article>
  `;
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
    speak(`请注意。${first}`);
    if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
  } else if (showModal) {
    const line = evaluation.yellow[0] || evaluation.green[0] || "这顿整体安全。";
    speak(line);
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

  items.forEach((item) => {
    const allergyHits = getAllergyHits(item.food);
    if (allergyHits.length) {
      red.push(`本餐含有或疑似含有 ${item.food.name}，与过敏黑名单“${allergyHits.join("、")}”冲突。`);
    }

    if (profile.conditions.includes("gout") && item.food.flags.includes("highPurine")) {
      red.push(`${item.food.name}属于高嘌呤食物，痛风人群不建议食用。`);
    }

    if (profile.conditions.includes("hypertension") && item.food.flags.includes("highSalt")) {
      yellow.push(`${item.food.name}盐分偏高，下一餐需明显少盐。`);
    }

    if (profile.conditions.includes("hyperlipidemia") && item.food.flags.includes("highFat")) {
      yellow.push(`${item.food.name}油脂偏高，高血脂人群建议少量。`);
    }

    if (profile.conditions.includes("kidney") && (item.food.flags.includes("highSalt") || item.food.flags.includes("highPurine"))) {
      yellow.push(`${item.food.name}对肾病饮食不够稳妥，建议按医嘱控制份量。`);
    }
  });

  if (profile.conditions.includes("hypertension")) {
    if (totals.salt >= 5) red.push(`本餐盐分约 ${totals.salt.toFixed(1)}g，已达到或超过高血压建议日限 5g。`);
    else if (totals.salt >= 3) yellow.push(`本餐盐分约 ${totals.salt.toFixed(1)}g，今天剩余餐次要清淡。`);
  }

  if (profile.conditions.includes("diabetes")) {
    if (totals.carbs >= 95) red.push(`本餐碳水约 ${Math.round(totals.carbs)}g，控糖压力较大。`);
    else if (totals.carbs >= 65) yellow.push(`本餐碳水约 ${Math.round(totals.carbs)}g，主食量建议下一餐减半。`);
  }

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

  if (red.some((item) => item.includes("过敏"))) {
    advice.push("先停止食用疑似过敏食物，并保留包装或菜品信息。");
  }
  if (totals.salt >= 3) {
    advice.push("下一餐选清蒸、白灼或水煮，少放酱油、汤汁和腌制菜。");
  }
  if (profile.conditions.includes("diabetes") && totals.carbs >= 65) {
    advice.push("下一餐主食控制在半碗，优先杂粮饭或南瓜、玉米等替换部分米面。");
  }
  if (totals.protein < 18 && !profile.conditions.includes("kidney")) {
    const proteinChoice = firstSafe(["水煮蛋", "低脂牛奶", "去皮鸡胸肉"]);
    if (proteinChoice) advice.push(`加餐可选 ${proteinChoice}，补一点优质蛋白。`);
  }
  if (vegetableGrams < 150) {
    advice.push("下一餐加一盘绿叶菜或西兰花，油盐少一些。");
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

function speak(text) {
  if (!state.voiceOn || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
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

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `请求失败：${response.status}`);
  return data;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error || new Error("文件读取失败"));
    reader.readAsDataURL(blob);
  });
}

function normalizeText(value) {
  return String(value || "").trim();
}

function unique(items) {
  return Array.from(new Set(items.filter(Boolean)));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
