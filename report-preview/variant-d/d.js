(()=>{
 const $=s=>document.querySelector(s), surface=$('.iv-surface'), box=document.createElement('section');
 const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
 box.className='c-player';
 box.innerHTML=`<div class="c-row">${icon('M9 6h.5M9 12h.5M9 18h.5M15 6h.5M15 12h.5M15 18h.5')}<b>讲解小窗</b><button class="c-hide">${icon('M4 15v-3a8 8 0 0 1 16 0v3M4 14h4v7H5q-1 0-1-2ZM20 14h-4v7h3q1 0 1-2Z')}收起画面</button></div>
 <img alt="当前讲解课件"><div class="c-row"><button class="c-play"></button><time></time><button class="c-restore">展开小窗</button><button class="c-full">${icon('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5')}大画面</button></div>`;
 surface.append(box);
 const back=document.createElement('button');
 back.textContent='收起到白板';back.className='c-board';$('.iv-footer').append(back);
 const audio=window.lectureAudio, play=$('.c-play'), clock=$('.iv-surface [data-expert-time]');
 const state=running=>document.dispatchEvent(new CustomEvent('learning:playback-state',{detail:{running}}));
 const board=()=>document.body.dataset.fixedView==='board';
 const pause=()=>{audio.pause();state(false)};
 let running=false;
 function sync(){
   const text=clock.textContent, seconds=text.split('/')[0].split(':').reduce((v,n)=>v*60+Number(n),0);
   running=$('.iv-surface [data-expert-play]').getAttribute('aria-pressed')==='true';
   $('.c-player time').textContent=text;
   play.innerHTML=icon(running?'M8 5v14M16 5v14':'M6 4l13 8-13 8Z');
   play.setAttribute('aria-label',running?'暂停讲解':'播放讲解');
   $('.c-player img').src=$('.iv-video-art img').src;
   refresh();
 }
 new MutationObserver(sync).observe(clock,{childList:true});

 play.onclick=()=>state(!running);
 const sound=$('.iv-surface [data-iv-sound]');
 if(sound)new MutationObserver(()=>audio.muted=sound.getAttribute('aria-pressed')==='true').observe(sound,{attributes:true,attributeFilter:['aria-pressed']});
 function switchMode(mode){
   const resume=running;
   $('.iv-footer [data-iv-mode='+mode+']').click();
   state(resume);
 }
 $('.c-full').onclick=()=>switchMode('video');
 back.onclick=()=>switchMode('board');
 let x=Infinity,y=120,start;
 function place(){
   if(!box.offsetWidth)return;
   x=Math.max(12,Math.min(x,surface.clientWidth-box.offsetWidth-40));
   y=Math.max(74,Math.min(y,surface.clientHeight-box.offsetHeight-152));
   box.style.left=x+'px';box.style.top=y+'px';
 }
 new ResizeObserver(place).observe(surface);
 box.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   box.setPointerCapture(e.pointerId);
   start=[e.clientX-x,e.clientY-y];
 };
 box.onpointermove=e=>{if(start){x=e.clientX-start[0];y=e.clientY-start[1];place()}};
 box.onlostpointercapture=()=>start=null;
 const tools=document.createElement('div');
 tools.className='d-tools';
 tools.innerHTML=`
 <button class="d-window" title="显示讲解画面">${icon('M2 5h14v14H2ZM16 10l6-4v12l-6-4')}<span>显示讲解画面</span></button>
 <button class="d-write" title="记笔记">${icon('M14 5l5 5M4 15 17 2l5 5L9 20l-6 1ZM14 21h7')}<span>记笔记</span></button>
 <button class="d-follow">${icon('M4 12h15m-6-6 6 6-6 6M21 5v14')}<span></span></button>`;
 $('.iv-footer').prepend(tools);
 const win=$('.d-window'), pen=$('.d-write'), follow=$('.d-follow'), layer=$('.explanation-note-layer');
 box.hidden=true;win.setAttribute('aria-label','显示讲解画面');
 function refresh(){
   const pinned=document.body.hasAttribute('data-browsing');
   const page=Number(document.body.dataset.operatorKnowledge||0)+1;
   const editing=layer.classList.contains('is-editing');
   follow.disabled=!pinned;
   follow.querySelector('span').textContent=pinned?'回到当前讲解 · 第 '+page+' 页':'跟随讲解 · 第 '+page+' 页';
   pen.setAttribute('aria-pressed',editing);
   pen.querySelector('span').textContent=pen.title=editing?'完成笔记':'记笔记';
   win.setAttribute('aria-label',box.hidden?'显示讲解画面':'收起画面');pen.setAttribute('aria-label',pen.title);win.setAttribute('aria-pressed',!box.hidden);
   win.querySelector('span').textContent=win.title=box.hidden?'显示讲解画面':'收起画面';
 }
 function toggle(){box.hidden=!box.hidden;place();refresh()}
 win.onclick=toggle;
 $('.c-hide').onclick=toggle;
 pen.onclick=()=>document.dispatchEvent(new Event('d:write'));
 follow.onclick=()=>document.dispatchEvent(new Event('d:follow'));
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-browsing','data-operator-knowledge']});
 new MutationObserver(refresh).observe(layer,{attributes:true,attributeFilter:['class']});
 document.addEventListener('click',e=>{if(e.target.closest('.b-enter,.report-entry,.c-full'))document.dispatchEvent(new Event('d:finish'))},true);
 pause();sync();
 function check(){
   if(document.body.dataset.fixedView==='ide'||surface.classList.contains('reading-report'))pause();
   if(board())place();
 }
 new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['data-fixed-view']});
 new MutationObserver(check).observe(surface,{attributes:true,attributeFilter:['class']});
 window.addEventListener('message',e=>{if(e.source===parent&&e.data==='pause-D')pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 place();
})();
