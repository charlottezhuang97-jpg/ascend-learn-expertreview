// Pin the reviewed welcome page and its dependencies, including the versions loaded by learn.html.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'.');
const record=JSON.parse(readFileSync(new URL('./approvals/operator-welcome.json',import.meta.url)));
assert(record.decision==='approved' && record.approval && record.screens.length>=3,'缺少算子欢迎页验收记录');
const html=readFileSync(resolve(dir,'learn.html'),'utf8');
for(const path of ['assets/css/experiment-reference.css','assets/js/operator-experiment.js','assets/js/learning-fixed-1030.js','assets/js/experiment-reference.js','assets/images/ide-welcome/welcome-outline.svg']){
  const expected=record.files[path];
  assert.equal(createHash('sha256').update(readFileSync(resolve(dir,path))).digest('hex'),expected.sha256,path+' 与已验收文件不一致，请重新验收');
  if(!path.endsWith('.svg')){
    const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(x=>x.split('?')[0]===path);
    assert.deepEqual(refs,[expected.url],'入口引用版本与验收版不一致 '+path);
  }
}
console.log('算子实验发布文件与已验收版本一致');
