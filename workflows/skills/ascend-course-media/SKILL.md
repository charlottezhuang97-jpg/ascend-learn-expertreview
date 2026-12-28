---
name: ascend-course-media
description: 在此昇腾学习中心项目中，按已确认 Ascend C 视觉制作课程课件图，同步视频、时间线缩略图与可打字白板，并巡检首页课程及非认证学习路径。用于补课、换课件风格或修复视频白板内容不一致。
---

# 昇腾课程媒体生产与验收

本目录发布包附带 `project-support/` 作为可运行的生成器快照。解压后可执行 `node scripts/run.mjs` 生成配套课件；在原项目的 `.agents/skills/` 安装时优先复用项目脚本。配套快照用于素材生产与校验，页面接入仍需原项目共享播放器。

在仓库根执行。本技能维护现行 `learn.html`，不重建播放器；用户最新参考图优先。先读 `AGENTS.md`、`design-system/current-demo-visual.md` 与 `.agents/skills/ascend-learning-visual/SKILL.md`。

## 从入口到知识点

1. 从 `index.html` 实际 DOM 链接、`assets/js/home-v2.js` 场景数据、`catalog.html`、搜索/测验推荐和非认证路径收集入口。排除认证节点；官方外链记录为外链，不伪造成本站课程。
2. 将每个入口解析成课程、课节、类型。`inference` 和 `mindie` 指同一文本生成推理课程；详情别名不能导致播放器回退训练内容。课程进入视频/白板；实践进入原生 HiDevLab IDE；测验进入答题页。不能为了统一视觉把实践、考试改成视频。
3. 核对当前课程目录与蓝图。用官方具体文档/代码页补正文，记录适用版本、来源和核对日期。无法访问的来源明确记录，不用首页地址冒充事实依据。

## 单源课件

- 数据维护于 `content/courses/*.json`；规范见 `scripts/course-blueprint.schema.json`。保留稳定课节/知识点 id；首节点为0秒，时间严格递增且小于课节时长。
- 同一 knowledge 的 `title/columns/table/diagram/timeSeconds` 同时生成完整 PPT 图、透明前景、独立关系图和白板 HTML。禁止另写一套白板文字或借用其他课缩略图。
- 视觉基准为 `assets/images/operator-theory/node-1.svg` 与当前 Ascend C 画面：1600×900，红标题、深灰正文三段、下方左侧对照表/右侧关系图、浅蓝表头、蓝紫节点、底部透视网格。正文段落不是三张卡片；不得把参考图整张贴进白板替代可选择的文字。
- 图的边表示真实依赖，表格承担对象/机制/检查点。长内容拆知识点，不缩小到不可读、不截断、不用通用标题凑页数。生成器的容量校验不能替代人工检查图意。
- Ascend C 已确认素材保留；其课节应选择对应帧，不能所有单元重复首讲全部内容。历史资产可归档，现行页面不得继续引用旧课件。

## 一键生成与数据检查

```sh
node .agents/skills/ascend-course-media/scripts/run.mjs
```

复用 `scripts/build-learning-courses.mjs` 与共享 `scripts/course-production-workflow.mjs` 生成，随后检查活动类型、资源、时间和视频/白板正文一致性。仅复核已有图片并刷新 JSON 检查报告：

```sh
node .agents/skills/ascend-course-media/scripts/run.mjs --check
```

新增课程除蓝图外还须在 `learn.html` 注册其生成数据脚本，并核对目录与首页路由；不能以生成图片成功代替页面接入。

结果清单：`docs/immersive-media-manifest.json`。入口审计：`docs/immersive-media-route-audit.json`。流程细节及来源边界见 `docs/course-production-workflow.md`。这些命令不抓取资料、不执行NPU实验、不发布线上。

## 接入到同一学习会话

检查 `course-library-adapter.js` → `operator-immersive.js` → `training-intro-board.js` 的契约：每帧完整图用于缩略图，透明前景用于视频，文字/图/表用于白板。MindIE 旧脚本不能在共享注册后覆盖新帧或再次安装播放器事件。

进度跳转、字幕、知识点选中、白板翻页必须对应同一课节同一秒数。切视角不重置进度；离开节点取消旧打字任务；减弱动态效果直接显示全文。笔记锚点保留 course/unit/knowledge/time，不混用课程。

## 浏览器验收与独立复核

- 从首页实际点击课程和非认证路径，核对目标路由与类型，不只测试手工拼接URL。保存入口矩阵及失败项。
- 全量遍历本轮讲解课节，核对标题、节点数、图片加载、首尾节点、同源文字图表和进度；另抽查中间节点。全量脚本检查与人工视觉抽查分别记录。
- 实际点击播放/暂停，确认旧演示事件不会强制跳到固定时间；仅验证 seek API 不足以证明播放正常。
- 在桌面及约901px宽度检查课件不裁切、文字不溢出、白板可选中/打字、图表后显示、缩略图可辨认；实践仍为IDE。对照播放/暂停、翻页和同秒切换视频→白板→视频。
- 保存 Ascend C 基准与各课程视频/白板/缩略图截图。用户要求独立视觉审核时，将截图、最新参考图、路由矩阵交给另一个子智能体，要求指出具体问题；修复后重新检查受影响项。
- 若仍有缺图、错课、旧帧或进度不同步，不宣称验收通过。报告自动检查覆盖、实际视觉抽查范围、未执行事项及本地预览链接。提交与发布只按当前用户授权执行。
