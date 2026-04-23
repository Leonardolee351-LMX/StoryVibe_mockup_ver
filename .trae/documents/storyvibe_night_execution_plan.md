# StoryVibe 今晚执行计划（前后端联动与可视化增强）

## 1. Summary
- 目标：在不等待新增 API 权限的前提下，最大化完成 StoryVibe 当前可落地工作，形成“首页多模态输入 -> Generate 实时对话追问 -> Script 结构化沉淀”的可运行闭环。
- 范围：优先完成你已确认的 P0/P1 事项，所有无法当晚真接入的能力先做完整演示态，并在 UI/接口注释中明确“需接入某 API 才能生效”。
- 成功标准：
  - Generate 不再跳回首页，可持续实时对话。
  - 首页与 Generate 会话上下文打通，支持素材、用途标注、@引用。
  - Agent 回复具备更强可视化（Markdown + 结构块 + 追问 UI 组件）。
  - Script 可生成结构化草稿并自动版本化（至少本地 DB 可验证）。

## 2. Current State Analysis
- 前端现状（已存在）：
  - `app/src/pages/HomePage.tsx`：已具备上传弹窗、素材缩略、@引用、轻量预览、跳转 Generate。
  - `app/src/pages/GeneratePage.tsx`：已具备聊天、追问 UI（chips/list）、工具菜单、素材拖拽、基础 Markdown 呈现。
  - `app/src/stores/useAppStore.ts`：已有 `pendingChat` 跨页传递机制（需继续强化会话一致性）。
- 后端现状（已存在）：
  - `backend/app/main.py`：已有 `/sessions`、`/messages`、`/chat`、`/autosave`、`/scripts/{id}/versions`。
  - 追问 UI 已在后端通过 `follow_up` 返回，但状态机仍较静态。
  - 暂缺会话列表/重命名/删除接口，以及 Script 结构化生成专用接口。
- 约束：
  - 当前已接 Kimi key，可继续用于文本对话与脚本草稿能力。
  - 视频/文档深度理解未确认完整权限，需先做适配器接口位与演示态。

## 3. Proposed Changes

### 3.1 P0：会话与上下文闭环
- 文件：`backend/app/main.py`、`backend/app/schemas.py`
- 改动：
  - 新增 `GET /api/v1/sessions`（会话列表）
  - 新增 `PATCH /api/v1/sessions/{id}`（重命名）
  - 新增 `DELETE /api/v1/sessions/{id}`（删除）
- 原因：前端会话不能长期依赖本地缓存；需要后端单一真相源。
- 前端同步：
  - 文件：`app/src/pages/GeneratePage.tsx`
  - 改为后端驱动的会话列表加载、切换、删除。

### 3.2 P0：首页预览与 Generate 主会话合并
- 文件：`app/src/pages/HomePage.tsx`、`app/src/pages/GeneratePage.tsx`、`app/src/stores/useAppStore.ts`
- 改动：
  - `pendingChat` 扩展：携带 `origin=home-preview` 与预览分析摘要。
  - Generate 首次接管时将首页预览结果写入同一会话上下文（system note），避免割裂。
- 验收：从首页“预览分析”进入 Generate 后，消息链连续可追溯。

### 3.3 P0：Script 结构化输出与自动版本
- 文件：`backend/app/main.py`、`backend/app/schemas.py`、`backend/app/services/agent_orchestrator.py`
- 改动：
  - 新增 `POST /api/v1/sessions/{id}/script/generate`
  - 输出遵循 `SKILLS/schema-script-plan.json`（最小字段子集）
  - 生成后自动落 `ScriptModel` 与 `ScriptVersionModel`
- 前端展示（先演示态）：
  - 文件：`app/src/pages/GeneratePage.tsx` 或 `app/src/pages/ScriptPage.tsx`
  - 增加“生成脚本草稿”按钮与结果摘要卡（标注已版本化）。

### 3.4 P0：资产引用协议结构化
- 文件：`backend/app/schemas.py`、`backend/app/main.py`、`backend/app/services/agent_orchestrator.py`
- 改动：
  - `assets` 输入扩展字段：`asset_id`、`role`、`purpose`
  - prompt 拼装从“仅文件名”升级为“素材-作用-用途”三元组
- 前端同步：
  - 文件：`app/src/pages/HomePage.tsx`、`app/src/pages/GeneratePage.tsx`
  - 将 @引用与“用途说明”映射为结构化 payload。

### 3.5 P1：追问状态机与停止条件
- 文件：`backend/app/main.py`、`backend/app/services/agent_orchestrator.py`
- 改动：
  - 增加状态指标：`clarity`、`confidence`、`required_slots`
  - 当 `required_slots` 满足阈值时，将 follow-up 由“继续提问”切换为“生成脚本/进入编辑”
- 验收：追问不会无限循环，且有明确转段动作。

### 3.6 P1：回复可视化标准化
- 文件：`app/src/pages/GeneratePage.tsx`
- 改动：
  - 在现有 Markdown 渲染基础上，新增结构块呈现：
    - 当前理解
    - 仍缺信息
    - 下一问
    - 可执行动作
  - 对后端返回结构不完整时自动降级为普通文本块。
- 验收：同一轮回复可快速扫描，不再是大段文本堆叠。

### 3.7 P1：多模态能力接口位与演示标注
- 文件：`backend/app/services/` 新增 `provider_router.py`（或同级）
- 改动：
  - Provider 路由接口（Kimi/MiniMax/Claude/VideoAnalyzer 占位）
  - 对未接通能力返回明确状态：`requires_provider_api`
- 前端标注：
  - 文件：`app/src/pages/HomePage.tsx`、`app/src/pages/GeneratePage.tsx`
  - 在对应功能旁显示“需接入 XXX API”提示文案。

## 4. Assumptions & Decisions
- 决策 1：今晚不下载本地模型（<5GB 方案暂缓），优先 API 适配层和产品闭环。
- 决策 2：主模型先用 Kimi；MiniMax/Claude 仅保留切换位与适配接口。
- 决策 3：视频理解优先做异步任务接口位，不阻塞前端演示与流程联通。
- 假设 1：现有 `backend/.env` 中 Kimi key 可继续使用。
- 假设 2：SQLite（`backend/storyvibe.db`）可作为今夜版本持久化底座。

## 5. Verification Steps
- 前端：
  - `cd e:\StoryVibe_Kimi\app`
  - `npm run build` 通过
  - `npm run dev -- --host 0.0.0.0 --port 3000` 启动成功
  - 手测路径：
    - 首页上传素材 -> 完成选择 -> @引用 -> 预览分析 -> 进入 Generate
    - Generate 多轮追问 -> 选择项触发 -> 不跳回首页
    - 触发“生成脚本草稿” -> 显示版本化结果
- 后端：
  - `cd e:\StoryVibe_Kimi\backend`
  - `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000`
  - `GET /health` 正常
  - `POST /sessions`、`GET /sessions`、`PATCH /sessions/{id}`、`DELETE /sessions/{id}`
  - `POST /sessions/{id}/chat` 返回 `follow_up`
  - `POST /sessions/{id}/script/generate` 后可在 `GET /scripts/{id}/versions` 看到新增版本

## 6. Out-of-Scope Tonight
- 真正的视频逐帧理解与长文档深解析（需要你补充对应供应商权限与 API）。
- 用户登录/团队协作/权限系统（不阻塞 MVP 主流程）。

