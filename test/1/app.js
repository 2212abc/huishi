const diseaseRules = {
  "高血压": "限盐小于5克/天，少吃腌制品、浓汤、重口味面食。",
  "2型糖尿病": "控制精制碳水和含糖饮料，每餐主食建议定量。",
  "高血脂": "少吃肥肉、动物油和油炸食品，优先鱼、豆制品、蔬菜。",
  "痛风": "避开动物内脏、浓肉汤、啤酒和高嘌呤海鲜。",
  "慢性肾病": "控制盐分和蛋白总量，少吃高钾高磷加工食品。",
  "骨质疏松": "保证钙和优质蛋白，少喝浓茶和含糖饮料。"
};

const foodDb = {
  "热干面": { grams: 150, calories: 520, protein: 16, fat: 18, carbs: 74, salt: 3.2, fiber: 4, risk: "warning", note: "面食和调料偏多，建议下一餐减盐并补蔬菜。" },
  "豆浆": { grams: 250, calories: 90, protein: 8, fat: 4, carbs: 7, salt: 0.2, fiber: 1, risk: "success", note: "无糖豆浆适合补充植物蛋白。" },
  "动物内脏": { grams: 80, calories: 180, protein: 18, fat: 8, carbs: 2, salt: 0.8, fiber: 0, risk: "danger", disease: "痛风", note: "痛风人群不建议食用动物内脏。" },
  "红烧肉": { grams: 90, calories: 360, protein: 14, fat: 30, carbs: 8, salt: 1.4, fiber: 0, risk: "warning", note: "脂肪偏高，建议少量并搭配蔬菜。" },
  "花生": { grams: 25, calories: 150, protein: 6, fat: 12, carbs: 4, salt: 0.2, fiber: 2, risk: "danger", allergen: true, note: "与过敏黑名单冲突。" },
  "虾": { grams: 80, calories: 88, protein: 18, fat: 1, carbs: 1, salt: 0.7, fiber: 0, risk: "danger", allergen: true, note: "与过敏黑名单冲突。" },
  "米饭": { grams: 120, calories: 140, protein: 3, fat: 0, carbs: 32, salt: 0, fiber: 1, risk: "success", note: "主食适量即可。" },
  "青菜": { grams: 150, calories: 45, protein: 3, fat: 1, carbs: 7, salt: 0.3, fiber: 4, risk: "success", note: "膳食纤维较好。" },
  "豆腐": { grams: 100, calories: 95, protein: 9, fat: 5, carbs: 3, salt: 0.4, fiber: 1, risk: "success", note: "适合补充蛋白质。" },
  "鸡蛋": { grams: 55, calories: 78, protein: 7, fat: 5, carbs: 1, salt: 0.2, fiber: 0, risk: "success", note: "优质蛋白，可作为加餐。" },
  "牛奶": { grams: 250, calories: 135, protein: 8, fat: 7, carbs: 12, salt: 0.3, fiber: 0, risk: "success", note: "低脂无糖更适合日常补钙。" },
  "白粥": { grams: 250, calories: 115, protein: 3, fat: 0, carbs: 25, salt: 0.1, fiber: 0, risk: "warning", note: "升糖较快，糖尿病人群建议搭配蛋白质和蔬菜。" },
  "咸菜": { grams: 30, calories: 18, protein: 1, fat: 0, carbs: 3, salt: 2.4, fiber: 1, risk: "warning", note: "盐分很高，高血压人群应少吃。" },
  "清蒸鱼": { grams: 120, calories: 150, protein: 23, fat: 6, carbs: 1, salt: 0.7, fiber: 0, risk: "success", note: "优质蛋白，适合多数慢病人群。" },
  "西兰花": { grams: 150, calories: 52, protein: 5, fat: 1, carbs: 8, salt: 0.2, fiber: 5, risk: "success", note: "纤维和微量营养素较好。" }
};

const state = {
  activity: "很少走动",
  diseases: JSON.parse(localStorage.getItem("huishiDiseases") || '["高血压","2型糖尿病"]'),
  diary: JSON.parse(localStorage.getItem("huishiDiary") || "[]"),
  riskCount: Number(localStorage.getItem("huishiRiskCount") || 0),
  saltCount: Number(localStorage.getItem("huishiSaltCount") || 0),
  safeCount: Number(localStorage.getItem("huishiSafeCount") || 0),
  detectedFoods: [],
  photoFile: null,
  selectedLang: "zh-CN"
};

const $ = (id) => document.getElementById(id);
const VISION_MODEL_NAME = "Food Analyzer";
const ASR_MODEL_NAME = "Qwen3-ASR";
const modelConfig = {
  vision: localStorage.getItem("huishiVisionEndpoint") || "http://127.0.0.1:9000/food-analyzer",
  voice: localStorage.getItem("huishiVoiceEndpoint") || "http://127.0.0.1:9000/qwen3-asr"
};

function init() {
  $("visionEndpoint").value = modelConfig.vision;
  $("voiceEndpoint").value = modelConfig.voice;
  renderDiseaseList();
  wireTabs();
  wireProfile();
  wirePhoto();
  wireVoice();
  wireFamily();
  wireModelConfig();
  updateGuardSummary();
  updateModelStatus();
  updateWeekly();
  setDetectedFoods(demoFoods(), "本地估算");
  renderMealAnalysis(state.detectedFoods, false, "照片分析");
}

function renderDiseaseList() {
  const box = $("diseaseList");
  box.innerHTML = Object.keys(diseaseRules).map((name) => `
    <label class="disease-card">
      <input type="checkbox" value="${name}" ${state.diseases.includes(name) ? "checked" : ""} />
      <span>${name}</span>
    </label>
  `).join("");

  box.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      state.diseases = [...box.querySelectorAll("input:checked")].map((item) => item.value);
      localStorage.setItem("huishiDiseases", JSON.stringify(state.diseases));
      updateGuardSummary();
    });
  });
}

function wireTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab, .view").forEach((item) => item.classList.remove("is-active"));
      tab.classList.add("is-active");
      $(tab.dataset.view).classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function wireProfile() {
  document.querySelectorAll("#activityChoices .choice").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#activityChoices .choice").forEach((item) => item.classList.remove("is-selected"));
      button.classList.add("is-selected");
      state.activity = button.dataset.value;
    });
  });

  $("profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const height = Number($("height").value) / 100;
    const weight = Number($("weight").value);
    const bmi = weight / (height * height);
    const bmr = Math.round(10 * weight + 6.25 * Number($("height").value) - 5 * Number($("age").value) - ($("gender").value === "男" ? -5 : 161));
    const score = Math.max(60, Math.min(96, Math.round(95 - Math.abs(bmi - 23) * 2 - state.diseases.length * 2)));
    $("healthScore").textContent = score;
    $("profileResult").innerHTML = `<span>基础建议</span><strong>BMI ${bmi.toFixed(1)}，基础代谢约 ${bmr} 千卡/天。优先控盐、控糖并避开过敏食物。</strong>`;
    updateGuardSummary();
    speak("健康档案已保存。");
  });

  $("assistBtn").addEventListener("click", () => {
    $("bindCode").classList.remove("hidden");
    $("familyStatus").textContent = "协助码已生成，家人可远程查看高风险提醒。";
  });

  $("allergies").addEventListener("input", updateGuardSummary);
}

function wireModelConfig() {
  $("saveModelBtn").addEventListener("click", () => {
    modelConfig.vision = $("visionEndpoint").value.trim();
    modelConfig.voice = $("voiceEndpoint").value.trim();
    localStorage.setItem("huishiVisionEndpoint", modelConfig.vision);
    localStorage.setItem("huishiVoiceEndpoint", modelConfig.voice);
    updateModelStatus();
  });
}

function updateModelStatus() {
  const vision = modelConfig.vision ? `${VISION_MODEL_NAME} 已接入` : `${VISION_MODEL_NAME} 未配置`;
  const voice = modelConfig.voice ? `${ASR_MODEL_NAME} 已接入` : `${ASR_MODEL_NAME} 未配置`;
  $("modelStatus").textContent = `${vision} / ${voice}`;
}

function getAllergies() {
  return $("allergies").value.split(/[,，、\s]+/).map((item) => item.trim()).filter(Boolean);
}

function updateGuardSummary() {
  const diseases = state.diseases.length ? state.diseases.join("、") : "暂无慢病";
  const allergies = getAllergies();
  $("guardSummary").textContent = `${diseases}；避开 ${allergies.length ? allergies.join("、") : "暂无过敏食物"}`;
}

function wirePhoto() {
  $("photoInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    state.photoFile = file;
    $("mealPreview").src = URL.createObjectURL(file);
    $("mealPreview").style.display = "block";
    $("demoPlate").style.display = "none";
    $("visionBadge").textContent = `${VISION_MODEL_NAME} 待识别`;
  });

  $("demoPhotoBtn").addEventListener("click", () => {
    state.photoFile = null;
    $("mealPreview").style.display = "none";
    $("demoPlate").style.display = "block";
    setDetectedFoods(demoFoods(), "本地估算");
    renderMealAnalysis(state.detectedFoods, false, "照片分析");
  });

  $("analyzePhotoBtn").addEventListener("click", analyzePhoto);
  $("applyCorrectionBtn").addEventListener("click", () => {
    const corrected = foodsFromText($("foodCorrection").value);
    if (!corrected.length) return;
    setDetectedFoods(corrected, "人工校正");
    renderMealAnalysis(corrected, true, "照片校正");
  });
}

async function analyzePhoto() {
  $("visionBadge").textContent = `${VISION_MODEL_NAME} 识别中`;
  let foods = [];
  let source = "本地估算";

  if (modelConfig.vision && state.photoFile) {
    try {
      foods = await callVisionModel(state.photoFile);
      source = VISION_MODEL_NAME;
    } catch (error) {
      console.warn(`${VISION_MODEL_NAME} failed, using local fallback.`, error);
      foods = inferFoodsFromFilename(state.photoFile.name);
      source = `${VISION_MODEL_NAME} 失败，已兜底`;
    }
  } else if (state.photoFile) {
    foods = inferFoodsFromFilename(state.photoFile.name);
  } else {
    foods = demoFoods();
  }

  if (!foods.length) foods = demoFoods();
  setDetectedFoods(foods, source);
  renderMealAnalysis(foods, true, "照片分析");
}

async function callVisionModel(file) {
  const form = new FormData();
  form.append("image", file);
  form.append("model", VISION_MODEL_NAME);
  form.append("profile", JSON.stringify({ diseases: state.diseases, allergies: getAllergies() }));
  const response = await fetch(modelConfig.vision, { method: "POST", body: form });
  if (!response.ok) throw new Error(`vision ${response.status}`);
  const data = await response.json();
  return normalizeFoods(data);
}

function normalizeFoods(data) {
  const raw = Array.isArray(data) ? data : data.foods || data.items || data.result?.foods || [];
  return raw.map((item) => {
    if (typeof item === "string") return foodItem(item, 0.72);
    return foodItem(item.name || item.food || item.label, item.confidence || item.score || 0.82, item.grams);
  }).filter((item) => item.name);
}

function inferFoodsFromFilename(name) {
  const lowerName = decodeURIComponent(name || "").toLowerCase();
  return Object.keys(foodDb)
    .filter((food) => lowerName.includes(food.toLowerCase()))
    .map((food) => foodItem(food, 0.68));
}

function demoFoods() {
  return ["米饭", "青菜", "红烧肉", "豆腐", "花生"].map((food) => foodItem(food, food === "花生" ? 0.91 : 0.84));
}

function foodsFromText(text) {
  const tokens = text.split(/[,，、\s]+/).map((item) => item.trim()).filter(Boolean);
  const matched = [];
  tokens.forEach((token) => {
    const exact = Object.keys(foodDb).find((food) => token.includes(food) || food.includes(token));
    matched.push(foodItem(exact || token, exact ? 0.9 : 0.55));
  });
  return matched;
}

function foodItem(name, confidence, grams) {
  const base = foodDb[name] || { grams: grams || 100, calories: 160, protein: 5, fat: 6, carbs: 18, salt: 0.6, fiber: 1, risk: "warning", note: "数据库暂无精确条目，建议人工确认食物和份量。" };
  return { name, confidence, ...base, grams: grams || base.grams };
}

function setDetectedFoods(foods, source) {
  state.detectedFoods = foods;
  $("visionBadge").textContent = source;
  $("detectedFoods").innerHTML = foods.map((item) => `
    <button class="food-tag ${riskForFood(item).level}" type="button" data-food="${item.name}">
      ${item.name}<span>${Math.round((item.confidence || 0.7) * 100)}%</span>
    </button>
  `).join("");
  $("foodCorrection").value = foods.map((item) => item.name).join("、");
}

function riskForFood(item) {
  const allergies = getAllergies();
  const allergyHit = allergies.some((allergy) => item.name.includes(allergy) || allergy.includes(item.name));
  const diseaseHit = item.disease && state.diseases.includes(item.disease);
  const highSalt = item.salt >= 2 && state.diseases.includes("高血压");
  if (allergyHit || diseaseHit || item.allergen) return { level: "danger", reason: item.note };
  if (item.risk === "warning" || highSalt) return { level: "warning", reason: item.note };
  return { level: "success", reason: item.note };
}

function renderMealAnalysis(foods, shouldRecord, type) {
  const totals = foods.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.protein,
    fat: sum.fat + item.fat,
    carbs: sum.carbs + item.carbs,
    salt: sum.salt + item.salt,
    fiber: sum.fiber + item.fiber
  }), { calories: 0, protein: 0, fat: 0, carbs: 0, salt: 0, fiber: 0 });

  const risks = foods.map((item) => ({ item, ...riskForFood(item) }));
  const level = risks.some((risk) => risk.level === "danger") ? "danger" : risks.some((risk) => risk.level === "warning") ? "warning" : "success";
  const warnings = risks.filter((risk) => risk.level !== "success");
  const safeNotes = risks.filter((risk) => risk.level === "success").map((risk) => `${risk.item.name}：${risk.reason}`);

  $("nutritionList").innerHTML = [
    ["热量", `${Math.round(totals.calories)} 千卡`],
    ["蛋白质", `${Math.round(totals.protein)} g`],
    ["脂肪", `${Math.round(totals.fat)} g`],
    ["碳水", `${Math.round(totals.carbs)} g`],
    ["盐分", `${totals.salt.toFixed(1)} g`],
    ["膳食纤维", `${Math.round(totals.fiber)} g`]
  ].map(([label, value]) => `<article><span>${label}</span><strong>${value}</strong></article>`).join("");

  $("photoResult").innerHTML = `
    <article class="analysis-card ${level}">
      <span>安全判断</span>
      <strong>${labelForLevel(level)}</strong>
      <ul>${(warnings.length ? warnings : risks).map((risk) => `<li>${risk.item.name}：${risk.reason}</li>`).join("")}</ul>
    </article>
    <article class="analysis-card warning">
      <span>营养评价</span>
      <strong>${totals.salt > 5 ? "盐分超标" : "结构可控"}</strong>
      <ul>
        <li>本餐约 ${Math.round(totals.calories)} 千卡，盐分 ${totals.salt.toFixed(1)} 克。</li>
        <li>${totals.fiber < 6 ? "蔬菜和膳食纤维偏少。" : "膳食纤维基本达标。"}</li>
      </ul>
    </article>
    <article class="analysis-card success">
      <span>下一餐</span>
      <strong>自动调整</strong>
      <ul>
        <li>${totals.salt > 3 ? "下一餐选择清蒸、水煮，避免汤面和咸菜。" : "保持少油少盐。"}</li>
        <li>${safeNotes[0] || "补充一份深色蔬菜和优质蛋白。"}</li>
      </ul>
    </article>
  `;

  if (!shouldRecord) return;
  updateStats(level);
  addDiary(type, foods.map((item) => item.name).join("、"), level);
  updateWeekly();
  const spoken = warnings[0] ? `${warnings[0].item.name}，${warnings[0].reason}` : "这顿饭整体可控。";
  if (level === "danger") openRisk(spoken);
  speak(spoken);
}

function wireVoice() {
  $("micBtn").addEventListener("click", startVoiceCapture);
  document.querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".pill").forEach((item) => item.classList.remove("is-selected"));
      pill.classList.add("is-selected");
      state.selectedLang = pill.dataset.lang;
    });
  });
  $("analyzeVoiceBtn").addEventListener("click", showConfirm);
  $("confirmYes").addEventListener("click", () => {
    $("confirmBox").classList.add("hidden");
    analyzeMealText($("mealText").value);
  });
  $("confirmNo").addEventListener("click", () => $("confirmBox").classList.add("hidden"));
  $("closeRiskModal").addEventListener("click", () => $("riskModal").classList.add("hidden"));
}

async function startVoiceCapture() {
  $("micLabel").textContent = `${ASR_MODEL_NAME} 聆听中`;
  if (modelConfig.voice && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
    try {
      const text = await recordAndTranscribe();
      $("mealText").value = text || $("mealText").value;
      showConfirm();
      return;
    } catch (error) {
      console.warn(`${ASR_MODEL_NAME} failed, using browser recognition.`, error);
    }
  }
  startBrowserSpeech();
}

async function recordAndTranscribe() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.ondataavailable = (event) => chunks.push(event.data);
  recorder.start();
  await new Promise((resolve) => setTimeout(resolve, 4200));
  recorder.stop();
  await new Promise((resolve) => recorder.onstop = resolve);
  stream.getTracks().forEach((track) => track.stop());
  const audio = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
  const form = new FormData();
  form.append("audio", audio, "meal.webm");
  form.append("model", ASR_MODEL_NAME);
  form.append("lang", state.selectedLang);
  const response = await fetch(modelConfig.voice, { method: "POST", body: form });
  if (!response.ok) throw new Error(`voice ${response.status}`);
  const data = await response.json();
  return data.text || data.transcript || data.result?.text || "";
}

function startBrowserSpeech() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $("micLabel").textContent = `${ASR_MODEL_NAME} 录音`;
    $("mealText").value = "我吃了一碗热干面，还喝了一杯豆浆";
    showConfirm();
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = state.selectedLang === "zh-CN-sichuan" ? "zh-CN" : state.selectedLang;
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    $("mealText").value = event.results[0][0].transcript;
    $("micLabel").textContent = `${ASR_MODEL_NAME} 录音`;
    showConfirm();
  };
  recognition.onerror = () => {
    $("micLabel").textContent = `${ASR_MODEL_NAME} 录音`;
    showConfirm();
  };
  recognition.onend = () => $("micLabel").textContent = `${ASR_MODEL_NAME} 录音`;
  recognition.start();
}

function showConfirm() {
  $("confirmText").textContent = $("mealText").value;
  $("confirmBox").classList.remove("hidden");
}

function analyzeMealText(text) {
  const foods = foodsFromMealText(text);
  const resultFoods = foods.length ? foods : [foodItem("未识别具体食物", 0.2)];
  renderVoiceResult(resultFoods, text);
}

function foodsFromMealText(text) {
  return Object.keys(foodDb)
    .filter((food) => text.includes(food))
    .map((food) => foodItem(food, 0.86));
}

function renderVoiceResult(foods, rawText) {
  const risks = foods.map((item) => ({ item, ...riskForFood(item) }));
  const level = risks.some((risk) => risk.level === "danger") ? "danger" : risks.some((risk) => risk.level === "warning") ? "warning" : "success";
  const messages = risks.map((risk) => `${risk.item.name}：${risk.reason}`);
  $("voiceResult").className = `traffic-result ${level}`;
  $("voiceResult").innerHTML = `<strong>${labelForLevel(level)}</strong><ul>${messages.map((msg) => `<li>${msg}</li>`).join("")}</ul>`;
  updateStats(level);
  addDiary("语音记录", rawText, level);
  updateWeekly();
  if (level === "danger") openRisk(messages[0]);
  speak(messages[0] || "语音记录已分析。");
}

function wireFamily() {
  $("familyModeBtn").addEventListener("click", () => document.querySelector('[data-view="profile"]').click());
  $("bindFamilyBtn").addEventListener("click", () => {
    $("bindCode").classList.remove("hidden");
    $("familyStatus").textContent = "家人端待绑定，高风险餐食会进入提醒队列。";
  });
}

function updateStats(level) {
  if (level === "danger") state.riskCount += 1;
  if (level === "warning") state.saltCount += 1;
  if (level === "success") state.safeCount += 1;
  saveStats();
}

function addDiary(type, content, level) {
  state.diary.unshift({ type, content, level, time: new Date().toLocaleString("zh-CN", { hour12: false }) });
  state.diary = state.diary.slice(0, 8);
  localStorage.setItem("huishiDiary", JSON.stringify(state.diary));
}

function saveStats() {
  localStorage.setItem("huishiRiskCount", state.riskCount);
  localStorage.setItem("huishiSaltCount", state.saltCount);
  localStorage.setItem("huishiSafeCount", state.safeCount);
}

function updateWeekly() {
  $("riskCount").textContent = state.riskCount;
  $("saltCount").textContent = state.saltCount;
  $("safeCount").textContent = state.safeCount;
  $("diaryList").innerHTML = `<span>最近记录</span>${
    state.diary.length
      ? `<ul>${state.diary.map((item) => `<li><strong>${item.type}</strong><small>${item.time}</small><p>${item.content}</p></li>`).join("")}</ul>`
      : "<p>暂无记录。完成拍照或语音分析后会自动归档。</p>"
  }`;
}

function labelForLevel(level) {
  if (level === "danger") return "红色警告：不建议食用";
  if (level === "warning") return "黄色提醒：需要少量或调整下一餐";
  return "绿色结果：可以放心";
}

function openRisk(message) {
  $("riskMessage").textContent = message;
  $("riskModal").classList.remove("hidden");
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

init();
