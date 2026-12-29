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

 const labels=['我想记住的知识点','测一测','实验纠错'];
 const copyCodeIcon='<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 10.5V3.8C3 3.36 3.36 3 3.8 3H10.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
 const fullCodeIcon='<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2.5 6V2.5H6M10 2.5H13.5V6M13.5 10V13.5H10M6 13.5H2.5V10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 function renderDocCodeBlock({lang,lines,compact=false}){
   return `<div class="doc-code ${compact?'doc-code--compact':''}"><div class="doc-code-head"><span class="doc-code-left"><span class="doc-code-caret" aria-hidden="true">▾</span><span class="doc-code-lang">${lang} <span style="opacity:.65">∨</span></span></span><span class="doc-code-right"><button class="doc-code-btn" type="button" data-copy-code="1" aria-label="复制代码" title="复制代码">${copyCodeIcon}</button>${compact?'':`<button class="doc-code-btn" type="button" aria-label="全屏查看" title="全屏">${fullCodeIcon}<span>全屏</span></button>`}</span></div><div class="doc-code-body">${lines.map((line,idx)=>`<div class="doc-code-row ${line.type?'doc-code-row--'+line.type:''}"><span class="doc-ln">${idx+1}</span><span class="doc-code-text">${line.html}</span></div>`).join('')}</div></div>`;
 }
 page.addEventListener('click',e=>{
   const copyBtn=e.target.closest('[data-copy-code]');
   if(!copyBtn)return;
   const block=copyBtn.closest('.doc-code');
   const text=[...(block?.querySelectorAll('.doc-code-text')||[])].map(el=>el.textContent).join('\n');
   navigator.clipboard?.writeText(text).catch(()=>{});
   window.AscendLearning?.showToast?.('代码已复制');
 });
 page.innerHTML=`<div class="report-paper">
 <div class="report-bar">
 <div class="report-title">我的学习报告</div>
 <button class="send-report">确认发布</button></div>
<div class="pinboard-stage">
            <div class="pin-grid">

              <div class="pin-deck pin-deck--blue">
              <article class="pin-card pin-card--blue" data-deck="knowledge" tabindex="0">
                <div class="folder-back" aria-hidden="true"></div>
                <span class="topic-object" aria-hidden="true"></span>
                <div class="folder-front">
                  <svg class="folder-tab-cap" viewBox="0 0 320 28" preserveAspectRatio="none" aria-hidden="true">
                    <path class="folder-tab-fill" d="M 0.75,28 L 0.75,18 C 0.75,7.5 8,0.75 18.5,0.75 L 116,0.75 C 134,0.75 142,15 162,15 L 301.5,15 C 312,15 319.25,20.5 319.25,28 Z"/>
                    <path class="folder-tab-stroke" d="M 0.75,28 L 0.75,18 C 0.75,7.5 8,0.75 18.5,0.75 L 116,0.75 C 134,0.75 142,15 162,15 L 301.5,15 C 312,15 319.25,20.5 319.25,28" fill="none" vector-effect="non-scaling-stroke"/>
                  </svg>
                  <div class="pin-inner">
                    <div class="folder-head">
                      <span class="folder-index" data-role="pixel-num">01</span>
                      <h3 class="pin-title">我想记住的知识点</h3>
                    </div>
                    <div class="record-window"><div class="record-sheet">
                    <div class="pin-digest pin-digest--blue" data-role="stage"></div>
                    <textarea rows="3" class="pin-desc" placeholder="写下你的收获"></textarea>
                    </div></div>
                    <div class="pin-footer">
                      <span class="pin-tag" data-role="tag">概念摘录</span>
                      <div class="pin-pager">
                        <button class="pager-btn" type="button" data-action="prev" aria-label="上一条">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                        <span class="pin-count" data-role="count">1/3</span>
                        <button class="pager-btn" type="button" data-action="next" aria-label="下一条">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              </div>

              <div class="pin-deck pin-deck--purple">
              <article class="pin-card pin-card--purple" data-deck="quiz" tabindex="0">
                <div class="folder-back" aria-hidden="true"></div>
                <span class="topic-object" aria-hidden="true"></span>
                <div class="folder-front">
                  <svg class="folder-tab-cap" viewBox="0 0 320 28" preserveAspectRatio="none" aria-hidden="true">
                    <path class="folder-tab-fill" d="M 0.75,28 L 0.75,18 C 0.75,7.5 8,0.75 18.5,0.75 L 116,0.75 C 134,0.75 142,15 162,15 L 301.5,15 C 312,15 319.25,20.5 319.25,28 Z"/>
                    <path class="folder-tab-stroke" d="M 0.75,28 L 0.75,18 C 0.75,7.5 8,0.75 18.5,0.75 L 116,0.75 C 134,0.75 142,15 162,15 L 301.5,15 C 312,15 319.25,20.5 319.25,28" fill="none" vector-effect="non-scaling-stroke"/>
                  </svg>
                  <div class="pin-inner">
                    <div class="folder-head">
                      <span class="folder-index" data-role="pixel-num">01</span>
                      <h3 class="pin-title">测一测</h3>
                    </div>
                    <div class="record-window"><div class="record-sheet">
                    <div class="pin-digest pin-digest--purple" data-role="stage"></div>
                    <textarea rows="3" class="pin-desc" placeholder="写下你的收获"></textarea>
                    </div></div>
                    <div class="pin-footer">
                      <span class="pin-tag" data-role="tag">错题订正</span>
                      <div class="pin-pager">
                        <button class="pager-btn" type="button" data-action="prev" aria-label="上一条">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                        <span class="pin-count" data-role="count">1/3</span>
                        <button class="pager-btn" type="button" data-action="next" aria-label="下一条">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              </div>

              <div class="pin-deck pin-deck--green">
              <article class="pin-card pin-card--green" data-deck="experiment" tabindex="0">
                <div class="folder-back" aria-hidden="true"></div>
                <span class="topic-object" aria-hidden="true"></span>
                <div class="folder-front">
                  <svg class="folder-tab-cap" viewBox="0 0 320 28" preserveAspectRatio="none" aria-hidden="true">
                    <path class="folder-tab-fill" d="M 0.75,28 L 0.75,18 C 0.75,7.5 8,0.75 18.5,0.75 L 116,0.75 C 134,0.75 142,15 162,15 L 301.5,15 C 312,15 319.25,20.5 319.25,28 Z"/>
                    <path class="folder-tab-stroke" d="M 0.75,28 L 0.75,18 C 0.75,7.5 8,0.75 18.5,0.75 L 116,0.75 C 134,0.75 142,15 162,15 L 301.5,15 C 312,15 319.25,20.5 319.25,28" fill="none" vector-effect="non-scaling-stroke"/>
                  </svg>
                  <div class="pin-inner">
                    <div class="folder-head">
                      <span class="folder-index" data-role="pixel-num">01</span>
                      <h3 class="pin-title">实验纠错</h3>
                    </div>
                    <div class="record-window"><div class="record-sheet">
                    <div class="pin-digest pin-digest--green" data-role="stage"></div>
                    <textarea rows="3" class="pin-desc" placeholder="写下你的收获"></textarea>
                    </div></div>
                    <div class="pin-footer">
                      <span class="pin-tag" data-role="tag">复测通过</span>
                      <div class="pin-pager">
                        <button class="pager-btn" type="button" data-action="prev" aria-label="上一条">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                        <span class="pin-count" data-role="count">1/2</span>
                        <button class="pager-btn" type="button" data-action="next" aria-label="下一条">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                            <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
              </div>
            </div>
          </div>

           <div class="reflection">
             <label for="reflectionText">我的心得</label>
             <div class="note-input">
               <textarea id="reflectionText" rows="2" placeholder="写下自己的理解、解决问题的过程，或下次想尝试的做法…"></textarea>
               <div class="gallery"></div>
               <div class="note-tools">
                 <button class="attach" type="button">
                   <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.7"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
                   添加图片
                 </button>
                 <input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple>
               </div>
             </div>
           </div>
 <div class="share-title">分享到</div>
 <div class="report-share">${['昇腾开发者社区博客','GitCode 社区','小红书'].map((n,i)=>`<label><input type="checkbox" ${i?'':'checked'}><img width="22" height="22" alt="" src="${['assets/images/ascend-favicon.png',marks+'gitcode.ico',marks+'www.xiaohongshu.ico'][i]}">${n}</label>`).join('')}<button class="select-all">全选</button></div>
 <div role="status"></div></div>`;
 const courseTitle=route?.lessons.find(item=>item.id===unit)?.title||topic||courseLabel;
 const hints=[topic||courseTitle,'回顾本节测验','记录实验中的问题与解决方法'];
 page.querySelectorAll('.pin-desc').forEach((a,i)=>{
   a.setAttribute('aria-label',labels[i]);
   a.placeholder=['写下本节的关键概念','记录易错点和正确思路','补充现象、原因和验证结果'][i];
 });
 const board=document.createElement('div');
 board.className='writing-board';board.hidden=true;
 board.innerHTML=`<svg class="board-clamp" aria-hidden="true" viewBox="0 0 320 80" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hingeSteel" x2="0" y2="1">
          <stop stop-color="#706d6a"/><stop offset=".09" stop-color="#b0afac"/>
          <stop offset=".24" stop-color="#e0e1e0"/><stop offset=".28" stop-color="#fff"/>
          <stop offset=".43" stop-color="#fff"/><stop offset=".53" stop-color="#b8bbbc"/>
          <stop offset=".59" stop-color="#5c6065"/><stop offset=".73" stop-color="#414447"/>
          <stop offset=".8" stop-color="#8b8e90"/><stop offset="1" stop-color="#68696b"/>
        </linearGradient>
        <linearGradient id="hingeEnds">
          <stop stop-color="#272525" stop-opacity=".33"/><stop offset=".04" stop-color="#fff" stop-opacity=".14"/>
          <stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".91" stop-color="#fff" stop-opacity=".18"/>
          <stop offset="1" stop-color="#252629" stop-opacity=".4"/>
        </linearGradient>
        <path id="wireLoop" d="M60 17H26Q12 17 12 31V53Q12 65 25 65H76C85 65 85 70 97 70H223C235 70 235 65 244 65H295Q308 65 308 53V31Q308 17 294 17H260"/>
      </defs>
      <g fill="none" stroke-linecap="round">
        <use href="#wireLoop" stroke="#555455" stroke-width="8.4"/>
        <use href="#wireLoop" stroke="#a2a4a6" stroke-width="6.4" y="-.4"/>
        <use href="#wireLoop" stroke="#f3f5f7" stroke-width="4.7" y="-.7"/>
        <use href="#wireLoop" stroke="#fff" stroke-width="1.7" y="-1.7"/>
      </g>
      <rect x="46" y="7" width="228" height="26" rx="6" fill="#3c3026" opacity=".18"/>
      <rect x="45" y="4" width="230" height="26" rx="6" fill="url(#hingeSteel)" stroke="#666769" stroke-width=".55"/>
      <rect x="45" y="4" width="230" height="26" rx="6" fill="url(#hingeEnds)"/>
    </svg>`;
 board.append(page);
 surface.insertBefore(board,footer);
 const reflectionField=page.querySelector('#reflectionText');
 const fields=[null,null,null,reflectionField];
 const allTextareas=()=>[...page.querySelectorAll('.pin-desc, #reflectionText')];
 const status=page.querySelector('[role=status]');
 const targets=[...page.querySelectorAll('.report-share input')],send=page.querySelector('.send-report'),all=page.querySelector('.select-all');
 function update(){
   send.disabled=!targets.some(t=>t.checked)||!allTextareas().some(f=>f.value.trim());
   all.textContent=targets.every(t=>t.checked)?'清空':'全选';
   status.textContent='';
 }
 all.onclick=()=>{const value=!targets.every(t=>t.checked);targets.forEach(t=>t.checked=value);update()};
 targets.forEach(t=>t.onchange=update);
 function fitField(f){
   if(!f||f.closest('[hidden]')||f.offsetWidth<40)return;
   if(f.classList.contains('pin-desc')){
     f.style.height='0px';f.style.height=Math.min(f.scrollHeight+1,128)+'px';return;
   }
   f.style.height='auto';f.style.height=(f.scrollHeight+3)+'px';
 }
 const observer=new ResizeObserver(()=>{if(!page.hidden)allTextareas().forEach(fitField)});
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
 reflectionField.oninput=()=>{fitField(reflectionField);data.draft3=reflectionField.value;update();renderIndex();const saved=save();
   if(saved&&!demo){try{localStorage.setItem(course+'-recap-last-unit',unit)}catch{}}
   status.textContent=saved?'修改已保存在本机':'本机存储不可用，修改仅本次有效'};
 const highlights=data.highlights??=(data.highlight?[data.highlight]:[]);
 const timeline=data.attempts??=[[],[]];
 const overview=document.createElement('details');
 overview.className='report-index';
 overview.innerHTML='<summary></summary><div></div>';
 page.querySelector('.pinboard-stage').before(overview);
 const cardPlaceholders=['写下本节的关键概念','记录易错点和正确思路','补充现象、原因和验证结果'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const groups=[...page.querySelectorAll('.pin-deck')].map((wrap,i)=>{
   const shell=wrap.querySelector('.pin-card'),pocket=shell.querySelector('.folder-back');
   const viewport=shell.querySelector('.record-window'),pager=shell.querySelector('.pin-pager');
   const tone=['blue','purple','green'][i];
   pager.querySelector('.pin-count').setAttribute('aria-live','polite');
   pager.firstElementChild.setAttribute('aria-label','上一条'+labels[i]);
   pager.lastElementChild.setAttribute('aria-label','下一条'+labels[i]);
   let points=[],cards=[],backs=[],current=0,active=[],drag=null,quiet=0,swiped=false;
   const mod=n=>(n+points.length)%points.length;
   function stop(){
     active.forEach(a=>a.cancel());active=[];
     cards.forEach(c=>c.classList.remove('exiting'));
     backs.forEach((b,j)=>{b.hidden=j!==current;b.classList.remove('pulled')});
   }
   function place(n){
     if(!points.length)return;
     current=mod(n);
     const point=points[current];
     backs.forEach((paper,j)=>paper.hidden=j!==current);
     shell.querySelector('[data-role="pixel-num"]').textContent=String(current+1).padStart(2,'0');
     shell.querySelector('.pin-tag').textContent=point.tag||['概念摘录','测一测','实验记录'][i];
     pager.hidden=points.length<=1;
     wrap.classList.toggle('pin-deck--two',points.length===2);
     pager.querySelector('.pin-count').textContent=(current+1)+'/'+points.length;
     cards.forEach((c,j)=>c.toggleAttribute('inert',j!==current));
     fitField(cards[current]?.querySelector('.pin-desc'));
   }
   function turn(step){
     if(points.length<2)return;
     const old=cards[current],next=cards[mod(current+step)],outgoing=backs[current];
     const from=old.style.transform||'translateX(0)';
     const shift=drag?.shift||0;
     stop();old.style.transform='';drag=null;wrap.classList.remove('dragging');
     place(current+step);
     if(reduced.matches||!old.animate)return;
     old.classList.add('exiting');
     const incoming=backs[current],dir=Math.sign(step);
     outgoing.hidden=false;outgoing.classList.add('pulled');
     const duration=460;
     const pull=(x,y,angle,scale)=>'translate3d('+(-dir*x)+'px,'+y+'px,0) rotate('+(-dir*angle)+'deg) scale('+scale+')';
     const timing={duration,fill:'both'};
     const slide={duration:340,easing:'cubic-bezier(.22,.68,.24,1)',fill:'both'};
     active=[
       outgoing.animate([
         {transform:pull(0,0,0,1),opacity:1,easing:'cubic-bezier(.33,0,.28,1)'},
         {offset:.40,transform:pull(6,-21,1.7,.992),opacity:1,easing:'cubic-bezier(.33,.05,.65,1)'},
         {offset:.70,transform:pull(14,-34,2.6,.97),opacity:0},
         {transform:pull(14,-34,2.6,.97),opacity:0}
       ],timing),
       old.animate([{transform:from,opacity:1},{transform:'translateX('+(-dir*105)+'%)',opacity:.35}],slide),
       next.animate([{transform:'translateX('+(dir*105+shift)+'%)',opacity:.55},{transform:'translateX(0)',opacity:1}],slide),
       incoming.animate([
         {transform:pull(-2,22,-.5,.97)},
         {offset:.18,transform:pull(-2,22,-.5,.97),easing:'cubic-bezier(.23,.68,.29,1)'},
         {offset:.80,transform:pull(0,-1.5,0,1),easing:'ease-in-out'},
         {transform:pull(0,0,0,1)}
       ],timing)
     ];
     const batch=active;
     batch[3].onfinish=()=>{if(batch===active)stop()};
   }
   wrap.onclick=e=>{
     const b=e.target.closest('[data-action]');
     if(b){turn(b.dataset.action==='next'?1:-1);return}
     if(!swiped&&viewport.contains(e.target)&&!e.target.closest('button,textarea'))turn(1);
   };
   wrap.onkeydown=e=>{
     if(e.target.closest('textarea')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);
   };
   wrap.onpointerdown=e=>{
     swiped=false;
     if(points.length<2||!e.isPrimary||e.button||!viewport.contains(e.target)||e.target.closest('button,textarea'))return;
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0};
   };
   wrap.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     const x=e.clientX-drag.x,y=e.clientY-drag.y;
     if(!swiped){
       if(Math.hypot(x,y)<7)return;
       if(Math.abs(x)<Math.abs(y)*1.3){drag=null;return}
       stop();swiped=true;wrap.setPointerCapture(e.pointerId);wrap.classList.add('dragging');
     }
     drag.dx=x;
     const off=Math.max(-.28,Math.min(.28,x/viewport.offsetWidth));
     drag.shift=off*100;
     if(!reduced.matches)cards[current].style.transform='translateX('+off*100+'%)';
   };
   wrap.onpointerup=wrap.onpointercancel=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     if(e.type==='pointerup'&&Math.abs(drag.dx)>32){turn(drag.dx<0?1:-1);return}
     const c=cards[current],from=c.style.transform;
     drag=null;c.style.transform='';wrap.classList.remove('dragging');
     if(from&&c.animate&&!reduced.matches)active.push(c.animate([{transform:from},{transform:'translateX(0)'}],{duration:200,easing:'ease-out'}));
   };
   viewport.addEventListener('wheel',e=>{
     if(points.length<2||e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
     e.preventDefault();if(e.timeStamp>quiet&&Math.abs(e.deltaX)>3)turn(Math.sign(e.deltaX));
     quiet=e.timeStamp+180;
   },{passive:false});
   return {
     set(items){
       stop();points=items;
       pocket.replaceChildren();viewport.replaceChildren();
       backs=points.map(pt=>{
         const paper=document.createElement('div');
         paper.className='back-sheet';paper.dataset.record=pt.id;
         pocket.append(paper);return paper;
       });
       cards=points.map((pt,j)=>{
         const card=document.createElement('div');card.className='record-sheet';
         const digest=document.createElement('div');digest.className='pin-digest pin-digest--'+tone;digest.dataset.role='stage';
         if(pt.html&&!pt.quote)digest.innerHTML=pt.html;
         else digest.textContent=pt.quote||hints[i];
         const field=document.createElement('textarea');
         field.rows=3;field.className='pin-desc';
         field.setAttribute('aria-label',labels[i]);
         field.placeholder=cardPlaceholders[i];
         field.dataset.draft=pt.id;
         field.value=data[pt.id]??pt.text;
         field.oninput=()=>{
           fitField(field);data[pt.id]=field.value;update();renderIndex();const saved=save();
           if(saved&&!demo){try{localStorage.setItem(course+'-recap-last-unit',unit)}catch{}}
           status.textContent=saved?'修改已保存在本机':'本机存储不可用，修改仅本次有效';
         };
         card.setAttribute('aria-label',labels[i]+'，第 '+(j+1)+' 条，共 '+points.length+' 条');
         card.append(digest,field);viewport.append(card);return card;
       });
       place(Math.min(current,Math.max(0,points.length-1)));
       cards.forEach(c=>fitField(c.querySelector('.pin-desc')));
       update();
     },
     get items(){return points},
     jump(j){
       stop();place(j);overview.open=false;page.querySelector('.pinboard-stage').hidden=false;
       cards.forEach(c=>fitField(c.querySelector('.pin-desc')));
       cards[j]?.querySelector('.pin-desc')?.focus({preventScroll:true});
       shell.scrollIntoView({block:'center'});
     }
   };
 });
 // Illustrative records for the introductory Ascend C lesson.
 function operatorExamples(){
   const flow=(left,middle,right,caption)=>`<div class="mini-flow"><span class="mini-node">${left}</span><span class="mini-arrow">→</span><span class="mini-node mini-node--active">${middle}</span><span class="mini-arrow">→</span><span class="mini-node">${right}</span></div><div class="mini-sub">${caption}</div>`;
   const question=(title,wrong,right)=>`<div class="mini-quiz-q">${title}</div><div class="mini-quiz-pair"><div class="mini-opt mini-opt--wrong"><span>✕ ${wrong}</span><span>原选</span></div><div class="mini-opt mini-opt--right"><span>✓ ${right}</span><span>正解</span></div></div>`;
   const record=(id,tag,text,html,summary,codeSpec)=>({id:'operator-example-'+id,tag:'示例 · '+tag,text,html,summary,codeSpec});
   const addCode={lang:'cpp',lines:[
     {html:`<span class="tok-cm">// Add 核函数：遍历完整分块元素</span>`},
     {type:'del',html:`<span class="tok-del">Add(zLocal, xLocal, yLocal, 1);</span>`},
     {type:'add',html:`<span class="tok-add">Add(zLocal, xLocal, yLocal, this->tileLength);</span>`}
   ]};
   const tailCode={lang:'cpp',lines:[
     {html:`<span class="tok-cm">// 尾块仅处理剩余有效元素</span>`},
     {type:'del',html:`<span class="tok-del">uint32_t processLen = tileLength;</span>`},
     {type:'add',html:`<span class="tok-add">uint32_t processLen = (idx == last) ? tailLen : tileLength;</span>`}
   ]};
   return [
    [
      record('spec','规格定义','先明确输入和输出张量的形状、数据类型及计算规则。Add 算子的输出 z 与输入 x、y 同形状，每个元素满足 z[i] = x[i] + y[i]。',flow('输入 x、y','Add','输出 z','明确形状、类型和计算规则'),'Add 算子输入输出规格定义'),
      record('host-device','架构理解','Host 侧负责发起算子调用和组织任务，Device 侧执行 Kernel。明确分工后，再安排数据搬运、计算与写回。',flow('Host','Device','结果','Host 调度 · Device 执行'),'Host 与 Device 职责分工'),
      record('tiling','分块计算','当数据无法一次放入片上缓冲区时，可分块处理。计算完成后，应确保尾块有效元素也参与计算，防止遗漏和越界。',flow('输入张量','Tiling','分块结果','按有效数据长度处理尾块'),'Tiling 分块与尾块处理')
    ],
    [
      record('shape','错题订正','原先把两个张量相加误解成拼接。逐元素 Add 不改变同形状输入的元素数量，输出形状应保持一致。',question('同形状张量逐元素相加，输出形状如何变化？','长度翻倍','形状不变'),'同形状张量逐元素相加，输出形状如何变化？'),
      record('kernel','概念辨析','Host 负责发起调用，核函数在 Device 上执行。需要区分任务下发与实际计算发生的位置。',question('Ascend C Kernel 在哪一侧执行？','Host','Device'),'Ascend C Kernel 在哪一侧执行？'),
      record('tail','易错提醒','数据量无法整除分块大小时，最后一块仍需处理剩余有效元素，不能直接忽略。',question('最后一个分块不足时应如何处理？','忽略尾块','按有效长度处理'),'最后一个分块不足时应如何处理？')
    ],
    [
      record('output','复测通过','以 x=[1,2]、y=[3,4] 作为最小验证用例。初次结果只输出第一个元素，补齐计算范围后再次校验，预期输出 [4,6]。',renderDocCodeBlock({...addCode,compact:true}),'Add 输出校验：补齐 tileLength 计算范围',addCode),
      record('bounds','尾块修正','用 10 个元素、块大小为 4 的示例检查边界。最后一块只处理剩余 2 个有效元素，避免遗漏或读取越界。',renderDocCodeBlock({...tailCode,compact:true}),'Tiling 边界检查：修正尾块有效长度',tailCode)
    ]
   ];
 }
 function mindieCourseItems(){
   const flow=(left,middle,right,caption)=>`<div class="mini-flow"><span class="mini-node">${left}</span><span class="mini-arrow">→</span><span class="mini-node mini-node--active">${middle}</span><span class="mini-arrow">→</span><span class="mini-node">${right}</span></div><div class="mini-sub">${caption}</div>`;
   const question=(title,wrong,right)=>`<div class="mini-quiz-q">${title}</div><div class="mini-quiz-pair"><div class="mini-opt mini-opt--wrong"><span>✕ ${wrong}</span><span>原选</span></div><div class="mini-opt mini-opt--right"><span>✓ ${right}</span><span>正解</span></div></div>`;
   const promptCode={lang:'bash',lines:[
     {html:`<span class="tok-cm">// 1. 修正 prompt，补齐参数与功能特点要求</span>`},
     {html:`<span class="tok-kw">curl</span> -X POST http://127.0.0.1:1025/generate -d '{`},
     {type:'del',html:`  <span class="tok-del">"prompt": "介绍下Qwen2-7B",</span>`},
     {type:'add',html:`  <span class="tok-add">"prompt": "介绍下Qwen2-7B的参数和功能特点",</span>`},
     {html:`  <span class="tok-kw">"max_tokens"</span>: <span class="tok-num">500</span>`},
     {html:`}'`}
   ]};
   const configCode={lang:'json',lines:[
     {html:`<span class="tok-cm">// 2. 容器内运行服务，必须指向挂载路径</span>`},
     {html:`{`},
     {html:`  <span class="tok-kw">"modelName"</span>: <span class="tok-str">"qwen2-7b"</span>,`},
     {type:'del',html:`  <span class="tok-del">"modelWeightPath": "/home/lgy/Qwen2-7B/",</span>`},
     {type:'add',html:`  <span class="tok-add">"modelWeightPath": "/home/weights/",</span>`},
     {html:`  <span class="tok-kw">"worldSize"</span>: <span class="tok-num">1</span>`},
     {html:`}`}
   ]};
   return {
     knowledge:[
       {id:'draft0',tag:'概念摘录',summary:'生成式 AI 与上下文（任务 → 模型 → 回答）',text:'生成式 AI 可以根据已学习的内容和输入上下文生成新内容。提问时写清任务和背景，更容易得到需要的回答。',html:flow('任务','模型','回答','上下文会影响生成结果')},
       {id:'pin-mechanism',tag:'软硬件栈',summary:'昇腾基础软硬件平台职责划分',text:'Atlas 800I A2 提供算力，CANN / ATB 为基础软件，MindIE 负责推理服务调度，Qwen2-7B 为模型权重，不要混为一谈。',html:flow('800I A2','MindIE','Qwen2-7B','分清硬件、推理引擎与模型职责')},
       {id:'pin-deploy',tag:'推理链路',summary:'文本生成推理服务调用链路',text:'准备权重并启动 MindIE 容器服务后，向本机 1025 端口的 /generate 发送 prompt，即可从返回 JSON 的 text 字段获取生成内容。',html:flow('Prompt',':1025','text','POST /generate 获取模型生成文本')}
     ],
     quiz:[
       {id:'draft1',tag:'错题订正',summary:'MindIE 应从哪里读取模型权重？',wrong:'主机目录 /home/lgy/Qwen2-7B',right:'容器内挂载路径 /home/weights/',text:'模型权重路径这题答错了。服务在容器内运行，config.json 中应填写容器内挂载的 /home/weights/，不能直接填主机目录。',html:question('MindIE 应从哪里读取模型权重？','主机目录 /home/lgy/Qwen2-7B','容器内挂载路径 /home/weights/')},
       {id:'pin-quiz2',tag:'就绪核对',summary:'如何确认 MindIE 服务已启动就绪？',wrong:'看到后台进程号即可发请求',right:'日志出现 Daemon start success!',text:'仅有后台进程号并不能证明模型加载成功，必须通过 tail -f ./output.log 看到 Daemon start success! 后再发请求。',html:question('如何确认 MindIE 推理服务已启动就绪？','看到后台进程号即可发请求','日志出现 Daemon start success!')},
       {id:'pin-quiz3',tag:'接口辨析',summary:'文本生成推理实验应调用哪个接口？',wrong:'127.0.0.1:1025/v1/chat',right:'POST 127.0.0.1:1025/generate',text:'本实验向本机 1025 端口的 /generate 发送 POST 请求，并在请求体中指定 prompt 与 max_tokens: 500。',html:question('本实验发送文本生成请求应调用哪个接口？','127.0.0.1:1025/v1/chat','POST 127.0.0.1:1025/generate')}
     ],
     lab:[
       {id:'draft2',tag:'复测通过',summary:'08_generate.sh · 补全 Prompt 要求后通过核验',caption:'补齐「参数和功能特点」要求后，复测返回完整通过。',text:'第一次检测时，返回内容缺少模型的功能特点。修改 prompt 明确要求输出参数和功能特点后，复测返回完整通过。',html:renderDocCodeBlock({lang:'bash',compact:true,lines:promptCode.lines.slice(2,5)}),codeSpec:promptCode},
       {id:'pin-lab2',tag:'路径修正',summary:'config.json · 修正容器内模型权重挂载路径',caption:'改用容器内 /home/weights/ 后服务顺利拉起。',text:'初次启动服务加载权重失败，排查发现 config.json 误填了主机目录；改为容器挂载路径 /home/weights/ 后，日志输出 Daemon start success!。',html:renderDocCodeBlock({lang:'json',compact:true,lines:configCode.lines.slice(2,5)}),codeSpec:configCode}
     ]
   };
 }
 function loadPoints(texts){
   const useMindie=course==='mindie';
   const mindie=useMindie?mindieCourseItems():null;
   const points=mindie?[...mindie.knowledge]:[];
   if(!useMindie&&data.draft0)points.push({id:'draft0',text:texts[0]});
   highlights.forEach((quote,index)=>points.push({id:'highlight-'+index,quote,text:'我标记了“'+quote+'”'}));
   if(!points.length)points.push({id:'draft0',text:texts[0]});
   const examples=course==='operator'&&unit==='1-1'?operatorExamples():null;
   if(examples){
     if(points.length===1&&points[0].id==='draft0'&&!data.draft0)points.length=0;
     points.push(...examples[0]);
   }
   groups[0].set(points);
   const quiz=mindie?mindie.quiz:[{id:'draft1',text:texts[1]}];
   const lab=mindie?mindie.lab:[{id:'draft2',text:texts[2]}];
   for(const [i,list] of [quiz,lab].entries()){
     const records=timeline[i].map((entry,j)=>({...entry,id:'attempt-'+i+'-'+j}));
     if(examples){
       const personalRecords=records.length?records.reverse():list.filter(point=>(data[point.id]??point.text).trim());
       groups[i+1].set([...personalRecords,...examples[i+1]]);
     }else groups[i+1].set(records.length?[...records.reverse(),...(useMindie?list:[])]:list);
   }
   renderIndex();
 }
 function hasRecord(point){return !topic || (data[point.id]??point.text).trim().length>0}
 function renderIndex(){
   overview.querySelector('summary').textContent=overview.open?'返回卡片视图':'查看全部记录';

   const body=overview.querySelector('div');body.replaceChildren();
   groups.forEach((g,i)=>{
     const column=document.createElement('section');
     const heading=document.createElement('strong');
     heading.textContent=labels[i]+'（'+g.items.filter(hasRecord).length+' 条）';
     column.append(heading);
     g.items.forEach((point,j)=>{
       if(!hasRecord(point))return;
       const row=document.createElement('button');
       row.textContent=String(j+1).padStart(2,'0')+' · '+(point.summary||(data[point.id]??point.text));
       row.onclick=()=>g.jump(j);column.append(row);
     });
     if(column.children.length>1)body.append(column);
   });
   if(!body.children.length)body.textContent="暂无记录，可在下方卡片中补充。";
 }
 overview.ontoggle=()=>{
   page.querySelector('.pinboard-stage').hidden=overview.open;
   renderIndex();
   if(!overview.open)allTextareas().forEach(fitField);
 };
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
   if(growth.sharing())growth.back();board.hidden=true;page.hidden=true;surface.classList.remove('reading-report');trigger.textContent='生成学习心得';

 }
 document.querySelector('#unifiedCompanion')?.addEventListener('click',e=>{
   if(e.target.closest('button[aria-label*="关闭"],button[class*="close"],[data-uac-close]'))surface.classList.remove('show-report-helper')
 },true);
 const compact=matchMedia('(max-width:900px)');
 function fitReport(){surface.classList.remove('show-report-helper')}
 compact.addEventListener('change',fitReport);
 function open(){
  if(surface.hidden)document.querySelector('button[data-fixed-view=video]')?.click();
  const texts=topic?['','','']:[
   '生成式 AI 可以根据已学习的内容和输入上下文生成新内容。提问时写清任务和背景，更容易得到需要的回答。',
   data.correct===true?'答对了权重路径题。MindIE 服务读取容器内已挂载的模型权重。':'模型权重路径这题答错了。服务在容器内运行，config.json 中应填写容器内挂载的 /home/weights/，不能直接填主机目录。',
   data.failed?'实验未通过检测。检查返回结果是否完整包含模型的参数与功能特点。':'第一次检测时，返回内容缺少模型的功能特点。修改 prompt 明确要求输出参数和功能特点后，复测返回完整通过。'
  ];
  texts.push((demo||course==='mindie')?'以前看到模型有回复，我就以为实验成功了。这次才发现，还要对照任务检查回答里有没有漏掉关键信息。下次我会先写好检查清单，再运行实验。':'');
  reflectionField.value=data.draft3??texts[3];
  surface.classList.add('reading-report');board.hidden=false;page.hidden=false;trigger.textContent='返回学习';update();
  remember();loadPoints(texts);growth.refresh();allTextareas().forEach(fitField);requestAnimationFrame(()=>allTextareas().forEach(fitField));surface.scrollTop=0;page.scrollTop=0;fitReport();
 }
 window.AscendStudyReport={open};
 trigger.onclick=()=>page.hidden?open():growth.sharing()?growth.back():close();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!page.hidden&&!growth.picking())growth.sharing()?growth.back():close()});
 new MutationObserver(changes=>{
  for(const {target} of changes){
   if(!target.matches('.mindie-prompt-acceptance'))continue;
   if(target.dataset.result==='fail'){data.failed=true;timeline[1].push({quote:'文本生成实验 · 检测未通过',text:target.querySelector('.mindie-result-feedback')?.textContent||'请检查模型返回的内容。'});save()}
   if(target.dataset.result==='pass'&&!data.passed){data.passed=true;save()}
  }
 }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-result']});
 const growth=setupGrowth({topic,courseLabel,page,groups,fields,data,save,demo,targets,send,pictures,trigger,close,renderDocCodeBlock});
 if(params.has("report")){document.querySelector('dialog.learning-welcome[open]')?.close();open()}
})();
