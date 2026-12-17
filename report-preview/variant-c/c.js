(()=>{
 const $=s=>document.querySelector(s), surface=$('.iv-surface'), box=document.createElement('section');
 const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
 box.className='c-player';
 box.innerHTML=`<div class="c-row">${icon('M9 6h.5M9 12h.5M9 18h.5M15 6h.5M15 12h.5M15 18h.5')}<b>讲解小窗</b><button class="c-hide">${icon('M4 15v-3a8 8 0 0 1 16 0v3M4 14h4v7H5q-1 0-1-2ZM20 14h-4v7h3q1 0 1-2Z')}只听讲解</button></div>
 <img alt="当前讲解课件"><div class="c-row"><button class="c-play"></button><time></time><button class="c-restore">展开小窗</button><button class="c-full">${icon('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5')}大画面</button></div>`;
 surface.append(box);
 const back=document.createElement('button');
 back.textContent='收起到白板';back.className='c-board';$('.iv-footer').append(back);
 const audio=new Audio('lesson.wav'), play=$('.c-play'), clock=$('.iv-surface [data-expert-time]');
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
   if(Math.abs(audio.currentTime-seconds)>1.1 || !running && Math.abs(audio.currentTime-seconds)>1)audio.currentTime=seconds;
   if(!running)audio.pause();
   else if(audio.paused&&!audio.ended)audio.play().catch(e=>{if(e.name!=='AbortError')pause()});
 }
 new MutationObserver(sync).observe(clock,{childList:true});
 pause();sync();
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
 let x=Infinity,y=90,start;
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
 $('.c-hide').onclick=()=>{box.classList.add('compact');place()};
 $('.c-restore').onclick=()=>{box.classList.remove('compact');place()};
 function check(){
   if(document.body.dataset.fixedView==='ide'||surface.classList.contains('reading-report'))pause();
   if(board())place();
 }
 new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['data-fixed-view']});
 new MutationObserver(check).observe(surface,{attributes:true,attributeFilter:['class']});
 window.addEventListener('message',e=>{if(e.source===parent&&e.data==='pause-C')pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 place();
})();
