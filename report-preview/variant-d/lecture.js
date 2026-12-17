/* Expert walkthrough content: seven knowledge frames, eight board pages, and one practice entry. */
(() => {
  const lessonParams=new URLSearchParams(location.search);
  const training=window.ActiveImmersiveLesson||(lessonParams.get('course')==='training'&&(lessonParams.get('unit')||'1-1')==='1-1'?window.TrainingIntroLesson:null);
  if(lessonParams.get('course')!=='operator'&&!training)return;
  document.body.classList.add('operator-course');
  if(training){document.body.classList.add('training-intro-course');document.getElementById('lessonTitle').textContent=training.title;document.getElementById('videoLessonTitle').textContent=training.title;}
  const activeCourseTitle=training?training.courseTitle:'Ascend C 算子开发';
  document.title=activeCourseTitle+' · 沉浸式学习';
  const root=training?training.root:'assets/images/operator-theory/';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let knowledge=training?training.frames.map(f=>[f.title,f.description]):[["算子任务与规格定义", "确认输入输出、形状、数据类型和计算逻辑。"], ["AI Core内部并行计算架构抽象", "异步指令流、同步信号流与计算数据流协同组织 AI Core 内部并行计算。"], ["Add 矢量算子 Kernel", "按 CopyIn、Compute、CopyOut 完成数据处理。"], ["Queue、Pipe 与 Double Buffer", "管理任务依赖、队列与缓冲区，组织流水执行。"], ["Host 侧 Tiling", "通过 TilingData 传递数据切分和计算参数。"], ["多核与尾块切分", "划分核心工作量，正确处理不能整除的尾部数据。"], ["运行验证与性能验收", "检查正确性，再以 Profiling 结果定位瓶颈。"]];
  let videoNodes=knowledge.map(([title,description],index)=>({title,description,image:training?.frames[index].image||root+(`node-${index+1}.svg?v=illustrated-3`)}));
  window.OperatorVideoNodes=videoNodes;
  const nodeImage=index=>videoNodes[index].image;
  let boards=training?training.frames:[{"title": "算子任务与规格定义", "lines": ["先明确算子输入、输出、形状及数据类型，再描述每个输出元素的计算规则。", "以 Add 为例，输入 x 和 y 的对应元素相加，得到输出 z。", "规格是 Kernel、Host 侧切分与结果验证共同遵守的边界。"], "diagram": "node-1.svg", "alt": "算子任务与规格定义学习示意图"}, {"title": "AI Core内部并行计算架构抽象", "lines": ["Scalar计算单元读取指令序列，并把向量计算、矩阵计算、数据搬运指令发射给对应单元的指令队列，向量计算单元、矩阵计算单元、数据搬运单元异步的并行执行接收到的指令", "指令间可能会存在依赖关系，为了保证不同指令队列间的指令按照正确的逻辑关系执行，Scalar计算单元也会给对应单元下发同步指令", "DMA搬入单元把数据搬运到Local Memory，Vector/Cube计算单元完成数据计算，并把计算结果写回Local Memory，DMA搬出单元把处理好的数据搬运回Global Memory"], "diagram": "node-2.svg", "alt": "AI Core内部并行计算架构抽象示意图"}, {"title": "Add 矢量算子 Kernel", "lines": ["CopyIn：将输入从 Global Memory 搬入 Local Memory。", "Compute：对 LocalTensor 调用矢量 Add 接口。", "CopyOut：把结果从 Local Memory 搬回 Global Memory，并核对预期输出。"], "diagram": "node-3.svg", "alt": "Add 矢量算子 Kernel学习示意图"}, {"title": "Queue、Pipe 与 Double Buffer", "lines": ["Pipe 管理流水与缓冲区资源，Queue 描述任务之间的数据依赖。", "通过 AllocTensor、EnQue、DeQue 和 FreeTensor 管理张量生命周期。", "Double Buffer 使用交替缓冲区，让搬运和计算在依赖正确时协同执行。"], "diagram": "node-4.svg", "alt": "Queue、Pipe 与 Double Buffer学习示意图"}, {"title": "Host 侧 Tiling", "lines": ["Local Memory 容量有限，不能把所有输入一次性搬入。", "Host 侧计算分核、分块与尾块参数，并通过 TilingData 传递给 Kernel。", "Kernel 按收到的参数处理各自的数据范围，避免越界。"], "diagram": "node-5.svg", "alt": "Host 侧 Tiling学习示意图"}, {"title": "多核与尾块切分", "lines": ["将总数据量合理分配给多个 AI Core，让各核心处理独立的数据块。", "不能整除时，需要明确最后一块的有效元素数。", "测试不同形状和小规模输入，检查漏算、重复计算及越界。"], "diagram": "node-6.svg", "alt": "多核与尾块切分学习示意图"}, {"title": "运行验证与性能验收", "lines": ["先完成工程创建、编译与单算子调用，检查输出与参考值。", "正确性通过后接入框架或计算图，记录环境与构建参数。", "结合 Profiling 分析搬运、计算与流水等待，比较优化前后的结果。"], "diagram": "node-7.svg", "alt": "运行验证与性能验收学习示意图"}];
  // The opening lecture remains the confirmed seven-frame overview. Later units
  // reuse only the existing frames belonging to that unit, not the whole overview.
  const operatorUnit=lessonParams.get('unit')||'1-1';
  const operatorLecture=window.OperatorLectureUnits?.[operatorUnit]||window.OperatorLectureUnits?.['1-1'];
  const operatorAssetRoot=`assets/course-content/operator/${operatorUnit}/`;
  const sourcePages=training?training.frames.map((_,i)=>i):(operatorLecture?.frames||[0,1,2,3,4,5,6]);
  if(!training&&operatorLecture){document.getElementById('lessonTitle').textContent=operatorLecture.title;document.getElementById('videoLessonTitle').textContent=operatorLecture.title;}
  window.OperatorLessonSelection={unit:operatorUnit,sourcePages,title:training?.title||operatorLecture?.title};
  const sourceRenderer=training?window.TrainingThreeBoard:window.OperatorThreeBoard;
  if(!training){knowledge=sourcePages.map(i=>knowledge[i]);videoNodes=sourcePages.map((i,page)=>({...videoNodes[i],image:operatorAssetRoot+`page-${page+1}.svg?v=unified-slides1209c`}));boards=sourcePages.map(i=>boards[i]);window.OperatorVideoNodes=videoNodes;}
  const boardRenderer=sourceRenderer&&{hasPage:page=>sourceRenderer.hasPage(sourcePages[page]),markup:page=>sourceRenderer.markup(sourcePages[page]),render:(roots,page,isCurrent)=>sourceRenderer.render(roots,sourcePages[page],isCurrent)};

  let typing=0,currentBoardPage=0,playbackReady=false;
  const visibleBoardViewport=document.querySelector('.iv-board-viewport');
  const audio=window.lectureAudio=new Audio('lesson.wav');
  const body=document.body;
  const following=()=>!body.hasAttribute('data-browsing');
  function browse(){body.dataset.browsing='true'}
  function readPage(page){
    document.dispatchEvent(new Event('d:finish'));
    browse();
    window.AscendLearning.renderBoardPage(page);
    visibleBoardViewport.scrollTop=0;
  }
  document.addEventListener('d:pin',browse);
  document.addEventListener('d:follow',()=>{
    document.dispatchEvent(new Event('d:finish'));
    delete body.dataset.browsing;
    window.AscendLearning.renderBoardPage(Number(body.dataset.operatorKnowledge));
    visibleBoardViewport.scrollTop=0;
  });
  if(visibleBoardViewport){
    const pagination=document.createElement('nav');
    pagination.className='expert-board-pagination';
    pagination.setAttribute('aria-label','白板页面');
    pagination.innerHTML='<button type="button" data-expert-board-prev aria-label="上一页讲解白板"><img src="assets/images/player-line/chevron-left.svg" alt=""></button><span data-expert-board-page aria-live="polite">1 / 7</span><button type="button" data-expert-board-next aria-label="下一页讲解白板"><img src="assets/images/player-line/chevron-right.svg" alt=""></button>';
    const tools=document.querySelector('.iv-canvas-tools');
    const headerTools=document.createElement('div');headerTools.className='expert-canvas-controls';tools.before(headerTools);headerTools.append(pagination,tools);
    pagination.querySelector('[data-expert-board-prev]').addEventListener('click',()=>readPage(currentBoardPage-1));
    pagination.querySelector('[data-expert-board-next]').addEventListener('click',()=>readPage(currentBoardPage+1));
  }
  function showBoard(index){
    const page=Math.max(0,Math.min(boards.length-1,Number(index)||0)),data=boards[page],sections=[...document.querySelectorAll('[data-board-page]')],token=++typing;
    body.dataset.readingPage=String(page);
    currentBoardPage=page;
    sections.forEach((section,i)=>{section.hidden=i!==0;section.classList.toggle('media-ready',i===0);});
    const el=sections[0];
    const markup=boardRenderer?.markup(page)||`<div class="expert-board-copy iv-board-selectable"><h2 data-type-text="${esc(data.title)}" aria-label="${esc(data.title)}"></h2><ul>${data.lines.map(line=>`<li data-type-text="${esc(line)}" aria-label="${esc(line)}"></li>`).join('')}</ul><figure class="expert-board-figure${data.fullSlide?' expert-board-full-slide':''}">${window.LearningBoardMedia.markup(training?'training':'operator',sourcePages[page],root+data.diagram,data.alt)}</figure></div>`;
    el.innerHTML=markup;
    const visibleBoard=document.querySelector('.iv-board-art');if(visibleBoard)visibleBoard.innerHTML=markup;
    document.getElementById('boardPageValue').textContent=`${page+1} / ${boards.length}`;
    document.getElementById('previousBoardPage').disabled=page===0;
    document.getElementById('nextBoardPage').disabled=page===boards.length-1;
    const pagination=document.querySelector('.expert-board-pagination');
    if(pagination){pagination.querySelector('[data-expert-board-page]').textContent=`${page+1} / ${boards.length}`;pagination.querySelector('[data-expert-board-prev]').disabled=page===0;pagination.querySelector('[data-expert-board-next]').disabled=page===boards.length-1;}
    document.querySelector('.learning-anchor>span').lastChild.textContent=`板书 ${String(page+1).padStart(2,'0')} · ${data.title}`;
    document.getElementById('boardSubtitle').textContent=data.title;
    el.scrollTop=0;
    if(training){for(const root of [el,visibleBoard].filter(Boolean)){root.querySelectorAll("[data-type-text]").forEach(item=>item.textContent=item.dataset.typeText);root.querySelectorAll("figure").forEach(item=>item.hidden=false)}return;}
    if(boardRenderer?.hasPage(page)){boardRenderer.render([el,visibleBoard].filter(Boolean),page,()=>token===typing);return;}
    const boardsToType=[el,visibleBoard].filter(Boolean),figures=boardsToType.map(board=>board.querySelector('figure'));
    figures.forEach(figure=>figure.hidden=true);
    const fill=()=>{boardsToType.forEach(board=>board.querySelectorAll('[data-type-text]').forEach(item=>item.textContent=item.dataset.typeText));figures.forEach(figure=>figure.hidden=false)};
    if(document.body.dataset.fixedView!=='board'||matchMedia('(prefers-reduced-motion: reduce)').matches){fill();return;}
    (async()=>{const texts=[data.title,...data.lines];for(let i=0;i<texts.length;i++){const targets=boardsToType.map(board=>board.querySelectorAll('[data-type-text]')[i]);for(const char of Array.from(texts[i])){if(token!==typing)return;targets.forEach(item=>item.textContent+=char);await new Promise(done=>setTimeout(done,i===0?42:13));}}if(token===typing)figures.forEach(figure=>figure.hidden=false);})();
  }
  showBoard.pageCount=boards.length;
  window.OperatorRenderBoard=showBoard;
  window.AscendLearning?.renderBoardPage(0);
  new MutationObserver(()=>{if(document.body.dataset.fixedView==='board')window.AscendLearning?.renderBoardPage(currentBoardPage)}).observe(document.body,{attributes:true,attributeFilter:['data-fixed-view']});
  const selectedLesson=document.getElementById('lessonTitle')?.textContent||'算子任务分析与规格定义';
  const stage=document.querySelector('#videoWorkspace .video-stage');
  const image=stage?.querySelector('img');
  const subtitle=stage?.querySelector('.teacher-subtitle');
  const playbackDuration=training?training.duration:operatorLecture?.duration||1120;
  const knowledgeTimes=training?training.times:operatorLecture?.times||sourcePages.map((_,i)=>Math.floor(i*playbackDuration/sourcePages.length));
  const nodeAt=i=>5+knowledgeTimes[i]/playbackDuration*92;
  // Keep the note action in the free interval after the final knowledge marker.
  const noteAt=Math.max(84,(nodeAt(knowledge.length-1)+97)/2);
  const nearestNode=percent=>knowledgeTimes.reduce((best,_,i)=>Math.abs(nodeAt(i)-percent)<Math.abs(nodeAt(best)-percent)?i:best,0);
  let playbackSeconds=0,playbackRunning=false,clockTick=false;
  const formatTime=seconds=>`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
  function updatePlayback(){
    if(!clockTick){
      if(Math.floor(audio.currentTime)!==playbackSeconds)audio.currentTime=playbackSeconds;
      if(!playbackRunning)audio.pause();
      else if(audio.paused)audio.play().catch(e=>{if(e.name!=='AbortError'){playbackRunning=false;updatePlayback()}});
    }
    const timeline=document.querySelector('.iv-timeline'),track=timeline?.querySelector('.expert-timeline-track'),background=timeline?.querySelector('.iv-timeline-background');
    const percent=5+playbackSeconds/playbackDuration*92;
    if(track&&background){let fill=background.querySelector('.operator-timeline-fill');if(!fill){fill=document.createElement('i');fill.className='operator-timeline-fill';background.append(fill)}const b=background.getBoundingClientRect(),r=track.getBoundingClientRect();fill.style.width=`${Math.max(0,Math.min(b.width,r.left-b.left+r.width*percent/100))}px`;const cursor=track.querySelector('.iv-timeline-cursor');if(cursor)cursor.style.left=percent+'%';}
document.querySelectorAll('[data-expert-time]').forEach(el=>el.textContent=`${formatTime(playbackSeconds)} / ${formatTime(playbackDuration)}`);document.querySelectorAll('[data-expert-play]').forEach(el=>{el.innerHTML=playbackRunning?'<svg viewBox="0 0 20 20"><path d="M6 4v12M14 4v12"/></svg>':'<svg viewBox="0 0 20 20"><path d="m6 3 11 7-11 7Z"/></svg>';el.setAttribute('aria-label',playbackRunning?'暂停':'播放');el.setAttribute('aria-pressed',String(playbackRunning));});}
  function showKnowledge(index){
    if(!image)return;
    const n=Math.max(0,Math.min(knowledge.length-1,index));
    document.body.dataset.operatorKnowledge=String(n);
    if(following())currentBoardPage=n;
    if(!clockTick){playbackSeconds=knowledgeTimes[n];updatePlayback();}
    if(following()&&document.body.dataset.fixedView==='board'){window.AscendLearning?.renderBoardPage(n);if(visibleBoardViewport)visibleBoardViewport.scrollTop=0;}
    image.src=training?.frames[n].foreground||`${operatorAssetRoot}page-${n+1}-content.svg?v=unified-slides1209c`;
    image.alt=`知识节点 ${n+1}：${knowledge[n][0]} · ${activeCourseTitle}学习讲义`;
    if(subtitle)subtitle.textContent=`知识 ${String(n+1).padStart(2,'0')} / ${String(knowledge.length).padStart(2,'0')} · ${knowledge[n][0]}`;
    document.getElementById('timelineCurrentTime').textContent=`节点 ${String(n+1).padStart(2,'0')}`;
    document.getElementById('videoPlayed').style.width=`${nodeAt(n)}%`;
    const iv=document.querySelector('.iv-video-art');
    if(iv){for(const img of iv.querySelectorAll('img')){img.src=training?.frames[n].foreground||`${operatorAssetRoot}page-${n+1}-content.svg?v=unified-slides1209c`;img.alt=`知识节点 ${n+1}：${knowledge[n][0]}`;img.hidden=img.classList.contains('iv-subtitle-cover');}}
    const ivTime=document.querySelector('.iv-player-controls time');if(ivTime)ivTime.textContent=`${formatTime(playbackSeconds)} / ${formatTime(playbackDuration)}`;
    const cursor=document.querySelector('.iv-timeline-cursor');if(cursor){cursor.style.left=`${nodeAt(n)}%`;cursor.querySelector('small').textContent=knowledge[n][0];}
    document.querySelectorAll('[data-expert-iv-node]').forEach(button=>button.classList.toggle('is-current',Number(button.dataset.expertIvNode)===n));
  }
  showKnowledge(0);
  document.querySelector('.iv-course-name')?.replaceChildren(document.createTextNode(activeCourseTitle));
  const ivPart=document.querySelector('.iv-part-title');if(ivPart){ivPart.innerHTML=`<span>${esc(selectedLesson)}</span>`;document.querySelector('.iv-course-header')?.append(ivPart);}
  document.querySelector('.iv-video-frame')?.setAttribute('aria-label',activeCourseTitle+'知识视频');
  document.querySelector('.iv-board-viewport')?.setAttribute('aria-label',training?training.title+'讲解白板':'算子任务与编程基础白板');
  const detailCourse=training?.courseKey==='mindie'?'inference':(training?training.courseKey||'training':'operator');
  const ivBack=document.querySelector('.iv-course-back');if(ivBack)ivBack.href='course-preview.html?course='+encodeURIComponent(detailCourse);
  const experimentTitle=document.querySelector('.ex-course [data-ex-directory]');
  if(experimentTitle)experimentTitle.innerHTML=activeCourseTitle+' <span class="ex-icon ex-chevron" aria-hidden="true"></span>';
  const track=document.querySelector('.mindie-glass-progress .mindie-board-track');
  const line=document.querySelector('.mindie-glass-progress .mindie-progress-line');
  if(track){
    const icon='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h5l2 2 2-2h5v8h-5l-2 2-2-2H3zM10 8v6"/></svg>';
    track.innerHTML='<i aria-hidden="true"></i>'+knowledge.map((k,i)=>`<button type="button" class="expert-node knowledge" style="left:${nodeAt(i)}%" data-expert-node="${i}" aria-label="知识节点 ${i+1}：${esc(k[0])}" aria-describedby="expertNodePreview">${icon}</button>`).join('')+'<button type="button" class="expert-node note" style="left:84%" data-expert-note aria-label="笔记节点：记录学习要点">✎</button><button type="button" class="expert-node practice" style="left:98%" data-expert-practice aria-label="实验节点：回顾本课内容">⚑</button>';
    document.getElementById('learningNodePreview')?.remove();
    const preview=document.createElement('aside');preview.id='expertNodePreview';preview.className='expert-node-preview';preview.hidden=true;document.body.append(preview);
    const hide=()=>{preview.hidden=true};
    const place=button=>{const r=button.getBoundingClientRect();preview.style.left=`${Math.max(12,Math.min(innerWidth-320,r.left-145))}px`;preview.style.bottom=`${Math.max(85,innerHeight-r.top+10)}px`;};
    for(const button of track.querySelectorAll('[data-expert-node]')){
      const i=Number(button.dataset.expertNode);
      button.addEventListener('pointerenter',()=>{preview.innerHTML=`<img src="${nodeImage(i)}" alt=""><div><strong>${esc(knowledge[i][0])}</strong><p>${esc(knowledge[i][1])}</p></div>`;preview.hidden=false;place(button)});
      button.addEventListener('focus',()=>{preview.innerHTML=`<img src="${nodeImage(i)}" alt=""><div><strong>${esc(knowledge[i][0])}</strong><p>${esc(knowledge[i][1])}</p></div>`;preview.hidden=false;place(button)});
      button.addEventListener('pointerleave',hide);button.addEventListener('blur',hide);
      button.addEventListener('click',()=>{showKnowledge(i);track.querySelector('i').style.width=`${nodeAt(i)}%`;hide();window.AscendLearning?.setView('video');window.AscendLearning?.setVideoPerspective('teacher');});
    }
    track.querySelector('[data-expert-note]').addEventListener('click',()=>{window.AscendCompanion?.launch('notes')});
    track.querySelector('[data-expert-practice]').addEventListener('click',enterPractice);
    let dragging=false;
    line?.addEventListener('pointerdown',event=>{if(event.target.closest('button'))return;dragging=true;line.setPointerCapture(event.pointerId)});
    line?.addEventListener('pointerup',event=>{if(!dragging)return;dragging=false;const r=line.getBoundingClientRect(),fraction=(event.clientX-r.left)/r.width;if(fraction>=.94)enterPractice();else showKnowledge(nearestNode(fraction*100))});
  }
  const ivTimeline=document.querySelector('.iv-timeline');
  if(ivTimeline){
    ivTimeline.innerHTML=`<div class="iv-timeline-background"></div><span class="iv-timeline-duration"><button type="button" data-expert-play aria-label="暂停"><svg viewBox="0 0 20 20"><path d="M6 4v12M14 4v12"/></svg></button><time data-expert-time></time></span>${knowledge.map((item,i)=>`<button type="button" class="iv-node iv-node-knowledge" style="--at:${nodeAt(i)}%" data-expert-iv-node="${i}" aria-label="知识节点 ${i+1}：${esc(item[0])}"><span class="iv-node-label" ${i?'hidden':''}>知识</span><i></i><span class="iv-source iv-knowledge" aria-hidden="true"></span></button>`).join('')}<button type="button" class="iv-node iv-node-note" style="--at:84%" data-expert-iv-note aria-label="笔记：记录本节知识"><span class="iv-node-label">笔记</span><i></i><span class="iv-source iv-note" aria-hidden="true"></span></button><button type="button" class="iv-node iv-node-practice" style="--at:97%" data-expert-iv-practice aria-label="进入实验"><span class="iv-node-label">实验</span><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6m-5 0v6L4 19q-.5 2 2 2h12q2.5 0 2-2l-6-9V4M8 14h8"/></svg></button><span class="iv-timeline-cursor" style="left:5%"><i></i><small>${esc(knowledge[0][0])}</small></span>`;
    const nodeScroll=document.createElement('div');nodeScroll.className='expert-timeline-scroll';
    const nodeTrack=document.createElement('div');nodeTrack.className='expert-timeline-track';nodeScroll.append(nodeTrack);ivTimeline.append(nodeScroll);ivTimeline.querySelectorAll('.iv-node,.iv-timeline-cursor').forEach(node=>nodeTrack.append(node));
    nodeTrack.querySelector('[data-expert-iv-note]').style.setProperty('--at',noteAt+'%');
    const card=document.createElement('aside');card.className='expert-node-preview expert-iv-preview';card.hidden=true;document.body.append(card);
    const show=(button,i,seconds=knowledgeTimes[i],pointerX=null)=>{card.innerHTML=`<div class="operator-preview-image"><img src="${nodeImage(i)}" alt="${esc(knowledge[i][0])}"><time>${formatTime(seconds)}</time></div><div class="operator-preview-caption"><strong>${esc(knowledge[i][0])}</strong></div>`;card.hidden=false;const r=button.getBoundingClientRect(),width=card.getBoundingClientRect().width,anchor=pointerX??(r.left+r.width/2),left=Math.max(12,Math.min(innerWidth-width-12,anchor-width/2));card.style.left=`${left}px`;card.style.bottom=`${innerHeight-ivTimeline.getBoundingClientRect().top+14}px`;card.style.setProperty('--preview-arrow',`${Math.max(16,Math.min(width-16,anchor-left))}px`);};
    nodeTrack.addEventListener('pointermove',event=>{const button=event.target.closest('[data-expert-iv-node]');if(button){show(button,Number(button.dataset.expertIvNode));return;}if(event.target.closest('button')){card.hidden=true;return;}const r=nodeTrack.getBoundingClientRect(),seconds=Math.round(Math.max(0,Math.min(1,(event.clientX-r.left-r.width*.05)/(r.width*.92)))*playbackDuration),i=knowledgeTimes.reduce((found,t,n)=>seconds>=t?n:found,0);show(nodeTrack,i,seconds,event.clientX)});
    nodeTrack.addEventListener('pointerleave',()=>card.hidden=true);
    window.addEventListener('resize',()=>{card.hidden=true;updatePlayback()});

    for(const button of ivTimeline.querySelectorAll('[data-expert-iv-node]')){const i=Number(button.dataset.expertIvNode);button.addEventListener('pointerenter',()=>show(button,i));button.addEventListener('focus',()=>show(button,i));button.addEventListener('pointerleave',()=>card.hidden=true);button.addEventListener('blur',()=>card.hidden=true);button.addEventListener('click',()=>{showKnowledge(i);card.hidden=true});}
    ivTimeline.querySelector('[data-expert-iv-note]').addEventListener('click',()=>window.AscendCompanion?.launch('notes'));
    ivTimeline.querySelector('[data-expert-iv-practice]').addEventListener('click',enterPractice);
    let dragStart=null;
    ivTimeline.addEventListener('pointerdown',event=>{if(event.target.closest('[data-expert-play],.iv-timeline-duration,.expert-timeline-actions'))return;
      dragStart={x:event.clientX,onButton:!!event.target.closest('button')};
      if(!dragStart.onButton)ivTimeline.setPointerCapture(event.pointerId);
    });
    ivTimeline.addEventListener('pointerup',event=>{
      if(!dragStart)return;
      const wasDrag=Math.abs(event.clientX-dragStart.x)>8;
      const wasButton=dragStart.onButton;
      dragStart=null;
      if(wasButton&&!wasDrag)return;
      const r=nodeTrack.getBoundingClientRect(),p=(event.clientX-r.left)/r.width;
      if(p>=.94)enterPractice();
      else {const seconds=Math.round(Math.max(0,Math.min(1,(p-.05)/.92))*playbackDuration),index=knowledgeTimes.reduce((found,t,i)=>seconds>=t?i:found,0);showKnowledge(index);playbackSeconds=seconds;updatePlayback();}
    });
    ivTimeline.addEventListener('pointercancel',()=>{dragStart=null});
  }
  document.querySelector('.iv-surface')?.addEventListener('click',event=>{const button=event.target.closest('[data-expert-play],[data-iv-play]');if(!button)return;event.preventDefault();event.stopImmediatePropagation();if(playbackSeconds>=playbackDuration)playbackSeconds=0;playbackRunning=!playbackRunning;updatePlayback();if(playbackRunning)document.dispatchEvent(new Event('learning:video-play'));},true);
  document.addEventListener('learning:playback-state',event=>{playbackRunning=event.detail?.running===true;if(playbackRunning&&playbackSeconds>=playbackDuration)playbackSeconds=0;updatePlayback();});
  window.AscendPlaybackSeek=true;
  document.addEventListener('learning:seek-seconds',event=>{const seconds=Math.max(0,Math.min(playbackDuration,Number(event.detail?.seconds)||0));const index=Number.isFinite(event.detail?.node)?event.detail.node:knowledgeTimes.reduce((found,t,i)=>seconds>=t?i:found,0);playbackRunning=false;showKnowledge(index);playbackSeconds=seconds;updatePlayback();});
  if(training)document.addEventListener('learning:locate-video',event=>{const seconds=String(event.detail?.time||'00:00').split(':').reduce((sum,v)=>sum*60+Number(v),0);document.dispatchEvent(new CustomEvent('learning:seek-seconds',{detail:{seconds}}));});
  const videoPlay=document.querySelector('[data-iv-play]');if(videoPlay){videoPlay.removeAttribute('data-iv-play');videoPlay.setAttribute('data-expert-play','');}
  const videoTime=document.querySelector('.iv-player-controls time');if(videoTime)videoTime.setAttribute('data-expert-time','');
  const legacyControls=document.querySelector('.iv-player-controls');
  if(legacyControls&&ivTimeline){
    const auxiliary=document.createElement('div');auxiliary.className='expert-timeline-actions';auxiliary.setAttribute('aria-label','播放辅助控制');
    legacyControls.querySelectorAll('[data-iv-sound],[data-iv-transcript],[data-iv-fullscreen]').forEach(button=>{const key=button.hasAttribute('data-iv-sound')?'sound':button.hasAttribute('data-iv-transcript')?'caption':'fullscreen';button.innerHTML=`<img src="assets/images/player-line/${key}.svg?v=line2" alt="" width="20" height="20">`;auxiliary.append(button);});
    ivTimeline.append(auxiliary);
    legacyControls.querySelectorAll('[data-expert-play],time').forEach(el=>el.remove());
    legacyControls.hidden=true;
  }
  updatePlayback();playbackReady=true;
  function tick(){
    if(!playbackRunning)return;
    const next=Math.floor(audio.currentTime);
    const node=knowledgeTimes.reduce((found,time,i)=>next>=time?i:found,0);
    clockTick=true;
    if(node!==Number(body.dataset.operatorKnowledge))showKnowledge(node);
    playbackSeconds=next;
    if(audio.ended)playbackRunning=false;
    updatePlayback();
    clockTick=false;
  }
  audio.ontimeupdate=tick;
  audio.onended=tick;

  if(training)document.addEventListener('click',event=>{if(event.target.closest('[data-iv-mode=ide],.fixed1030-footer [data-fixed-view=ide]')){event.preventDefault();event.stopImmediatePropagation();enterPractice();}},true);
  function enterPractice(){
    if(training){if(training.courseKey==='mindie'){location.href='learn.html?course=mindie&unit=1-1&mode=ide';return;}const course=window.CourseLessonBlueprints[training.courseKey],module=course.modules.find(m=>m.lessons.some(l=>l.id===training.lessonId)),practice=module?.lessons.find(l=>l.kind==='实验')||course.modules.flatMap(m=>m.lessons).find(l=>l.kind==='实验');if(practice)location.href=window.courseLessonUrl(training.courseKey,practice.id,'实验');return;}
    window.AscendLearning?.setView('experiment');
    
    const input=document.getElementById('uacQuestion');
    if(input){input.value='';}
  }

})();
