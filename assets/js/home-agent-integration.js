/* Keep the agent journey inside the existing homepage floating window. */
(() => {
  const frame=document.getElementById('homeAgentFrame'),rail=document.getElementById('homeAgentRail'),panel=document.getElementById('homeAssistantWindow');
  if(!frame||!rail||!panel)return;
  const trigger=document.getElementById('homeAssistantTrigger');
  const closeButton=panel.querySelector('[data-ha-close]');
  const modeSwitch=panel.querySelector('.ha-mode-switch');
  const modeTitle=document.getElementById('homeAssistantTitle');
  const floating=window.AscendFloatingWindow?.mount(panel,panel.querySelector('.ha-drag-handle'));
  function command(command,index){frame.contentWindow.postMessage({kind:'ascend-agent-command',command,index},location.protocol==='file:'?'*':location.origin)}
  function setOpen(open){
    panel.hidden=!open;
    const fab=document.querySelector('.uac-fab');
    if(fab){
      fab.hidden=open;
      fab.setAttribute('aria-expanded',String(open));
    }
    trigger?.setAttribute('aria-expanded',String(open));if(open){floating?.clamp();panel.focus({preventScroll:true})}else{if(modeSwitch)modeSwitch.open=false;trigger?.focus({preventScroll:true})}}
  function showHome(){
    command('home');
    setOpen(true);
  }
  trigger?.addEventListener('click',()=>panel.hidden?showHome():setOpen(false));
  panel.addEventListener('assistant:open-home',showHome);
  closeButton?.addEventListener('click',()=>setOpen(false));
  panel.querySelectorAll('[data-ha-mode]').forEach(button=>button.addEventListener('click',()=>{
    const isSmart=button.dataset.haMode==='smart';
    if(modeTitle)modeTitle.textContent=isSmart?'智能助手':'学习助手';
    panel.querySelectorAll('[data-ha-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    if(modeSwitch)modeSwitch.open=false;
    command('home');
  }));
  document.addEventListener('click',event=>{if(modeSwitch&&modeSwitch.open&&!modeSwitch.contains(event.target))modeSwitch.open=false;});
  panel.querySelectorAll('[data-ha-section]').forEach(button=>button.addEventListener('click',()=>command(button.dataset.haSection==='homeAssistantPlan'?'plan':'ability')));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();if(modeSwitch&&modeSwitch.open){modeSwitch.open=false;modeSwitch.querySelector('summary')?.focus();return;}setOpen(false)}});
  frame.addEventListener('load',()=>command('sync'));
  addEventListener('message',event=>{
    if(event.source!==frame.contentWindow||event.origin!==(location.protocol==='file:'?'null':location.origin))return;
    if(event.data?.kind==='ascend-agent-close'){panel.querySelector('[data-ha-close]').click();return}
    if(event.data?.kind!=='ascend-agent-state'||!Array.isArray(event.data.agents))return;
    rail.replaceChildren();
    for(const a of event.data.agents.slice(0,12)){
      if(!Number.isInteger(a.index)||typeof a.avatar!=='string')continue;
      const src=new URL(a.avatar,frame.src);
      if(src.origin!==location.origin||!src.pathname.includes('/assets/images/agent-personas/'))continue;
      const button=document.createElement('button');button.type='button';button.className='ha-agent-chip';
      button.title=`${a.name} · ${a.done?'任务已完成':'正在工作（演示）'}`;button.setAttribute('aria-label',button.title);
      const img=document.createElement('img');img.src=src.href;img.alt=String(a.name||'学习分身');
      const dot=document.createElement('span');dot.className='ha-agent-status'+(a.done?' done':'');dot.setAttribute('aria-hidden','true');
      button.append(img,dot);button.addEventListener('click',()=>command('resume',a.index));rail.append(button);
    }
  });
  if(['assistant','companion'].some(key=>new URLSearchParams(location.search).get(key)==='open')){window.AscendCompanion?.close?.();setOpen(true);}
})();
