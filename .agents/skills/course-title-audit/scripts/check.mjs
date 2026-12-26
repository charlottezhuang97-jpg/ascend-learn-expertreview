import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFile } from 'node:fs/promises';

const base = pathToFileURL(resolve(process.argv[2] || '.') + '/');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(5000);
const errors = [];
const rows = [];
const normalize = text => text.replace(/\s+/g, ' ').trim();
const check = (path, expected, actual) => {
  if (!actual || normalize(expected) !== normalize(actual)) {
    errors.push({ path, expected, actual });
  }
};
const courseKey = link => new URL(link).searchParams.get('course').replace(/^mindie$/, 'inference');
const routeKey = link => {
  const params = new URL(link).searchParams;
  return [courseKey(link), params.get('unit'), params.get('mode') === 'ide' ? 'ide' : 'video'].join('/');
};
const text = selector => page.locator(selector).first().innerText();
const visited = new Set();
try {
  await page.goto(new URL('index.html', base).href);
  await page.waitForSelector('.pl3-scene-detail-link');
  const cards = await page.evaluate(() => {
    const featured = [...document.querySelectorAll('.entry-card[href*="course="]')].map(a => ({
      title: a.querySelector('strong').textContent, link: a.href, lessons: []
    }));
    const scenes = [...document.querySelectorAll('.pl3-scene-card')].map(card => ({
      title: card.querySelector('h3').textContent,
      collapsed: card.querySelector('.pl3-scene-toggle strong').textContent,
      link: card.querySelector('.pl3-scene-detail-link').href,
      lessons: [...card.querySelectorAll('.pl3-scene-row')].map(a => ({
        title: a.lastElementChild.textContent, link: a.href
      }))
    }));
    return [...featured, ...scenes];
  });
  if (!cards.length || !cards.some(card => card.lessons.length)) throw Error('未找到首页课程或课节');
  const details = new Map();
  for (const card of cards) {
    const key = courseKey(card.link);
    if (card.collapsed) check(key + ' 收起标题', card.title, card.collapsed);
    if (!details.has(key)) {
      const detailUrl = new URL('course-preview.html?course=' + key, base);
      await page.goto(detailUrl.href);
      const title = await text('#detailTitle');
      const lessons = await page.locator('.lesson-link[href*="learn.html"]').evaluateAll(links =>
        links.map(a => ({ title: a.querySelector('.unit-title').textContent, link: a.href })));
      details.set(key, { title, lessons });
    }
    const detail = details.get(key);
    check(key + ' 首页 → 详情', card.title, detail.title);
    const targets = [...card.lessons];
    if (card.link.includes('learn.html')) targets.push({link:card.link});
    if (!visited.has(key)) {
      targets.push(...detail.lessons);
      visited.add(key);
    }
    if (!targets.length) errors.push({ path:key, expected:'课程入口', actual:'缺失' });
    for (const target of targets) {
      const path = routeKey(target.link);
      check(path + ' 课程路由', key, courseKey(target.link));
      const matching = detail.lessons.find(item => routeKey(item.link) === path);
      if (!matching) {
        errors.push({path, expected:'课程详情中的对应课节', actual:target.title});
        continue;
      }
      if (target.title) check(path + ' 首页 → 详情', target.title, matching.title);
      if (rows.some(row => row.path === path)) continue;
      await page.goto(target.link);
      const practice = path.endsWith('/ide');
      const course = await text(practice ? '.ex-course [data-ex-directory]' : '.iv-course-name');
      const lesson = practice
        ? (await text('.ex-course .immersive-lesson-breadcrumb')).replace(/^\/\s*(?:\d+\s*)?/, '')
        : await text('.iv-part-title span:last-child');
      check(path + ' 课程', detail.title, course);
      check(path + ' 课节', matching.title, lesson);
      rows.push({path, course, lesson});
    }
  }
  const result = { cards: cards.length, routes: rows.length, errors, rows };
  await writeFile('course-title-audit.json', JSON.stringify(result, null, 2) + '\n');
  console.log('课程卡片', cards.length, '学习入口', rows.length, '异常', errors.length);
  if (errors.length) {
    console.error(JSON.stringify(errors, null, 2));
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
