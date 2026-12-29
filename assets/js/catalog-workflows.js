(() => {
 const grid=document.getElementById('workflowSkills');if(!grid)return;
 const search=document.getElementById('workflowSearch'),count=document.getElementById('workflowResultCount'),dialog=document.getElementById('workflowSkillDialog');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let items=[],model=null,selected='all',current=null,source='',request=0;
 const flowChoices=document.getElementById('workflowPaths'),plan=document.getElementById('workflowPlan');
 const flowIcons={
  course:'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.25 4.25A2 2 0 0 1 4.25 2.5H8a1.5 1.5 0 0 1 1.5 1.5v11.5A1.5 1.5 0 0 0 8 14H3.25a1 1 0 0 1-1-1z"/><path d="M15.75 4.25A2 2 0 0 0 13.75 2.5H10A1.5 1.5 0 0 0 8.5 4v11.5A1.5 1.5 0 0 1 10 14h4.75a1 1 0 0 0 1-1z"/></svg>',
  delivery:'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 5.2 2.4 9l3.8 3.8"/><path d="M11.8 5.2 15.6 9l-3.8 3.8"/><path d="M10.2 3.4 7.8 14.6"/></svg>',
  research:'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.5" width="13.6" height="10" rx="1.8"/><path d="M6 15.5h6M9 12.5v3"/><path d="M5.5 9.2l2.1-2.2 2 1.8 2.9-3"/></svg>',
  iteration:'<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 8.4A5.75 5.75 0 0 0 4.6 5.2L3 6.8"/><path d="M3 3.6v3.2h3.2"/><path d="M3.3 9.6a5.75 5.75 0 0 0 10.1 3.2l1.6-1.6"/><path d="M15 14.4v-3.2h-3.2"/></svg>'
 };
 const fallbackIcon='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="5" height="5" rx="1"/><rect x="10.5" y="10.5" width="5" height="5" rx="1"/><path d="M7.5 5h3a2 2 0 0 1 2 2v3.5"/></svg>';
 const flowArrow='<span class="workflow-flow-arrow" aria-hidden="true"><svg viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h22"/><path d="M19 3l5 5-5 5"/></svg></span>';
 function card(s){return `<article class="workflow-card"><div class="workflow-card-head"><span class="workflow-type">skill</span><span class="workflow-scope">${esc(s.scope)}</span></div><div><h2>${esc(s.title)}</h2><code class="workflow-id">${esc(s.id)}</code></div><p>${esc(s.purpose)}</p><div class="workflow-scenario"><strong>适用场景</strong><p>${esc(s.scenario)}</p></div><div class="workflow-tags">${s.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="workflow-actions"><button type="button" class="workflow-action" data-view-skill="${esc(s.id)}" aria-label="查看 ${esc(s.title)} 的 Skill">查看 Skill</button><a class="workflow-action" href="${esc(s.download)}" download>下载技能包</a></div></article>`;}
 function group(title,description,values){if(!values.length)return '';return `<section class="workflow-skill-group"><div class="workflow-group-heading"><div><h2>${esc(title)}</h2><p>${esc(description)}</p></div><span>${values.length} 项 skill</span></div><div class="workflow-grid">${values.map(card).join('')}</div></section>`;}
 function render(){
  if(!model)return;
  const q=search.value.trim().toLocaleLowerCase(),flow=model.workflows.find(f=>f.id===selected);
  flowChoices.innerHTML=model.workflows.map((f,i)=>`<button type="button" class="workflow-path-choice" data-select-workflow="${esc(f.id)}" aria-pressed="${selected===f.id}"><div class="workflow-path-head"><span class="workflow-path-icon" aria-hidden="true">${flowIcons[f.id]||fallbackIcon}</span><div class="workflow-path-title"><span class="workflow-path-step">${String(i+1).padStart(2,'0')} · ${f.stages.length} 阶段</span><strong>${esc(f.title)}</strong></div></div><span class="workflow-path-desc">${esc(f.description)}</span></button>`).join(flowArrow);
  document.querySelectorAll('[data-select-workflow="all"],[data-select-workflow="shared"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.selectWorkflow===selected)));
  const byId=new Map(items.map(i=>[i.id,i])),stageIds=flow?[...new Set(flow.stages.flatMap(s=>s.skills))]:[];
  const supportIds=flow?flow.support.filter(id=>!stageIds.includes(id)):[];
  const selectedIds=selected==='all'?items.map(i=>i.id):selected==='shared'?model.groups.find(g=>g.id==='shared').skillIds:[...stageIds,...supportIds];
  const filtered=selectedIds.map(id=>byId.get(id)).filter(s=>[s.id,s.title,s.purpose,s.scenario,s.scope,...s.tags].join(' ').toLocaleLowerCase().includes(q));
  const shown=new Set(filtered.map(s=>s.id));
  count.textContent=`${filtered.length} 项 skill · ${flow?.title||(selected==='shared'?'共用支撑':'全部工作流')}`;
  if(flow){
   const modes={'choose-one':'二选一',parallel:'可并行'},automation={script:'已有脚本',review:'需核验',external:'依赖外部连接','authorized-action':'需对应授权',agent:'Agent 辅助'};
   plan.hidden=false;plan.innerHTML=`<div class="workflow-plan-heading"><div><span class="workflow-eyebrow">建议执行顺序</span><h2>${esc(flow.title)}</h2></div></div><ol class="workflow-stages">${flow.stages.map((stage,index)=>`<li><div class="workflow-stage-heading"><span class="workflow-stage-number">${String(index+1).padStart(2,'0')}</span><h3>${esc(stage.title)}</h3><span class="workflow-stage-mode">${esc(modes[stage.mode]||automation[stage.automation])}${stage.optional?' · 可选':''}</span></div><div class="workflow-stage-skills">${stage.skills.length?stage.skills.map(id=>`<button type="button" data-view-skill="${esc(id)}">${esc(byId.get(id).title)}</button>`).join(''):'<span>资料整理与内容核验</span>'}</div><p><b>交接产物</b> ${esc(stage.output.join(' / '))}</p><p><b>进入下一步前</b> ${esc(stage.gate)}</p></li>`).join('')}</ol>`;
   grid.innerHTML=group('按步骤使用的 Skill','按本流程首次出现的顺序排列；并行与二选一关系见上方。',stageIds.filter(id=>shown.has(id)).map(id=>byId.get(id)))+group('全程约束与按需工具','不是额外的必经步骤，只在相应场景介入。',supportIds.filter(id=>shown.has(id)).map(id=>byId.get(id)));
  }else{
   plan.hidden=true;plan.innerHTML='';
   const descriptions={course:'从资料定位到课件生成；课件与白板共用知识点数据。',delivery:'从需求、参考到 Demo 和工程接入。网页复刻是可选入口。',research:'研究与竞品可并行；报告与演示形式按需选择。',iteration:'审核 → 修复 → 复验，失败则回到修复步骤。',shared:'跨流程复用。视觉规范是约束，图像生成按需介入，发布需已有授权，skill-creator 在流程稳定后固化方法。'};
   grid.innerHTML=model.groups.filter(g=>selected==='all'||g.id==='shared').map(g=>group(g.title,descriptions[g.id],g.skillIds.filter(id=>shown.has(id)).map(id=>byId.get(id)))).join('');
  }
  if(!filtered.length)grid.innerHTML='<p class="empty">没有匹配的 skill，试试“课程”“审核”或“报告”。</p>';
 }

 async function open(id){
  const skill=items.find(s=>s.id===id);if(!skill)return;
  const token=++request;current=skill;source='';
  document.getElementById('workflowDialogTitle').textContent=skill.title;
  document.getElementById('workflowDialogId').textContent=skill.id;
  document.getElementById('workflowDialogMeta').innerHTML=[['工作流归属',model.groups.find(g=>g.id===skill.primaryWorkflow)?.title||'共用支撑'],['用途',skill.purpose],['适用场景',skill.scenario],['输入',skill.input],['产出',skill.output]].map(([h,t])=>`<div><dt>${esc(h)}</dt><dd>${esc(t)}</dd></div>`).join('');
  const note=document.getElementById('workflowDialogNote');note.hidden=!skill.note;note.textContent=skill.note;
  document.getElementById('workflowDialogDownload').href=skill.download;
  document.getElementById('workflowSkillSource').textContent='正在读取 SKILL.md…';document.getElementById('workflowCopyStatus').textContent='';
  if(!dialog.open)dialog.showModal();
  try{const response=await fetch(skill.document);if(!response.ok)throw Error('Skill 文档读取失败');const value=await response.text();if(token!==request)return;source=value;document.getElementById('workflowSkillSource').textContent=value;}
  catch(error){if(token===request)document.getElementById('workflowSkillSource').textContent='文档暂时无法读取，请下载技能包查看完整内容。';}
 }
 function sync(){const id=location.hash.match(/^#workflows\/([a-z0-9-]+)$/)?.[1];if(id&&items.length){if(current?.id!==id||!dialog.open)open(id);}else if(dialog.open)dialog.close();}
 search.addEventListener('input',render);
 document.getElementById('workflow-summary').addEventListener('click',e=>{const choice=e.target.closest('[data-select-workflow]');if(choice){selected=choice.dataset.selectWorkflow;render();return;}const b=e.target.closest('[data-view-skill]');if(b)location.hash='workflows/'+b.dataset.viewSkill;});
 document.getElementById('workflowCloseSkill').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{request++;current=null;if(/^#workflows\//.test(location.hash))history.replaceState(null,'',location.pathname+location.search+'#workflows');});
 document.getElementById('workflowCopySkill').addEventListener('click',async()=>{const status=document.getElementById('workflowCopyStatus');if(!source){status.textContent='文档尚未读取完成。';return;}try{await navigator.clipboard.writeText(source);status.textContent='已复制 SKILL.md';}catch{status.textContent='当前浏览器无法复制，可下载技能包获取内容。';}});
 addEventListener('hashchange',sync);
 Promise.all(['workflows/catalog.json?v=workflow1218-review','workflows/flows.json?v=workflow1218-review'].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error('catalog');return r.json();}))).then(([catalog,definitions])=>{items=catalog.items;model=definitions;document.getElementById('workflowSkillCount').textContent=items.length;render();sync();}).catch(()=>{grid.innerHTML='<p class="empty">工作流清单暂时无法读取，请刷新后重试。</p>';count.textContent='读取失败';});
})();
