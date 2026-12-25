(() => {
  if (!location.pathname.endsWith('/learn.html')) return;
  const viewport=document.querySelector('.iv-board-viewport');
  if(!viewport)return;
  const key='ascend-explanation-board-notes-v1';
  let records={};try{records=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
  const course=new URLSearchParams(location.search).get('course')||'operator';
  let active=false,tool=0,drawing=null,timer,saveVersion=0;
  const hasContent=r=>r&&((r.strokes||[]).length||(r.texts||[]).some(t=>t.text.trim()));
  const currentSeconds=()=>{const t=document.querySelector('[data-expert-time]')?.textContent.split('/')[0].trim()||'00:00';return t.split(':').reduce((a,v)=>a*60+Number(v),0)};
  const timeLabel=s=>`${String(Math.floor((s||0)/60)).padStart(2,'0')}:${String(Math.floor((s||0)%60)).padStart(2,'0')}`;
  const pens=[['铅笔','#454853',1.5],['钢笔','#2864d9',3],['水彩笔','#9865d1',10],['划线笔','#efc34a',18]];
  const penArt=['pencil','fountain','watercolor','highlighter'];
  const toolbar=document.createElement('div');toolbar.className='explanation-note-toolbar';toolbar.hidden=true;
  toolbar.innerHTML='<span class="explanation-note-mode" role="status"><i aria-hidden="true"></i>自由笔记模式</span><div class="explanation-pens">'+pens.map((p,i)=>`<button type="button" data-note-pen="${i}" aria-label="${p[0]}" title="${p[0]}" style="--ink:${p[1]}"><img src="assets/images/note-tools/${penArt[i]}.svg?v=note-state1214" width="36" height="36" alt="" draggable="false"></button>`).join('')+'<button type="button" data-note-pen="4" aria-label="输入文字" title="输入文字">T</button></div><small role="status" data-note-status>已自动保存</small><button type="button" data-note-exit>完成</button>';
  viewport.before(toolbar);
  const layer=document.createElement('div');layer.className='explanation-note-layer';layer.hidden=true;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 1000 800');svg.setAttribute('preserveAspectRatio','none');layer.append(svg);viewport.append(layer);
  const node=()=>document.body.dataset.operatorKnowledge||document.querySelector('[data-expert-iv-node].is-current')?.dataset.expertIvNode||document.querySelector('.expert-board-page.active')?.dataset.page||'0';
  const lessonId=new URLSearchParams(location.search).get('unit')||'1-1';
  const id=()=>`${course}:${lessonId}:${node()}`;
  const record=()=>records[id()]||(records[id()]={course,lessonId,courseTitle:courseName(course),chapter:new URLSearchParams(location.search).get('unit')?.split('-')[0]||'1',node:node(),timeSeconds:currentSeconds(),title:document.querySelector('.iv-timeline-cursor small')?.textContent||document.querySelector('.iv-part-title')?.textContent||'讲解白板',strokes:[],texts:[]});
  const status=toolbar.querySelector('[data-note-status]');
  async function screenshot(){
    const box=viewport.getBoundingClientRect(),w=Math.round(box.width),h=Math.round(box.height);
    const clone=viewport.cloneNode(true),original=[viewport,...viewport.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
    await Promise.all(copies.map(async(el,i)=>{const source=original[i],computed=getComputedStyle(source);for(const prop of computed)el.style.setProperty(prop,computed.getPropertyValue(prop));
      if(el.tagName==='IMG'){try{const response=await fetch(source.currentSrc||source.src),blob=await response.blob();el.src=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(blob)})}catch{}}
      if(el.classList.contains('explanation-note-text')){el.style.outline='none';el.style.border='0';el.removeAttribute('contenteditable')}
    }));
    Object.assign(clone.style,{position:'absolute',left:'0px',top:`-${viewport.scrollTop}px`,width:w+'px',height:viewport.scrollHeight+'px',maxHeight:'none',overflow:'visible',transform:'none',margin:'0'});
    const wrap=document.createElement('div');wrap.setAttribute('xmlns','http://www.w3.org/1999/xhtml');wrap.style.cssText=`position:relative;width:${w}px;height:${h}px;overflow:hidden;background:#fafbfd;color:#202632`;wrap.append(clone);
    const data=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(wrap)}</foreignObject></svg>`;
    const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data);await img.decode();
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0);return canvas.toDataURL('image/jpeg',.86);
  }
  function save(immediate=false){
    const r=record(),version=++saveVersion;clearTimeout(timer);if(!hasContent(r)){status.textContent='暂无标记';return;}
    status.textContent='正在自动保存…';const capture=immediate?screenshot():null;timer=setTimeout(async()=>{try{r.snapshot=await(capture||screenshot());r.updated=new Date().toISOString();localStorage.setItem(key,JSON.stringify(records));if(version===saveVersion)status.textContent='已自动保存到笔记';renderNotes();}catch(error){console.warn('白板笔记截图保存失败',error);status.textContent='截图未保存，请保持页面后重试';}},350);
  }
  function path(stroke,parent=svg){const el=document.createElementNS(svg.namespaceURI,'polyline');el.setAttribute('points',stroke.points.map(p=>p.join(',')).join(' '));el.setAttribute('fill','none');el.setAttribute('stroke',stroke.color);el.setAttribute('stroke-width',stroke.width);el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');el.setAttribute('opacity',stroke.opacity??(stroke.width===18?'.4':'1'));parent.append(el);return el}
  function textBox(t){const el=document.createElement('div');el.className='explanation-note-text';el.contentEditable='true';el.setAttribute('aria-label','白板文字笔记');el.style.left=t.x/10+'%';el.style.top=t.y/8+'%';el.textContent=t.text;el.addEventListener('input',()=>{t.text=el.textContent;save()});layer.append(el);return el}
  function redraw(){svg.replaceChildren();layer.querySelectorAll('.explanation-note-text').forEach(e=>e.remove());const r=records[id()];if(r){r.strokes.forEach(s=>path(s));r.texts.forEach(textBox)}}
  function select(n){tool=n;toolbar.querySelectorAll('[data-note-pen]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.notePen)===n)));layer.dataset.tool=n===4?'text':'pen'}
  function stop(){if(drawing){delete drawing.el;drawing=null}save(true);active=false;toolbar.hidden=true;layer.classList.remove('is-editing');layer.hidden=true;document.dispatchEvent(new CustomEvent('learning:playback-state',{detail:{running:true}}))}
  document.addEventListener('click',e=>{
    if(document.body.dataset.fixedView!=='board'||!e.target.closest('[data-expert-play],[data-iv-play]'))return;
    e.preventDefault();e.stopImmediatePropagation();if(active){stop();return;}active=true;toolbar.hidden=false;layer.hidden=false;layer.classList.add('is-editing');redraw();select(tool);status.textContent=hasContent(records[id()])?'已自动保存到笔记':'您已进入自由笔记模式';document.dispatchEvent(new CustomEvent('learning:playback-state',{detail:{running:false}}));document.querySelectorAll('[data-expert-play]').forEach(b=>{b.setAttribute('aria-label','继续讲解并退出自由笔记模式');b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 20 20"><path d="m6 3 11 7-11 7Z"/></svg>'});
  },true);
  toolbar.addEventListener('click',e=>{const b=e.target.closest('[data-note-pen]');if(b)select(Number(b.dataset.notePen));if(e.target.closest('[data-note-exit]'))stop()});
  const point=e=>{const b=layer.getBoundingClientRect();return [(e.clientX-b.left)/b.width*1000,(e.clientY-b.top)/b.height*800]};
  layer.addEventListener('pointerdown',e=>{if(!active||e.target.closest('.explanation-note-text'))return;e.preventDefault();const p=point(e);if(tool===4){const t={x:p[0],y:p[1],text:''};record().texts.push(t);textBox(t).focus();save();return}const pen=pens[tool];drawing={points:[p],color:pen[1],width:pen[2],opacity:tool===2?.35:tool===3?.45:1};record().strokes.push(drawing);drawing.el=path(drawing);layer.setPointerCapture(e.pointerId)});
  layer.addEventListener('pointermove',e=>{if(!drawing)return;drawing.points.push(point(e));drawing.el.setAttribute('points',drawing.points.map(p=>p.join(',')).join(' '))});
  const end=()=>{if(!drawing)return;delete drawing.el;drawing=null;save()};layer.addEventListener('pointerup',end);layer.addEventListener('pointercancel',end);
  let last=id();new MutationObserver(()=>{if(document.body.dataset.fixedView!=='board'){toolbar.hidden=true;layer.hidden=true;active=false;layer.classList.contains('is-editing')&&layer.classList.remove('is-editing')}else{if(!active)layer.hidden=true;if(last!==id()){last=id();active=false;toolbar.hidden=true;layer.classList.contains('is-editing')&&layer.classList.remove('is-editing');redraw()}}}).observe(document.body,{attributes:true,subtree:true,attributeFilter:['data-fixed-view','class']});
  const noteFilter={course:'all',chapter:'all',query:''};
  const courseName=value=>({operator:'Ascend C 算子开发',mindie:'文本生成推理课程',inference:'文本生成推理课程',training:'大模型分布式训练',deployment:'大模型推理服务部署',tuning:'昇腾性能调优实战',agent:'从 RAG 到智能体应用'}[value]||value);
  const chapterOf=r=>String(r.chapter||'1');
  function applyNoteFilter(list){
    let shown=0;list.querySelectorAll('[data-note-course]').forEach(item=>{
      const visible=(noteFilter.course==='all'||item.dataset.noteCourse===noteFilter.course)&&(noteFilter.chapter==='all'||item.dataset.noteChapter===noteFilter.chapter)&&(!noteFilter.query||item.dataset.noteTitle.toLocaleLowerCase().includes(noteFilter.query.toLocaleLowerCase()));
      item.hidden=!visible;if(visible)shown++;
    });
    list.querySelector('.note-filter-empty').hidden=shown>0;
  }
  function noteFilters(list){
    let controls=list.querySelector('.note-filter-bar');
    if(!controls){
      controls=document.createElement('div');controls.className='note-filter-bar';controls.innerHTML='<label class="note-search-box"><svg class="note-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input data-note-filter="query" type="search" placeholder="搜索笔记标题" aria-label="搜索笔记标题"></label>';controls.querySelector('input').value=noteFilter.query;list.prepend(controls);
      const selectors=document.createElement('div');selectors.className='note-filter-selects';selectors.innerHTML='<label><span class="note-filter-caption">课程</span><select data-note-filter="course" aria-label="筛选笔记课程"></select></label><label><span class="note-filter-caption">章节</span><select data-note-filter="chapter" aria-label="筛选笔记章节"></select></label>';
      controls.noteSelectors=selectors;
      const heading=document.createElement('div');heading.className='note-heading-row';
      let title=[...list.parentElement.children].find(el=>el.matches('.iv-feature-title,.uac-result-subtitle'));
      if(title){title.before(heading);heading.append(title)}else{title=document.createElement('h3');title.className='iv-feature-title';title.textContent='学习笔记';list.before(heading);heading.append(title)}
      heading.append(selectors);
      selectors.addEventListener('change',event=>{const field=event.target.dataset.noteFilter;if(!field)return;noteFilter[field]=event.target.value;if(field==='course'){noteFilter.chapter='all';noteFilters(list)}applyNoteFilter(list)});
      controls.addEventListener('input',event=>{if(event.target.dataset.noteFilter==='query'){noteFilter.query=event.target.value.trim();applyNoteFilter(list)}});
    }
    const selectors=controls.noteSelectors;
    const all=Object.values(records).filter(hasContent),courses=[...new Set([course,...all.map(r=>r.course)])],courseSelect=selectors.querySelector('select[data-note-filter="course"]');
    courseSelect.replaceChildren(new Option('全部课程','all'),...courses.map(c=>new Option(courseName(c),c)));courseSelect.value=noteFilter.course;
    const chapters=[...new Set(['1',...all.filter(r=>noteFilter.course==='all'||r.course===noteFilter.course).map(chapterOf)])].sort((a,b)=>Number(a)-Number(b));
    const chapterSelect=selectors.querySelector('select[data-note-filter="chapter"]');chapterSelect.replaceChildren(new Option('全部章节','all'),...chapters.map(c=>new Option('章节 '+c,c)));chapterSelect.value=noteFilter.chapter;
    let empty=list.querySelector('.note-filter-empty');if(!empty){empty=document.createElement('p');empty.className='note-filter-empty';empty.textContent='没有匹配的笔记，请调整筛选条件。';empty.hidden=true;list.append(empty)}
  }
  function renderNotes(){document.querySelectorAll('.uac-note-list,.iv-note-sections').forEach(list=>{
    list.querySelector('.explanation-saved-notes')?.remove();
    list.querySelectorAll(':scope > .iv-note-section').forEach(item=>{item.dataset.noteCourse=course;item.dataset.noteChapter='1';item.dataset.noteTitle=item.querySelector('summary')?.textContent.trim()||item.textContent.trim()});
    const section=document.createElement('section');section.className='explanation-saved-notes';
    Object.values(records).filter(hasContent).sort((a,b)=>String(b.updated||'').localeCompare(String(a.updated||''))).forEach(r=>{
      const card=document.createElement('details');card.className='iv-note-section explanation-note-entry';card.open=true;card.dataset.noteCourse=r.course;card.dataset.noteChapter=chapterOf(r);card.dataset.noteTitle=r.title+' 自由笔记';
      const header=document.createElement('summary'),title=document.createElement('span');title.className='explanation-note-title';title.textContent=r.title+' · 自由笔记';
      header.innerHTML='<svg class="saved-note-symbol" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 4H5a2 2 0 0 0-2 2v14h14v-8M8 15l1-4L19 1l4 4-10 10-5 1M6 8h5M6 11h2"/></svg>';header.append(title);
      const jump=document.createElement('button');jump.type='button';jump.className='explanation-note-jump';jump.textContent=timeLabel(r.timeSeconds);jump.title='跳转到视频节点';jump.setAttribute('aria-label',`跳转到视频 ${timeLabel(r.timeSeconds)}`);
      jump.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();
        if(r.course!==course||(r.lessonId||chapterOf(r)+'-1')!==lessonId){const target=new URL('learn.html',location.href);target.searchParams.set('course',r.course);target.searchParams.set('unit',r.lessonId||chapterOf(r)+'-1');target.searchParams.set('mode','video');target.searchParams.set('noteTime',r.timeSeconds||0);target.searchParams.set('noteNode',r.node);location.href=target.href;return;}
        if(active)stop();document.querySelector('[data-iv-mode="video"]')?.click();document.dispatchEvent(new CustomEvent('learning:seek-seconds',{detail:{seconds:r.timeSeconds||0,node:Number(r.node)}}));const target=document.querySelector(`[data-expert-iv-node="${r.node}"]`);if(!window.AscendPlaybackSeek&&target)target.click();
      });header.append(jump);card.append(header);
      const content=document.createElement('div');content.className='iv-note-content';
      if(r.snapshot){const figure=document.createElement('div');figure.className='explanation-note-image';const img=document.createElement('img');img.src=r.snapshot;img.alt=r.title+'：讲解内容与手写标记截图';figure.append(img);content.append(figure)}else{const msg=document.createElement('p');msg.textContent='此为旧版标记，进入对应讲解白板后补存完整截图。';content.append(msg);const preview=document.createElementNS(svg.namespaceURI,'svg');preview.setAttribute('viewBox','0 0 1000 800');(r.strokes||[]).forEach(s=>path(s,preview));(r.texts||[]).forEach(t=>{const text=document.createElementNS(svg.namespaceURI,'text');text.setAttribute('x',t.x);text.setAttribute('y',t.y+20);text.setAttribute('font-size','24');text.textContent=t.text;preview.append(text)});content.append(preview)}card.append(content);section.append(card);
    });if(section.childElementCount)list.append(section);noteFilters(list);applyNoteFilter(list);
  })}
  async function upgradeOldNotes(){
    let changed=false;for(const r of Object.values(records)){
      if(r.course!==course||(r.lessonId||'1-1')!==lessonId||!hasContent(r)||r.snapshot)continue;
      try{r.timeSeconds??=[0,95,230,355,525,710,880][Number(r.node)]||0;
        const image=new Image();image.src=window.OperatorVideoNodes?.[Number(r.node)]?.image||`assets/images/board-three/topic-${Number(r.node)+1}-transparent.png`;await image.decode();
        const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=800;const ctx=canvas.getContext('2d');ctx.fillStyle='#fafbfd';ctx.fillRect(0,0,1000,800);const scale=Math.min(1000/image.naturalWidth,800/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;ctx.drawImage(image,(1000-w)/2,(800-h)/2,w,h);
        r.strokes.forEach(s=>{ctx.beginPath();ctx.strokeStyle=s.color;ctx.lineWidth=s.width;ctx.globalAlpha=s.opacity??(s.width===18?.4:1);ctx.lineCap='round';ctx.lineJoin='round';s.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()});ctx.globalAlpha=1;ctx.fillStyle='#202632';ctx.font='20px sans-serif';r.texts.forEach(t=>ctx.fillText(t.text,t.x,t.y+22));r.snapshot=canvas.toDataURL('image/jpeg',.86);changed=true;
      }catch(error){console.warn('旧笔记预览恢复失败',error)}
    }if(changed){try{localStorage.setItem(key,JSON.stringify(records))}catch{}renderNotes()}
  }
  upgradeOldNotes();
  const body=document.getElementById('uacBody');if(body)new MutationObserver(changes=>{if(changes.some(change=>!change.target.closest?.('.iv-note-sections,.uac-note-list,.note-heading-row')&&[...change.addedNodes].some(n=>n.nodeType===1)))renderNotes()}).observe(body,{childList:true,subtree:true});
  const noteParams=new URLSearchParams(location.search);if(noteParams.has('noteTime'))window.addEventListener('load',()=>{document.querySelector('[data-iv-mode="video"]')?.click();document.dispatchEvent(new CustomEvent('learning:seek-seconds',{detail:{seconds:Number(noteParams.get('noteTime'))||0,node:Number(noteParams.get('noteNode'))||0}}));},{once:true});
  const rename=root=>{const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(['SCRIPT','STYLE','TEXTAREA'].includes(n.parentElement?.tagName))continue;if(n.textContent.includes('白板')&&!n.textContent.includes('讲解白板'))n.textContent=n.textContent.replaceAll('白板','讲解白板')}};
  rename(document.body);document.querySelectorAll('[aria-label]').forEach(e=>{const v=e.getAttribute('aria-label');if(v.includes('白板')&&!v.includes('讲解白板'))e.setAttribute('aria-label',v.replaceAll('白板','讲解白板'))});
  new MutationObserver(changes=>{for(const change of changes)for(const n of change.addedNodes)if(n.nodeType===1)rename(n);else if(n.nodeType===3&&n.parentElement)rename(n.parentElement)}).observe(document.body,{childList:true,subtree:true});
  redraw();
})();
