/* Course details use the same learning assistant tools and reference content as immersive learning. */
(() => {
  const panel=document.getElementById('unifiedCompanion');
  if(!panel||!window.AscendCompanion)return;
  const scriptUrl=document.currentScript?.src||location.href;
  const asset=path=>new URL('../../'+path,scriptUrl).href;
  const icon=name=>`<span class="iv-source iv-${name}" aria-hidden="true"></span>`;
  const header=panel.querySelector('.uac-header');
  header.innerHTML=`<button type="button" class="uac-back" data-uac-action="back" aria-label="返回学习助手首页" hidden></button><span class="uac-logo">${icon('logo')}</span><div class="uac-heading"><details class="uac-mode-switch"><summary aria-label="选择助手类型"><h2 id="uacTitle">学习助手</h2><img class="uac-chevron-icon" src="${asset('assets/images/assistant-chevron-down.svg')}" alt=""></summary><div><button type="button" data-uac-action="assistant-mode" data-mode="smart">智能助手</button><button type="button" data-uac-action="assistant-mode" data-mode="study">学习助手</button></div></details></div><div class="uac-header-actions"><button type="button" data-uac-action="history" aria-label="历史对话" title="历史对话"><img class="uac-time-icon" src="${asset('assets/images/assistant-time.svg')}" alt=""></button><button type="button" data-course-tool-toggle aria-label="展开学习工具" aria-controls="detailAssistantTools" aria-expanded="false" title="学习工具">${icon('list')}</button><button type="button" data-uac-action="close" aria-label="关闭学习助手">${icon('close')}</button></div>`;
  const toolNames={notes:'笔记',cards:'知识点',transcript:'视频字幕',chapter:'章节总结',summary:'智能摘要',quiz:'测一测',course:'课程总结'};
  const toolHints={notes:'智能分析复用策略',cards:'卡片问题，检索知识',transcript:'快速对比通信/计算差异',chapter:'梳理当前章节内容',summary:'提炼重点与时间点',quiz:'检验本节掌握情况',course:'整理整门课程要点'};
  const menu=document.createElement('div');menu.id='detailAssistantTools';menu.className='detail-assistant-tools';menu.hidden=true;menu.setAttribute('aria-label','学习工具');
  menu.innerHTML=Object.entries(toolNames).map(([key,label])=>`<button type="button" data-course-tool="${key}"><span class="detail-tool-icon">${icon(key==='summary'||key==='quiz'?'purple-tool':key==='transcript'?'transcript-tool':'blue-tool')}</span><span><strong>${label}</strong><small>${toolHints[key]}</small></span></button>`).join('');
  panel.append(menu);
  const toggle=header.querySelector('[data-course-tool-toggle]');
  toggle.setAttribute('aria-label','更多学习工具');
  toggle.title='更多学习工具';
  function closeMenu(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');}
  function closeModeSwitch(){const ms=panel.querySelector('.uac-mode-switch');if(ms)ms.open=false;}
  panel.querySelector('.uac-mode-switch')?.addEventListener('toggle',event=>{if(event.target.open)closeMenu();});
  panel.addEventListener('click',event=>{
    if(event.target.closest('[data-course-tool-toggle]')){event.stopPropagation();menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden)closeModeSwitch();return;}
    const tool=event.target.closest('[data-course-tool]');
    if(tool){closeMenu();window.AscendCompanion.launch(tool.dataset.courseTool);return;}
    if(!event.target.closest('.detail-assistant-tools'))closeMenu();
  });
  document.addEventListener('click',event=>{
    if(!panel.contains(event.target))closeMenu();
    const ms=panel.querySelector('.uac-mode-switch');if(ms&&!ms.contains(event.target))ms.open=false;
  });
  panel.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const ms=panel.querySelector('.uac-mode-switch');
    if(!menu.hidden){event.preventDefault();event.stopPropagation();closeMenu();toggle.focus();return;}
    if(ms&&ms.open){event.preventDefault();event.stopPropagation();ms.open=false;ms.querySelector('summary')?.focus();}
  });
  const referenceFeatures=new Set(new URLSearchParams(location.search).get('course')==='operator'?['course','chapter','summary','notes','cards','transcript']:[]);
  const transcript=[
    ['00:00:02','这章节我们主要讲的是样例的一些演示'],
    ['00:00:06','我们首先通过一个 HelloWorld 样例'],
    ['00:00:11','然后带大家看看算子开发的基础知识'],
    ['00:00:14','一个最简单的计算是怎么写的'],
    ['00:00:17','这里把详细步骤标示出来了']
  ];
  let rendered='';
  let firstOpen=true;
  function decorate(){
    const feature=panel.dataset.feature||'';
    panel.querySelectorAll('.uac-cards [data-uac-feature]').forEach(button=>{
      const key=button.dataset.uacFeature;
      button.querySelector('.uac-card-watermark').innerHTML=icon(key==='summary'||key==='quiz'?'purple-tool':key==='transcript'?'transcript-tool':'blue-tool');
      const label=button.querySelector('.uac-card-label');
      if(key==='cards')label.textContent='知识点';
      const hint=button.querySelector('.uac-card-copy small');
      if(key==='quiz')hint.innerHTML='<b class="iv-fast-card"># 快慢卡</b> 快速对比通信/计算差异并定位慢卡';
      else if(key==='transcript')hint.textContent='输入问题，检索知识';
      else if(key==='notes'||key==='cards')hint.textContent='智能分析复用策略';
    });
    const think=panel.querySelector('.uac-think');if(think)think.innerHTML=icon('think')+'深度思考';
    const mic=panel.querySelector('.uac-mic');if(mic)mic.innerHTML=icon('mic');
    const send=panel.querySelector('.uac-input button[type="submit"]');if(send)send.innerHTML=icon('send');
    if(!referenceFeatures.has(feature)){rendered='';return;}
    if(rendered===feature)return;
    rendered=feature;
    const body=panel.querySelector('.uac-body');
    body.className='uac-body iv-feature-body iv-'+feature+'-body';
    if(feature==='transcript'){
      body.innerHTML=`<form class="iv-transcript-search detail-transcript-search" role="search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#222" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" aria-label="搜索视频字幕" placeholder="搜索" autocomplete="off"></form><h3 class="iv-transcript-title">已为你生成【${document.querySelector('[data-course-title]')?.textContent||'当前课程'}】视频字幕。</h3><ol class="iv-transcript-list">${transcript.map(([time,line])=>`<li><button type="button" aria-label="${time} ${line}"><span class="iv-row-copy"><time>${time}</time><span>${line}</span></span></button></li>`).join('')}</ol>`;
      const searchForm=body.querySelector('.detail-transcript-search');
      searchForm.addEventListener('submit',e=>e.preventDefault());
      searchForm.querySelector('input').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();body.querySelectorAll('.iv-transcript-list li').forEach(li=>{li.hidden=!li.textContent.toLowerCase().includes(q);});});
    }else body.innerHTML=window.AscendVideoReferenceContent?.[feature]?.(asset)||'';
    body.scrollTop=0;
  }
  document.addEventListener('uac:render',()=>{rendered='';decorate();});
  document.addEventListener('uac:open',()=>{
    if(firstOpen){firstOpen=false;window.AscendCompanion.showHome();return;}
    decorate();
  });
  decorate();
})();
