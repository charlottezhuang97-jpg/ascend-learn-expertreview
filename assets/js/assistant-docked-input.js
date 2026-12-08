/* A dragged-down assistant becomes a compact question entry. */
(() => {
  if (!location.pathname.endsWith('/learn.html')) return;
  const panel=document.getElementById('unifiedCompanion');
  const handle=panel?.querySelector('.iv-assistant-drag');
  if (!panel||!handle) return;
  const form=document.createElement('form');
  form.className='assistant-docked-input';form.hidden=true;
  form.innerHTML='<button type="button" data-docked-expand aria-label="展开学习助手"><span class="docked-assistant-icon" aria-hidden="true"></span><strong>学习助手</strong></button><input aria-label="向学习助手提问" placeholder="有问题，随时问学习助手。"><button type="submit" aria-label="发送问题">↑</button>';
  form.querySelector('.docked-assistant-icon').innerHTML=panel.querySelector('.uac-logo')?.innerHTML||'';
  document.body.append(form);
  function restore(){const draft=form.querySelector('input').value;const original=panel.querySelector('#uacQuestion');if(original){original.value=draft;original.dispatchEvent(new Event('input',{bubbles:true}));}document.body.classList.remove('assistant-docked');form.hidden=true;for(const key of ['left','top','right'])panel.style.removeProperty(key);panel.classList.remove('is-dragging');}
  function dock(){form.querySelector('input').value=panel.querySelector('#uacQuestion')?.value||'';document.body.classList.remove('assistant-left-docked');for(const key of ['left','top','right'])panel.style.removeProperty(key);document.body.classList.add('assistant-docked');form.hidden=false;form.querySelector('button[type=submit]').disabled=!form.querySelector('input').value.trim();form.querySelector('input').focus({preventScroll:true});}
  window.AscendAssistantBottomDock={dock,restore};
  form.querySelector('[data-docked-expand]').addEventListener('click',restore);
  const input=form.querySelector('input'),send=form.querySelector('[type=submit]');
  const sync=()=>{send.disabled=!input.value.trim()};input.addEventListener('input',sync);sync();
  form.addEventListener('submit',event=>{event.preventDefault();if(!input.value.trim())return;restore();panel.querySelector('#uacForm')?.requestSubmit();input.value='';sync();});
  document.getElementById('learningFloors1030')?.addEventListener('scroll',()=>{if(document.body.classList.contains('assistant-reviews-floor')&&document.body.classList.contains('assistant-docked'))restore();},{passive:true});
})();
