# 训练课程第一课沉浸式适配

适用入口：`learn.html?course=training&unit=1-1`（22 分钟演示时间轴，使用课件帧演示视频视角）。

- 7 个知识节点：框架到 NPU、计算单元、存储层级、搬运与同步、训练运算映射、多核分块、性能观察。
- `training-intro-content.js` 是视频和白板共同内容源；每帧包含三段正文、图解、对照表。
- `training-intro-board.js` 使用相同正文生成三列打字白板，文字完成后展示独立图解和表格。
- 复用现行共享播放、预览、缩放、翻页、笔记与时间跳转；仅训练课程 1-1 接入，其他课节不变。
- 点击讲解白板播放进入自由笔记，自动保存截图、标记、课程、章节、节点和时间；再次点击退出标记。

## 内容依据

教学内容为架构抽象，不绑定某一芯片的单元数量、峰值算力、存储容量或时延；不同产品实现需以相应规格为准。

- [昇腾 AI Core 硬件架构概览](https://www.hiascend.com/doc_center/source/zh/canncommercial/80RC2/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0008.html)
- [计算单元](https://www.hiascend.com/doc_center/source/zh/canncommercial/80RC3/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0009.html)
- [Ascend C 硬件抽象与数据流](https://www.hiascend.com/doc_center/source/zh/canncommercial/80RC3/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0015.html)

## 验证

21 个 SVG（7张完整课件、7张透明视频前景、7张独立图解）可解析；视频7帧可加载。三列白板打字、翻页与视频时间同步已检查；实际绘制标记可保存JPEG截图并从笔记跳回02:30。测试笔记已移除。
