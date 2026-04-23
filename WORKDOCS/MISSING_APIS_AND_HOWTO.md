# 缺失 API 与获取方式汇总（按 A/B/C/D）

本文件汇总两类内容：
1) **还缺的外部 API（需要你提供 Key/开通权限）**
2) **还缺的内部 API（我们后端还未实现/前端还未接）**

> 说明：内部 API 属于 `backend/app/main.py`；外部 API 指 Kimi/MiniMax/Claude/阿里百炼/对象存储等。

---

## A) Home（首页）

### 已接通（当前可用）
- Trending Inspirations：已改为优先请求后端模板接口（失败回退静态）。
- 素材上传：已支持“完成选择”后上传到后端资产库，返回真实 `asset_id`。

### 仍缺的外部 API（可选）
- 无（Home 本身不强依赖外部 API）。

### 仍缺的内部 API（可选增强）
- `GET /api/v1/community/templates/{id}`：如果需要点进模板详情页并展示完整内容。

---

## B) Generate（核心工作流）

### 已接通（当前可用）
- 会话/消息：`/sessions`、`/messages`、`/chat`
- capabilities：`/providers/capabilities`（用于 UI 标注“已接通/需接入”）
- autosave：`/sessions/{id}/autosave`（已做节流自动保存）
- 多模态路由分析：`POST /api/v1/omni/route`（Home/Generate 已接）

### 仍缺的外部 API（需要你提供）
这些决定“多模态理解”是否真实可用：

#### 1) 图像理解（Vision）
- 作用：上传 PNG/JPG 后能输出主体/场景/风格/镜头建议/标签（用于 Smart Tag、素材解读）。
- 你可选供应商：
  - Kimi（若你账号开通了视觉能力）
  - MiniMax（若你账号开通了多模态）
  - Claude（若你账号开通了视觉）
- 你需要给我：
  - 对应平台的 `API Key`
  - 官方 Base URL/Model 名称（平台控制台里通常可选）

#### 2) 视频理解（RunVideoAnalysis，当前暂缓）
- 作用：视频字幕抽取、内容总结、关键镜头、时间轴摘要。
- 推荐接口：阿里云百炼「轻应用-视频理解」
  - 文档：`RunVideoAnalysis`（建议优先用“离线异步 API”以获得更高并发与更稳定体验）
- 当前状态：
- 已进入储备，不阻塞当前主流程开发；待你触发后再启用联调。
- 启用时你需要给我：
  - `AccessKey ID` / `AccessKey Secret`
  - `Workspace ID`
  - 子账号的话：RAM 授权（文档中提到 `AliyunQuanMiaoLightAppFullAccess` 或自定义 action 授权）
- 你在哪里获取：
  - 阿里云控制台：百炼（Model Studio）-> 轻应用 -> 视频理解 -> API 示例
  - RAM 控制台：给子账号授权 `quanmiaolightapp:RunVideoAnalysis` 等权限

#### 3) 文档理解（PDF/Office/长文）
- 作用：把 TXT/PDF/Office 变成“可被 LLM 消化的结构化文本”，再做总结/抽要求。
- 最小可行：
  - TXT 直接丢给文本 LLM（不额外依赖）
- 若要 PDF/扫描件：
  - 需要 OCR/文档解析服务（可用阿里云 OCR 或其它可达服务）

---

## C) Script（脚本工作台）

### 已接通（当前可用）
- `GET /api/v1/scripts/{script_id}`
- `GET /api/v1/scripts/{script_id}/versions`
- `POST /api/v1/scripts/{script_id}/versions`（前端已提供“保存为新版本”按钮）

### 仍缺的外部 API（可选）
- 无（Script 编辑与版本管理不强依赖外部 API）。

### 仍缺的内部 API（可选增强）
- “版本差异对比”接口（可在后端做 diff 摘要，前端显示变化点）
- “脚本到视频模型输入”的适配接口（属于下一阶段：Model Adapter）

---

## D) Assets（资产库）

### 已接通（当前可用）
- 上传：`POST /api/v1/assets/upload`（multipart，多文件）
- 列表：`GET /api/v1/assets?project_id=...`
- 元数据：`PATCH /api/v1/assets/{id}`（role/purpose/tags）
- 静态访问：`/uploads/{filename}`

### 仍缺的外部 API（可选/后续）
#### 1) 对象存储（上云后需要）
- 作用：把本地 `/uploads` 迁移为云存储，支持 CDN、权限控制与大文件。
- 你可选：阿里 OSS / 腾讯 COS
- 你需要给我：
  - Bucket、Region、AccessKey
  - 读写策略（公开/私有 + 临时签名）

#### 2) 资产解析（图像/视频/文档）
- 作用：上传后自动生成 tags、摘要、关键帧。
- 依赖：同 Generate 多模态能力。

---

## 你需要补充给我的“最小清单”

如果你希望“图片/视频/文档”都能真实分析（不是演示态），你至少需要补充：
- 图像理解：任意一家供应商的可用 Key + model 名称
- 视频理解：当前可暂不提供（按储备策略）；启用时再补阿里百炼 `AccessKey/Secret + WorkspaceID`
- 文档理解：如果仅 TXT，不需要额外；如果 PDF/扫描件，需要 OCR/解析方案选择

---

## 当前未实现的内部链接（按优先级）
- `GET /api/v1/community/templates/{id}`：Community 详情页所需
- 多模态结果会话落库接口：避免当前“前端临时消息”刷新丢失
- 视频异步任务状态接口（储备）：submit/poll/result 聚合
