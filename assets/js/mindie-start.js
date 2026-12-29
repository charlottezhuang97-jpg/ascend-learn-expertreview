// Use the full-page experiment template with the existing MindIE launch action.
(()=>{
 const surface=document.querySelector('.ex-surface');
 const welcome=surface?.querySelector('.ex-start-page');
 const start=welcome?.querySelector('[data-welcome-guide="mindie"]');
 if(!start||new URLSearchParams(location.search).get('course')!=='mindie')return;
 const art=welcome.querySelector('.ex-lab-motion');
 const copyIcon='<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M3 10.5V3.8C3 3.36 3.36 3 3.8 3H10.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
 const copiedIcon='<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 12.8 4.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const highlightText=v=>esc(v).replace(/(?<!\w)(\d+)(?!\w)/g,'<span class="tok-num">$1</span>');
 const samples=[
  ['介绍一下 Qwen2-7B','Qwen2-7B 是一款拥有约 70 亿参数的语言模型，可用于问答、写作和摘要等任务。'],
  ['用一句话解释文本生成','文本生成是模型根据输入的上下文，逐步生成后续文本的过程。']
 ];
 welcome.classList.add('operator-lab-welcome','mindie-full-start');
 welcome.innerHTML=`<div class="operator-welcome-content">
 <header class="operator-welcome-heading"><h1>开始你的<span>实验</span>吧</h1><button type="button" class="operator-lab-switch">⇄　换一个示例</button></header>
 <div class="operator-welcome-sections">
 <section class="operator-welcome-section"><h2><span>1</span>实验场景介绍</h2>
 <div class="operator-welcome-scenario"><strong>MindIE 文本生成实验</strong><span class="mindie-preview-inline-title"><span class="operator-preview-eye"></span>推理结果预览</span></div>
 <section class="ex-inference-preview" aria-label="推理结果预览">
 <div class="mindie-preview-code">
 <div class="mindie-preview-code-head">
 <button type="button" class="mindie-preview-code-toggle" data-preview-toggle aria-expanded="true" aria-label="折叠或展开预览"><span class="mindie-preview-code-caret" aria-hidden="true">▾</span><span class="mindie-preview-code-lang">text <span class="mindie-preview-code-lang-v">∨</span></span></button>
 <button type="button" class="mindie-preview-code-btn" data-preview-copy aria-label="复制示例" title="复制示例">${copyIcon}</button>
 </div>
 <div class="mindie-preview-code-body" aria-live="polite"></div>
 </div></section></section>
 <section class="operator-welcome-section"><h2><span>2</span>实验目的</h2><p>使用 MindIE 运行一次文本推理，检查模型生成的内容是否符合输入要求。</p></section>
 <section class="operator-welcome-section"><h2><span>3</span>实验资源申请</h2><p>学习助手将协助准备推理环境。</p>
 <div data-npu-quota></div></section>
 </div><div class="operator-welcome-actions"></div></div>`;
 mountNpuQuota(welcome.querySelector('[data-npu-quota]'));
 welcome.querySelector('.operator-welcome-scenario').prepend(art);
 welcome.querySelector('.operator-welcome-actions').append(start);
 const previewBox=welcome.querySelector('.mindie-preview-code');
 const previewBody=welcome.querySelector('.mindie-preview-code-body');
 const toggleBtn=welcome.querySelector('[data-preview-toggle]');
 const copyBtn=welcome.querySelector('[data-preview-copy]');
 let index=0;
 function render(){
   const [question,answer]=samples[index];
   previewBody.innerHTML=`<div class="mindie-preview-code-row"><span class="mindie-preview-ln">1</span><span class="mindie-preview-code-text"><span class="tok-in">输入</span>  ${esc(question)}</span></div><div class="mindie-preview-code-row"><span class="mindie-preview-ln">2</span><span class="mindie-preview-code-text"><span class="tok-out">输出</span>  ${highlightText(answer)}</span></div>`;
 }
 render();
 toggleBtn.onclick=()=>{
   const collapsed=previewBox.classList.toggle('is-collapsed');
   toggleBtn.setAttribute('aria-expanded',String(!collapsed));
   previewBody.hidden=collapsed;
 };
 copyBtn.onclick=()=>{
   const [question,answer]=samples[index];
   navigator.clipboard?.writeText('输入　'+question+'\n输出　'+answer).catch(()=>{});
   copyBtn.classList.add('is-copied');
   copyBtn.innerHTML=copiedIcon;
   clearTimeout(copyBtn._t);
   copyBtn._t=setTimeout(()=>{copyBtn.classList.remove('is-copied');copyBtn.innerHTML=copyIcon;},1500);
   window.AscendLearning?.showToast?.('已复制预览内容');
 };
 welcome.querySelector('.operator-lab-switch').onclick=()=>{index=(index+1)%samples.length;render()};
 const project=surface.querySelector('[data-ex-rail="project"]');
 project?.addEventListener('click',()=>{
   if(!welcome.hidden)project.setAttribute('aria-expanded',surface.classList.toggle('operator-project-expanded'));
 });
 surface.addEventListener('click',e=>{
   const btn=e.target.closest('[data-ex-mode="video"],[data-ex-mode="board"]');
   if(!btn||window.ActiveImmersiveLesson)return;
   e.preventDefault();e.stopImmediatePropagation();
   location.href='learn.html?course=mindie&unit=1-1&mode='+btn.dataset.exMode;
 },true);
})();
