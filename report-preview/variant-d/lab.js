// Use the full-page experiment template with the existing MindIE launch action.
(()=>{
 const surface=document.querySelector('.ex-surface');
 const welcome=surface?.querySelector('.ex-start-page');
 const start=welcome?.querySelector('[data-welcome-guide="mindie"]');
 if(!start||new URLSearchParams(location.search).get('course')!=='mindie')return;
 const art=welcome.querySelector('.ex-lab-motion');
 const samples=[
  ['介绍一下 Qwen2-7B','Qwen2-7B 是一款拥有约 70 亿参数的语言模型，可用于问答、写作和摘要等任务。'],
  ['用一句话解释文本生成','文本生成是模型根据输入的上下文，逐步生成后续文本的过程。']
 ];
 welcome.classList.add('operator-lab-welcome','mindie-full-start');
 welcome.innerHTML=`<div class="operator-welcome-content">
 <header class="operator-welcome-heading"><h1>开始你的<span>实验</span>吧</h1><button type="button" class="operator-lab-switch">⇄　换一个示例</button></header>
 <div class="operator-welcome-sections">
 <section class="operator-welcome-section"><h2><span>1</span>实验场景介绍</h2>
 <div class="operator-welcome-scenario"><strong>MindIE 文本生成实验</strong></div>
 <section class="ex-inference-preview"><h3><span class="operator-preview-eye"></span>推理结果预览</h3><pre class="operator-output-preview" aria-live="polite"></pre></section></section>
 <section class="operator-welcome-section"><h2><span>2</span>实验目的</h2><p>使用 MindIE 运行一次文本推理，检查模型生成的内容是否符合输入要求。</p></section>
 <section class="operator-welcome-section"><h2><span>3</span>实验资源申请</h2><p>学习助手将协助准备推理环境，以下为示例额度。</p>
 <div class="operator-quota"><div class="operator-quota-header"><b>NPU 算力</b><span class="operator-quota-status" data-sufficient="true"><i>✓</i>充足</span></div>
 <div class="operator-quota-numbers"><span><strong>480</strong> / 720 卡时可用</span><span>已使用 240 卡时</span></div>
 <div class="operator-quota-bar" role="meter" aria-label="NPU 可用卡时" aria-valuemin="0" aria-valuemax="720" aria-valuenow="480">${'<i class="is-available"></i>'.repeat(16)+'<i></i>'.repeat(8)}</div></div></section>
 </div><div class="operator-welcome-actions"></div></div>`;
 welcome.querySelector('.operator-welcome-scenario').prepend(art);
 welcome.querySelector('.operator-welcome-actions').append(start);
 let index=0;
 function render(){
   const [question,answer]=samples[index];
   welcome.querySelector('pre').textContent='输入　'+question+'\n输出　'+answer;
 }
 render();
 welcome.querySelector('.operator-lab-switch').onclick=()=>{index=(index+1)%samples.length;render()};
 const project=surface.querySelector('[data-ex-rail="project"]');
 project?.addEventListener('click',()=>{
   if(!welcome.hidden)project.setAttribute('aria-expanded',surface.classList.toggle('operator-project-expanded'));
 });
})();

(()=>{
 const quota=document.querySelector('.mindie-full-start .operator-quota-header b');
 if(!quota)return;
 const name=document.querySelector('.ex-environment b');
 quota.innerHTML='<span>NPU 算力</span>';
 for(const model of ['A2','A3']){
   const chip=document.createElement('button');
   chip.type='button';
   chip.setAttribute('aria-label','选择 NPU '+model);
   chip.innerHTML=`<svg viewBox="0 0 26 20" aria-hidden="true"><path d="M2 2v16m0-14h21v11H2m5 0v3h9v-3"/><rect x="6" y="7" width="5" height="5" rx="1"/><path d="M14 8h6m-6 3h${model==='A2'?3:6}"/></svg>${model}`;
   chip.setAttribute('aria-pressed',model==='A3');
   chip.onclick=()=>{
     quota.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===chip));
     name.textContent='NPU '+model;
   };
   quota.append(chip);
 }
})();
