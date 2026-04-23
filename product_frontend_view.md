# StoryVibe 产品与前端视角

继续查看这批新图片——AI Shot Advisor、Smart Tag、Visual Polish功能，以及补充的首页资产和策划案。
继续查看剩余图片——Visual Polish和策划案部分。
继续查看策划案的剩余页面。
我已经仔细查看了全部40张图片，对产品有了**完整且深入的理解**。让我整理一下我的理解，然后等你确认是否还有更多资料。

***

## 📚 完整资料梳理（40张图片）

### 第一部分：HMW + 产品需求（图1-2）

- **4个核心RQ**：素材与创意来源 / 渐进式引导创作 / 降低心理负担 / 明确需求与后台结构
- **3天工作规划**：引导问题逻辑 → 脚本方案生成 → Demo搭建 → 对照实验 → 原型优化

### 第二部分：核心低保真界面（图3-11）

- **HOME**：对话框 + 4模式卡片 + Trending Inspirations瀑布流
- **GENERATE流程**：输入 → AI Synthesis → 引导问题(FOCUS/STORY/VISUALS/EXPRESSION) → 脚本审核
- **COMMUNITY**：瀑布流 + 筛选 + 视频详情 + 项目Chapter视图

### 第三部分：ASSETS资产库（图12-15）

- **项目为单位**的文件浏览器 + 多模态资产网格(Image/Video/Text/Audio/Tablet)
- **拖拽上传** + 底部AI输入栏 + 浮动AI按钮

### 第四部分：脚本工作台（图16-20）

- **GENERATE页**：Description/Video双Tab + Table/Storyboard视图切换 + Shot编辑Modal
- **SCRIPT页**：HISTORY Sidebar（版本管理）+ Narrative Direction + Technical Specs + Project Sequences

### 第五部分：AI高级功能（图21-30）

| 功能                  | 说明                                                                                                 |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| **AI Shot Advisor** | 时间轴上的Critical Issues(红)/Minor Optimizations(黄)/Actionable Fixes(绿) + 镜头运动参考推荐(Parasite/Sha-shank等) |
| **Smart Tag**       | 图层化元素识别(Core Character/Prop/Text/Background/Effects) + Frame Link Sync跨帧同步 + AI对话编辑                |
| **Visual Polish**   | AI Smart Mode(电影风格参考如Blade Runner) + Manual Precision Mode(传统调色) + Before/After对比                  |

### 第六部分：组件细节 + 首页资产（图31-32）

- **Popover组件**：My Assets/Team Assets选择、Creative Types、Aspect Ratio/Resolution/Duration设置
- **完整首页**：Trending Inspirations卡片(竖版4列网格)

### 第七部分：策划案（图33-40）

- **侧边栏重组织**：社区灵感 / 创意草稿 / 剪辑工作 / 图版整理 / plug-ins
- **问题起点**：不满于模板(Capcut同质化) / 灵感枯竭 / 空想大师(缺乏叙事能力)
- **用户访谈**：2轮深度访谈 + 用户分类(Chaos/Newbie/Director/Industry)
- **Elevator Pitch**：**StoryVibe** — 个性化叙事辅助Agent，填补"视频剪辑"与"GenAI"之间的gap
- **竞品分析**：CapCut(解决"怎么剪") vs StoryVibe(解决"剪什么")
- **4大Feature方向**：素材发现创意梳理 / 从知识库到剧本生成 / 反复探索的游戏化引导 / 成就激励与社区分享

***

## ✅ 我的理解确认

我现在对产品的理解可以总结为：

- **产品名**：StoryVibe (CANVAS AI)
- **核心定位**：不是剪辑工具，不是生成工具，而是\*\*"叙事创意伙伴"\*\* — 填补"有素材无故事"的创意真空
- **目标用户**：有表达欲但缺乏叙事能力的半专业自媒体创作者（初阶→进阶）
- **核心工作流**：素材发现 → AI引导对话 → 结构化脚本 → 分段制作 → 视频生成 → 社区分享
- **差异化**：CapCut解决"怎么剪"，Kling/Runway解决"生成画面"，StoryVibe解决"剪什么/怎么叙事"

***

## 🔧 低保真界面还原范围

100%还原所有低保真界面\*\*？\*\*

- 全局布局（侧边栏导航 + Header）
- HOME页（含对话框 + Trending Inspirations）
- GENERATE全流程（输入 → AI Synthesis → 引导问题 → 脚本审核Table/Storyboard视图）
- ASSETS资产库（项目浏览器 + 网格 + 上传）
- SCRIPT工作台（带HISTORY Sidebar的版本）
- COMMUNITY（瀑布流 + 详情 + Chapter视图）
- 基础页面跳转路由

1. 关于**AI Shot Advisor / Smart Tag / Visual Polish**这三个高级功能是加分项而非必须影响。功能的优先级SCRIPT和GENERATE是最核心最关键的其他都是相对基础实现就可以的。

   <br />

├── HOME（首页）
│ ├── 对话框输入
│ ├── 快捷模式卡片 ×4
│ └── Trending Inspirations 瀑布流
│
├── GENERATE（生成流程）
│ ├── 初始输入 + 资产附加
│ ├── AI Understanding Synthesis
│ ├── 引导问题步骤（FOCUS → STORY → VISUALS → EXPRESSION）
│ └── 脚本审核页
│ ├── Description Tab（Narrative Arc / Emotional Goal / Visual Direction / Rhythm / Asset Logic）
│ ├── Video Tab（播放器）
│ ├── Table View（分镜表格）
│ ├── Storyboard View（卡片网格）
│ └── Shot Detail Modal（单镜头编辑）
│
├── SCRIPT（编辑工作台）
│ ├── HISTORY Sidebar（版本管理）
│ ├── Narrative Direction + Technical Specs
│ ├── Project Sequences（序列列表）
│ └── Table/Storyboard View
│
├── EDIT（实时多窗口编辑）
│
├── ASSETS（资产库）
│ ├── File Explorer（项目网格）
│ ├── 拖拽上传
│ └── 多模态资产展示
│
└── COMMUNITY（社区）
├── 瀑布流网格 + 筛选
├── 视频详情页
└── 完整项目视图（Chapter组织）
