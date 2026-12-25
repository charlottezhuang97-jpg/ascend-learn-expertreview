(() => {
  if(!location.pathname.endsWith('/learn.html')||window.ActiveCoursePractice)return;
  const flag='ascend-learning-welcome-v1';
  const dialog=document.createElement('dialog');dialog.className='learning-welcome';dialog.setAttribute('aria-labelledby','learningWelcomeTitle');
  dialog.innerHTML=`<button type="button" class="lw-close" aria-label="关闭欢迎引导"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="lw-visual" role="img" aria-label="视频与讲解白板随时切换，共享同一学习进度"><figure class="lw-glass-art"><img src="assets/images/learning-welcome-glass-v6.jpg?v=user1225" alt="视频与讲解白板玻璃图标双向切换，底部共享同一学习进度条"></figure></div><div class="lw-content"><h2 id="learningWelcomeTitle">视频与讲解白板，共享进度</h2><p>任选一种学习方式，随时切换，按你喜欢的方式随时学。</p><button type="button" class="lw-start">开始学习</button></div>`;
  document.body.append(dialog);
  const mark=()=>{try{localStorage.setItem(flag,'1')}catch{}};
  const close=()=>{mark();dialog.close()};
  dialog.querySelector('.lw-close').addEventListener('click',close);dialog.querySelector('.lw-start').addEventListener('click',close);dialog.addEventListener('cancel',mark);
  const open=()=>{if(!dialog.open){dialog.showModal();dialog.querySelector('.lw-start').focus()}};
  window.AscendLearningWelcome={open};
  document.addEventListener('click',event=>{if(event.target.closest('[data-iv-help]')){event.preventDefault();event.stopImmediatePropagation();open()}},true);
  let seen=false;try{seen=localStorage.getItem(flag)==='1'}catch{}
  if(!seen||new URLSearchParams(location.search).get('welcome')==='1')open();
})();
