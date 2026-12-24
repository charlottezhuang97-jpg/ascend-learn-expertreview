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
    const PIXEL_DIGITS = {
      '0': ['01110', '10001', '10001', '10001', '01110'],
      '1': ['00100', '01100', '00100', '00100', '01110'],
      '2': ['11110', '00001', '01110', '10000', '11111'],
      '4': ['10010','10010','11111','00010','00010'],
      '5': ['11111','10000','11110','00001','11110'],
      '6': ['01111','10000','11110','10001','01110'],
      '7': ['11111','00001','00010','00100','00100'],
      '8': ['01110','10001','01110','10001','01110'],
      '9': ['01110','10001','01111','00001','11110'],
      '3': ['11110', '00001', '01110', '00001', '11110']
    };

    function renderPixelNumber(str, color) {
      const px = 4.6;
      const gap = 4.6;
      let rects = '';
      let offsetX = 0;
      for (const ch of str) {
        const grid = PIXEL_DIGITS[ch] || PIXEL_DIGITS['0'];
        grid.forEach((row, r) => {
          [...row].forEach((cell, c) => {
            if (cell === '1') {
              rects += `<rect x="${offsetX + c * px}" y="${r * px}" width="${px}" height="${px}" fill="${color}"/>`;
            }
          });
        });
        offsetX += 5 * px + gap;
      }
      const totalW = offsetX - gap;
      const totalH = 5 * px;
      return `<svg width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" fill="none" aria-label="${str}">${rects}</svg>`;
    }

 const labels=['我想记住的知识点','测验回顾','实验纠错'];
 page.innerHTML=`<div class="report-paper">
 <div class="report-bar">
 <div class="report-title">我的学习报告</div>
 <button class="send-report">确认发布</button></div>
<div class="pinboard-stage">
            <div class="pin-grid">

              <div class="pin-deck pin-deck--blue">
              <article class="pin-card pin-card--blue" data-deck="knowledge">

                <svg class="pushpin-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                  <defs>
                    <radialGradient id="pinCapBlue" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stop-color="#80A5FF"/>
                      <stop offset="48%" stop-color="#3563F6"/>
                      <stop offset="100%" stop-color="#1D3EC4"/>
                    </radialGradient>
                    <linearGradient id="pinBodyBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#6088FF"/>
                      <stop offset="100%" stop-color="#2144C8"/>
                    </linearGradient>
                  </defs>

                  <path d="M22.5 31L19.5 39" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>

                  <ellipse cx="23.5" cy="29.5" rx="8.5" ry="5" transform="rotate(14 23.5 29.5)" fill="url(#pinBodyBlue)"/>

                  <path d="M23 19L21 28L26.5 29.2L28.5 20.5Z" fill="url(#pinBodyBlue)"/>

                  <ellipse cx="27.5" cy="14.5" rx="10.5" ry="7.2" transform="rotate(16 27.5 14.5)" fill="url(#pinCapBlue)"/>

                  <ellipse cx="25.5" cy="12" rx="4.2" ry="2.1" transform="rotate(14 25.5 12)" fill="rgba(255,255,255,0.45)"/>
                </svg>

                <div class="pin-inner">
                  <div class="corner-sticker corner-sticker--blue" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M6 4.5C6 3.67 6.67 3 7.5 3H16.5C17.33 3 18 3.67 18 4.5V20.2C18 20.66 17.48 20.93 17.1 20.66L12 17L6.9 20.66C6.52 20.93 6 20.66 6 20.2V4.5Z" fill="#2D5BFF"/>
                      <path d="M9.5 8.5H14.5M9.5 11.8H13" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
                    </svg>
                  </div>

                  <div class="pixel-num-wrap" data-role="pixel-num"></div>
                  <h3 class="pin-title">我想记住的知识点</h3>
                  <div class="pin-digest pin-digest--blue" data-role="stage"></div>
                  <textarea rows="3" class="pin-desc" placeholder="写下你的收获"></textarea>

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
              </article>
              </div>


              <div class="pin-deck pin-deck--purple">
              <article class="pin-card pin-card--purple" data-deck="quiz">
                <svg class="pushpin-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                  <defs>
                    <radialGradient id="pinCapPurple" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stop-color="#B49EFF"/>
                      <stop offset="48%" stop-color="#7552FF"/>
                      <stop offset="100%" stop-color="#4A28C7"/>
                    </radialGradient>
                    <linearGradient id="pinBodyPurple" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#9B7EFF"/>
                      <stop offset="100%" stop-color="#4E2CCC"/>
                    </linearGradient>
                  </defs>
                  <path d="M22.5 31L19.5 39" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
                  <ellipse cx="23.5" cy="29.5" rx="8.5" ry="5" transform="rotate(14 23.5 29.5)" fill="url(#pinBodyPurple)"/>
                  <path d="M23 19L21 28L26.5 29.2L28.5 20.5Z" fill="url(#pinBodyPurple)"/>
                  <ellipse cx="27.5" cy="14.5" rx="10.5" ry="7.2" transform="rotate(16 27.5 14.5)" fill="url(#pinCapPurple)"/>
                  <ellipse cx="25.5" cy="12" rx="4.2" ry="2.1" transform="rotate(14 25.5 12)" fill="rgba(255,255,255,0.45)"/>
                </svg>

                <div class="pin-inner">
                  <div class="corner-sticker corner-sticker--purple" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <rect x="4.5" y="4" width="15" height="16.5" rx="3" stroke="#FFFFFF" stroke-width="2"/>
                      <path d="M8.5 12.2L11 14.7L15.8 9.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </div>

                  <div class="pixel-num-wrap" data-role="pixel-num"></div>
                  <h3 class="pin-title">测验回顾</h3>
                  <div class="pin-digest pin-digest--purple" data-role="stage"></div>
                  <textarea rows="3" class="pin-desc" placeholder="写下你的收获"></textarea>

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
              </article>
              </div>


              <div class="pin-deck pin-deck--green pin-deck--two">
              <article class="pin-card pin-card--green" data-deck="experiment">
                <svg class="pushpin-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                  <defs>
                    <radialGradient id="pinCapGreen" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stop-color="#86E394"/>
                      <stop offset="48%" stop-color="#30AA4D"/>
                      <stop offset="100%" stop-color="#197331"/>
                    </radialGradient>
                    <linearGradient id="pinBodyGreen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#5FD074"/>
                      <stop offset="100%" stop-color="#1E7D37"/>
                    </linearGradient>
                  </defs>
                  <path d="M22.5 31L19.5 39" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
                  <ellipse cx="23.5" cy="29.5" rx="8.5" ry="5" transform="rotate(14 23.5 29.5)" fill="url(#pinBodyGreen)"/>
                  <path d="M23 19L21 28L26.5 29.2L28.5 20.5Z" fill="url(#pinBodyGreen)"/>
                  <ellipse cx="27.5" cy="14.5" rx="10.5" ry="7.2" transform="rotate(16 27.5 14.5)" fill="url(#pinCapGreen)"/>
                  <ellipse cx="25.5" cy="12" rx="4.2" ry="2.1" transform="rotate(14 25.5 12)" fill="rgba(255,255,255,0.45)"/>
                </svg>

                <div class="pin-inner">
                  <div class="corner-sticker corner-sticker--green" aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M8.5 7.5L4 12L8.5 16.5" stroke="#112A18" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M15.5 7.5L20 12L15.5 16.5" stroke="#112A18" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                      <path d="M13.2 5.5L10.8 18.5" stroke="#112A18" stroke-width="2.1" stroke-linecap="round"/>
                    </svg>
                  </div>

                  <div class="pixel-num-wrap" data-role="pixel-num"></div>
                  <h3 class="pin-title">实验纠错</h3>
                  <div class="pin-digest pin-digest--green" data-role="stage"></div>
                  <textarea rows="3" class="pin-desc" placeholder="写下你的收获"></textarea>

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
              </article>
              </div>
            </div>
          </div>

           <div class="reflection"><div><label for="reflectionText">我的心得</label><button class="attach" type="button">＋ 添加图片</button><input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple></div>
 <textarea id="reflectionText" rows="2" placeholder="写下自己的理解、解决问题的过程，或下次想尝试的做法…"></textarea>
 <div class="gallery"></div></div>
 <div class="share-title">分享到</div>
 <div class="report-share">${['昇腾开发者社区博客','GitCode 社区','小红书'].map((n,i)=>`<label><input type="checkbox" ${i?'':'checked'}><img width="22" height="22" alt="" src="${['assets/images/ascend-favicon.png',marks+'gitcode.ico',marks+'www.xiaohongshu.ico'][i]}">${n}</label>`).join('')}<button class="select-all">全选</button></div>
 <div role="status"></div></div>`;
 const chip=document.createElement('span');
 chip.className='report-course-chip';
 chip.textContent=route?.lessons.find(item=>item.id===unit)?.title||topic||courseLabel;
 page.querySelector('.report-title').after(chip);
 const hints=[topic||chip.textContent,'回顾本节测验','记录实验中的问题与解决方法'];
 page.querySelectorAll('.pin-desc').forEach((a,i)=>{
   a.setAttribute('aria-label',labels[i]);
   a.placeholder=['写下本节的关键概念','记录易错点和正确思路','补充现象、原因和验证结果'][i];
 });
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
 fields.forEach((f,i)=>f.oninput=()=>{fitField(f);data[f.dataset.draft||'draft3']=f.value;update();renderIndex();const saved=save();
   if(saved&&!demo){try{localStorage.setItem(course+'-recap-last-unit',unit)}catch{}}
   status.textContent=saved?'修改已保存在本机':'本机存储不可用，修改仅本次有效'});
 const highlights=data.highlights??=(data.highlight?[data.highlight]:[]);
 const timeline=data.attempts??=[[],[]];
 const overview=document.createElement('details');
 overview.className='report-index';
 overview.innerHTML='<summary></summary><div></div>';
 page.querySelector('.pinboard-stage').before(overview);
 const groups=[...page.querySelectorAll('.pin-card')].map((stack,i)=>{
   const wrap=stack.parentElement,art=stack.querySelector('.pin-digest');
   const pager=stack.querySelector('.pin-pager');
   pager.querySelector('.pin-count').setAttribute('aria-live','polite');
   pager.firstElementChild.setAttribute('aria-label','上一条'+labels[i]);
   pager.lastElementChild.setAttribute('aria-label','下一条'+labels[i]);
   let points=[],current=0;
   function showPoint(index){
     current=(index+points.length)%points.length;
     const point=points[current];
     stack.querySelector('.pixel-num-wrap').innerHTML=renderPixelNumber(String(current+1).padStart(2,'0'),'var(--accent)');
     stack.querySelector('.pin-tag').textContent=point.tag||['概念摘录','测验回顾','实验记录'][i];
     if(point.html&&!point.quote)art.innerHTML=point.html;
     else art.textContent=point.quote||hints[i];
     fields[i].dataset.draft=point.id;
     fields[i].value=data[point.id]??point.text;
     pager.hidden=points.length===1;
     wrap.classList.toggle('pin-deck--two',points.length===2);
     pager.querySelector('.pin-count').textContent=(current+1)+'/'+points.length;
     fitField(fields[i]);update();
   }
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   let start,dx=0,swiped=false,quietUntil=0;
   function resetDrag(){
     start=null;dx=0;
     stack.style.transform='';
     wrap.classList.remove('dragging');
   }
   function turn(step){
     if(points.length<2)return;
     resetDrag();
     showPoint(current+step);
     stack.classList.remove('is-flipping-next','is-flipping-prev');
     if(reduced.matches)return;
     void stack.offsetWidth;
     stack.classList.add(step<0?'is-flipping-prev':'is-flipping-next');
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
       if(from)stack.animate([{transform:from},{transform:'none'}],{duration:180});
     }
   };
   stack.onclick=e=>{
     if(!swiped&&!e.target.closest('button,textarea,.pin-pager'))turn(1);
   };
   stack.addEventListener('wheel',e=>{
     if(points.length<2||e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
     e.preventDefault();
     if(e.timeStamp>quietUntil&&Math.abs(e.deltaX)>3)turn(Math.sign(e.deltaX));
     quietUntil=e.timeStamp+180;
   },{passive:false});
   return {set(items){points=items;showPoint(Math.min(current,items.length-1))},get items(){return points},jump(j){showPoint(j);overview.open=false;fields[i].focus({preventScroll:true});stack.scrollIntoView({block:'center'})}};
 });
 // Illustrative records for the introductory Ascend C lesson.
 function operatorExamples(){
   const flow=(left,middle,right,caption)=>`<div class="mini-flow"><span class="mini-node">${left}</span><span class="mini-arrow">→</span><span class="mini-node mini-node--active">${middle}</span><span class="mini-arrow">→</span><span class="mini-node">${right}</span></div><div class="mini-sub">${caption}</div>`;
   const question=(title,wrong,right)=>`<div class="mini-quiz-q">${title}</div><div class="mini-quiz-pair"><div class="mini-opt mini-opt--wrong"><span>✕ ${wrong}</span><span>原选</span></div><div class="mini-opt mini-opt--right"><span>✓ ${right}</span><span>正解</span></div></div>`;
   const experiment=(title,before,after)=>`<div class="mini-exp-top"><span class="mini-exp-model">${title}</span><span class="mini-exp-badge">复测通过（示例）</span></div><div class="mini-exp-chips"><span class="mini-chip">${before}</span><span class="mini-chip">${after}</span></div>`;
   const record=(id,tag,text,html)=>({id:'operator-example-'+id,tag:'示例 · '+tag,text,html});
   return [
    [
      record('spec','规格定义','先明确输入和输出张量的形状、数据类型及计算规则。Add 算子的输出 z 与输入 x、y 同形状，每个元素满足 z[i] = x[i] + y[i]。',flow('输入 x、y','Add','输出 z','明确形状、类型和计算规则')),
      record('host-device','架构理解','Host 侧负责发起算子调用和组织任务，Device 侧执行 Kernel。明确分工后，再安排数据搬运、计算与写回。',flow('Host','Device','结果','Host 调度 · Device 执行')),
      record('tiling','分块计算','当数据无法一次放入片上缓冲区时，可分块处理。计算完成后，应确保尾块有效元素也参与计算，防止遗漏和越界。',flow('输入张量','Tiling','分块结果','按有效数据长度处理尾块'))
    ],
    [
      record('shape','错题订正','原先把两个张量相加误解成拼接。逐元素 Add 不改变同形状输入的元素数量，输出形状应保持一致。',question('同形状张量逐元素相加，输出形状如何变化？','长度翻倍','形状不变')),
      record('kernel','概念辨析','Host 负责发起调用，核函数在 Device 上执行。需要区分任务下发与实际计算发生的位置。',question('Ascend C Kernel 在哪一侧执行？','Host','Device')),
      record('tail','易错提醒','数据量无法整除分块大小时，最后一块仍需处理剩余有效元素，不能直接忽略。',question('最后一个分块不足时应如何处理？','忽略尾块','按有效长度处理'))
    ],
    [
      record('output','输出校验','以 x=[1,2]、y=[3,4] 作为最小验证用例。初次结果只输出第一个元素，补齐计算范围后再次校验，预期输出 [4,6]。',experiment('Add 输出校验','原结果 [4]','✓ 预期 [4,6]')),
      record('bounds','尾块修正','用 10 个元素、块大小为 4 的示例检查边界。最后一块只处理剩余 2 个有效元素，避免遗漏或读取越界。',experiment('Tiling 边界检查','分块 4 + 4','✓ 尾块 2'))
    ]
   ];
 }
 function loadPoints(texts){
   const points=demo?[
    {id:'draft0',tag:'概念摘录',text:'生成式 AI 可以根据输入的上下文生成新内容。提问时写清任务和背景，更容易得到需要的回答。',html:`<div class="mini-flow">
                <span class="mini-node">任务</span>
                <span class="mini-arrow">→</span>
                <span class="mini-node mini-node--active">模型</span>
                <span class="mini-arrow">→</span>
                <span class="mini-node">回答</span>
              </div>
              <div class="mini-sub">上下文会影响生成结果</div>`},
    {id:'pin-mechanism',tag:'推理机制',text:'大语言模型并不是直接检索整段答案，而是基于前文概率逐个预测下一个 Token，从而拼接出完整回复。',html:`<div class="mini-flow">
                <span class="mini-node">Prompt</span>
                <span class="mini-arrow">→</span>
                <span class="mini-node mini-node--active">Token</span>
                <span class="mini-arrow">→</span>
                <span class="mini-node">文本</span>
              </div>
              <div class="mini-sub">自回归逐步预测下一个词</div>`},
    {id:'pin-deploy',tag:'部署要点',text:'通过 MindIE 拉起推理服务后，业务端可直接以标准 HTTP 接口发送请求并校验返回字段。',html:`<div class="mini-flow">
                <span class="mini-node">请求</span>
                <span class="mini-arrow">→</span>
                <span class="mini-node mini-node--active">MindIE</span>
                <span class="mini-arrow">→</span>
                <span class="mini-node">JSON</span>
              </div>
              <div class="mini-sub">昇腾 NPU 加速推理响应</div>`}
   ]:[];
   if(!demo&&data.draft0)points.push({id:'draft0',text:texts[0]});
   highlights.forEach((quote,index)=>points.push({id:'highlight-'+index,quote,text:'我标记了“'+quote+'”'}));
   if(!points.length)points.push({id:'draft0',text:texts[0]});
   const examples=course==='operator'&&unit==='1-1'?operatorExamples():null;
   if(examples){
     if(points.length===1&&points[0].id==='draft0'&&!data.draft0)points.length=0;
     points.push(...examples[0]);
   }
   groups[0].set(points);
   const quiz=demo?[
    {id:'draft1',tag:'错题订正',text:'模型权重路径这题答错了。服务在容器内运行，应该填写容器内的挂载路径，不能直接填主机目录。',html:`<div class="mini-quiz-q">MindIE 应从哪里读取模型权重？</div>
              <div class="mini-quiz-pair">
                <div class="mini-opt mini-opt--wrong">
                  <span class="opt-label">✕ 主机目录</span>
                  <span>原选</span>
                </div>
                <div class="mini-opt mini-opt--right">
                  <span>✓ 容器内挂载路径</span>
                  <span>正解</span>
                </div>
              </div>`},
    {id:'pin-quiz2',tag:'概念辨析',text:'答对后进一步确认：max_tokens 限制的是单次生成的最大输出长度，不包含输入 Prompt 本身的长度。',html:`<div class="mini-quiz-q">max_tokens 主要控制哪一部分？</div>
              <div class="mini-quiz-pair">
                <div class="mini-opt mini-opt--wrong">
                  <span class="opt-label">✕ 模型参数总规模</span>
                  <span>误区</span>
                </div>
                <div class="mini-opt mini-opt--right">
                  <span>✓ 单次最大输出 Token 数</span>
                  <span>正解</span>
                </div>
              </div>`},
    {id:'pin-quiz3',tag:'易错提醒',text:'需要稳定、可核对的客观回答时，应将 temperature 调低，减少无关发散。',html:`<div class="mini-quiz-q">希望回答更稳定，temperature 怎么设？</div>
              <div class="mini-quiz-pair">
                <div class="mini-opt mini-opt--wrong">
                  <span class="opt-label">✕ 调高至 1.5 以上</span>
                  <span>易错</span>
                </div>
                <div class="mini-opt mini-opt--right">
                  <span>✓ 调低（如 0.1 ~ 0.3）</span>
                  <span>正解</span>
                </div>
              </div>`}
   ]:[{id:'draft1',text:texts[1]}];
   const lab=demo?[
    {id:'draft2',tag:'复测通过',text:'第一次检测时，返回内容缺少模型的功能特点。重新检查请求后，确认回答同时包含参数和功能介绍。',html:`<div class="mini-exp-top">
                <span class="mini-exp-model">Qwen2-7B</span>
                <span class="mini-exp-badge">第 2 次通过</span>
              </div>
              <div class="mini-exp-chips">
                <span class="mini-chip">✓ 模型参数</span>
                <span class="mini-chip">✓ 功能特点 <span class="mini-chip-tag">+补齐</span></span>
              </div>`},
    {id:'pin-lab2',tag:'路径修正',text:'初次发送 curl 请求返回 404，排查发现接口路径漏写 /v1/completions，修正路径后返回 200 OK。',html:`<div class="mini-exp-top">
                <span class="mini-exp-model">/v1/completions</span>
                <span class="mini-exp-badge">200 OK</span>
              </div>
              <div class="mini-exp-chips">
                <span class="mini-chip">✓ 端口 1025</span>
                <span class="mini-chip">✓ 接口路径 <span class="mini-chip-tag">已修正</span></span>
              </div>`}
   ]:[{id:'draft2',text:texts[2]}];
   for(const [i,list] of [quiz,lab].entries()){
     const records=timeline[i].map((entry,j)=>({...entry,id:'attempt-'+i+'-'+j}));
     if(examples){
       const personalRecords=records.length?records.reverse():list.filter(point=>(data[point.id]??point.text).trim());
       groups[i+1].set([...personalRecords,...examples[i+1]]);
     }else groups[i+1].set(records.length?[...records.reverse(),...(demo?list:[])]:list);
   }
   renderIndex();
 }
 function hasRecord(point){return !topic || (data[point.id]??point.text).trim().length>0}
 function renderIndex(){
   overview.querySelector('summary').textContent=overview.open?'收起全部记录':'查看全部记录';
   page.querySelector('.pin-meta').textContent=groups.map((g,i)=>['知识点','测验','实验'][i]+' '+g.items.filter(hasRecord).length+' 条').join('　·　')+(course==='operator'&&unit==='1-1'?'　·　含课程示例':'');

   const body=overview.querySelector('div');body.replaceChildren();
   groups.forEach((g,i)=>{
     const column=document.createElement('section');
     const heading=document.createElement('strong');
     heading.textContent=labels[i]+'（'+g.items.filter(hasRecord).length+' 条）';
     column.append(heading);
     g.items.forEach((point,j)=>{
       if(!hasRecord(point))return;
       const row=document.createElement('button');
       row.textContent=String(j+1).padStart(2,'0')+' · '+(data[point.id]??point.text);
       row.onclick=()=>g.jump(j);column.append(row);
     });
     if(column.children.length>1)body.append(column);
   });
   if(!body.children.length)body.textContent="暂无记录，可在下方卡片中补充。";
 }
 overview.ontoggle=()=>{renderIndex()};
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
 helper.onclick=()=>{
   if(surface.classList.toggle('show-report-helper'))window.AscendCompanion?.open();
 };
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
