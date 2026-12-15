(() => {
  const params=new URLSearchParams(location.search);
  if(params.get('course')==='mindie')return;
  const key=params.get('course')||'architecture';
  const catalog=window.AscendCourseCatalog;
  const legacy={title:params.get('title')||'昇腾 AI 处理器架构',stages:[
    {title:'认识昇腾计算体系',units:[{number:1,title:'昇腾处理器架构',lessons:[['课程','昇腾处理器的逻辑结构拆解','18:40'],['课程','Cube、Vector 与 Scalar 的协作','22 分钟'],['实践','完成 CANN 环境检查','26 分钟']]},{number:2,title:'CANN 软件栈',lessons:[['课程','训练任务的执行链路','24 分钟'],['实践','追踪一次任务的下发路径','32 分钟']]}]},
    {title:'理解计算与数据流',units:[{number:3,title:'计算与内存',lessons:[['课程','片上内存与数据搬运','26 分钟'],['课程','流水执行与计算单元','28 分钟'],['实践','观察算子输入与输出','30 分钟']]}]}
  ]};
  const course=catalog[key]||legacy;
  const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toSeconds=text=>text.includes(':')?text.split(':').reduce((total,n)=>total*60+Number(n),0):parseInt(text,10)*60;
  const formatTime=seconds=>`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
  let unitCounter=0;
  const stages=course.stages.map((stage,stageIndex)=>({...stage,index:stageIndex,units:stage.units.map(raw=>{
    unitCounter++;
    const unit=Array.isArray(raw)?{number:unitCounter,title:raw[1].replace(/^单元\s*\d+[：:]\s*/,''),lessons:[raw]}:raw;
    return {...unit,lessons:unit.lessons.map(([kind,title,duration],index)=>({id:`${unit.number}-${index+1}`,number:index+1,kind,title,seconds:toSeconds(duration),stage:stageIndex,unit:unit.number,unitTitle:unit.title}))};
  })}));
  const lessons=stages.flatMap(stage=>stage.units.flatMap(unit=>unit.lessons));
  const currentTitle=document.getElementById('videoLessonTitle').textContent;
  const requested=lessons.find(lesson=>lesson.id===params.get('unit'));
  const current=requested||lessons.find(lesson=>lesson.title===currentTitle)||lessons[0];
  // The existing preview video is 18:40 unless a specific lesson was selected.
  if(!requested)current.seconds=1120;
  document.querySelectorAll('.lesson-directory-trigger').forEach(button=>{
    button.querySelector('strong').textContent=current.title;
    button.querySelector('span').textContent=`课节 ${current.number}`;
    button.title=`查看课程目录：${current.title}`;
  });
  const room=document.getElementById('videoWorkspace');room.dataset.durationSeconds=current.seconds;
  document.querySelector('.timeline-duration').textContent=formatTime(current.seconds);
  document.getElementById('videoCurrentTime').textContent=`00:00 / ${formatTime(current.seconds)}`;
  const videoMeta=document.querySelector('.video-meta>span');videoMeta.firstChild.textContent=`课节 ${current.number} · `;
  const storageKey=`ascend-lesson-progress:${key}`;
  let progress={};try{progress=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{}
  const getProgress=lesson=>Math.min(100,Math.max(0,Math.round(Number(progress[lesson.id])||0)));
  const hasPractice=lesson=>lesson.kind==='实践'||['数据并行与梯度同步','昇腾处理器的逻辑结构拆解'].includes(lesson.title);
  const aggregate=list=>Math.round(list.reduce((sum,lesson)=>sum+getProgress(lesson),0)/list.length);
  const panel=document.createElement('section');panel.id='lessonDirectory';panel.className='lesson-directory';panel.hidden=true;panel.setAttribute('aria-label','课程模块和课节目录');
  panel.classList.add('directory-tree');
  const pin='<svg class="directory-pin" aria-hidden="true" viewBox="0 0 24 24"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  const labIcon='<svg class="directory-lab-icon" role="img" aria-label="实践" viewBox="0 0 24 24"><title>实践</title><rect x="2.5" y="4" width="19" height="15" rx="3"/><path d="m9 9-3 2.5 3 2.5m6-5 3 2.5-3 2.5"/></svg>';
  function ring(list){
    const value=aggregate(list);
    return `<span class="directory-ring" role="progressbar" aria-label="学习进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}" title="学习进度 ${value}%" data-directory-progress="${list.map(l=>l.id).join(',')}"><svg aria-hidden="true" viewBox="0 0 24 24"><circle class="ring-track" cx="12" cy="12" r="9"/><circle class="ring-fill" cx="12" cy="12" r="9" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-value}"/><path d="m12 8 4 4-4 4-4-4z"/></svg></span>`;
  }
  const duration=list=>`<time>${Math.round(list.reduce((sum,l)=>sum+l.seconds,0)/60)}分钟</time>`;
  function summary(label,list){
    return `<summary><span class="directory-name">${list.some(hasPractice)?labIcon:''}<span>${label}</span></span>${ring(list)}${duration(list)}</summary>`;
  }
  panel.innerHTML=`<header class="lesson-directory-head"><div><span>课程目录</span><h2>${escape(course.title)}</h2></div><button type="button" data-directory-close aria-label="关闭课程目录">×</button></header><div class="lesson-directory-location"><span>${pin}当前位置：模块 ${current.stage+1} / 单元 ${current.unit} / 课节 ${current.number}</span><button type="button" data-directory-current>定位当前课节</button></div><div class="lesson-directory-scroll">${stages.map(stage=>{
    const all=stage.units.flatMap(unit=>unit.lessons);
    return `<details class="directory-stage" ${stage.index===current.stage?'open':''}>${summary('模块 '+(stage.index+1)+' · '+escape(stage.title),all)}<div class="directory-stage-content">${stage.units.map(unit=>`<details class="directory-unit" ${unit.number===current.unit?'open':''}>${summary('单元 '+unit.number+' · '+escape(unit.title),unit.lessons)}<ol>${unit.lessons.map(lesson=>{
      const url=new URL(location.href);url.searchParams.set('unit',lesson.id);url.searchParams.delete('v');url.searchParams.set('view',room.hidden?'board':'video');
      const active=lesson.id===current.id;
      return `<li><a href="${escape(url.pathname+url.search)}" class="directory-lesson ${active?'is-current':''}" ${active?'aria-current="page"':''} data-directory-lesson="${lesson.id}"><span class="directory-lesson-title">${hasPractice(lesson)?labIcon:'<span class="directory-state" aria-hidden="true">▷</span>'}<span>课节 ${lesson.number} · ${escape(lesson.title)}${active?'<b>当前</b>':''}</span></span>${ring([lesson])}${duration([lesson])}</a></li>`;
    }).join('')}</ol></details>`).join('')}</div></details>`;
  }).join('')}</div><footer class="lesson-directory-footer">${stages.length} 个模块 · ${unitCounter} 个单元 · ${lessons.length} 个课节<span>进度按本机学习位置记录</span></footer>`;
  document.body.append(panel);
  let trigger=null;
  function placePanel(){if(!trigger)return;const rect=trigger.getBoundingClientRect();const width=Math.min(780,innerWidth-24);panel.style.width=`${width}px`;panel.style.left=`${Math.min(Math.max(12,rect.left),innerWidth-width-12)}px`;panel.style.top=`${rect.bottom+10}px`;panel.style.maxHeight=`${Math.max(200,innerHeight-rect.bottom-24)}px`;}
  function close(returnFocus=false){panel.hidden=true;document.querySelectorAll('.lesson-directory-trigger').forEach(button=>button.setAttribute('aria-expanded','false'));if(returnFocus)trigger?.focus();}
  function locate(){const row=panel.querySelector('[aria-current="page"]');let parent=row?.parentElement;while(parent&&parent!==panel){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}row?.scrollIntoView({block:'center'});}
  document.querySelectorAll('.lesson-directory-trigger').forEach(button=>button.addEventListener('click',()=>{
    if(!panel.hidden&&trigger===button){close();return;}
    trigger=button;panel.hidden=false;document.querySelectorAll('.lesson-directory-trigger').forEach(item=>item.setAttribute('aria-expanded',String(item===button)));placePanel();locate();panel.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
    panel.querySelectorAll('a').forEach(link=>{const url=new URL(link.href);url.searchParams.set('view',room.hidden?'board':'video');link.href=url.pathname+url.search;});
  }));
  panel.querySelector('[data-directory-close]').addEventListener('click',()=>close(true));
  panel.querySelector('[data-directory-current]').addEventListener('click',locate);
  panel.querySelector('[aria-current="page"]').addEventListener('click',event=>{event.preventDefault();close(true);});
  document.addEventListener('pointerdown',event=>{if(!panel.hidden&&!panel.contains(event.target)&&!event.target.closest('.lesson-directory-trigger'))close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();close(true);}});
  window.addEventListener('resize',()=>{if(!panel.hidden)placePanel();});
  document.addEventListener('learning:time-update',event=>{
    progress[current.id]=Math.max(getProgress(current),Math.round(event.detail.seconds/current.seconds*100));try{localStorage.setItem(storageKey,JSON.stringify(progress));}catch{}
    panel.querySelectorAll('[data-directory-progress]').forEach(node=>{const ids=node.dataset.directoryProgress.split(',');const value=aggregate(lessons.filter(l=>ids.includes(l.id)));node.setAttribute("aria-valuenow",value);node.title=`学习进度 ${value}%`;node.querySelector(".ring-fill").setAttribute("stroke-dashoffset",100-value);});
  });
  if(params.get('view')){const overlay=document.getElementById('modeOverlay');if(overlay)overlay.hidden=true;document.querySelector(`.learning-mode-tabs [data-view="${params.get('view')==='board'?'board':'video'}"]`)?.click();}
})();
