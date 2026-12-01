(() => {
  const input=document.getElementById('heroInput');
  const menu=document.getElementById('quickMenu');
  const toggle=document.getElementById('quickToggle');
  const openMenu=()=>{input.focus();menu.hidden=false;toggle.setAttribute('aria-expanded','true');input.setAttribute('aria-expanded','true');};
  toggle.addEventListener('click',event=>{event.stopPropagation();const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));input.setAttribute('aria-expanded',String(open));if(open)input.focus();});
  document.getElementById('navSearch').addEventListener('click',()=>{document.querySelector('.hero').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});openMenu();});
  const selectCard=card=>{
    document.querySelectorAll('.cert-card').forEach(item=>item.classList.toggle('is-selected',item===card));
    const image=card.querySelector('.cert-art img');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    image.getAnimations().forEach(a=>a.cancel());
    image.animate([{transform:'rotate(0deg) scale(1)'},{transform:'rotate(-3deg) scale(1.035)'},{transform:'rotate(2.5deg) scale(1.035)'},{transform:'rotate(-1.5deg) scale(1.02)'},{transform:'rotate(0deg) scale(1)'}],{duration:580,easing:'ease-in-out'});
  };
  document.querySelectorAll('.cert-card').forEach(card=>{
    card.tabIndex=0;
    card.setAttribute('aria-label',`选择${card.querySelector('.cert-level').textContent}学习路径`);
    card.addEventListener('click',()=>selectCard(card));
    card.addEventListener('keydown',event=>{if(event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();selectCard(card);}});
  });
  const connectScenes=()=>{
    const detail=document.querySelector('#scenePanel .scene-detail');
    const art=document.querySelector('#scenePanel .scene-visual');
    if(!detail||!art)return;
    const course=new URL(detail.href).searchParams.get('course');
    art.dataset.immersive='true';art.tabIndex=0;art.setAttribute('role','link');art.setAttribute('aria-label','进入沉浸式学习');
    const open=()=>{location.href=`learn.html?course=${course==='inference'?'mindie':encodeURIComponent(course)}&unit=1-1`;};
    art.onclick=open;art.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();open();}};
  };
  new MutationObserver(connectScenes).observe(document.getElementById('scenePanel'),{childList:true});connectScenes();
})();
