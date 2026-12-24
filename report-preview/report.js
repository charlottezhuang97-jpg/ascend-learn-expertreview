(()=>{
 const params=new URLSearchParams(location.search);
 const surface=document.querySelector('.iv-surface');
 const course=params.get('course')==='inference'?'mindie':params.get('course');
 const personal=params.get('report')==='personal';
 const route=window.AscendLearningRoutes?.[course];
 if(!surface||(!['operator','mindie'].includes(course)&&!(personal&&route?.lessons)))return;
 const unit=params.get('unit')||'1-1';
 const demo=course==='mindie'&&params.has('report')&&!personal;
 const topic=course==='mindie'?'':route?.lessons.find(item=>item.id===unit)?.title||window.OperatorLectureUnits?.[unit]?.title||'Ascend C 算子开发';
 const courseLabel=({training:'分布式训练',deployment:'推理部署',agent:'智能体应用',tuning:'性能调优',operator:'Ascend C'})[course]||'MindIE';
 const key=course+'-recap-'+unit+(demo?'-demo':'');
 const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
 const data=read();
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}};
 const footer=surface.querySelector('.iv-footer');
 const trigger=document.createElement('button');
 trigger.className='report-entry';trigger.textContent='生成学习心得';
 footer.append(trigger);
 const page=document.createElement('section');
 page.className='study-report';page.hidden=true;
 const marks = new URL('marks/',document.currentScript.src).href;
 const labels=['我想记住的知识点','测验回顾','实验纠错'];
 page.innerHTML=`<div class="report-paper">
 <div class="report-bar">
 <div class="report-title">我的学习报告</div>
 <button class="send-report">确认发布</button></div>
 <div class="report-items">${labels.map((label,i)=>`<div class="record-card"><div class="record-heading">${label}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${['M6 3h12v18l-6-4-6 4z','M8 4H4v17h16V4h-4M8 2h8v5H8zM8 14l3 3 5-6','M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18'][i]}"/></svg></div>
 <span class="record-art">${[
 '<span class="flow-note"><b>任务</b>→<b>模型</b>→<b>回答</b></span><span>上下文会影响生成结果</span>',
 '<strong>MindIE 应从哪里读取模型权重？</strong><span class="bad">×　主机目录</span><span class="ok">✓　容器内挂载路径</span>',
 '<span class="code-note">Qwen2-7B</span><span class="ok">✓ 参数　 ✓ 功能特点</span>'
 ][i]}</span>
 <textarea rows="3" aria-label="${label}" placeholder="写下你的收获"></textarea></div>`).join('')}</div>
 <div class="reflection"><div><label for="reflectionText">我的心得</label><button class="attach" type="button">＋ 添加图片</button><input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple></div>
 <textarea id="reflectionText" rows="2" placeholder="写下自己的理解、解决问题的过程，或下次想尝试的做法…"></textarea>
 <div class="gallery"></div></div>
 <div class="share-title">分享到</div>
 <div class="report-share">${['昇腾开发者社区博客','GitCode 社区','小红书'].map((n,i)=>`<label><input type="checkbox" ${i?'':'checked'}><img width="22" height="22" alt="" src="${['assets/images/ascend-favicon.png',marks+'gitcode.ico',marks+'www.xiaohongshu.ico'][i]}">${n}</label>`).join('')}<button class="select-all">全选</button></div>
 <div role="status"></div></div>`;
 if(topic){
   page.querySelector('.report-title').textContent='我的学习报告 · '+courseLabel;
   const hints=[topic,'回顾本节测验','记录实验中的问题与解决方法'];
   page.querySelectorAll('.record-art').forEach((a,i)=>a.textContent=hints[i]);
   page.querySelectorAll('.record-card textarea').forEach((a,i)=>a.placeholder=['写下本节的关键概念','记录易错点和正确思路','补充现象、原因和验证结果'][i]);
 }
 surface.insertBefore(page,footer);
 const fields=[...page.querySelectorAll('textarea')],status=page.querySelector('[role=status]');
 const targets=[...page.querySelectorAll('.report-share input')],send=page.querySelector('.send-report'),all=page.querySelector('.select-all');
 function update(){
   send.disabled=!targets.some(t=>t.checked)||!fields.some(f=>f.value.trim());
   all.textContent=targets.every(t=>t.checked)?'清空':'全选';
   status.textContent='';
 }
 all.onclick=()=>{const value=!targets.every(t=>t.checked);targets.forEach(t=>t.checked=value);update()};
 targets.forEach(t=>t.onchange=update);
 function fitField(f){
   f.style.height='auto';f.style.height=(f.scrollHeight+3)+'px';
 }
 const observer=new ResizeObserver(()=>{if(!page.hidden)fields.forEach(fitField)});
 observer.observe(page);
 const upload=page.querySelector('[type=file]'),gallery=page.querySelector('.gallery');
 const pictures=(data.images??=[]);
 function renderGallery(){
   gallery.replaceChildren();
   pictures.forEach((src,i)=>{
     const item=document.createElement('div'),img=new Image(),remove=document.createElement('button');
     img.src=src;img.alt='心得配图 '+(i+1);remove.textContent='×';remove.setAttribute('aria-label','移除'+img.alt);
     remove.onclick=()=>{pictures.splice(i,1);save();renderGallery()};
     item.append(img,remove);gallery.append(item)
   })
 }
 renderGallery();
 page.querySelector('.attach').onclick=()=>upload.click();
 upload.onchange=async()=>{
   for(const file of upload.files){
     try{
       const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
       const factor=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
       canvas.width=bitmap.width*factor;canvas.height=bitmap.height*factor;
       canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
       pictures.push(canvas.toDataURL('image/webp',.87));
       if(!save()){pictures.pop();status.textContent='本机空间不足，请移除部分图片后重试';break}
       renderGallery();status.textContent='图片已保存在本机';
     }catch{status.textContent='无法读取图片，请重新选择'}
   }
   upload.value='';
 };
 fields.forEach((f,i)=>f.oninput=()=>{fitField(f);data[f.dataset.draft||'draft3']=f.value;update();if(topic)renderIndex();const saved=save();
   if(saved&&!demo){try{localStorage.setItem(course+'-recap-last-unit',unit)}catch{}}
   status.textContent=saved?'修改已保存在本机':'本机存储不可用，修改仅本次有效'});
 const highlights=data.highlights??=(data.highlight?[data.highlight]:[]);
 const timeline=data.attempts??=[[],[]];
 const overview=document.createElement('details');
 overview.className='report-index';
 overview.innerHTML='<summary></summary><div></div>';
 page.querySelector('.report-items').before(overview);
 const groups=[...page.querySelectorAll('.record-card')].map((stack,i)=>{
   const wrap=document.createElement('div');
   wrap.className='record-stack';
   stack.before(wrap);wrap.append(stack);
   const art=stack.querySelector('.record-art'), original=art.innerHTML;
   const pager=document.createElement('div');
   pager.className='point-pager';
   const name=['知识点','测验','实验记录'][i];
   pager.innerHTML='<button aria-label="上一个'+name+'">‹</button><span aria-live="polite"></span><button aria-label="下一个'+name+'">›</button>';
   stack.append(pager);
   let points=[],current=0;
   function showPoint(index){
     current=(index+points.length)%points.length;
     const point=points[current];
     if(point.quote)art.textContent=point.quote;
     else art.innerHTML=point.html||original;
     fields[i].dataset.draft=point.id;
     fields[i].value=data[point.id]??point.text;
     pager.hidden=points.length===1;
     stack.classList.toggle('stacked',!pager.hidden);
     wrap.classList.toggle('multiple',!pager.hidden);
     wrap.classList.toggle('triple',points.length>2);
     pager.querySelector('span').textContent=(current+1)+' / '+points.length;
     fitField(fields[i]);update();
   }
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const motion={duration:360,easing:'cubic-bezier(.22,.7,.26,1)'};
   let start,dx=0,swiped=false,quietUntil=0;
   function resetDrag(){
     start=null;dx=0;
     stack.style.transform='';
     wrap.classList.remove('dragging');
   }
   function turn(step){
     if(points.length<2)return;
     const from=stack.style.transform||'none';
     resetDrag();
     wrap.querySelector('.outgoing')?.remove();
     stack.getAnimations().forEach(animation=>animation.cancel());
     if(reduced.matches){showPoint(current+step);return}
     const old=stack.cloneNode(true);
     old.classList.add('outgoing');old.inert=true;old.setAttribute('aria-hidden','true');
     old.querySelector('textarea').value=fields[i].value;
     old.style.height=stack.offsetHeight+'px';
     wrap.append(old);
     showPoint(current+step);
     old.animate([{transform:from,opacity:1},{transform:'translateX('+(-step*43)+'%) rotate('+(-step*6)+'deg)',opacity:0}],motion).onfinish=()=>old.remove();
     stack.animate([{transform:'translate('+step*6+'%,10px) scale(.94)',opacity:.55},{transform:'none',opacity:1}],motion);
   }
   pager.firstElementChild.onclick=()=>turn(-1);
   pager.lastElementChild.onclick=()=>turn(1);
   stack.onkeydown=e=>{
     if(e.target===fields[i]||!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.stopPropagation();e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);
   };
   stack.onpointerdown=e=>{
     swiped=false;
     if(points.length<2||!e.isPrimary||e.button||e.target.closest('button')||
        (e.target===fields[i]&&(e.pointerType==='mouse'||document.activeElement===fields[i])))return;
     start=e;dx=0;
   };
   stack.onpointermove=e=>{
     if(!start||start.pointerId!==e.pointerId)return;
     const x=e.clientX-start.clientX,y=e.clientY-start.clientY;
     if(!swiped){
       if(Math.hypot(x,y)<7)return;
       if(Math.abs(x)<Math.abs(y)*1.3){start=null;return}
       swiped=true;stack.setPointerCapture(e.pointerId);wrap.classList.add('dragging');
     }
     dx=x;
     if(!reduced.matches){
       const offset=Math.max(-.32,Math.min(.32,dx/stack.offsetWidth));
       stack.style.transform='translateX('+offset*100+'%) rotate('+offset*11+'deg)';
     }
   };
   stack.onpointercancel=resetDrag;
   stack.onpointerup=e=>{
     if(!start||start.pointerId!==e.pointerId)return;
     const from=stack.style.transform;
     if(Math.abs(dx)>32)turn(dx<0?1:-1);
     else{
       resetDrag();
       if(from)stack.animate([{transform:from},{transform:'none'}],{...motion,duration:180});
     }
   };
   stack.onclick=e=>{
     if(!swiped&&!e.target.closest('button,textarea,.point-pager'))turn(1);
   };
   stack.addEventListener('wheel',e=>{
     if(points.length<2||e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
     e.preventDefault();
     if(e.timeStamp>quietUntil&&Math.abs(e.deltaX)>3)turn(Math.sign(e.deltaX));
     quietUntil=e.timeStamp+180;
   },{passive:false});
   return {set(items){points=items;showPoint(Math.min(current,items.length-1))},get items(){return points},jump(j){showPoint(j);overview.open=false;fields[i].focus({preventScroll:true});stack.scrollIntoView({block:'center'})}};
 });
 function loadPoints(texts){
   const first=texts[0],original=topic?topic:groups[0].items[0]?.html||'<span class="flow-note"><b>任务</b>→<b>模型</b>→<b>回答</b></span><span>上下文会影响生成结果</span>';
   let points=demo?[
    {id:'draft0',html:original,text:first},
    {id:'sample-format',html:'<span class="flow-note"><b>长文</b>→<b>提炼</b>→<b>摘要</b></span><span>先明确输出形式</span>',text:'同一段材料可以整理成摘要，也可以提炼成提纲。先想好要给谁看，再说明需要的形式。'},
    {id:'sample-check',html:'<span class="flow-note"><b>生成</b>→<b>核对</b>→<b>使用</b></span><span>检查信息来源</span>',text:'回答读起来很通顺，也可能出现事实错误。引用前要回到原文核对数据和来源。'}
   ]:[];
   if(topic&&data.draft0)points.push({id:"draft0",html:topic,text:first});
   highlights.forEach((quote,index)=>points.push({id:!demo&&!index&&!topic?'draft0':'highlight-'+index,quote,text:'我标记了“'+quote+'”'}));
   if(!points.length)points.push({id:'draft0',html:original,text:first});

   groups[0].set(points);
   const quiz=[{id:'draft1',text:texts[1]}],lab=[{id:'draft2',text:texts[2]}];
   if(demo){
     quiz.push({id:'quiz-infer',html:'<strong>用已有模型生成摘要属于哪一步？</strong><span class="bad">×　训练</span><span class="ok">✓　推理</span>',text:'生成摘要时，模型根据输入给出回答。训练才会根据样本更新模型参数。'},
       {id:'quiz-context',html:'<strong>让模型总结会议，应该提供什么？</strong><span class="bad">×　只给会议标题</span><span class="ok">✓　会议记录和总结要求</span>',text:'标题只能说明主题。把会议记录附在提问里，才能让模型根据原文提取结论。'});
     lab.push({id:'lab-output',html:'<strong>回答在句中中断</strong><span class="bad">输出长度受限</span><span class="ok">调高上限后重新运行</span>',text:'先核对停止原因，再调整生成长度上限。重新运行后，检查最后一段是否完整。'});
   }
   for(const [i,list] of [quiz,lab].entries()){
     const records=timeline[i].map((entry,j)=>({...entry,id:'attempt-'+i+'-'+j}));
     groups[i+1].set(records.length?[...records.reverse(),...(demo?list:[])]:list);
   }
   renderIndex();
 }
 function hasRecord(point){return !topic || (data[point.id]??point.text).trim().length>0}
 function renderIndex(){
   overview.querySelector('summary').textContent='查看全部记录　'+groups.map((g,i)=>['知识点','测验','实验'][i]+' '+g.items.filter(hasRecord).length+' 条').join('　·　');

   const body=overview.querySelector('div');body.replaceChildren();
   groups.forEach((g,i)=>g.items.forEach((point,j)=>{
     if(!hasRecord(point))return;
     const row=document.createElement('button');
     row.textContent=['知识点','测验','实验'][i]+'　'+(data[point.id]??point.text);
     row.onclick=()=>g.jump(j);body.append(row);
   }));
   if(!body.children.length)body.textContent="暂无记录，可在下方卡片中补充。";
 }
 overview.ontoggle=()=>{if(overview.open)renderIndex()};
 let pending='';
 function capture(){
   const sel=getSelection();
   if(sel?.anchorNode?.parentElement?.closest('.iv-board-viewport')&&sel.toString().trim())pending=sel.toString().trim().slice(0,180);
 }
 function remember(){
   capture();
   if(pending&&!highlights.includes(pending)){highlights.push(pending);save()}
   pending='';
 }
 document.addEventListener('selectionchange',capture);
 document.addEventListener('pointerup',remember);
 document.addEventListener('keyup',remember);
 document.addEventListener('click',e=>{
  const answer=e.target.closest('[data-resource-answer]');
  if(answer){
    data.correct=answer.dataset.resourceAnswer==='0';
    const question=answer.closest('.study-tool-body')?.querySelector('h3')?.textContent||'测验回顾';
    timeline[0].push({quote:question,text:(data.correct?'答对了。':'这道题需要复习。')+'我的选择是 '+answer.textContent.trim()});save()
  }
  if(e.target.closest('[data-iv-mode], [data-fixed-view]:is(button)'))close();
 },true);
 function close(){
   if(growth.sharing())growth.back();page.hidden=true;surface.classList.remove('reading-report');trigger.textContent='生成学习心得';

 }
 const helper=document.createElement('button');
 helper.className='report-assist-toggle';helper.textContent='学习助手';
 page.querySelector('.report-bar').insertBefore(helper,send);
 helper.onclick=()=>{surface.classList.add('show-report-helper');window.AscendCompanion?.open()};
 document.querySelector('#unifiedCompanion')?.addEventListener('click',e=>{
   if(e.target.closest('button[aria-label*="关闭"],button[class*="close"],[data-uac-close]'))surface.classList.remove('show-report-helper')
 },true);
 const compact=matchMedia('(max-width:900px)');
 function fitReport(){surface.classList.remove('show-report-helper')}
 compact.addEventListener('change',fitReport);
 function open(){
  if(surface.hidden)document.querySelector('button[data-fixed-view=video]')?.click();
  const texts=topic?['','','']:[
   demo?'生成式 AI 可以根据输入的上下文生成新内容。提问时写清任务和背景，更容易得到需要的回答。':'暂无划词记录，可以补充本节值得记住的知识点。',
   data.correct===true?'答对了权重路径题。MindIE 服务读取容器内已挂载的模型权重。':data.correct===false||demo?'模型权重路径这题答错了。服务在容器内运行，应该填写容器内的挂载路径，不能直接填主机目录。':'暂无测验记录。',
   data.failed?'实验未通过检测。检查返回结果是否完整包含模型的参数与功能特点。':demo?'第一次检测时，返回内容缺少模型的功能特点。重新检查请求后，确认回答同时包含参数和功能介绍。':data.passed?'实验检测通过，返回内容包含模型参数和功能特点。':'还没有记录到实验错误。'
  ];
  texts.push(demo?'以前看到模型有回复，我就以为实验成功了。这次才发现，还要对照任务检查回答里有没有漏掉关键信息。下次我会先写好检查清单，再运行实验。':'');
  fields.forEach((f,i)=>f.value=data['draft'+i]??texts[i]);
  surface.classList.add('reading-report');page.hidden=false;trigger.textContent='返回学习';update();
  remember();loadPoints(texts);growth.refresh();fields.forEach(fitField);page.scrollTop=0;fitReport();
 }
 trigger.onclick=()=>page.hidden?open():growth.sharing()?growth.back():close();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!page.hidden&&!growth.picking())growth.sharing()?growth.back():close()});
 new MutationObserver(changes=>{
  for(const {target} of changes){
   if(!target.matches('.mindie-prompt-acceptance'))continue;
   if(target.dataset.result==='fail'){data.failed=true;timeline[1].push({quote:'文本生成实验 · 检测未通过',text:target.querySelector('.mindie-result-feedback')?.textContent||'请检查模型返回的内容。'});save()}
   if(target.dataset.result==='pass'&&!data.passed){data.passed=true;save();open()}
  }
 }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-result']});
 const growth=setupGrowth({topic,courseLabel,page,groups,fields,data,save,demo,targets,send,pictures,trigger,close});
 if(params.has("report")){document.querySelector('dialog.learning-welcome[open]')?.close();open()}
})();
