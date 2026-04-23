# TASKS

## 目标（短期）
- 跑通主流程：`Home -> Generate(多模态分析/追问) -> Script(编辑/版本) -> Assets(引用/管理)`
- 所有关键按钮有真实行为（后端联动或明确演示态标注）
- 输出可视化：结构块 + 追问 UI + 多模态分析卡片

## P0（必须）
- 路由与页面跳转稳定：URL 深链、刷新不丢页
- Generate 稳定可用：会话列表、消息流、追问、脚本草稿、多模态分析
- Script 与版本库联动：读取版本、切换版本、继续编辑、保存新版本

## P1（重要）
- Assets 基础可用：上传/拖拽、网格预览、素材用途标注、@引用
- Community 基础可用：模板流 + 详情接口补齐 + 引用到 Home/Generate
- 多模态结果落库：`/omni/route` 返回结果写入会话消息，刷新不丢失

## P2（加分）
- 视频异步链路储备：RunVideoAnalysis `submit + poll + result`（当前先储备，不阻塞主线）
- Shot 级编辑：Table/Storyboard + Shot Detail Modal
