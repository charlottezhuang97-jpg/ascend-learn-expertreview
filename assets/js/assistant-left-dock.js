/* Drag the assistant to either side or collapse it at the bottom. */
(() => {
  if (!location.pathname.endsWith('/learn.html')) return;
  const panel = document.getElementById('unifiedCompanion');
  const handle = panel?.querySelector('.iv-assistant-drag');
  if (!panel || !handle) return;
  let origin = null;
  const hint=document.createElement('div');hint.className='assistant-drop-hint';hint.hidden=true;hint.setAttribute('aria-hidden','true');document.body.append(hint);
  const zoneAt=(x,y)=>y>=innerHeight-Math.min(120,innerHeight*.2)?'bottom':x<innerWidth/2?'left':'right';
  function clear(){origin=null;hint.hidden=true;delete document.body.dataset.assistantDrop;}
  function settle(zone){
    if(zone==='bottom'){window.AscendAssistantBottomDock?.dock();return;}
    document.body.classList.remove('assistant-docked');
    document.body.classList.toggle('assistant-left-docked',zone==='left'&&innerWidth>800);
    for(const key of ['left','top','right'])panel.style.removeProperty(key);
  }
  handle.title='拖到左右两侧调整位置，拖到底部收起为输入框';
  handle.setAttribute('aria-label','移动学习助手：方向键移动，End 收起到底部，Home 恢复右侧');
  handle.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('button,a,input,textarea,select,summary,details'))return;
    origin={id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  handle.addEventListener('pointermove',event=>{
    if(!origin||origin.id!==event.pointerId||Math.hypot(event.clientX-origin.x,event.clientY-origin.y)<12)return;
    const zone=zoneAt(event.clientX,event.clientY);document.body.dataset.assistantDrop=zone;
    hint.textContent=zone==='bottom'?'松开，仅保留输入框':zone==='left'?'松开，移到左侧':'松开，移到右侧';hint.hidden=false;
  });
  handle.addEventListener('pointerup',event=>{
    if(!origin||origin.id!==event.pointerId)return;
    const moved=Math.hypot(event.clientX-origin.x,event.clientY-origin.y)>=12;
    const zone=zoneAt(event.clientX,event.clientY);clear();
    if(moved&&!panel.hidden&&document.body.classList.contains('reference-immersive'))settle(zone);
  });
  handle.addEventListener('pointercancel',clear);
  handle.addEventListener('keydown',event=>{if(event.target!==handle)return;if(event.key==='End'){event.preventDefault();settle('bottom');}else if(event.key==='Home')settle('right');});
  addEventListener('resize',()=>{if(innerWidth<=800)document.body.classList.remove('assistant-left-docked');});
})();
