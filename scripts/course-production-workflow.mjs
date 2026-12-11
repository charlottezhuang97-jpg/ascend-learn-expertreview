#!/usr/bin/env node
/** Pure Node course assets generator. Run with --help for the CLI contract. */
import { readFile, mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const schema = JSON.parse(await readFile(new URL('./course-blueprint.schema.json', import.meta.url), 'utf8'));
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// CJK characters use one em; Latin characters use a conservative 0.64 em.
const width = text => Array.from(text).reduce((n, c) => n + (/[^\u0000-\u00ff]/u.test(c) ? 1 : .64), 0);
function wrap(text, max) {
  const result = []; let line = '';
  for (const c of text) {
    if (c === '\n') { result.push(line); line = ''; continue; }
    if (line && width(line + c) > max) { result.push(line); line = ''; }
    line += c;
  }
  result.push(line); return result;
}
function checkShape(value, rule, at, errors) {
  if (rule.$ref) rule = schema.$defs[rule.$ref.split('/').at(-1)];
  const ok = rule.type === 'array' ? Array.isArray(value) : rule.type === 'object' ? value !== null && typeof value === 'object' && !Array.isArray(value) : rule.type === 'integer' ? Number.isInteger(value) : typeof value === rule.type;
  if (!ok) { errors.push(`${at}: expected ${rule.type}`); return; }
  if (rule.enum && !rule.enum.includes(value)) errors.push(`${at}: expected ${rule.enum.join('|')}`);
  if (typeof value === 'string') {
    if (rule.minLength && value.length < rule.minLength) errors.push(`${at}: text is empty`);
    if (rule.pattern && !new RegExp(rule.pattern).test(value)) errors.push(`${at}: invalid text / identifier / URL`);
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(value)) errors.push(`${at}: invalid XML control character`);
  }
  if (rule.minimum !== undefined && value < rule.minimum) errors.push(`${at}: minimum is ${rule.minimum}`);
  if (Array.isArray(value)) {
    if (rule.minItems !== undefined && value.length < rule.minItems || rule.maxItems !== undefined && value.length > rule.maxItems) errors.push(`${at}: item count must be ${rule.minItems ?? 0}..${rule.maxItems ?? '∞'}`);
    value.forEach((entry, i) => checkShape(entry, rule.items, `${at}[${i}]`, errors));
  } else if (rule.type === 'object') {
    for (const key of rule.required ?? []) if (!Object.hasOwn(value, key)) errors.push(`${at}.${key}: required`);
    for (const [key, spec] of Object.entries(rule.properties ?? {})) if (Object.hasOwn(value, key)) checkShape(value[key], spec, `${at}.${key}`, errors);
  }
}
function unique(items, at, errors) {
  const seen = new Set();
  items.forEach(item => { if (seen.has(item.id)) errors.push(`${at}: duplicate id ${item.id}`); seen.add(item.id); });
}
function fit(text, max, lines, at, errors) { if (wrap(text, max).length > lines) errors.push(`${at}: exceeds slide capacity (${lines} lines); split this knowledge point`); }
export function validateBlueprint(data) {
  const errors = []; checkShape(data, schema, '$', errors);
  if (errors.length) return errors;
  unique(data.modules, '$.modules', errors); unique(data.sources ?? [], '$.sources', errors);
  const sources = new Set((data.sources ?? []).map(s => s.id));
  const sourceUrls = new Set((data.sources ?? []).map(s => s.url));
  data.modules.forEach((module, mi) => {
    unique(module.lessons, `modules[${mi}].lessons`, errors);
    module.lessons.forEach((lesson, li) => {
      const root = `modules[${mi}].lessons[${li}]`; let previous = -1;
      const kind=lesson.kind||'课程';
      if(kind==='课程'&&(!lesson.knowledge.length||lesson.durationSeconds<=0))errors.push(`${root}: 视频课程需要知识节点与正时长`);
      if(kind==='实践'&&(!lesson.practice?.starter||!lesson.practice?.solution||!lesson.practice?.input||!lesson.practice?.tasks?.length||!/^https:\/\//.test(lesson.practice?.sourceUrl||'')))errors.push(`${root}: 实践必须提供IDE代码、输入、参考实现、任务与来源`);
      if(['测验','认证','微认证'].includes(kind)){
        if(!lesson.assessment||!['official','self-check'].includes(lesson.assessment.mode))errors.push(`${root}: 考试环节缺少有效 assessment 模式`);
        else if(lesson.assessment.mode==='official'&&(!lesson.assessment.scope?.length||!/^https:\/\/www\.hiascend\.com\/edu\/certification\/detail\//.test(lesson.assessment.officialUrl||'')))errors.push(`${root}: 官方认证需真实认证详情入口`);
        else if(lesson.assessment.mode==='self-check'&&(!lesson.assessment.questions?.length||lesson.assessment.questions.some(q=>!q.options?.length||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)))errors.push(`${root}: 自测题目或答案不完整`);
      }

      unique(lesson.knowledge.map((k, i) => ({id: k.id ?? `knowledge-${i + 1}`})), `${root}.knowledge`, errors);
      lesson.knowledge.forEach((k, ki) => {
        const at = `${root}.knowledge[${ki}]`;
        if (ki === 0 && k.timeSeconds !== 0) errors.push(`${at}.timeSeconds: first knowledge point must start at 0`);
        if (k.timeSeconds <= previous || k.timeSeconds >= lesson.durationSeconds) errors.push(`${at}.timeSeconds: must increase strictly and remain below durationSeconds`);
        previous = k.timeSeconds;
        if (k.table.some(row => row.length !== k.table[0].length)) errors.push(`${at}.table: all rows must match header width`);
        unique(k.diagram.nodes, `${at}.diagram.nodes`, errors);
        const ids = new Set(k.diagram.nodes.map(n => n.id));
        (k.diagram.edges ?? []).forEach(edge => { if (!ids.has(edge.from) || !ids.has(edge.to)) errors.push(`${at}.diagram.edges: unknown node ${edge.from} → ${edge.to}`); });
        (k.sourceRefs ?? []).forEach(ref => { if (!sources.has(ref)) errors.push(`${at}.sourceRefs: unknown source ${ref}`); });
        (k.sources ?? []).forEach(url => { if (!sourceUrls.has(url)) errors.push(`${at}.sources: URL missing from course.sources: ${url}`); });
        fit(k.title, 31, 1, `${at}.title`, errors);
        k.columns.forEach((c, ci) => { fit(c.heading, k.layout==='three-column'?17.5:25, 1, `${at}.columns[${ci}].heading`, errors); fit(c.text, k.layout==='three-column'?17.5:25, k.layout==='three-column'?10:3, `${at}.columns[${ci}].text`, errors); });
        k.diagram.nodes.forEach((n, ni) => fit(n.label, 10, 2, `${at}.diagram.nodes[${ni}].label`, errors));
        if (k.caption) fit(k.caption, 35, 1, `${at}.caption`, errors);
        k.table.forEach((row, ri) => row.forEach((cell, ci) => fit(cell, (1450 / row.length - 32) / 19, k.table.length > 4 ? 1 : 2, `${at}.table[${ri}][${ci}]`, errors)));
      });
    });
  });
  return errors;
}
const defs = `<defs><linearGradient id="bg" x2=".4" y2="1"><stop stop-color="#edf5fb"/><stop offset=".27" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#dceafb"/></linearGradient><linearGradient id="glass" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#e2edff"/><stop offset="1" stop-color="#d8d1ff"/></linearGradient><linearGradient id="blue" x2=".8" y2="1"><stop stop-color="#8bd4ff"/><stop offset="1" stop-color="#477ae9"/></linearGradient><filter id="shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#6b8dc9" flood-opacity=".18"/></filter><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8" fill="#7898ce"/></marker></defs>`;
function textBlock(text, x, y, size, max, color = '#2c3a50', weight = 400, anchor = 'start') {
  return wrap(text, max).map((line, i) => `<text x="${x}" y="${y + i * size * 1.4}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(line)}</text>`).join('');
}
function nodeLabelLines(text, max) {
  const tokens = text.match(/[A-Za-z0-9_.+\/-]+|\s+|./gu)||[];
  const lines=[];let line='';
  for(const token of tokens){if(line&&width(line+token)>max){lines.push(line.trim());line='';}line+=token;}
  if(line)lines.push(line.trim());
  if(lines.length>1&&width(lines.at(-1))<1.5){const previous=lines.at(-2),match=previous.match(/^(.*?)([\u4e00-\u9fff]{1,2})$/u);if(match&&width(match[2]+lines.at(-1))<=max){lines[lines.length-2]=match[1];lines[lines.length-1]=match[2]+lines.at(-1);}}
  return lines;
}
function diagramMarkup(d) {
  const count = d.nodes.length;
  const nodeW=count<=3?240:210,nodeH=count<=3?(d.type==='cycle'?140:180):120,font=count<=3?36:28;
  const positions = d.nodes.map((_, i) => {
    if (d.type === 'cycle') { const angle = i / count * Math.PI * 2 - Math.PI / 2; return [400 + Math.cos(angle) * 250, 205 + Math.sin(angle) * 125]; }
    if (['parallel','mindmap'].includes(d.type)) {
      if (i === 0) return [130, 205];
      if (count <= 3) return [550, count === 2 ? 205 : 105 + (i - 1) * 200];
      if (count <= 4) return [550, 80 + (i - 1) * 250 / Math.max(1, count - 2)];
      return [390 + ((i - 1) % 2) * 270, 80 + Math.floor((i - 1) / 2) * 125];
    }
    if (count <= 3) return [130 + i * 270, 205];
    return [130 + (i % 3) * 270, 115 + Math.floor(i / 3) * 185];
  });
  const edges = d.edges ?? (d.type === 'comparison' ? [] : ['parallel','mindmap'].includes(d.type) ? d.nodes.slice(1).map(n => ({from: d.nodes[0].id, to: n.id})) : d.nodes.slice(1).map((n, i) => ({from: d.nodes[i].id, to: n.id})).concat(d.type === 'cycle' ? [{from: d.nodes.at(-1).id, to: d.nodes[0].id}] : []));
  const connections = edges.map(edge => {
    const a = positions[d.nodes.findIndex(n => n.id === edge.from)], b = positions[d.nodes.findIndex(n => n.id === edge.to)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const ratio = Math.min((nodeW/2) / (Math.abs(dx) || 1), (nodeH/2) / (Math.abs(dy) || 1), .46);
    return `<path d="M${a[0] + dx * ratio} ${a[1] + dy * ratio}L${b[0] - dx * ratio} ${b[1] - dy * ratio}" fill="none" stroke="#7898ce" stroke-width="3" marker-end="url(#arrow)"/>`;
  }).join('');
  return connections + d.nodes.map((node, i) => {
    const [x, y] = positions[i]; const blue = i === 1;
    const labelFont=Math.max(22,Math.min(font,Math.floor((nodeW-32)/width(node.label))));
    const lines=nodeLabelLines(node.label,(nodeW-28)/labelFont);
    const label=lines.map((line,index)=>`<text x="${x}" y="${y-(lines.length-1)*labelFont*.7+labelFont*.34+index*labelFont*1.4}" font-size="${labelFont}" font-weight="500" fill="${blue?'#fff':'#344255'}" text-anchor="middle">${esc(line)}</text>`).join('');
    return `<g><rect x="${x-nodeW/2}" y="${y-nodeH/2+10}" width="${nodeW}" height="${nodeH}" rx="26" fill="#ccd9f0" opacity=".72"/><rect x="${x-nodeW/2}" y="${y-nodeH/2}" width="${nodeW}" height="${nodeH}" rx="26" fill="url(#${blue ? 'blue' : 'glass'})" stroke="#fff" stroke-width="3" filter="url(#shadow)"/>${label}</g>`;
  }).join('');
}
function svg(k, mode, context = {}) {
  const diagramOnly = mode === 'diagram'; const body = [];
  if (mode === 'full') {
    body.push('<rect width="1600" height="900" rx="16" fill="url(#bg)"/>');
    body.push('<g fill="none" stroke="#fff" stroke-width="1.2" opacity=".8">');
    for (let x = -600; x < 2300; x += 95) body.push(`<path d="M${x} 900Q800 655 ${520+(x+600)/5} 708"/>`);
    for (let y = 740; y <= 965; y += 25) body.push(`<path d="M0 ${y}Q800 ${y-95} 1600 ${y}"/>`);
    body.push('</g>');
  }
  if (diagramOnly) body.push(diagramMarkup(k.diagram));
  else {
    body.push(textBlock(k.title,94,111,44,31,'#bf231c',600));
    // Match the confirmed Ascend C lecture: explanatory copy above, table left, diagram right.
    let copyY = 185;
    if(k.layout==='three-column'){
      k.columns.forEach((c,i)=>{
        const x=94+i*485;
        body.push(textBlock(c.heading,x,185,27,17.5,'#344255',600));
        body.push(textBlock(c.text,x,237,24,17.5,'#344255'));
        copyY=Math.max(copyY,237+wrap(c.text,17.5).length*33.6);
      });
    }else for (const c of k.columns) {
      const paragraph = c.heading + '：' + c.text;
      const lines = wrap(paragraph, 57);
      body.push(textBlock(paragraph,94,copyY,26,57,'#344255'));
      copyY += Math.max(58, lines.length * 36.4 + 14);
    }
    const contentY = Math.max(k.layout==='three-column'?575:425, copyY + 12);
    if(contentY>640)throw new Error(`${k.id}: lecture prose leaves insufficient space for its table and diagram`);
    body.push(textBlock(k.tableTitle || '要点与检查标准',94,contentY,27,25,'#527eb2',600));
    body.push(textBlock(k.diagramTitle || '关系与执行过程',880,contentY,27,25,'#527eb2',600));
    const tableY=contentY+30, tableH=Math.min(305,795-tableY), tableW=690;
    const rowH=tableH/k.table.length, colW=tableW/k.table[0].length;
    body.push(`<rect x="94" y="${tableY}" width="${tableW}" height="${tableH}" rx="15" fill="#fff" stroke="#dbe6f3"/>`);
    body.push(`<path d="M109 ${tableY}H769Q784 ${tableY} 784 ${tableY+15}V${tableY+rowH}H94V${tableY+15}Q94 ${tableY} 109 ${tableY}" fill="#e9f0ff"/>`);
    k.table.forEach((row,ri)=>{
      if(ri)body.push(`<path d="M94 ${tableY+ri*rowH}H784" stroke="#e2eaf4"/>`);
      row.forEach((cell,ci)=>{
        let font=22;
        while(font>14 && wrap(cell,(colW-30)/font).length*font*1.4>rowH-14)font--;
        const max=(colW-30)/font, lines=wrap(cell,max);
        body.push(textBlock(cell,109+ci*colW,tableY+ri*rowH+(rowH-lines.length*font*1.4)/2+font,font,max,'#344255',ri?400:500));
        if(ri===0&&ci)body.push(`<path d="M${94+ci*colW} ${tableY}V${tableY+tableH}" stroke="#e2eaf4"/>`);
      });
    });
    body.push(`<svg x="850" y="${tableY+8}" width="675" height="${Math.min(300,tableH)}" viewBox="0 0 800 410">${diagramMarkup(k.diagram)}</svg>`);
    if(k.caption)body.push(textBlock(k.caption,1185,Math.min(817,tableY+tableH+30),20,34,'#7889a3',400,'middle'));
    body.push(textBlock((context.courseTitle||'昇腾开发课程')+' · 学习讲义',94,856,17,70,'#76879e'));
    body.push(textBlock(`${context.page||1} / ${context.count||1}`,1460,856,17,15,'#76879e'));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${diagramOnly?'800 410':'1600 900'}" role="img" aria-label="${esc(k.title)}"><title>${esc(k.title)}</title>${defs}<g font-family="HarmonyOS Sans SC,PingFang SC,Microsoft YaHei,sans-serif">${body.join('')}</g></svg>\n`;
}
function boardHtml(k, diagramPath) {
  const rows=k.table;
  return `<div class="expert-board-copy iv-board-selectable board-three operator-frame-board lecture-slide-board"><h2>${esc(k.title)}</h2><div class="lecture-slide-copy">${k.columns.map(c=>`<section class="board-three-column"><p>${esc(c.heading)}：${esc(c.text)}</p></section>`).join('')}</div><figure class="operator-frame-figure"><div class="board-media-table"><table><caption>${esc(k.tableTitle||'要点与检查标准')}</caption><thead><tr>${rows[0].map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row=>`<tr>${row.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="board-media-diagram"><h3>${esc(k.diagramTitle||'关系与执行过程')}</h3><img src="${esc(diagramPath)}" alt="${esc(k.title)}">${k.caption?`<figcaption>${esc(k.caption)}</figcaption>`:''}</div></figure></div>`;
}
export async function buildBlueprint(data, outputDir) {
  const errors = validateBlueprint(data);
  if (errors.length) throw new Error(errors.join('\n'));
  const result = structuredClone(data); const planned = [];
  for (const module of result.modules) for (const lesson of module.lessons) {
    if((lesson.kind||'课程')!=='课程')continue;
    lesson.knowledge.forEach((k, index) => {
      const id = k.id ?? `knowledge-${index+1}`;
      const base = `${result.courseKey}/${module.id}/${lesson.id}/${id}`;
      const generated = {video: `${base}.svg`, foreground: `${base}-content.svg`, diagram: `${base}-diagram.svg`};
      k.generated = {...generated, boardHtml: boardHtml(k, generated.diagram)};
      for (const [key, mode] of [['video','full'],['foreground','foreground'],['diagram','diagram']]) planned.push([generated[key], svg(k,mode,{courseTitle:result.title,page:index+1,count:lesson.knowledge.length})]);
    });
  }
  // JSON content cannot terminate a surrounding script if consumers inline the file.
  const json = JSON.stringify(result).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  planned.push(['course-lesson-blueprints.js', `/* Generated from course blueprint; edit the JSON source. */\nwindow.CourseLessonBlueprints = Object.assign(window.CourseLessonBlueprints || Object.create(null), JSON.parse(${JSON.stringify(`{${JSON.stringify(data.courseKey)}:${json}}`)}));\n`]);
  // Refuse replacement of any existing generated file; use a new output folder.
  for (const [relative] of planned) {
    try { await access(path.join(outputDir,relative)); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    throw new Error(`Output already exists: ${path.join(outputDir,relative)}. Choose a fresh --out directory.`);
  }
  for (const [relative, content] of planned) { const filename = path.join(outputDir,relative); await mkdir(path.dirname(filename),{recursive:true}); await writeFile(filename,content,{flag:'wx'}); }
  return {outputDir: path.resolve(outputDir), files: planned.length, knowledgePoints: (planned.length-1)/3};
}
async function main(args) {
  if (!args.length || args.includes('--help')) {
    console.log('Usage:\n  node scripts/course-production-workflow.mjs validate <blueprint.json>\n  node scripts/course-production-workflow.mjs build <blueprint.json> --out <fresh-output-directory>\n\nOutput: course-lesson-blueprints.js + <courseKey>/<moduleId>/<lessonId>/<knowledgeId>{,-content,-diagram}.svg\nNo dependencies; Node.js 18+. Existing output files are never overwritten.'); return;
  }
  const [command, input, ...flags] = args;
  if (!['validate','build'].includes(command) || !input || command === 'validate' && flags.length || command === 'build' && (flags.length !== 2 || flags[0] !== '--out' || !flags[1])) throw new Error('Invalid arguments. Use --help.');
  const data = JSON.parse(await readFile(path.resolve(input),'utf8'));
  const errors = validateBlueprint(data);
  if (errors.length) throw new Error(errors.join('\n'));
  if (command === 'validate') console.log(`Valid blueprint: ${path.resolve(input)}`);
  else console.log(JSON.stringify(await buildBlueprint(data,path.resolve(flags[1])),null,2));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch(error=>{console.error(`Course workflow failed:\n${error.message}`); process.exitCode=1;});
