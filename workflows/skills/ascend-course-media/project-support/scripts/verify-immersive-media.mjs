#!/usr/bin/env node
/** Check that lecture media and selectable board prose originate from one blueprint. */
import {readdir,readFile,writeFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const context={window:{},URLSearchParams,location:{search:'',pathname:'/course-preview.html'}};vm.createContext(context);
const files=(await readdir(new URL('assets/js/',root))).filter(f=>/^generated-course-.+\.js$/.test(f));
for(const f of files)vm.runInContext(await readFile(new URL('assets/js/'+f,root),'utf8'),context);
const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const normalize=s=>decode(s.replace(/<[^>]*>/g,'')).replace(/\s+/g,'');
for(const f of (await readdir(new URL('content/courses/',root))).filter(f=>f.endsWith('.json'))){const input=JSON.parse(await readFile(new URL('content/courses/'+f,root),'utf8'));assert(context.window.CourseLessonBlueprints?.[input.courseKey],f+': missing generated registration; rebuild assets');}
const adapter=await readFile(new URL('assets/js/course-library-adapter.js',root),'utf8');
const results=[];let nodes=0,assets=0;
for(const [key,course] of Object.entries(context.window.CourseLessonBlueprints||{})){
 for(const module of course.modules)for(const lesson of module.lessons){
  if(lesson.kind!=='课程'){assert(lesson.knowledge.every(k=>!k.generated),key+'/'+lesson.id+': non-lecture media');continue;}
  context.location.search='?course='+key+'&unit='+lesson.id;vm.runInContext(adapter,context);
  const active=context.window.ActiveImmersiveLesson;assert(active,key+'/'+lesson.id+': missing player registration');
  assert.equal(active.lessonId,lesson.id);assert.equal(active.frames.length,lesson.knowledge.length);
  const pages=[];
  for(const [i,k] of lesson.knowledge.entries()){
   assert(k.generated?.boardHtml,key+'/'+lesson.id+': missing board HTML');
   const svg=await readFile(new URL('assets/course-content/'+k.generated.video,root),'utf8');
   const video=normalize(svg),board=normalize(k.generated.boardHtml);
   const foreground=normalize(await readFile(new URL('assets/course-content/'+k.generated.foreground,root),'utf8'));
   const diagramSource=await readFile(new URL('assets/course-content/'+k.generated.diagram,root),'utf8');
   const diagram=normalize(diagramSource),diagramTextRuns=[...diagramSource.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)].map(m=>decode(m[1]));
   const expected=[k.title,...k.columns.map(c=>c.text),...k.table.flat()];
   for(const text of expected){assert(video.includes(normalize(text)),`${key}/${lesson.id}/${i}: slide missing ${text}`);assert(board.includes(normalize(text)),`${key}/${lesson.id}/${i}: board missing ${text}`);assert(foreground.includes(normalize(text)),`${key}/${lesson.id}/${i}: foreground missing ${text}`);}
   for(const column of k.columns)assert(board.includes(normalize(column.heading)),`${key}/${lesson.id}/${i}: board heading missing`);
   for(const node of k.diagram.nodes){for(const token of node.label.match(/[A-Za-z0-9_.+\/-]{2,}/g)||[])assert(diagramTextRuns.some(run=>run.includes(token)),`${key}/${lesson.id}/${i}: technical term split across lines: ${token}`);assert(diagram.includes(normalize(node.label)),`${key}/${lesson.id}/${i}: diagram label missing`);assert(video.includes(normalize(node.label)),`${key}/${lesson.id}/${i}: slide diagram label missing`);}
   if(k.caption)assert(video.includes(normalize(k.caption)),`${key}/${lesson.id}/${i}: caption missing`);
   for(const field of ['video','foreground','diagram']){await access(new URL('assets/course-content/'+k.generated[field],root));assets++;}
   assert.equal(active.times[i],k.timeSeconds);assert.equal(active.frames[i].title,k.title);
   pages.push({id:k.id,title:k.title,seconds:k.timeSeconds,slide:k.generated.video,foreground:k.generated.foreground,diagram:k.generated.diagram});nodes++;
  }
  results.push({course:key,unit:lesson.id,title:lesson.title,route:`learn.html?course=${key}&unit=${lesson.id}&mode=video`,duration:lesson.durationSeconds,pages});
 }
}
// Ascend C uses the confirmed artwork instead of regenerating its accepted slides.
await access(new URL('assets/js/operator-lesson-frames.js',root));
vm.runInContext(await readFile(new URL('assets/js/operator-lesson-frames.js',root),'utf8'),context);
for(const [unit,lesson] of Object.entries(context.window.OperatorLectureUnits)){
 assert(lesson.frames.length && new Set(lesson.frames).size===lesson.frames.length);
 const pages=[];
 for(const [i,frame] of lesson.frames.entries()){
  assert(Number.isInteger(frame)&&frame>=0&&frame<7);
  const slide=`assets/course-content/operator/${unit}/page-${i+1}.svg`,foreground=slide.replace('.svg','-content.svg');
  for(const f of [slide,foreground]){await access(new URL(f,root));assets++;}
  const svg=await readFile(new URL(slide,root),'utf8');
  assert(svg.includes('viewBox="0 0 1600 900"'),slide+': unexpected slide canvas');
  assert(svg.includes(`>${i+1} / ${lesson.frames.length}</text>`),slide+': wrong lecture page number');
  pages.push({sourceFrame:frame,slide,foreground,seconds:lesson.times?.[i]??Math.round(i*lesson.duration/lesson.frames.length)});nodes++;
 }
 results.push({course:'operator',unit,title:lesson.title,route:`learn.html?course=operator&unit=${unit}&mode=video`,duration:lesson.duration,pages,verification:'Accepted source asset / unit selection; live board parity requires separate browser evidence'});
}
vm.runInContext(await readFile(new URL('assets/js/learning-route-manifest.js',root),'utf8'),context);
for(const [key,course] of Object.entries(context.window.AscendLearningRoutes))for(const lesson of course.lessons){
 assert(['课程','实践'].includes(lesson.kind),key+': assessment included in learning entry manifest');
 assert(lesson.id && lesson.title && lesson.courseKey,key+': incomplete entry');
 const blueprint=context.window.CourseLessonBlueprints[lesson.courseKey];
 if(blueprint && !(lesson.courseKey==='mindie'&&lesson.kind==='实践')){
  assert(blueprint.modules.flatMap(m=>m.lessons).some(l=>l.id===lesson.id&&l.kind===lesson.kind),key+': entry not found in source curriculum');
 }
}
assert(results.length,'No lecture blueprints found');
const output={generatedAt:new Date().toISOString(),status:'passed',note:'Data/resource/content parity check; browser visual review is separate.',courses:[...new Set(results.map(r=>r.course))],lectures:results.length,knowledge:nodes,assets,routes:results};
await writeFile(new URL('docs/immersive-media-manifest.json',root),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({status:output.status,courses:output.courses,lectures:output.lectures,knowledge:nodes,assets}));
