# 场景视觉还原门禁

界面修改先在独立工作树或预览目录完成。保留当前主工作区和原有本地入口用于对照。用户已确认的截图或明确标注是视觉基线，当前实现只作为检查入口。缺少确认稿时，先交付隔离预览供用户确认。

[场景清单](visual-gate.json)覆盖首页、课程详情、课程目录、视频、白板、实验欢迎页、实验执行、学习助手和认证路径。共用样式或组件变更时，所有受影响的场景都要验收。每个场景检查桌面和紧凑窗口，分别记录实际路由、截图与检查结论。截图与参考稿应对应同一状态。视口大小按清单取值，有用户指定的参考尺寸时加验该尺寸。

对照确认稿检查结构、对齐、间距、溢出、颜色、字体、图标与状态。再从常规入口实际操作。实验要跑到补代码、失败反馈和重试成功。资源卡和色值等可用浏览器读取计算样式，整体层级和密度仍需看预览。任一项不符就回到隔离预览修正，截图和记录随补丁刷新。超出确认稿的视觉决策先请用户确认。

## 执行

从隔离预览导出 Git 补丁。在验收记录里填写补丁 SHA-256、已确认基线、实际截图和逐项结果。收到对这一版的明确确认后，再写入最终验收记录。维护者必须据实记录确认来源，脚本负责校验记录、文件和补丁一致性。

```sh
node scripts/visual-gate.mjs check /tmp/candidate.patch /tmp/review.json lab-welcome
node scripts/visual-gate.mjs apply /tmp/candidate.patch /tmp/review.json lab-welcome
```

传入所有受影响的场景 ID。记录使用以下结构，两个视口均需填写 `common` 和该场景下的所有检查项。文件路径相对于验收记录，SHA-256 可用 `shasum -a 256 文件路径` 取得。

```text
patchSha256: 补丁的 SHA-256
decision: approved
approval: 用户确认本版的消息或评审引用
scenes.<场景>.baseline: { file, sha256, approval }
scenes.<场景>.viewports.<desktop|compact>.route: 实际预览地址
scenes.<场景>.viewports.<desktop|compact>.screenshot: { file, sha256 }
scenes.<场景>.viewports.<desktop|compact>.checks.<检查项>: { passed: true, observation: 实际观察或测量结果 }
```

门禁失败返回非零退出码。只有记录齐全、检查全部通过且补丁可干净应用时，`apply` 才会写入主工作区。验收和合入不触发发布。
