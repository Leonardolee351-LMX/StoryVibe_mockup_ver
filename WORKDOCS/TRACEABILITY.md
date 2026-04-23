# TRACEABILITY（需求 -> 页面/接口 -> 文件）

## Home
- 需求：对话起点 + 模式入口 + Trending Inspirations
- 页面：`/`
- 文件：`app/src/pages/HomePage.tsx`
- 接口：
  - `GET /api/v1/community/templates`
  - `POST /api/v1/assets/upload`
  - `POST /api/v1/omni/route`（多模态预览分析）

## Generate
- 需求：实时对话、追问 UI、多模态素材引用、脚本草稿生成
- 页面：`/generate`
- 文件：`app/src/pages/GeneratePage.tsx`
- 接口：
  - `POST /api/v1/sessions`
  - `GET /api/v1/sessions`
  - `GET /api/v1/sessions/{id}/messages`
  - `POST /api/v1/sessions/{id}/chat`
  - `POST /api/v1/sessions/{id}/script/generate`
  - `POST /api/v1/omni/route`（多模态路由+分析）
  - `GET /api/v1/providers/capabilities`

## Script
- 需求：History Sidebar（版本）、Project Sequences、Technical Specs、Table/Storyboard
- 页面：`/script`
- 文件：`app/src/pages/ScriptPage.tsx`
- 接口：
  - `GET /api/v1/scripts/{id}/versions`
  - `POST /api/v1/scripts/{id}/versions`

## Assets
- 需求：项目为单位文件浏览器、多模态网格、拖拽上传、AI输入栏
- 页面：`/assets`
- 文件：`app/src/pages/AssetsPage.tsx`
- 接口：
  - `POST /api/v1/assets/upload`
  - `GET /api/v1/assets`
  - `PATCH /api/v1/assets/{id}`

## Community
- 需求：瀑布流、筛选、详情、Chapter 组织
- 页面：`/community`
- 文件：`app/src/pages/CommunityPage.tsx`
- 当前状态：列表接口已接，详情接口待补（`GET /api/v1/community/templates/{id}`）

## Backend Core
- 文件：`backend/app/main.py`、`backend/app/services/agent_orchestrator.py`

## 储备链路（暂缓）
- 视频异步：RunVideoAnalysis（轻应用）`submit + poll + result`
- 文档：PDF/Office OCR 解析链路
