# 慧食 AI

面向长辈和家人的慢病膳食守护 App 原型。界面已改为 App 类型结构，底部主模块为“我的、拍照、语音”，家人监测放在“我的”模块中。

## 当前能力

- 我的：健康档案、慢病红线、过敏黑名单、家人绑定码、风险统计。
- 拍照：支持上传餐食照片，优先调用 Food Analyzer 食物识别接口，未配置或失败时使用本地兜底规则。
- 语音：优先调用 Qwen3-ASR 语音识别接口，未配置或失败时降级到浏览器 SpeechRecognition。
- 食物校正：识别后可手动校正菜名，再按校正结果重新计算营养和风险。
- 家人监测：高风险、偏盐油、安全餐记录会同步进入监测统计和最近记录。

## 运行方式

直接用浏览器打开 `index.html` 即可体验，无需安装依赖。

## AI 接口格式

在“我的 > 模型接入”中填写接口地址。

Food Analyzer 图片识别接口：

- 请求：`POST multipart/form-data`
- 字段：`image` 为图片文件，`model` 为 `Food Analyzer`，`profile` 为健康档案 JSON
- 默认建议代理地址：`http://127.0.0.1:9000/food-analyzer`
- 返回示例：

```json
{
  "foods": [
    { "name": "米饭", "confidence": 0.91, "grams": 120 },
    { "name": "红烧肉", "confidence": 0.86, "grams": 90 }
  ]
}
```

Qwen3-ASR 语音识别接口：

- 请求：`POST multipart/form-data`
- 字段：`audio` 为录音文件，`model` 为 `Qwen3-ASR`，`lang` 为语言代码
- 默认建议代理地址：`http://127.0.0.1:9000/qwen3-asr`
- 返回示例：

```json
{
  "text": "我吃了一碗热干面，还喝了一杯豆浆"
}
```

注意：前端静态页面不能安全保存大模型密钥。真实接入时应由后端代理模型 API，并处理鉴权、CORS、限流和日志脱敏。
