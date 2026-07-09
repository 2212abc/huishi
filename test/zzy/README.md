# 慧食·长辈膳食助手原型

这是一个本地运行的交互原型，用来演示“健康档案 + AI 语音记录 + AI 拍照分析 + 家人守护”的核心产品闭环。

## 打开方式

先设置 OpenRouter 和百度菜品识别配置，再启动本地服务：

```powershell
$env:OPENROUTER_API_KEY="你的 OpenRouter key"
$env:OPENROUTER_ASR_MODEL="qwen/qwen3-asr-flash-2026-02-10"
$env:BAIDU_API_KEY="你的百度 API Key"
$env:BAIDU_SECRET_KEY="你的百度 Secret Key"
$env:PORT="8001"
node server.js
```

然后打开：

```text
http://127.0.0.1:8001/
```

可选配置：

```powershell
$env:OPENROUTER_BASE_URL="https://openrouter.ai/api/v1"
$env:BAIDU_DISH_URL="https://aip.baidubce.com/rest/2.0/image-classify/v2/dish"
```

服务端会自动用百度 API Key / Secret Key 换取 `access_token` 并缓存在当前进程中。也可以直接设置 `BAIDU_DISH_ACCESS_TOKEN` 跳过换 token。

## 已完成内容

- 首页：固定慢病/过敏风险提示、红黄绿饮食判断、今日适合菜、家人守护状态。
- 健康档案：基础信息、活动量、慢病红线、过敏黑名单、目标设定、家人守护绑定码、BMI 与日需能量估算。
- 语音记录：使用浏览器录音，通过本地 `server.js` 调用 OpenRouter 的 `qwen/qwen3-asr-flash-2026-02-10`；带“您是不是想说”确认弹窗。
- 照片分析：支持上传照片和三组餐盘样例；真实照片通过百度菜品识别接口输出菜名，再进入本地营养和风险引擎。
- 风险引擎：根据高血压、糖尿病、高血脂、痛风、慢性肾病、骨质疏松、过敏黑名单进行本地判断。
- 家人守护：生成周报、异常饮食提醒样式和本周安全分。

## 服务端接口

- `POST /api/transcribe`：接收前端录音 base64，调用 OpenRouter 语音识别。
- `POST /api/food-vision`：接收前端图片 base64，调用百度菜品识别。
- `GET /api/health`：检查本地服务和模型配置。

## 后续可接入

- 营养数据库：把 `FOOD_DB` 扩展为服务端或本地 SQLite/JSON 数据库。
- 家人端同步：把 `state.familyGuard`、周报和红色警告同步到云数据库与订阅消息。
