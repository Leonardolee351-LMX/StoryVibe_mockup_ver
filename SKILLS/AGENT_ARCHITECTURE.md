# StoryVibe Agent 架构（MVP 1.0）

## 目标
- 不把 LLM 当成“单轮问答器”，而是当作“可控工作流里的推理组件”。
- 让系统具备：理解用户意图、持续补齐信息、生成可编辑脚本、支持版本迭代。

## 1.0 核心 Agent 拆分
- `Intent Agent`：识别用户当前状态（模糊/半清晰/清晰/素材驱动）。
- `Question Agent`：动态生成下一问，尽量少问但问关键。
- `Planner Agent`：把意图转成 Script Plan（结构化）。
- `Refiner Agent`：针对单段或单镜头微调。
- `Style Agent`：保持全片风格一致。

## Orchestrator（编排器）职责
1. 读取会话上下文（messages + draft + user_profile）。
2. 选择当前应该调用哪个 Agent（路由）。
3. 给 Agent 注入对应 Skills Prompt 与 Schema。
4. 校验输出结构，失败则重试或回退。
5. 写入版本历史（可追溯）。

## 典型路由规则（1.0）
- 用户首次输入/意图不清：`Intent -> Question`
- 信息足够：`Planner`
- 用户说“改这一段/这个镜头”：`Refiner`
- 用户说“统一风格/不够像我”：`Style`

## 个性化能力（1.0）
- `user_profile`（偏好镜头、语气、节奏）长期存储在 session。
- 每轮对话更新 profile 摘要（不是全量聊天记录）。
- Planner 输出时自动附带“个人风格约束”。

## 为什么这样做
- 可控：每个 Agent 有边界，不会乱输出。
- 可解释：每一步都有 intent_label 与版本记录。
- 易迭代：先跑通 1.0，再升级多模型/工具调用。

