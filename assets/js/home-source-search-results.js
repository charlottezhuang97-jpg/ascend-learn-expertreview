(() => {
  const shell=document.querySelector('.dlc-search-shell'),input=document.getElementById('heroInput'),form=document.getElementById('heroForm');
  if(!shell||!input||!form)return;
  const panel=document.createElement('div');panel.className='dlc-search-results';panel.id='heroSearchResults';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','学习搜索建议');shell.append(panel);input.setAttribute('aria-controls',panel.id);input.setAttribute('aria-expanded','false');
  let historyView=false;
  const close=()=>{panel.hidden=true;historyView=false;input.setAttribute('aria-expanded','false')};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const recent=()=>{try{return JSON.parse(localStorage.getItem('ascend-recent-searches')||'[]').filter(x=>typeof x==='string').slice(0,4)}catch{return []}};
  const initialRecent=['Ascend C','推理开发','算子调试'];
  const recommended=[['第一次接触昇腾，该从哪里开始？','我刚接触昇腾，希望从基础开始学习'],['如何用 Ascend C 开发一个简单 Vector 算子？','我想学习 Ascend C 算子开发'],['怎样完成一次分布式模型训练？','我想学习模型训练并完成一次分布式训练'],['模型如何部署到昇腾并验证推理性能？','我想把模型部署到昇腾并完成推理服务验证'],['如何在昇腾上开发并部署一个 RAG 智能体？','我想开发一个 RAG 智能体应用，并部署到昇腾环境']];
  const suggestions=['昇腾 深度学习组件 MindCluster','昇腾 产品形态说明 - 产品与技术常见问题','昇腾 虚拟化实例（AVI）用户指南','昇腾 技术认证与申请方案发布 - 认证要求','在非昇腾设备上安装 CANN'];
  const defaultPresetCard={course:'training',title:'昇腾开发学习路径',desc:'从环境准备、基础学习到实践优化，完成一次可运行、可测量的昇腾开发任务。',meta:'4 阶段 / 17 个内容 · 包含在线实验',target:'course-preview.html?course=training',badge:'',cta:'开始学习'};
  const liveSearchUrl=q=>'https://www.hiascend.com/developer/edu/find-resource?keyword='+encodeURIComponent(q);
  function matchCourse(raw){
    const value=String(raw||'').trim();
    if(!value)return null;
    if(/认证|微认证|ACDA|ACDP|ACDE|证书|考证/i.test(value)){
      const level=/ACDE|专家/i.test(value)?'（专家级 ACDE）':/ACDA|入门/i.test(value)?'（入门级 ACDA）':/ACDP|工作/i.test(value)?'（工作级 ACDP）':'';
      let baseTitle='推理开发认证';
      let desc='完成推理版本与权重校验、服务部署、精度验证与性能调优，通过昇腾推理开发者认证考核。';
      if(/算子|Ascend\s*C|CANN/i.test(value)){
        baseTitle='算子开发认证';
        desc='掌握昇腾硬件架构、算子设计与实现，使用 Ascend C 和工具链完成算子开发、调试调优与认证考核。';
      }else if(/训练|MindSpore|分布式/i.test(value)){
        baseTitle='训练开发认证';
        desc='掌握昇腾训练软硬件、MindSpore 与分布式并行方案，完成端到端训练开发、性能调优与认证考核。';
      }else if(/应用|智能体|RAG|Agent|生成式/i.test(value)){
        baseTitle='AI 应用开发者认证';
        desc='整合模型调用、RAG 与智能体工具编排，完成 AI 应用评估、部署交付与认证考核。';
      }
      return {course:'certification',title:baseTitle+level,desc,meta:'官方认证路径 · 理论学习 + 模拟测验 + 编程实验',target:'certification-path.html?track=inference&level=ACDP',badge:'官方认证',cta:'查看认证路径'};
    }
    if(value.includes('推理')||/MindIE|文本生成|Qwen|生成式/i.test(value)){
      return {course:'inference',title:'文本生成推理课程',desc:'基于 MindIE 与 Qwen2-7B，从环境准备、基础原理到在线推理实验，完成一次可运行、可核验的文本生成推理任务。',meta:'含 MindIE 在线实验 · 沉浸式学练验',target:'course-preview.html?course=inference',badge:'精准匹配',cta:'开始学习'};
    }
    if(/算子|Ascend\s*C/i.test(value)){
      return {course:'operator',title:'Ascend C 算子开发',desc:'从算子规格分析、核函数实现到 Tiling 与性能验收，完整掌握 Ascend C 算子开发。',meta:'9 节核心课 · 含在线算子实验',target:'course-preview.html?course=operator',badge:'内置课程',cta:'开始学习'};
    }
    if(/智能体|RAG|Agent/i.test(value)){
      return {course:'agent',title:'从RAG到智能体应用',desc:'从知识库构建到工具调用与效果评估，完成可落地的智能体应用开发。',meta:'6 节核心课 · 含实战案例',target:'course-preview.html?course=agent',badge:'内置课程',cta:'开始学习'};
    }
    if(/训练|MindSpore/i.test(value)){
      return {course:'training',title:'大模型分布式训练',desc:'从昇腾计算栈出发，系统掌握模型训练、分布式并行与训练稳定性优化。',meta:'40 节体系课 · 含在线实践',target:'course-preview.html?course=training',badge:'内置课程',cta:'开始学习'};
    }
    if(/部署/i.test(value)){
      return {course:'deployment',title:'大模型推理服务部署',desc:'学习模型转换、推理服务部署与线上性能验证全流程。',meta:'6 节核心课 · 含部署实战',target:'course-preview.html?course=deployment',badge:'内置课程',cta:'开始学习'};
    }
    if(/调优|性能优化|Profiling/i.test(value)){
      return {course:'tuning',title:'昇腾性能调优实战',desc:'定位算子、通信与端到端性能瓶颈，掌握 Profiling 与系统调优方法。',meta:'6 节核心课 · 含调优实战',target:'course-preview.html?course=tuning',badge:'内置课程',cta:'开始学习'};
    }
    if(/刚接触昇腾|基础开始|新手入门|从哪里开始/i.test(value)){
      return defaultPresetCard;
    }
    return null;
  }
  window.ascendLiveSearchUrl=liveSearchUrl;
  window.matchAscendHomeCourse=matchCourse;
  function saveRecent(value){if(value)localStorage.setItem('ascend-recent-searches',JSON.stringify([value,...recent().filter(x=>x!==value)].slice(0,4)));}
  function choose(value,submit=false){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();if(submit)form.requestSubmit();}
  function render(){
    const value=input.value.trim();if(value==='/'||value==='／'){close();return;}
    if(!value){const items=localStorage.getItem('ascend-recent-searches')===null?initialRecent:recent();panel.innerHTML=historyView?`<section class="search-history-view"><div class="search-panel-toolbar"><h2>最近搜索</h2><button type="button" class="search-history-close" data-close-history aria-label="关闭最近搜索">×</button></div><div class="search-history-list">${items.length?items.map(x=>`<button type="button" data-query="${esc(x)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><span>${esc(x)}</span><span aria-hidden="true">↗</span></button>`).join(''):'<span class="search-recent-empty">暂无最近搜索</span>'}</div></section>`:`<section class="search-recommend"><div class="search-panel-toolbar"><h2>推荐提问</h2><button type="button" class="search-history-trigger" data-open-history aria-label="查看最近搜索" title="最近搜索"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></button></div><div class="search-chip-row">${recommended.map(([label,prompt],index)=>`<button type="button" data-query="${esc(prompt)}">${index===0?'<svg class="search-beginner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20v-8M12 15C5 15 4 10 4 7c5 0 8 2 8 6M12 12c0-5 3-8 8-8 0 5-2 8-8 8M5 20h14"/></svg>':''}<span>${esc(label)}</span></button>`).join('')}</div></section>`;
      const prompt=document.getElementById('openQuiz');
      if(prompt){
        const footer=document.createElement('div');
        footer.className='search-results-footer';
        const button=prompt.cloneNode(true);
        button.removeAttribute('id');
        button.removeAttribute('hidden');
        button.dataset.searchQuiz='';
        footer.append(button);
        panel.append(footer);
      }
    }
    else {
      const card=matchCourse(value)||defaultPresetCard;
      panel.innerHTML=`<section class="search-match-card"><div><h2>${card.title}</h2><p>${card.desc}</p><small>${card.meta}</small></div><div class="search-match-action">${card.badge?`<span>${card.badge}</span>`:''}<a href="${card.target}" data-course-link>${card.cta}</a></div></section><section><h2>搜索建议</h2><div class="search-suggestion-list">${suggestions.map(s=>`<button type="button" data-query="${esc(s)}"><span>${esc(s)}</span><span aria-hidden="true">›</span></button>`).join('')}</div></section>`;
    }
    panel.hidden=false;
    input.setAttribute('aria-expanded','true');
    panel.style.maxHeight=`${Math.max(260,window.innerHeight-panel.getBoundingClientRect().top-16)}px`;
  }
  input.addEventListener('focus',render);input.addEventListener('input',()=>{historyView=false;render()});
  input.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  panel.addEventListener('mousedown',e=>e.preventDefault());
  panel.addEventListener('click',e=>{if(e.target.closest('[data-course-link]')){saveRecent(input.value.trim());}});
  panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-open-history')){historyView=true;render()}else if(b.hasAttribute('data-close-history')){historyView=false;render()}else if(b.hasAttribute('data-search-quiz')){close();document.getElementById('openQuiz')?.click()}else if(b.dataset.submitQuery)choose(b.dataset.submitQuery,true);else if(b.dataset.query)choose(b.dataset.query)});
  document.addEventListener('pointerdown',e=>{if(!shell.contains(e.target))close()});
  window.addEventListener('resize',()=>{if(!panel.hidden)panel.style.maxHeight=`${Math.max(260,window.innerHeight-panel.getBoundingClientRect().top-16)}px`});
  form.addEventListener('submit',()=>{const value=input.value.trim();if(!value||value==='/')return;localStorage.setItem('ascend-recent-searches',JSON.stringify([value,...recent().filter(x=>x!==value)].slice(0,4)));close()});
})();
