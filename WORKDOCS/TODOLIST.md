# StoryVibe 项目 ToDo（最后更新：2026-04-23）

## 硬性提醒（Important）
- 截止 **4/23（含当天）**：尽可能完成所有“前后端链接打通”。
- **4/24（周五）**：全部精力投入「用户体验升级 + 交互界面逻辑升级」。

## 页面优先级（必须遵守）
- 若无法全部做完，务必保证四页“基本功能完整”：`HOME / SCRIPT / GENERATE / ASSET`
- 优先级排序：`SCRIPT > GENERATE > HOME > ASSET`

---

## 我现在需要你提供的内容（请补齐）

### 1) 多模态能力（关键）
- **图像理解（Kimi Vision）**
  - 你需要给我：
    - 确认是否允许使用 `moonshot-v1-8k-vision-preview` / `moonshot-v1-32k-vision-preview` / `moonshot-v1-128k-vision-preview`
    - 官方推荐的图片输入方式（Moonshot 侧对 `image_url` 的限制/白名单/或是否需要先上传文件再引用）
- **视频理解（阿里百炼 RunVideoAnalysis）**
  - 当前决策：先暂缓，进入储备，不作为当前阻塞项
  - 后续启用时再补：
    - `AccessKey ID` / `AccessKey Secret`
    - `Workspace ID`
    - 子账号的话：RAM 授权（RunVideoAnalysis action）
- **文档理解（PDF/Office/OCR）**
  - 你需要给我：
    - 是否只做 TXT（不需要 OCR）
    - 如果要 PDF/扫描件：选用哪家 OCR/解析方案（阿里 OCR 或其它）

### 1.1) DashScope（百炼 OpenAI 兼容）模型路由（已可用）
- 你需要给我：
  - 确认 DashScope Key 是否允许用于：`qwen3-omni-flash`、`qwen3.5-omni-plus`、`qwen3.6-flash`（用于路由/全模态/低成本视觉）
  - 如果后续要做视频输入：素材必须是“公网可访问 URL”（本地 localhost 不能被模型侧抓取）

### 2) 运行与部署
- 你需要给我：
  - 后端环境变量模板（建议 `.env` 示例：`KIMI_API_KEY/KIMI_MODEL/...`）
  - 你希望的部署方式：本地/服务器/容器（优先不影响 4/23 打通）

### 3) 验收标准（Definition of Done）
- 你需要给我：
  - `HOME/SCRIPT/GENERATE/ASSET` 四页“基本完整”的验收标准（每页 5-10 条即可）

---

## 4/23 前必须完成（前后端联调优先）

### SCRIPT（优先级 1）
- 脚本草稿可编辑字段覆盖范围明确（Narrative/Specs/Sequences）
- 自动保存（可选）与“保存新版本”稳定
- 版本切换与回滚/差异摘要（可选，但建议做）

### GENERATE（优先级 2）
- 会话稳定、追问 UI 稳定、素材引用稳定
- autosave 可靠（断网/刷新不丢）
- providers/capabilities 真实展示（已接通/需接入）
- 对话框新增“多模态分析”已接 `/api/v1/omni/route`（持续优化展示与落库）

### HOME（优先级 3）
- 上传素材 -> 进入 Generate 连续链路
- Trending 从后端拉取（已有）

### ASSET（优先级 4）
- 上传/列表/缩略预览/元数据编辑（role/purpose/tags）稳定
- asset_id 可被 Generate/Script 引用

---

## 暂缓项（储备，不阻塞）
- RunVideoAnalysis 轻应用异步链路（费用/权限确认后再启用）
- 文档 OCR 供应商落地（当前先支持 TXT + 对话输入）

---

## 4/24 体验与交互升级（只做 UX）
- SCRIPT：差异高亮、撤销/重做、段落级操作条
- GENERATE：卡片化进度、错误可解释提示、引导步骤条（FOCUS/STORY/VISUALS/EXPRESSION）
- HOME：首屏骨架、最近活动/草稿入口
- ASSET：批量多选、过滤/搜索、拖拽插入
