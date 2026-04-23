# CHANGELOG

## 2026-04-23
- 引入 URL 路由：`/`, `/generate`, `/script`, `/edit`, `/assets`, `/community`。
- Sidebar 改为基于路由高亮，不再依赖 `activeNav`。
- Home 四模式卡片：分别跳转到对应路由并携带 `pendingChat.quickMode`。
- Generate：会话初始化与刷新逻辑更稳健，减少无意义状态回写。
- Generate：新增“多模态分析”按钮并接入 `POST /api/v1/omni/route`，结果卡片化回填对话。
- Home：“预览分析”升级为“多模态预览分析”，改走 `POST /api/v1/omni/route`。
- WORKDOCS 同步更新：`README/TASKS/TODOLIST/TRACEABILITY/GAP_REPORT/MISSING_APIS_AND_HOWTO` 全量对齐当前进度。
- 视频异步策略调整：`RunVideoAnalysis` 暂缓上线，改为储备方案，不阻塞当前主线。
