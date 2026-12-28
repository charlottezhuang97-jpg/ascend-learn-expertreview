#!/usr/bin/env node
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {validateBlueprint} from './course-production-workflow.mjs';
const root=new URL('../',import.meta.url),keys=['training','deployment','tuning','agent'];
const context={window:{},URLSearchParams,location:{search:'',pathname:'/course-preview.html'}};vm.createContext(context);
for(const key of keys){const d=JSON.parse(await readFile(new URL('content/courses/'+key+'.json',root),'utf8'));assert.deepEqual(validateBlueprint(d),[]);vm.runInContext(await readFile(new URL('assets/js/generated-course-'+key+'.js',root),'utf8'),context);}
const adapter=await readFile(new URL('assets/js/course-library-adapter.js',root),'utf8');
const totals={课程:0,实践:0,测验:0,微认证:0};let assets=0,nodes=0;
for(const key of keys){
 const course=context.window.CourseLessonBlueprints[key];
 for(const module of course.modules)for(const lesson of module.lessons){
  context.location.search='?course='+key+'&unit='+lesson.id;vm.runInContext(adapter,context);totals[lesson.kind]++;
  const activity=context.window.ActiveCourseActivity;assert.equal(activity.id,lesson.id);
  const route=context.window.courseLessonUrl(key,lesson.id,lesson.kind);
  if(lesson.kind==='课程'){
   assert(route.startsWith('learn.html?'));const active=context.window.ActiveImmersiveLesson;
   assert.equal(active.lessonId,lesson.id);assert.equal(active.frames.length,lesson.knowledge.length);assert.equal(active.times[0],0);assert.equal(new Set(active.frames.map(f=>f.title)).size,active.frames.length);assert(active.frames.every(f=>!/概念与边界|执行过程/.test(f.title)), 'Generic lecture frame remains');
   for(const frame of active.frames){assert.equal(frame.columns.length,3);assert(frame.sources.length);for(const field of ['image','foreground','diagramImage']){await access(new URL(frame[field],root));assets++;}nodes++;}
  }else{
   assert(route.startsWith(lesson.kind==='实践'?'learn.html?':'course-activity.html?'));if(lesson.kind==='实践')assert(route.endsWith('&mode=ide'));assert.equal(context.window.ActiveImmersiveLesson,undefined);
   for(const knowledge of lesson.knowledge)assert.equal(knowledge.generated,undefined,'Non-video activity must not generate video assets');
   if(lesson.kind==='实践'){
    const expected=vm.runInNewContext('(function(input){'+lesson.practice.solution+'})')(JSON.parse(JSON.stringify(lesson.practice.input)));assert.notEqual(expected,undefined);
    assert(lesson.practice.tasks.length>=3);assert(lesson.practice.sourceUrl.startsWith('https://'));
   }else if(lesson.kind==='微认证'){assert.equal(lesson.assessment.mode,'official');assert(lesson.assessment.scope.length);assert.equal(lesson.durationSeconds,0);}else{assert.equal(lesson.assessment.mode,'self-check');assert(lesson.assessment.questions.length>=2);}
  }
 }
}
const training=JSON.parse(await readFile(new URL('content/courses/training.json',root),'utf8'));
const catalogue={training:{title:'training',stages:training.modules.filter(m=>m.id!=='certification').map(m=>({units:[{number:Number(m.id),lessons:m.lessons.map(l=>[l.kind,l.title,''])}]}))}};context.window.extendCourseCatalog(catalogue);
for(const key of keys){const rows=catalogue[key].stages.flatMap(s=>s.units.flatMap(u=>u.lessons));assert.equal(rows.length,context.window.CourseLessonBlueprints[key].modules.flatMap(m=>m.lessons).length);assert.equal(new Set(rows.map(r=>r[4])).size,rows.length);for(const row of rows)assert(context.window.CourseLessonBlueprints[key].modules.flatMap(m=>m.lessons).some(l=>l.id===row[4]&&l.kind===row[0]));}
// Regression gates: wrong content types must fail generation before they can become video.
const specimen=JSON.parse(await readFile(new URL('content/courses/agent.json',root),'utf8'));
const missingPractice=structuredClone(specimen);delete missingPractice.modules[0].lessons[1].practice;assert(validateBlueprint(missingPractice).some(e=>e.includes('实践')));
const fakeCertification=structuredClone(specimen);fakeCertification.modules.at(-1).lessons[0].assessment.officialUrl='https://example.com/exam';assert(validateBlueprint(fakeCertification).some(e=>e.includes('官方认证')));
const missingKind=structuredClone(specimen);delete missingKind.modules[0].lessons[0].kind;assert(validateBlueprint(missingKind).some(e=>e.includes('kind')));
console.log(JSON.stringify({activities:totals,videoKnowledge:nodes,assets,catalogues:keys.length,status:'passed'}));
