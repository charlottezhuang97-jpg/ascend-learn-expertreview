/* Reuse the immersive learning surfaces without remounting them. */
(() => {
  const learning=window.AscendLearning,companion=window.AscendCompanion;
  if(!learning||!companion)return;
  document.body.classList.add('fixed1030');
  document.getElementById('fileVideoJump')?.remove();document.getElementById('fileVideoTooltip')?.remove();
  const fileTabs=document.querySelector('#videoIde .ide-tabs');
  fileTabs.setAttribute('aria-label','打开的文件，可横向滚动');
  fileTabs.addEventListener('wheel',e=>{if(!e.ctrlKey&&fileTabs.scrollWidth>fileTabs.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){const next=Math.max(0,Math.min(fileTabs.scrollWidth-fileTabs.clientWidth,fileTabs.scrollLeft+e.deltaY));if(next!==fileTabs.scrollLeft){e.preventDefault();fileTabs.scrollLeft=next;}}},{passive:false});
  fileTabs.addEventListener('click',e=>{e.target.closest('button')?.scrollIntoView({block:'nearest',inline:'nearest'});});
  fileTabs.addEventListener('keydown',e=>{const tabs=[...fileTabs.querySelectorAll('button')],index=tabs.indexOf(e.target);if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;tabs[next].click();tabs[next].focus();});
  const title=document.querySelector('.board-header .lesson-title');
  const header=document.createElement('header');header.className='fixed1030-header';
  const isPreview=location.pathname.endsWith('/learn-1030.html');
  const isStepwise=location.pathname.endsWith('/learn-stepwise.html');
  header.innerHTML='<a class="room-close" href="index.html" aria-label="返回课程首页">‹</a><div class="fixed1030-lesson"></div>'+(isPreview?'<span class="fixed1030-badge">1030 预览</span><a class="fixed1030-production" href="../../learn.html?course=mindie">正式版 ↗</a>':isStepwise?'<span class="fixed1030-badge">实验模式</span><a class="fixed1030-production" href="learn.html?course=mindie&amp;mode=video">沉浸式版本 ↗</a>':'');
  header.querySelector('.fixed1030-lesson').append(title);document.body.prepend(header);
  const footer=document.createElement('footer');footer.className='fixed1030-footer';
  const icon={video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',board:'<path d="M4 4h16v12H4zM12 16v5M8 21h8M7 8h10M7 11h6"/>',ide:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m8 9-3 3 3 3m8-6 3 3-3 3m-3-8-2 10"/>'};
  footer.innerHTML=`<nav class="learning-mode-tabs fixed1030-modes" role="tablist" aria-label="左侧学习视图">${[['video','视频'],['board','白板'],['ide','IDE']].map(([key,label])=>`<button type="button" role="tab" data-fixed-view="${key}" aria-selected="false" aria-controls="${key==='board'?'learningRoom':'videoWorkspace'}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[key]}</svg><span>${label}</span></button>`).join('')}</nav>`;
  document.body.append(footer);
  const panel=document.getElementById('unifiedCompanion');panel.setAttribute('role','complementary');panel.removeAttribute('aria-modal');
  // Reuse the real timeline outside either view's hidden subtree.
  const timeline=document.querySelector('.mindie-glass-progress');if(timeline)document.body.append(timeline);
  panel.querySelector('[data-uac-action="close"]').hidden=true;
  const miniVideo=document.getElementById('ideMiniVideo');let miniClosed=false;
  const miniToggle=document.createElement('button');miniToggle.type='button';miniToggle.className='mindie-practice-link';miniToggle.textContent='悬浮讲解';miniToggle.setAttribute('aria-controls','ideMiniVideo');miniToggle.setAttribute('aria-pressed','false');
  document.querySelector('#videoIde .ide-actions').insertBefore(miniToggle,document.getElementById('runCode'));
  miniToggle.addEventListener('click',()=>{miniClosed=!miniVideo.hidden;sync();if(!miniVideo.hidden)document.getElementById('miniVideoDragHandle').focus();});
  document.getElementById('closeMiniVideo').addEventListener('click',()=>{miniClosed=true;sync();miniToggle.focus();});
  // A fixed companion cannot be dismissed by legacy floating-panel triggers.
  const closeCompanion = companion.close;
  companion.close = () => {
    const compactOperatorLab = new URLSearchParams(location.search).get('course') === 'operator'
      && document.body.dataset.fixedView === 'ide'
      && matchMedia('(max-width: 800px)').matches;
    return compactOperatorLab ? closeCompanion() : companion.open();
  };
  const originalView=learning.setView,originalPerspective=learning.setVideoPerspective;
  function sync(){
    const mode=!document.getElementById('learningRoom').hidden?'board':document.getElementById('videoWorkspace').classList.contains('ide-mode')?'ide':'video';
    document.body.dataset.fixedView=mode;
    for(const b of footer.querySelectorAll('[data-fixed-view]')){const selected=b.dataset.fixedView===mode;b.classList.toggle('active',selected);b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;}
    const url=new URL(location.href);url.searchParams.set('mode',mode);history.replaceState(null,'',url);
    miniVideo.hidden=mode!=='ide'||miniClosed;
    miniToggle.setAttribute('aria-pressed',String(!miniVideo.hidden));
  }
  learning.setView=(view)=>{originalView(view);sync();};
  learning.setVideoPerspective=(perspective)=>{originalPerspective(perspective);sync();};
  function choose(mode){if(mode==='board')originalView('board');else{originalView('video');originalPerspective(mode==='ide'?'ide':'teacher');}sync();}
  footer.addEventListener('click',e=>{const b=e.target.closest('[data-fixed-view]');if(b)choose(b.dataset.fixedView);});
  footer.querySelector('nav').addEventListener('keydown',e=>{const buttons=[...footer.querySelectorAll('[data-fixed-view]')],index=buttons.indexOf(e.target);if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?2:(index+(e.key==='ArrowRight'?1:2))%3;choose(buttons[next].dataset.fixedView);buttons[next].focus();});
  document.addEventListener('learning:view-change',()=>queueMicrotask(sync));
  // Internal lesson/video links still use the original closure APIs.
  new MutationObserver(sync).observe(document.getElementById('videoWorkspace'),{attributes:true,attributeFilter:['class','hidden']});
  // Course reviews are rendered below the learning area by learning-reviews-1030.js.
  const params=new URLSearchParams(location.search),mode=params.get('mode')||(params.get('view')==='board'?'board':params.get('perspective')==='ide'?'ide':'video');
  choose(['video','board','ide'].includes(mode)?mode:'video');companion.open();sync();
})();
