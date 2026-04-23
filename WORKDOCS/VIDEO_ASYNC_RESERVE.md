# RunVideoAnalysis 异步视频链路储备（暂缓）

## 状态
- 当前状态：暂缓，不纳入当下主线开发。
- 启用方式：由你触发后再进入实现与联调。

## 为什么先储备
- 轻应用视频理解涉及额外费用与权限开通。
- 当前主线优先级是：`SCRIPT > GENERATE > HOME > ASSET` 的稳定闭环。

## 启用时最小输入
- `AccessKey ID` / `AccessKey Secret`
- `Workspace ID`
- RAM 权限（含 `RunVideoAnalysis` 所需 action）
- 视频素材公网可访问 URL（建议 OSS/CDN）

## 目标工作流（启用后）
1. 前端上传视频并拿到可访问 URL
2. 后端提交异步任务（submit）
3. 后端轮询任务状态（poll）
4. 任务完成后拉取结果（result）
5. 结果写入会话消息与素材元数据
6. 前端展示时间轴摘要、关键镜头与结论卡片

## 后端建议接口（预留）
- `POST /api/v1/video/analysis/jobs`：提交任务
- `GET /api/v1/video/analysis/jobs/{job_id}`：查询状态
- `GET /api/v1/video/analysis/jobs/{job_id}/result`：获取结果

## 验收口径（启用后）
- 用户看到可追踪任务状态：`queued/running/succeeded/failed`
- 失败原因可读，支持重试
- 结果可回写到会话，刷新不丢失
