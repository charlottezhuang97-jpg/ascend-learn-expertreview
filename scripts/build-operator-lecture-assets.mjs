#!/usr/bin/env node
/* Preserve accepted Ascend C artwork, with page numbers bound to each lecture. */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import vm from 'node:vm';
const root=new URL('../',import.meta.url),context={window:{}};vm.createContext(context);
vm.runInContext(await readFile(new URL('assets/js/operator-lesson-frames.js',root),'utf8'),context);
for(const [unit,lesson] of Object.entries(context.window.OperatorLectureUnits)){
 const dir=new URL('assets/course-content/operator/'+unit+'/',root);await mkdir(dir,{recursive:true});
 for(const [page,source] of lesson.frames.entries())for(const suffix of ['', '-content']){
  const svg=await readFile(new URL(`assets/images/operator-theory/node-${source+1}${suffix}.svg`,root),'utf8');
  const output=svg.replace(/(<text\b[^>]*>)[1-7]\s*\/\s*7(<\/text>)/g,(_,open,close)=>`${open}${page+1} / ${lesson.frames.length}${close}`);
  await writeFile(new URL(`page-${page+1}${suffix}.svg`,dir),output);
 }
}
console.log('Built accepted Ascend C artwork for '+Object.keys(context.window.OperatorLectureUnits).length+' lecture units.');
