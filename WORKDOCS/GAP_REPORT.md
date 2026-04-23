# GAP_REPORT（对照文档差距）

对照：
- `product_frontend_view.md`
- `backend_agent_view.md`

## 1. 已覆盖（可运行）
- Home：输入框 + 4 模式入口 + Trending（后端优先）+ 多模态预览分析
- Generate：实时对话 + 追问 UI + 素材附加/拖拽 + 一键生成脚本草稿 + 多模态分析按钮
- Script：后端版本读取、版本切换、保存新版本
- Assets：上传/列表/元数据编辑已接后端
- 后端：会话管理、聊天、脚本草稿生成与版本化、`/omni/route` 路由执行

## 2. 部分覆盖（演示态/待增强）
- Community：列表可用，详情接口与详情页联动仍待补
- 多模态结果：当前主要是前端展示，尚未稳定落库到会话消息
- 视频理解：当前以储备方案为主，未进入正式联调

## 3. 缺失（需实现）
- `GET /api/v1/community/templates/{id}` 与前端详情页联动
- 多模态分析结果落库（刷新不丢、可追踪）
- Script 进阶：版本差异摘要、回滚体验、更多字段可编辑
- Plan 渲染层：Table/Storyboard/Storyline 同一 Script Plan 多视图一致
- 模型适配层：Script Plan -> 下游视频模型 payload

## 4. 距离评估（粗略）
- MVP 主链路（文本+素材 -> 追问/多模态分析 -> Script Plan -> 版本化）：约 82%
- 低保真全流程还原（含 Community 详情与多模态持久化）：约 62%

## 5. 需要你补充的最小资料
- 图像/文档能力边界确认（Kimi/DashScope 可用模型名与输入限制）
- 视频异步链路当前按“暂缓储备”处理，后续启用时再补 AK/SK/Workspace/RAM
