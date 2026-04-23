# 阿里云百炼（DashScope）Qwen-Omni / Qwen-VL：低成本多模态接入方案

本文件用于把你提到的“先理解再执行”的工作流落地成可调用方案，并明确当前阶段建议优先用哪些更便宜/免费额度模型。

---

## 1) 你现在这把 Key 能做什么

已验证：DashScope OpenAI 兼容模式可用（`/compatible-mode/v1/chat/completions`）。

已验证可用模型（按你的截图）：
- 路由/轻量：`qwen3-omni-flash`
- 三模态混合（图+视频+文）：`qwen3.5-omni-plus`
- 视觉理解（更便宜/免费额度更明确的路线）：优先 `qwen3.6-flash` / `qwen3.5-flash` / `qwen3.6-plus`

---

## 2) 模型选择建议（便宜优先）

### A. 只做“意图路由”
- 模型：`qwen3-omni-flash`
- 输入：纯文本
- 输出：JSON（意图 + 需要哪个能力 + 建议下发模型）

### B. 图像理解（图片+文本）
- 优先：`qwen3.6-flash`（成本敏感）
- 需要更强：`qwen3.6-plus`

### C. 视频理解（视频+文本）
两条路线：
1) **Qwen-Omni 路线**：`qwen3.5-omni-plus`（视频必须公网 URL）
2) **百炼视频理解轻应用路线**：`SubmitVideoAnalysisTask` 异步任务（更贴合长视频摘要、并发与稳定）

### D. 文档理解
- TXT：直接走文本模型即可
- PDF/Office：建议“文档转图片 -> Qwen-VL 解析”或使用百炼知识库的“大模型文档解析”

---

## 3) 关键限制（必须提前知道）

- **视频 / 图片如果用 URL 输入，必须是公网可访问 URL**。
  - 本地 `http://localhost:8000/uploads/...` 通常模型侧无法抓取。
  - 解决方式：
    - 上云 OSS/CDN（推荐）
    - 或短期用 `data:image/...;base64,...` 传图片（视频通常不适用）

---

## 4) 已落地到后端的“先理解再执行”接口

已新增接口：
- `POST /api/v1/omni/route`

行为：
1) 先用 `qwen3-omni-flash` 做一次“意图路由”（router）
2) 再按是否含多模态素材，选择 `qwen3.5-omni-plus` 或 `qwen3.6-flash` 执行一次分析（analysis）
3) 返回聚合结果给前端

配置方式（后端 `.env`）：
- `DASHSCOPE_API_KEY=...`
- `DASHSCOPE_ROUTER_MODEL=qwen3-omni-flash`
- `DASHSCOPE_OMNI_MODEL=qwen3.5-omni-plus`
- `DASHSCOPE_VL_MODEL=qwen3.6-flash`

---

## 5) 下一步（你给我确认后我就接到前端）

- 在 Generate 中新增“素材理解”按钮：调用 `/api/v1/omni/route`，把结果写回对话上下文与 Script Plan。
- 资产库（Assets）上传后自动触发一次轻量打标：`qwen3.6-flash` 生成 tags/摘要。
- 视频走异步：优先接 `SubmitVideoAnalysisTask`，生成 `task_id` 后轮询回填。

