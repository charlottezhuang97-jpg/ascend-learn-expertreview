/* Course data and local preparation plugged into the original MindIE IDE. */
(() => {
 const lesson=window.ActiveCoursePractice,W=window.MindIEExperimentWorkspace,A=window.AscendCompanion;
 const surface=document.querySelector('.ex-surface');if(!lesson||!W||!A||!surface)return;
 const lab=lesson.practice,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const key='ascend-course-activity:'+lesson.courseKey+':'+lesson.id;
 const starter={'task.js':lab.starter,'input.json':JSON.stringify(lab.input,null,2),'reference.js':'function solve(input) {\n  '+lab.solution+'\n}\n','README.md':'# '+lesson.title+'\n\n'+lab.tasks.map((t,i)=>(i+1)+'. '+t).join('\n\n')+'\n\n官方资料：'+lab.sourceUrl};
 for(const file of lab.deviceFiles||[])starter[file.name]=file.content;
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
 for(const [name,value] of Object.entries(saved.files||{}))if(typeof value==='string')starter[name]=value;
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='assets/css/mindie-prompt-lab.css?v=7';document.head.append(sheet);
 document.title=lesson.title+' · IDE 实践';
 for(const id of ['lessonTitle','videoLessonTitle','courseName']){const x=document.getElementById(id);if(x)x.textContent=id==='courseName'?lesson.courseTitle:lesson.title;}
 surface.querySelector('.ex-course>a').href='course-preview.html?course='+(lesson.courseKey==='mindie'?'inference':lesson.courseKey);
 surface.querySelector('[data-ex-directory]').innerHTML=esc(lesson.courseTitle)+' <span class="ex-icon ex-chevron" aria-hidden="true"></span>';
 surface.querySelector('[data-ex-directory]').setAttribute('aria-label','打开'+lesson.courseTitle+'课程目录');
 const crumb=document.createElement('span');crumb.className='immersive-lesson-breadcrumb';crumb.textContent='/ '+lesson.title;surface.querySelector('.ex-course').append(crumb);
 const welcome=surface.querySelector('.ex-start-page');
 const art=welcome?.querySelector('.ex-lab-motion');
 const startBtn=welcome?.querySelector('[data-welcome-guide="mindie"]')||welcome?.querySelector('[data-welcome-guide]');
 let expected;try{expected=new Function('input',lab.solution)(lab.input);}catch{expected='完成本节任务并验证结果。';}
 const stringify=x=>{const text=typeof x==='string'?x:JSON.stringify(x);return text.length>120?text.slice(0,117)+'…':text;};
 if(welcome&&startBtn){
   welcome.classList.add('operator-lab-welcome','mindie-full-start');
   welcome.innerHTML=`<div class="operator-welcome-content">
 <header class="operator-welcome-heading"><h1>开始你的<span>实验</span>吧</h1></header>
 <div class="operator-welcome-sections">
 <section class="operator-welcome-section"><h2><span>1</span>实验场景介绍</h2>
 <div class="operator-welcome-scenario"><strong title="${esc(lesson.title)}">${esc(lesson.title)}</strong></div>
 <section class="ex-inference-preview"><h3><span class="operator-preview-eye"></span>实践结果预览</h3><pre class="operator-output-preview" aria-live="polite"></pre></section></section>
 <section class="operator-welcome-section"><h2><span>2</span>实验目的</h2><p title="${esc(lab.exerciseTitle)}">${esc(lab.exerciseTitle)}</p></section>
 <section class="operator-welcome-section"><h2><span>3</span>实验资源申请</h2><p>学习助手将协助准备实验工作区。</p>
 <div data-npu-quota></div></section>
 </div><div class="operator-welcome-actions"></div></div>`;
   if(typeof mountNpuQuota==='function')mountNpuQuota(welcome.querySelector('[data-npu-quota]'));
   if(art)welcome.querySelector('.operator-welcome-scenario').prepend(art);
   welcome.querySelector('.operator-welcome-actions').append(startBtn);
   const pre=welcome.querySelector('.operator-output-preview');
   pre.textContent='输入　'+stringify(lab.input)+'\n输出　'+stringify(expected);
   const project=surface.querySelector('[data-ex-rail="project"]');
   project?.addEventListener('click',()=>{
     if(!welcome.hidden)project.setAttribute('aria-expanded',surface.classList.toggle('operator-project-expanded'));
   });
 }
 surface.querySelector('[data-ex-mode=board]').textContent='讲解白板';
 let phase=-1,messageId=null,session=null,worker=null,timeout=null,report='',busy=false,ready=false;
 const steps=['准备本地运行环境','载入课程项目','校验实践配置','打开实验工作区'];
 const check='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m6 16 7 7L27 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const waiting='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="10" y="10" width="12" height="12" rx="3" stroke="currentColor" stroke-width="2.5"/></svg>';
 function markup(error='') {return `<section class="mindie-prompt-lab" data-course-practice-prep><h3>${esc(lesson.title)}</h3><div class="mindie-prompt-lab-card"><div class="mindie-prompt-lab-heading"><b>自动准备实验环境</b></div><ol>${steps.map((name,i)=>`<li class="${i<phase?'done':i===phase&&!error?'loading':'waiting'}"><span class="mindie-prompt-lab-status">${i<phase?check:waiting}</span><span class="mindie-prompt-lab-label">${name}</span></li>`).join('')}</ol><p style="font-size:12px;color:#777;line-height:1.7">${error?esc(error):phase===4?'本地工作区已就绪，可以运行 task.js。':'按本课配置准备工作区。'}</p><small style="display:block;color:#92929b;font-size:11px;line-height:1.6">NPU 尚未连接；设备脚本已随项目提供，不会在浏览器执行训练或部署。</small>${error?'<button type="button" data-practice-retry>重新准备</button>':phase===4?'<div style="display:flex;gap:12px;margin-top:12px"><button type="button" data-practice-reference>查看参考实现</button><button type="button" data-practice-export>导出项目</button></div>':''}</div></section>`;}
 function update(error=''){if(messageId&&A.getSessionId()===session)A.updateToolMessage(messageId,markup(error));}
 function save(){try{localStorage.setItem(key,JSON.stringify({...saved,files:W.snapshot()}));}catch{window.AscendLearning.showToast('保存失败，请导出项目备份');}}
 const pause=()=>new Promise(r=>setTimeout(r,400));
 async function start(){if(busy)return;if(ready){A.open();W.openFile('task.js');return;}busy=true;phase=0;messageId=A.beginIsolatedTool('请自动准备“'+lesson.title+'”的实验环境。',markup());session=A.getSessionId();try{
   await pause();if(!window.Worker)throw Error('浏览器不支持本地运行，请更换浏览器后重试。');
   const url=URL.createObjectURL(new Blob(['self.postMessage("ready")'],{type:'application/javascript'}));try{await new Promise((resolve,reject)=>{worker=new Worker(url);timeout=setTimeout(()=>{worker.terminate();reject(Error('本地运行环境初始化超时，请重试。'));},3000);worker.onmessage=()=>{clearTimeout(timeout);worker.terminate();resolve();};worker.onerror=()=>{clearTimeout(timeout);worker.terminate();reject(Error('本地运行环境初始化失败。'));};});}finally{URL.revokeObjectURL(url);}
   phase=1;update();await pause();W.loadFiles(starter);W.openFile('README.md');phase=2;update();await pause();try{JSON.parse(W.snapshot()['input.json']);}catch{throw Error('input.json 格式有误，请在编辑器修正后重新准备。');}
   phase=3;update();await pause();W.loadFiles({'workspace.env.json':JSON.stringify({course:lesson.courseKey,unit:lesson.id,runtime:'browser-worker',deviceConnected:false,preparedAt:new Date().toISOString()},null,2)});W.openFile('task.js');phase=4;ready=true;update();save();W.writeOutput('[本地环境准备完成]\n已载入 '+Object.keys(W.snapshot()).length+' 个项目文件。\ninput.json 校验通过。\n可运行 task.js 验证本地逻辑；设备侧命令需在配套主机执行。');
  }catch(error){update(error.message);W.revealOutput();W.writeOutput('[准备失败] '+error.message);}finally{busy=false;}}
 async function run(){if(!ready){await start();return;}clearTimeout(timeout);worker?.terminate();const files=W.snapshot(),selected=W.selected();if(!['task.js','reference.js','input.json'].includes(selected)){W.writeOutput('当前文件不在浏览器执行。请将设备脚本导出到配套环境，或打开 task.js / reference.js 运行本地验证。');return;}let input;try{input=JSON.parse(files['input.json']);}catch{W.writeOutput('input.json 格式有误，请修正后运行。');return;}const code=files[selected==='reference.js'?'reference.js':'task.js'];save();W.writeOutput('正在运行本地用例…');const url=URL.createObjectURL(new Blob(['self.onmessage=async e=>{try{const solve=new Function(e.data.code+";return solve")();self.postMessage({ok:true,result:await solve(e.data.input)});}catch(error){self.postMessage({ok:false,error:error.message});}}'],{type:'application/javascript'}));worker=new Worker(url);URL.revokeObjectURL(url);const end=()=>{clearTimeout(timeout);worker.terminate();};worker.onmessage=({data})=>{end();if(!data.ok){W.writeOutput('运行失败：'+data.error);return;}const expected=new Function('input',lab.solution)(input),passed=JSON.stringify(data.result)===JSON.stringify(expected);report='实际输出\n'+JSON.stringify(data.result,null,2)+'\n\n参考结果\n'+JSON.stringify(expected,null,2)+'\n\n'+(passed?'本地用例通过。请继续完成设备侧实践并保留验证记录。':'与参考结果不一致，请检查 task.js。');W.writeOutput(report);};worker.onerror=e=>{end();W.writeOutput('运行失败：'+e.message);};timeout=setTimeout(()=>{worker.terminate();W.writeOutput('运行超过3秒，已停止，请检查循环条件。');},3000);worker.postMessage({code,input});}
 window.CoursePracticeSession={start,run,get ready(){return ready;}};
 window.MindIEPromptLab={start,preview:()=>{A.showHome();W.showWelcome();}};
 surface.querySelector('.ex-code-input').addEventListener('input',save);
 document.addEventListener('click',e=>{const reference=e.target.closest('[data-practice-reference]'),retry=e.target.closest('[data-practice-retry]'),exp=e.target.closest('[data-practice-export]');if(reference)W.openFile('reference.js');if(retry){Object.assign(starter,W.snapshot());start();}if(exp){save();const blob=new Blob([JSON.stringify({course:lesson.courseTitle,lesson:lesson.title,files:W.snapshot(),evidence:saved.evidence||'',source:lab.sourceUrl},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=lesson.courseKey+'-'+lesson.id+'-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}});
 document.addEventListener('submit',e=>{if(e.target.id!=='uacForm')return;const input=e.target.querySelector('input');if(/自动.*(准备|环境)|开始实验/.test(input.value)){e.preventDefault();e.stopImmediatePropagation();input.value='';start();}},true);
 const lectures=window.CourseLessonBlueprints[lesson.courseKey].modules.flatMap(m=>m.lessons);const index=lectures.findIndex(l=>l.id===lesson.id);const previous=lectures.slice(0,index).filter(l=>l.kind==='课程').at(-1)||lectures.find(l=>l.kind==='课程');
 surface.addEventListener('click',e=>{const button=e.target.closest('[data-ex-mode]');if(button&&button.dataset.exMode!=='ide'&&previous){e.preventDefault();e.stopImmediatePropagation();location.href=window.courseLessonUrl(lesson.courseKey,previous.id,'课程')+'&mode='+button.dataset.exMode;}if(e.target.closest('[data-ex-reset]')){e.preventDefault();e.stopImmediatePropagation();ready=false;W.progress(-1);A.showHome();}},true);
 addEventListener('pagehide',()=>{clearTimeout(timeout);worker?.terminate();});
})();
