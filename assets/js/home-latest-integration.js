(() => {
  const navigation=document.querySelector('.site-nav');
  let navigationQueued=false;
  const refreshNavigation=()=>{navigation?.classList.toggle('is-glass',window.scrollY>96);navigationQueued=false;};
  addEventListener('scroll',()=>{if(!navigationQueued){navigationQueued=true;requestAnimationFrame(refreshNavigation);}},{passive:true});
  addEventListener('pageshow',refreshNavigation);refreshNavigation();
  const input=document.getElementById('heroInput');
  const menu=document.getElementById('quickMenu');
  const toggle=document.getElementById('quickToggle');
  const openMenu=()=>{input.focus();input.value='/';input.dispatchEvent(new Event('input',{bubbles:true}));toggle.setAttribute('aria-expanded','true');};
  toggle.addEventListener('click',event=>{event.stopPropagation();if(menu.hidden)openMenu();else{menu.hidden=true;toggle.setAttribute('aria-expanded','false');}});
  document.getElementById('navSearch').addEventListener('click',()=>{document.querySelector('.hero').scrollIntoView({behavior:'smooth'});openMenu();});
  const selectCard=(card,animate=true)=>{
    document.querySelectorAll('.cert-card').forEach(item=>item.classList.toggle('is-selected',item===card));
    const image=card.querySelector('.cert-art img');
    if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    image.getAnimations().forEach(a=>a.cancel());
    image.animate([{transform:'rotate(0deg) scale(1)'},{transform:'rotate(-3deg) scale(1.035)'},{transform:'rotate(2.5deg) scale(1.035)'},{transform:'rotate(-1.5deg) scale(1.02)'},{transform:'rotate(0deg) scale(1)'}],{duration:580,easing:'ease-in-out'});
  };
  document.querySelectorAll('.cert-card').forEach(card=>{
    card.tabIndex=0;
    card.setAttribute('aria-label',`选择${card.querySelector('.cert-level').textContent}学习路径`);
    card.addEventListener('click',()=>selectCard(card));
    card.addEventListener('keydown',event=>{if(event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();selectCard(card);}});
  });
  const firstCertificate=document.querySelector('.cert-card');if(firstCertificate)selectCard(firstCertificate,false);
  const connectScenes=()=>{
    const detail=document.querySelector('#scenePanel .scene-detail');
    const art=document.querySelector('#scenePanel .scene-visual');
    if(!detail||!art)return;
    const course=new URL(detail.href).searchParams.get('course');
    art.dataset.immersive='true';art.tabIndex=0;art.setAttribute('role','link');art.setAttribute('aria-label','进入沉浸式学习');
    const open=()=>{location.href=course?`learn.html?course=${course==='inference'?'mindie':encodeURIComponent(course)}&unit=1-1`:detail.href;};
    art.onclick=open;art.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();open();}};
  };
  new MutationObserver(connectScenes).observe(document.getElementById('scenePanel'),{childList:true});connectScenes();
})();

// Keep matching certification subjects aligned within each visual row of cards.
(() => {
  const grid = document.querySelector('.cert-grid');
  if (!grid) return;
  let frame;
  function alignRows() {
    const cards = [...grid.querySelectorAll('.cert-card')];
    cards.forEach(card => card.querySelectorAll('.cert-item').forEach(item => item.style.minHeight = ''));
    const groups = new Map();
    cards.forEach(card => {
      const top = Math.round(card.getBoundingClientRect().top);
      if (!groups.has(top)) groups.set(top, []);
      groups.get(top).push(card);
    });
    groups.forEach(row => {
      if (row.length < 2) return;
      for (let i = 0; i < 4; i++) {
        const items = row.map(card => card.querySelectorAll('.cert-item')[i]).filter(Boolean);
        const height = Math.max(...items.map(item => item.getBoundingClientRect().height));
        items.forEach(item => item.style.minHeight = `${Math.ceil(height)}px`);
      }
    });
  }
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(alignRows); };
  window.addEventListener('resize', schedule);
  document.fonts?.ready.then(schedule);
  window.addEventListener('load', schedule);
  schedule();
})();
