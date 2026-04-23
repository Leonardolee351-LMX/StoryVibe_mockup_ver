# WORKDOCS

本文件夹用于沉淀：协作进度、待办、差距、追踪映射与阶段产出，确保人类与 AI 的执行口径一致。

## 文档分工
- `TASKS.md`：AI 侧当前执行任务与阶段目标（动态更新）
- `TODOLIST.md`：人类侧待补充输入与里程碑提醒（动态更新）
- `GAP_REPORT.md`：对照产品/后端目标的差距评估
- `TRACEABILITY.md`：需求 -> 页面/接口 -> 文件映射
- `MISSING_APIS_AND_HOWTO.md`：缺失 API 与获取方式汇总
- `CHANGELOG.md`：按日期记录关键改动与验收路径
- `ALIYUN_QWEN_OMNI_WORKFLOW.md`：知识补洞（多模态路由/执行）
- `VIDEO_ASYNC_RESERVE.md`：RunVideoAnalysis 异步视频链路储备方案

## 当前执行策略（2026-04-23）
- 主线先走 `OMNI 路由 + 对话框多模态分析`，优先保证 `SCRIPT > GENERATE > HOME > ASSET` 可用闭环。
- `RunVideoAnalysis`（轻应用）因成本与开通因素，暂时进入储备，不阻塞当前开发主线。
