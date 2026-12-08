# 视频图片与讲解白板制作工作流

## 一张图对应一个知识节点

每个节点使用稳定 id，记录课程、节点序号、视频时间、原图、原图来源和讲解白板内容。视频与讲解白板共用节点序号；切换视角不改变当前节点。

本次样例：`operator / node 2 / ai-core-parallel-architecture`，视频图片为 `assets/images/operator-theory/ai-core-parallel-reference.png`，白板数据为 `assets/js/operator-board-node2.js` 的 `OperatorBoardFrames[1]`。

## 分工

1. 视频适配：优先从设计文件提取原图，保持完整内容和比例，将图片接入节点点击、时间线、字幕与预览缩略图。
2. 白板适配：逐字识别原图标题、分节标题和正文，按原图语义分为三列；不能用总结替代原文，不能添加图片没有的新结论。术语、数值、公式及顺序逐项对照原图核对。
3. 配图：优先提取同一图片中的原示意图，放在三列文字下方，图例、箭头和标签全部保留。裁取时不截断原图内容。
4. 动效：复用三列打字机顺序：标题→第一列→第二列→第三列→下方图。离开节点时终止旧打字任务；再次进入当前节点重新播放；系统减弱动态效果时直接显示全文。
5. 独立验收：点击节点核对视频原图，切换讲解白板检查内容一致、三列排版、配图完整和打字效果，再切换回视频确认节点一致。检查窄屏按单列显示及纵向滚动。

## 接入接口

- 视频维护 `OperatorVideoNodes` 节点数组；当前节点索引按 0 开始。
- 白板维护 `OperatorBoardFrames[index]`，包含 `id/title/columns[{heading,text}]/figure/figureAlt`。
- `OperatorThreeBoard.hasPage(index)` 表示该页已有配套白板。
- `OperatorThreeBoard.markup(index)` 提供可选中文字内容。
- `OperatorThreeBoard.render(roots,index,isCurrent)` 执行打字；`isCurrent()` 在节点切换后返回 false，防止旧内容继续写入。
- 页面先加载 `operator-board-node2.js`，再加载 `operator-immersive.js`；同页新增图片时扩充共用节点/白板数据，不再另起一套播放器。

## 后续上传图片

每批先给图片编号，按“视频节点图片适配”和“原文识别→三列白板”两条任务并行；统一稳定 id 与节点顺序，最后由独立验收者核对文字完整性和视频/白板一一对应。识别不清的字先查原图资源；仍不清时标记待核对，不能自行补写。


2026-12-04：训练课程第一课（training / 1-1）采用同一机制。`training-intro-content.js` 的7个frame同时定义视频文字、三列白板、独立图解、对照表与时间节点；复用operator-immersive共享播放、进度、预览和翻页，training-intro-board提供三列打字，统一笔记层保存当前课程与节点。
