# 学习中心开发进展

> **多 Agent 协作进度唯一入口（Antigravity / Codex 共用）**
> 后续所有 Agent 接手任务前先读本文件顶部最新条目与 `AGENTS.md`；提交 Author / Committer 必须统一使用 `charlottezhuang97-jpg <288195996+charlottezhuang97-jpg@users.noreply.github.com>`。

## 学习助手、沉浸式学习与学习报告

- 首页两个助手入口共用学习面板。分身选卡改为水平双列，保留四个预设分身。更新社区徽章、AI 诊断和推荐按钮悬浮样式。
- 搜索激活后沿用默认三步测验按钮。沉浸学习移除课程评价楼层。
- 报告背后的画布使用纸张纹理，全部记录在原卡片位置显示为文字。后续成长位于心得下方，支持加入计划。

## 课程标题一致性检查

首页精选和开发场景的课程标题、详情大纲及沉浸式页已按课程和课节对应。检查技能位于 `.agents/skills/course-title-audit`，部署前运行浏览器核对并上传检查结果。覆盖 6 张课程卡、4 门课程、64 个学习入口。实验与视频按视角区分。

## 2026-12-24 · 课程知识图谱 1:1 视觉还原与学习助手联动（已推送 `origin/main`）

### 1. 本次已上线改动清单（基线提交 `49f5159`）

1. **课程知识图谱 1:1 还原**
   - 文件：`previews/course-knowledge-orbit/index.html`、`style.css`、`app.js`、`source-data.js`、`assets/pixso/*.svg`（共 20 个图标，含中心/分类/课程三层的绿/蓝/灰三色变体）
   - **已确认的 4 态交互与硬性视觉约束（后续修改禁止回退）**：
     - **默认态（课程知识图谱 0）**：顶部默认选中「全部模块」，主画布展示 `CANN 算子`，左上角展示其余 3 模块快捷入口（`生成式 AI与模型` 为蓝色进行中，`AI 应用与智能体`、`深度学习` 为灰色未学习）。
     - **悬浮/聚焦中心节点 `CANN 算子`（课程知识图谱 1）**：中心显示蓝光晕与蓝底胶囊标签，高亮下属 5 个分类与径向蓝线，外围课程淡化；**中环 5 个分类之间严禁绘制方向箭头**（无先后学习顺序）。
     - **点击分类节点（如 `CATLASS 算子开发`）**：高亮 `CANN 算子 → 分类 → 关联课程` 蓝色曲线，并在**关联课程之间绘制沿外环方向的顺序小箭头**（代表学习顺序）；左侧切换为该分类进度与详情。
     - **点击课程节点（如 `Ascend C 入门`）**：左侧切换为课程详情态（4 列横向指标、绿色进度条、三章节卡片及每课节右侧完成态圆环、底部黑色胶囊 CTA）。
   - **已按用户评审定稿的侧边栏样式**：
     - 「智能推荐学习」卡片（`.recommend-card`）：**无外边框**（`border: none`），紫蓝渐变底色 `linear-gradient(135deg, rgba(77,113,255,.11), rgba(145,73,245,.11))`（hover `0.15`）。
     - 「进阶拓展」标签（`.tag-purple`）：取自星光图标渐变主色 `#6f56f5` + `rgba(111,86,245,.12)` 底色。
     - 「常见考查能力/考核点」前置图标：使用非交互示意态纯勾选线性 SVG（`#0a59f7`），不使用复选框样式。
   - **URL 参数与返回入口**：支持 `?domain=cann|genai|agent|dl|operator|inference|training` 与 `?select=<nodeId>` 直达对应模块/节点；左上角品牌区点击返回 `../../index.html`。

2. **首页与学习助手跳转接入**
   - `assets/home22/floors.js`：首页第二楼层 4 张精选课程卡的左侧知识图谱链接全部切换为新版图谱：
     - `operator` → `previews/course-knowledge-orbit/index.html`
     - `training` → `previews/course-knowledge-orbit/index.html?domain=dl`
     - `inference` → `previews/course-knowledge-orbit/index.html?domain=genai`
     - `agent` → `previews/course-knowledge-orbit/index.html?domain=agent`
   - `assets/js/unified-companion.js` 与 `prototypes/highfi/learning-agent-studio.html`：学习助手内所有图谱跳转均指向新版 `previews/course-knowledge-orbit/index.html?select=asc` 或 `?select=acIntro`（已去除旧 `iconStyle=chip&evidence=...` 参数）。

3. **学习助手「能力缺口与学习依据」卡片视觉定稿**
   - 涉及文件：`assets/js/unified-companion.js`、`prototypes/highfi/learning-agent-studio.html`、`assets/css/home-learning-assistant.css`、`assets/images/ability-evidence-quiz.svg`、`assets/images/ability-evidence-lab.svg`、`index.html`、`course-preview.html`
   - **已定稿改动**：
     - 删除「示例数据」标签。
     - 判断依据仅保留 2 项：**`测一测`** 与 **`实验`**（已彻底移除「代码示例」模块），文案同步为「2 条错误记录指向概念理解与接口调用」。
     - 判断依据图标改为 `40×40` 浅蓝圆形底（`#eef4ff`）+ 蓝色线性图标（`#0a59f7`），与课程详情页图标语言一致。
     - 右上角「在图谱中查看 ↗」改为黑色字体（`#191919`）+ 图谱线性图标 + **`查看图谱`**。
     - 「下一步」卡片（`.ha-analysis .ha-recommendation`）：移除标题行旧版「立即学习 >」及底部「查看错误详情与补练任务 →」；底色统一为与图谱「智能推荐学习」一致的浅紫蓝渐变（无边框、`border-radius: 12px`）；鼠标悬浮卡片时在右侧不遮挡正文的位置平滑浮现深色圆角胶囊按钮「立即学习」（`.ha-rec-hover-cta`，`#2b2b2b`）。

### 2. 后续 Agent（Antigravity / Codex）接手注意事项

- **双模板同步规则**：首页学习助手内嵌了 `prototypes/highfi/learning-agent-studio.html`，同时 `assets/js/unified-companion.js` 中的 `homeAbility()` 也维护同一份能力面板结构；后续修改学习助手「能力缺口与学习依据」时，**务必同步修改这两处文件**并更新 `index.html` / `course-preview.html` 上的 `?v=` 缓存版本号（当前为 `pixso-map-4`）。
- **设计稿遗留文案待确认**：`previews/course-knowledge-orbit/source-data.js` 仍保留了原设计稿中的两处字面写法（`T-Pipeine 是步流水`、`Asend C 原生算子全系列课程`），如需修正请先与用户确认。
- **Git 提交范围注意**：本地工作区可能存在其他独立实验改动（如 `learn.html`、`scene-map.html`、`report-preview/*`、`assets/js/voice-matrix-glow.js` 等），提交时请按文件显式 `git add`，勿使用 `git add -A`。

## Ascend C 算子开发接入学习心得

已接入首页精选课程，随本次 GitHub Pages 版本发布。

- 从首页第一张精选课程卡「Ascend C 算子开发」进入课程详情，选择理论课节，点击沉浸式学习页右下角「生成学习心得」。首次进入需先关闭欢迎引导。
- [第一课学习页](learn.html?course=operator&unit=1-1&mode=video) · [直接查看报告](learn.html?course=operator&unit=1-1&mode=video&report=1)
- 报告沿用原有交互，显示当前课节名称，支持编辑知识点、测验回顾、实验纠错和个人心得，添加配图，按课节在当前浏览器保存草稿。空白卡片不计入记录数。
- 复练和昇腾社区、GitCode、小红书的草稿已适配算子开发。分享仍是模拟流程，未接入外部发布服务。独立实验页未新增入口，实验错误可手动补充。
- 在 1440×900 和 709×758 窗口检查了报告及返回学习，验证第一、二节草稿隔离和重开恢复。已检查昇腾社区草稿预览、MindIE 报告入口及 Pages 构建。

## 首页与知识图谱

- 图谱按中心、方向、课程三个层级区分涟漪与选中描边。
- 调试与性能调优展示两门 MindStudio 课程和 GEMM 类算子调优，图谱与首页共用官网课程链接。
- 删除旧版开发者贡献闭环页面、专用样式与目录记录。课程详情的「分享经验」直接打开本课程的个人学习报告，优先使用最近编辑的课节，默认第一节。不会自动对外发布，首页其他相关入口改到博客、GitCode 和昇腾开发者计划。

## 学习心得图钉卡片（GitHub Pages 发布版）

按 learning-report-pushpin-cards.html 更新学习过程的三组卡片、像素页码、翻页动画与记录索引。打开报告时学习助手按需展开。已检查 Ascend C 的分享经验入口、个人草稿恢复和 MindIE 示例的滑动切换、记录跳转、分享预览。

## Ascend C 示例数据

第一节「算子任务分析与规格定义」展示三组课程示例（3 条知识点、3 条测验回顾、2 条实验纠错），覆盖 Add、Host/Device、Tiling 和边界校验。示例有明确标识，与个人记录使用不同的 ID，保留用户原有草稿。桌面、紧凑窗口翻页和心得重开已验证。
