---
name: course-title-audit
description: 核对昇腾开发者学习中心首页课程卡、课程详情及沉浸式学习页的课程和课节标题。修改课程、入口、目录、实验跳转或发布站点时使用。
---

# 课程标题一致性检查

1. 在仓库根目录运行 `bash scripts/build-pages.sh`，将发布包作为检查对象。
2. 使用 Node.js 22，运行 `npm install --no-save --no-package-lock playwright@1.62.1` 和 `npx playwright install chromium`。已有 Chrome 时可设置 `CHROME_CHANNEL=chrome`。
3. 运行 `node .agents/skills/course-title-audit/scripts/check.mjs .pages-dist`。查看根目录的 `course-title-audit.json`，逐条核对异常的路径、期望值与实测值。检查失败时退出码为 1。
4. 核对首页精选和开发场景的课程名、详情主标题、课节名称及沉浸式页的实际标题。用课程、课节编号和视角共同识别入口。MindIE 的视频和实验可共用 1-1，区分 mode=ide。认证、活动和外部课程不在此检查范围内。
5. 优先修正课程来源和路由。首页场景使用 `assets/js/learning-route-manifest.js`，详情使用 `assets/js/course-preview.js` 和课程蓝图。涉及课程源数据时，用 `node scripts/build-learning-route-manifest.mjs` 再生成清单，检查变动后重跑浏览器验证。
6. 汇报覆盖的卡片、课节数和剩余异常。GitHub Actions 在部署前执行同一检查，并保存检查结果。
