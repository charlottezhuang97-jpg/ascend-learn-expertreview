#!/usr/bin/env node
import {mkdtemp,cp,readFile,writeFile,mkdir,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const keys=(await readdir(path.join(root,'content/courses'))).filter(name=>name.endsWith('.json')).sort().map(name=>name.slice(0,-5));
console.log('Course blueprint inputs: '+keys.join(', '));
for(const key of keys){
 const input=path.join(root,'content/courses',key+'.json');
 const temp=await mkdtemp(path.join(tmpdir(),'ascend-course-'));
 try{
  execFileSync(process.execPath,[path.join(root,'scripts/course-production-workflow.mjs'),'build',input,'--out',temp],{stdio:'inherit'});
  await mkdir(path.join(root,'assets/course-content'),{recursive:true});
  const blueprint=JSON.parse(await readFile(input,'utf8'));
  for(const module of blueprint.modules)for(const lesson of module.lessons)if(lesson.kind!=='课程')for(const [index,k] of lesson.knowledge.entries()){
   const base=path.join(root,'assets/course-content',key,module.id,lesson.id,k.id||'knowledge-'+(index+1));
   for(const suffix of ['.svg','-content.svg','-diagram.svg'])await rm(base+suffix,{force:true});
  }
  await cp(path.join(temp,key),path.join(root,'assets/course-content',key),{recursive:true});
  await writeFile(path.join(root,'assets/js/generated-course-'+key+'.js'),await readFile(path.join(temp,'course-lesson-blueprints.js')));
 }finally{await rm(temp,{recursive:true,force:true});}
}
execFileSync(process.execPath,[path.join(root,'scripts/build-learning-route-manifest.mjs')],{stdio:'inherit'});
execFileSync(process.execPath,[path.join(root,'scripts/build-operator-lecture-assets.mjs')],{stdio:'inherit'});
console.log('Built all course libraries and their entry routes.');
