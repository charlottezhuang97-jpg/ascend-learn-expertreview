# 项目协作记忆

## 仓库身份

- 本仓库及专家走查方案的作者是 GitHub 用户 `charlottezhuang97-jpg`。提交的 Author 和 Committer 均使用 `charlottezhuang97-jpg <288195996+charlottezhuang97-jpg@users.noreply.github.com>`。
- 提交作者、提交者与交付署名只使用上述仓库所有者身份。提交前检查身份，提交后复核 Git 记录。

这是 `ascend-learn-expertreview` 的持续交付约定。开发或修改本仓库界面时，先读 [当前 demo 视觉基线](design-system/current-demo-visual.md) 和项目 skill [ascend-learning-visual](.agents/skills/ascend-learning-visual/SKILL.md)，并以用户最近确认的设计稿为最高优先级。

- 首页、课程详情、沉浸学习、学习助手和认证路径须保持同一现行视觉语言；旧版探索页面仅供回溯，不作为新交付模板。
- 沉浸学习的当前框架是顶部课节区、单一主视角、右侧独立学习助手、底部模式栏与语义时间线。视频／白板／实验切换是同一学习会话。
- 新视觉先查现行页面与资源；不复用已废弃的图标、旧面板或多层容器装饰。对外观或交互做出新决定时，同步设计系统。
- 首次绘制必须与最终框架一致；不得先显示旧版界面再由 JavaScript 覆盖。

本文件记录设计方向，不授权自动提交、推送或部署；这些动作按当前用户指令执行。

课程 PPT 图、视频课件、进度缩略图与讲解白板的新增或统一工作，使用项目 skill [ascend-course-media](.agents/skills/ascend-course-media/SKILL.md)，按同源蓝图生成并区分自动校验、浏览器交互检查和视觉抽查。
