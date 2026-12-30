# 学习中心开发进展

> **多 Agent 协作进度唯一入口（Antigravity / Codex 共用）**
> 后续所有 Agent 接手任务前先读本文件顶部最新条目与 `AGENTS.md`；提交 Author / Committer 必须统一使用 `charlottezhuang97-jpg <288195996+charlottezhuang97-jpg@users.noreply.github.com>`。

## 2026-12-30 · 学习助手分身选卡停留在当前页

- 移除 `prototypes/highfi/learning-agent-studio.html` 中 4 个分身卡（`路径规划`、`认证冲刺`、`实验教练`、`项目实践`）点击后进入的 `presetTask`（「这次想让我帮你做什么？」）下一级页面及 `submitPresetGoal()`，并在 `savedAgents` 读取与 `resumeAgent()` 中剔除历史 `presetTask` 记录。
- 点击任意分身卡后停留在 2×2 `.persona-picker` 选卡页，仅高亮当前卡片（`.is-selected`、`aria-pressed="true"`）并更新下方 `#personaDescription` 介绍文案；移开指针时保留当前已选卡片描述。
- 收紧 `.embedded` 面板内 `h2`、`h3`、`.bubble` 和 `.agent-head` 字号与内边距，避免嵌入态标题/气泡字体过大。
- 更新 `index.html` 中 `#homeAgentFrame` 缓存参数为 `?embedded=1&v=picker-stay1230`。

## 2026-12-29 · 学习报告磨砂文件夹改版与 MindIE 实验交互细节优化（已推送 `origin/main`）

### 1. 本次改动清单

1. **学习报告页视觉改版（磨砂白文件夹风格）**
   - 涉及文件：`report-preview/report.js`、`report-preview/growth.js`、`report-preview/report.css`、`learn.html`（`?v=folder1228` / `report.js?v=pass-modal1229`）
   - 移除外层渐变底板（`.pinboard-stage` 透明）与底部叠卡伪元素（`.pin-deck::before` / `::after` / `.pin-deck--two`）。
   - 三张报告卡片（`我想记住的知识点`、`测一测`、`实验纠错`）改为参考图的磨砂白文件夹结构：浅灰半透明后背拱框、右上角探出的柔光彩色小球（蓝/橙、紫/粉、绿/蓝）、与主体无缝衔接的弧形文件夹标签页、左上角内凹圆形序号徽章 `01`、底部内凹标签胶囊与 `< 1/3 >` 分页胶囊。
   - 精简页面顶部与标题区：去掉顶部栏 `.report-course-chip`（课节名胶囊）与 `学习助手` 按钮；去掉 `.recap-outcome` 中的 `学习成果` 标签；去掉 `学习过程` 旁的 `.pin-meta` 统计文字示意，保留右侧 `查看全部记录 ›`。
   - 另在工作区根目录导出独立离线单文件版 `学习报告页-视觉调整单文件版.html`（约 140 KB，无外部依赖，便于视觉同事直接打开微调）。

2. **MindIE 实验欢迎页（`开始你的实验吧`）**
   - 涉及文件：`assets/js/mindie-start.js`、`assets/css/npu-quota.css`、`learn.html`（`?v=preview-code1229b`）
   - `推理结果预览`（`.mindie-preview-inline-title`）移至 `MindIE 文本生成实验` 同一水平行右侧对齐。
   - 将原 `<pre>` 预览文本升级为与 `.doc-code` 一致的浅色代码块卡片（`.mindie-preview-code`），带 `▾ text ∨` 可折叠顶栏、复制按钮、蓝灰色行号栏（`1`–`2`）与 `输入`/`输出` 语义高亮；同时覆盖 `.ex-start-page button` 继承边距，确保顶栏保持紧凑高度。
   - 移除 `assets/css/npu-quota.css` 中隐藏右侧 `#unifiedCompanion` 并拉满全宽的规则（`?v=with-assistant1229`），让 MindIE 实验欢迎页保持与右侧「学习助手」面板并列展示。

3. **MindIE 实验助手卡片与通过弹窗流程**
   - 涉及文件：`assets/js/mindie-prompt-lab.js`、`assets/css/mindie-prompt-lab.css`、`report-preview/report.js`、`learn.html`（`?v=pass-modal1229`）
   - **命令示例**：升级为浅色 `.mindie-doc-code` 代码块卡片（`▾ bash ∨` 折叠/展开、一键复制对勾反馈、行号 `1`–`7` 与单遍安全分词高亮）。
   - **标题与图标**：`实验目标` 与 `执行要点` 前置 16×16 线性图标（靶心 / 清单）、去掉冒号，字号与字重统一为与 `命令示例` 一致的 `13px / 600`。
   - **箭头对齐**：将实验卡片标题与 4 个步骤行的 Unicode 箭头（`⌃`/`⌄`）统一替换为居中的 16×16 SVG，并固定 `20×20` 右对齐容器绕中心旋转，展开与收起状态 `0px` 水平偏差。
   - **达标结果**：将 `.mindie-prompt-acceptance` 移出灰紫色 `.mindie-prompt-lab-detail` 卡片作为独立同级卡片，前置绿色圆形对勾图标；`一键检测` 改为透明 `icon + 文字` 按钮样式。
   - **通过流程与闪电光束祝贺特效**：移除 `report-preview/report.js` 中 `MutationObserver` 在 `data-result="pass"` 时的立即自动跳转，并暴露 `window.AscendStudyReport.open()`。点击 `一键检测` 通过后留在当前实验页，**默认播放多邻国风格的从下往上光束柱、扩散能量环、金色/蓝光闪电及上升星光粒子动画**（`?celebrate=confetti` 可切回彩带撒花版），同时居中弹出加高确认弹窗（`min(584px, 92vw)`、`min-height: 280px`，标题 `22px`、正文 `16.5px`，右上角探出透明底 3D 鼓掌小手 `assets/images/pass-clap-hands.png`，文案 `您已通过文本推理实验，完成了这门课程的学习，是否需要自动将学习经验生成心得？`），左侧为 `生成学习心得` 主按钮，右侧依次为 `不用了，谢谢` 纯文字按钮与 loading 倒计时（`15秒后为您自动跳转到生成学习心得界面`）。
   - **实验终端高度**：调整 `assets/css/mindie-expert-review.css` 中 `.ex-editor` 默认终端高度为 `224px`（展开态 `minmax(300px, 52%)`），并优化 `.expert-terminal-enter-hint` 样式与 `scrollTop = output.scrollHeight` 自动滚动（`?v=terminal-fit1229`），刚好紧凑完整显示 7 行 `curl` 命令与「敲击回车显示结果 ↵」。
   - **发布确认弹窗与成功提示**：调整 `report-preview/growth.js`、`report-preview/report.css`（`?v=confirm-left1229`），将 `.review-confirm` 弹窗中的 `确认发布` 主按钮移至左侧、`取消` 移至右侧；点击 `确认发布` 后在页面顶部居中弹出简洁的绿色 `发布成功` 提示条（带对勾图标）。
   - **学习报告页 3D 图标实物夹板视觉升级**：按 `学习报告页-3D图标版.html` 迁移木质实物夹板外框（`.writing-board`）、金属夹具（`.board-clamp`）、点阵画布、淡紫桃粉渐变摘要横幅、透明底 3D 教学图标雪碧图（`report-preview/marks/topic-objects-3d.png`，`720×240` RGBA / 140 KB，蓝色书本/紫色问号/绿色烧瓶，悬浮上浮微动）、文件夹后卡抽拉翻页动效（WAAPI）、一体化 `我的心得` 输入卡与 `后续成长` 卡（`?v=3d-board1229b`）；将非当前态 `.record-sheet[inert]` / `.exiting` 移出文档流并增加高度上限（`.pin-digest` `140px` / `.pin-desc` `128px`）与 `fitField` 宽度守卫及首帧重算，避免长摘录或未布局完成时撑高三张卡片产生底部空白；完整保留动态 MindIE / Ascend C 课程内容、`[已选 N 个平台] [预览] [确认发布]` 标题行按钮组、三平台预览样式（昇腾博客 / GitCode / 小红书）以及左置确认发布弹窗与绿色 `发布成功` 提示。
   - **进度条文案统一**：将沉浸式学习进度条/时间轴上所有展示的「实践」字样统一改为「实验」（涵盖 `video-reference-shell.js`、`mindie-expert-review.js`、`operator-immersive.js`、`mindie-learning-integration.js`、`mindie-learning-integration-stepwise.js`、`immersive-learning-v2.css`、`learn.html`，`?v=timeline-exp1229`），不影响内部课程 `kind === '实践'` 路由字段。
   - **测一测结果页课程封面更新**：将首页「测一测」推荐结果的三张卡片封面替换为玻璃质感新插图（`crystal-course.png`、`crystal-path.png`、`crystal-cert.png`，`home-source-search-quiz.js?v=crystal1229`）。
   - **移除「学习方案探索」搜索界面并接入现网兜底**：移除首页 `#courseFlow` 弹窗及 `course-outline`/`course-compose`/`course-flow` 引用（`navigation.js` 同步加 `.filter(Boolean)` 防空，`?v=live-fallback1229`）；统一 `window.matchAscendHomeCourse()` 仅匹配内置课程，未命中时不再跳转内置搜索页，改为展示并跳转至现网 `https://www.hiascend.com/developer/edu/find-resource?keyword=...`。
   - **首页方向标签常显、认证直达与下拉预置卡保留**：移除 `assets/home22/layout-7.css` 在窄屏隐藏第 2、3 个标签的规则（改为横向可滑，确保 `CANN`、`生成式AI与模型`、`AI应用与智能体` 全宽常显，`?v=topics-all1229`）；将认证匹配提升为最高优先级（覆盖 `认证`/`微认证`/`ACDA`/`ACDP`/`ACDE`/`证书`/`考证`），匹配最相近认证名称并统一跳转至 `certification-path.html?track=inference&level=ACDP`；搜索下拉框保留原有预置课程卡（`昇腾开发学习路径`）与「搜索建议」，并移除卡片上多余的「内置课程」标签（`?v=clean-badge1230`）；仅在用户点击发送/回车提交且未命中预置关键词/课程时，携带关键词直达现网 `https://www.hiascend.com/developer/edu/find-resource?keyword=...`。

4. **首页搜索「推理」精准匹配**
   - 涉及文件：`assets/js/home-source-search-results.js`、`index.html`（`?v=inference-match1229`）
   - 在首页搜索下拉框中将 `value.includes('推理')` 设为最高优先级：输入任意包含「推理」的文本（如「我想学模型推理」「算子推理」），均优先展示 **`文本生成推理课程`**（带 `精准匹配` 标签，跳转 `course-preview.html?course=inference`）。

### 2. 验证结果

- 本地执行 `bash scripts/build-pages.sh` 通过，并输出 `算子实验发布文件与已验收版本一致`（未改动任何验收锁定文件）。
- 浏览器（`127.0.0.1:4185`）验证：
  - 学习报告页：三张磨砂文件夹卡片、精简顶栏/标题、翻页、草稿预览及离线单文件版均正常，0 JS 报错。
  - MindIE 欢迎页：`MindIE 文本生成实验` 与 `推理结果预览` 同行 `0px` 垂直中心偏差，预览代码顶栏 `37px`，示例切换/折叠/复制均正常。
  - MindIE 实验卡与通过弹窗：全部 5 个箭头 `x=640 / right=660` 精确对齐；`一键检测` 通过后留在实验页飘彩带并弹出 15 秒倒计时弹窗，`不用了，谢谢` 可关闭并取消倒计时，`生成学习心得` 可正常进入学习报告。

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
