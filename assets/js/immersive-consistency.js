(() => {
 if(!location.pathname.endsWith('/learn.html'))return;
 const icons=[['[data-iv-sound]','sound'],['[data-iv-transcript]','caption'],['[data-iv-fullscreen]','fullscreen']];
 for(const [selector,name] of icons)document.querySelectorAll(selector).forEach(button=>{button.innerHTML=`<img src="assets/images/player-line/${name}.svg?v=line2" alt="" width="18" height="18">`});
 const chapter=new URLSearchParams(location.search).get('unit')?.split('-')[0]||'1';
 const lesson=document.querySelector('.iv-part-title>span:last-child')?.textContent||document.getElementById('lessonTitle')?.textContent||'';
 document.querySelectorAll('.ex-course').forEach(header=>{if(header.querySelector('.immersive-lesson-breadcrumb')||!lesson)return;const crumb=document.createElement('span');crumb.className='immersive-lesson-breadcrumb';crumb.textContent=`/ ${chapter} ${lesson}`;header.append(crumb)});
})();
