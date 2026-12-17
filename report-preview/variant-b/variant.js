(()=>{
 const $=s=>document.querySelector(s), body=document.body;
 const study=$('.iv-surface'),lab=$('.ex-surface'),panel=$('#unifiedCompanion');
 if(!study||!lab||!panel)return;
 const button=(cl,text)=>{let b=document.createElement('button');b.type='button';b.className=cl;b.textContent=text;return b};
 const enter=button('b-enter','进入动手实验');
 const back=button('b-return','返回讲解');
 const bar=$('.iv-footer'),labBar=$('.ex-footer');
 bar.append(enter);labBar.prepend(back);
 let previous='video',opened=false,rememberOpen=false;
 const toggle=button('b-helper','学习助手');
 toggle.setAttribute('aria-controls',panel.id);
 $('.fixed1030-floor-learning').append(toggle);
 const logo=document.createElement('img');logo.src='assets/images/assistant-five-color-stone.svg';logo.alt='';toggle.prepend(logo);
 const narrow=matchMedia('(max-width:900px)');
 function setPanel(on){
   opened=on;
   body.classList.toggle('b-expanded',on);
   toggle.setAttribute('aria-expanded',String(on));
   toggle.lastChild.textContent=on?'收起助手':'学习助手';
   if(on&&panel.hidden)window.AscendCompanion.open();
   if(!on&&panel.contains(document.activeElement))toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>setPanel(!opened);
 window.AscendCompanion.close=()=>setPanel(false);
 document.addEventListener('uac:open',()=>{if(current===mode())setPanel(true)});
 window.addEventListener('click',e=>{
   if(e.target.closest('#unifiedCompanion [data-uac-action="close"],#unifiedCompanion [aria-label*="关闭学习助手"]')){
     e.preventDefault();e.stopImmediatePropagation();setPanel(false);return;
   }
   if(e.target.closest('[data-iv-selection-action],.report-assist-toggle'))setPanel(true);
 },true);
 new MutationObserver(()=>{if(panel.hidden)setPanel(false)}).observe(panel,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&opened&&!document.querySelector('dialog[open]')){
     e.stopImmediatePropagation();setPanel(false);
   }
 },true);
 const mode=()=>body.dataset.fixedView;
 enter.onclick=()=>{
   window.AscendLearning.setView('video');
   window.AscendLearning.setVideoPerspective('ide');
 };
 window.addEventListener('click',e=>{
   if(e.target.closest('.fixed1030-footer [data-fixed-view=ide],[data-expert-iv-practice],[data-expert-practice]')){
     if(mode()==='ide'){e.stopImmediatePropagation();setPanel(true);return}
     e.stopImmediatePropagation();enter.click();
   }
 },true);
 back.onclick=()=>lab.querySelector('[data-ex-mode='+previous+']').click();
 let current=mode();
 function change(){
   const next=mode();if(next===current)return;
   if(next==='ide'){
     previous=current==='board'?'board':'video';rememberOpen=opened;
     back.textContent=previous==='board'?'返回讲解白板':'返回视频讲解';
     setPanel(false);
   }else if(current==='ide')setPanel(rememberOpen);
   current=next;
 }
 new MutationObserver(change).observe(body,{attributes:true,attributeFilter:['data-fixed-view']});
 const controls=$('.expert-canvas-controls');
 if(controls)controls.style.setProperty('translate','-142px 0','important');
 const report=$('.study-report');
 if(report)new MutationObserver(()=>{if(!report.hidden)setPanel(false)}).observe(report,{attributes:true,attributeFilter:['hidden']});
 document.querySelector('dialog.learning-welcome[open]')?.close();
 setPanel(false);
 requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize'))});
})();
