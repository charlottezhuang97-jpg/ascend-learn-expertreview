/* Render the same three content columns and diagram/table in both learning modes. */
(() => {
 const params=new URLSearchParams(location.search);
 const lesson=window.ActiveImmersiveLesson||(params.get('course')==='training'&&(params.get('unit')||'1-1')==='1-1'?window.TrainingIntroLesson:null);
 if(!lesson)return;
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 if(window.AscendVideoReferenceContent)window.AscendVideoReferenceContent.notes=()=>`<h3 class="iv-feature-title">本课学习笔记</h3><div class="iv-note-sections">${lesson.frames.slice(0,2).map(frame=>{return `<details class="iv-note-section" open><summary><span class="iv-source iv-note-edit" aria-hidden="true"></span><span>${esc(frame.title)}</span><span class="iv-source iv-note-chevron" aria-hidden="true"></span></summary><div class="iv-note-content"><p>${esc(frame.description)}</p><div class="iv-note-image training-note-image"><img src="${frame.diagramImage||lesson.root+'diagram-1.svg'}" alt="${esc(frame.alt)}"></div></div></details>`}).join('')}</div>`;
 const content=window.AscendVideoReferenceContent,course=window.CourseLessonBlueprints?.[lesson.courseKey];
 if(content&&course){
  const sections=()=>lesson.frames.map((frame,i)=>`<details class="iv-summary-section" open><summary>${i+1}. ${esc(frame.title)}</summary><div>${frame.columns.map(([heading,text])=>`<p><strong>${esc(heading)}</strong>：${esc(text)}</p>`).join('')}</div></details>`).join('');
  content.course=()=>`<h3 class="iv-feature-title">${esc(course.title)} · 课程总结</h3><div class="iv-summary-sections">${course.modules.map(m=>`<details class="iv-summary-section" open><summary>${esc(m.title)}</summary><div><p>${esc(m.description)}</p>${m.lessons.map(l=>`<p>${esc(l.title)}：${esc(l.description)}</p>`).join('')}</div></details>`).join('')}</div>`;
  content.chapter=()=>`<h3 class="iv-feature-title">${esc(lesson.title)} · 章节总结</h3><div class="iv-summary-sections">${sections()}</div>`;
  content.summary=()=>`<h3 class="iv-feature-title">${esc(lesson.title)} · 智能摘要</h3><div class="iv-summary-sections">${sections()}</div>`;
  const cardArrow='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg>';
  const cardDeck=(title,itemsHtml)=>`<iv-card-deck role="group" aria-label="${esc(title)}"><div class="iv-knowledge-heading"><h4>${esc(title)}</h4><button type="button" aria-label="上一张">${cardArrow}</button><span aria-live="polite"></span><button type="button" aria-label="下一张">${cardArrow}</button></div><div class="iv-knowledge-stack">${itemsHtml}</div></iv-card-deck>`;
  const bookIcon='<span class="iv-source iv-card-book" aria-hidden="true"></span>';
  content.cards=()=>{
   const coreCards=lesson.frames.map(f=>`<article class="iv-knowledge-card"><h5>${bookIcon}<span>${esc(f.title)}</span></h5><div class="iv-knowledge-copy">${f.columns.map(([h,t],idx)=>`<span class="iv-knowledge-tag${idx>0?' prerequisite':''}">${esc(h)}</span><p>${esc(t)}</p>`).join('')}</div></article>`).join('');
   const extCards=lesson.frames.map(f=>{
    const rows=(f.table||[]).slice(1).filter(r=>Array.isArray(r)&&r.length);
    const extBody=rows.length?rows.slice(0,2).map(r=>r.filter(Boolean).join('：')).join('；')+'。':(f.caption||f.columns[0]?.[1]||'');
    const lastRow=rows.at(-1);
    const extTip=lastRow?lastRow.filter(Boolean).join('：')+'。':(f.columns.at(-1)?.[1]||'');
    return `<article class="iv-knowledge-card iv-knowledge-extension"><h5>${bookIcon}<span>${esc(f.title)} · ${esc(f.tableTitle||'实践核对')}</span></h5><div class="iv-knowledge-copy"><span class="iv-knowledge-tag extension">拓展理解</span><p>${esc(extBody)}</p><span class="iv-knowledge-tag prerequisite">注意点</span><p>${esc(extTip)}</p></div></article>`;
   }).join('');
   return `<h3 class="iv-feature-title">已为你生成【${esc(lesson.title)}】知识点。</h3><p class="iv-feature-intro">${esc(lesson.frames[0]?.description||course.summary||'')}</p>${cardDeck('学习要点',coreCards)}${cardDeck('知识拓展',extCards)}`;
  };
 }
 window.TrainingThreeBoard={
  hasPage:page=>!!lesson.frames[page],
  markup(page){
   const data=lesson.frames[page];if(!data)return null;
   const rows=data.table;
   return `<div class="expert-board-copy iv-board-selectable board-three operator-frame-board unified-lecture-board${data.layout==='three-column'?' rich-concept-board':''}" data-training-frame="${data.id}"><h2 data-type-text="${esc(data.title)}" aria-label="${esc(data.title)}"></h2><div class="board-three-columns">${data.columns.map(([heading,text])=>`<section class="board-three-column"><h3 data-type-text="${esc(heading)}" aria-label="${esc(heading)}"></h3><p data-type-text="${esc(text)}" aria-label="${esc(text)}"></p></section>`).join('')}</div><figure class="operator-frame-figure" hidden><div class="board-media-diagram"><img src="${data.diagramImage||lesson.root+`diagram-${page+1}.svg`}" alt="${esc(data.alt)}"><figcaption>${esc(data.diagramTitle||'关系与执行过程')} · ${esc(data.caption)}</figcaption></div><div class="board-media-table"><table><caption>${esc(data.tableTitle||'要点与检查标准')}</caption><thead><tr>${rows[0].map(cell=>`<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(row=>`<tr>${row.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>${(data.sources||[]).length?`<details class="course-frame-sources"><summary>参考资料</summary>${data.sources.map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.title)}</a>`).join('')}</details>`:''}</div>`;
  },
  render(roots,page,isCurrent){
   const sets=roots.map(root=>[...root.querySelectorAll('[data-type-text]')]);
   const reveal=()=>roots.forEach(root=>root.querySelector('figure').hidden=false);
   if(document.body.dataset.fixedView!=='board'||matchMedia('(prefers-reduced-motion:reduce)').matches){sets.forEach(set=>set.forEach(el=>el.textContent=el.dataset.typeText));reveal();return;}
   (async()=>{for(let i=0;i<sets[0].length;i++){for(const char of Array.from(sets[0][i].dataset.typeText)){if(!isCurrent())return;sets.forEach(set=>set[i].textContent+=char);await new Promise(resolve=>setTimeout(resolve,12));}}if(isCurrent())reveal();})();
  }
 };
})();
