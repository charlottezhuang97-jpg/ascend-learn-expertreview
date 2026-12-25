/* Sidebar content from 视频学习2. Artwork is clipped from its unchanged exports. */
(() => {
  const icon=name=>`<span class="iv-source iv-${name}" aria-hidden="true"></span>`;
  const intro='本文介绍了昇腾Ascend C算子开发的基础知识，包括CANN架构、AI处理器、算子定义及基本概念。';
  const source='https://www.hiascend.com/document/detail/zh/canncommercial/81RC1/developmentguide/opdevg/Ascendcopdevg/atlas_ascendc_10_0015.html';
  const summaryActions=()=>`<div class="iv-summary-actions">${[['regenerate','重新生成'],['copy','复制摘要'],['like','有帮助'],['dislike','无帮助'],['report','反馈问题']].map(([key,label])=>`<button type="button" data-iv-summary-action="${key}" aria-label="${label}">${icon('summary-'+key)}</button>`).join('')}</div>`;
  const sourceLink=()=>`<p class="iv-summary-source">内容依据：<a href="${source}" target="_blank" rel="noopener noreferrer">昇腾社区 Ascend C 算子开发指南 ↗</a></p>`;
  const topics = [
    ['算子在网络里做什么','算子接收输入数据，按指定规则计算，再把结果交给下一步。比如 Add 把两个输入中对应位置的数相加，得到一个新的张量。','先看输入和输出，再看算子的计算规则。'],
    ['Host 与 Device 如何分工','Host 端准备输入、安排任务并启动核函数。Device 端的 AI Core 执行核函数，完成数据搬运和计算。','读示例代码时，先找到核函数的启动位置，再看它在设备上执行的步骤。']
  ];
  const extensions = [
    ['形状相同，数据类型不同','一个形状为 2 × 3 的张量有 6 个元素。连续存储时，使用 FP16 需要 12 字节，改用 FP32 则需要 24 字节。','计算搬运量时，要同时看元素个数和每个元素占用的字节数。'],
    ['NCHW 与 NHWC 的区别','两种格式都描述批次、通道、高度和宽度。NCHW 把通道放在第二维，NHWC 把通道放在最后一维。','切换格式时，先确认每个维度的含义，再检查数据是否按对应顺序排列。']
  ];
  function stack(title, first, extra, extension=false) {
    const cards=extra.map(([name,body,tip])=>`<article class="iv-knowledge-card${extension?' iv-knowledge-extension':''}">
      <h5>${icon('card-book')}<span>${name}</span></h5>
      <div class="iv-knowledge-copy"><span class="iv-knowledge-tag${extension?' extension':''}">${extension?'拓展理解':'关键要点'}</span><p>${body}</p>
      <span class="iv-knowledge-tag prerequisite">${extension?'注意点':'学习前提'}</span><p>${tip}</p></div></article>`).join('');
    const arrow='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m10 3-5 5 5 5"/></svg>';
    return `<iv-card-deck role="group" aria-label="${title}">
      <div class="iv-knowledge-heading"><h4>${title}</h4>
      <button type="button" aria-label="上一张">${arrow}</button><span aria-live="polite"></span><button type="button" aria-label="下一张">${arrow}</button></div>
      <div class="iv-knowledge-stack">${first}${cards}</div></iv-card-deck>`;
  }
  customElements.define('iv-card-deck',class extends HTMLElement {
    connectedCallback(){
      if(this.ready)return;
      this.ready=true;
      const pile=this.querySelector('.iv-knowledge-stack');
      const cards=[...pile.children], counter=this.querySelector('.iv-knowledge-heading span');
      const [prev,next]=this.querySelectorAll('button');
      let index=0, start, swiped=false;
      function show(step){
        const old=cards[index];
        const backgroundColor=getComputedStyle(old).backgroundColor;
        index=(index+step+cards.length)%cards.length;
        cards.forEach((card,i)=>{
          const depth=(i-index+cards.length)%cards.length;
          card.inert=depth!==0;
          card.style.setProperty('--depth',Math.min(depth,2));
          card.toggleAttribute('data-depth-hidden',depth>2);
          card.getAnimations().forEach(a=>a.cancel());
        });
        counter.textContent=(index+1)+' / '+cards.length;
        if(!step||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        const timing={duration:360,easing:'cubic-bezier(.22,.7,.26,1)'};
        old.animate([{transform:'none',opacity:1,zIndex:12,backgroundColor},
          {transform:`translateX(${-step*32}%) rotate(${-step*5}deg)`,opacity:0,zIndex:12,offset:.68,backgroundColor},
          {opacity:0,zIndex:0}],timing);
        cards[index].animate([{transform:`translate(${step*6}%,12px) scale(.94)`,opacity:1},
          {transform:'none',opacity:1}],timing);
      }
      show(0);
      prev.onclick=()=>show(-1);
      next.onclick=()=>show(1);
      this.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault(); e.stopPropagation();
        show(e.key==='ArrowLeft'?-1:1);
      };
      let distance=0,lastWheel=0,turned=false;
      pile.addEventListener('wheel',e=>{
        if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
        e.preventDefault();
        if(e.timeStamp-lastWheel>160){distance=0;turned=false}
        lastWheel=e.timeStamp;
        distance+=e.deltaX;
        if(!turned&&Math.abs(distance)>=35){turned=true;show(Math.sign(distance))}
      },{passive:false});
      pile.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        start=e; swiped=false;
        pile.setPointerCapture(e.pointerId);
      };
      pile.onpointercancel=()=>{start=null};
      pile.onpointerup=e=>{
        if(!start||start.pointerId!==e.pointerId)return;
        const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
        start=null;
        swiped=Math.hypot(dx,dy)>8;
        if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.4)show(dx<0?1:-1);
      };
      pile.onclick=()=>{if(!swiped&&!getSelection()?.toString())show(1)};
    }
  });
  window.AscendVideoReferenceContent={
    course:()=>`<h3 class="iv-feature-title">已为你整理《Ascend C 算子开发基础》课程总结。</h3><p class="iv-feature-intro">按课程学习顺序梳理关键知识，帮助你从架构概念走向算子实现与验证。</p>
      <div class="iv-summary-sections"><details class="iv-summary-section" open><summary>一、CANN 与算子基础${icon('summary-chevron')}</summary><div><p>CANN 是昇腾 AI 的基础软件平台；Ascend C 用于开发运行在 AI Core 上的算子核函数。先理解算子输入、输出和计算逻辑，才能选择对应的编程接口。</p></div></details>
      <details class="iv-summary-section iv-summary-current" open><summary>二、AI Core 与编程模型${icon('summary-chevron')}</summary><div><p>AI Core 提供计算与数据搬运单元。Ascend C 通过 Pipe 和 Queue 管理流水任务，让数据搬入、计算、搬出在依赖关系正确的前提下协同执行。</p></div></details>
      <details class="iv-summary-section"><summary>三、基础矢量算子开发${icon('summary-chevron')}</summary><div><p>以 Add 算子为例，输入数据先从 Global Memory 搬入 Local Memory，再通过矢量计算接口处理 LocalTensor，最后将结果搬回外部存储。</p></div></details>
      <details class="iv-summary-section"><summary>四、运行验证与调试${icon('summary-chevron')}</summary><div><p>完成核函数后，可先在 CPU 侧验证功能，再在 NPU 侧运行并检查结果；结合数据切分与 Tiling 参数逐步理解多核执行。</p></div></details>
      ${sourceLink()}${summaryActions()}</div>`,
    chapter:()=>`<h3 class="iv-feature-title">已为你整理当前章节总结。</h3><p class="iv-feature-intro">当前章节：一、CANN、达芬奇架构与算子。</p>
      <div class="iv-summary-sections"><details class="iv-summary-section iv-summary-current" open><summary>一、CANN、达芬奇架构与算子${icon('summary-chevron')}</summary><div><p>本章说明算子在昇腾软件栈中的位置：CANN 向上对接 AI 框架、向下支撑昇腾处理器；Ascend C 是其中的算子开发方式。算子把张量输入转换为输出，核函数在 AI Core 上执行具体计算。</p><p>理解 AI Core 的计算单元、Local Memory 与 Global Memory，可以解释为什么基础矢量算子需要按“搬入—计算—搬出”的顺序组织数据，并为后续学习流水线和 Tiling 做准备。</p></div></details>
      ${sourceLink()}${summaryActions()}</div>`,
    notes:asset=>`<h3 class="iv-feature-title">算子相关笔记</h3>
      <div class="iv-note-sections"><details class="iv-note-section" open><summary>${icon('note-edit')}<span>算子定义</span>${icon('note-chevron')}</summary>
        <div class="iv-note-content"><p>核心定义：算子是对数据进行处理的操作，可以有数学含义，也可以没有。在应用网络中，算子对应网络的层或节点的计算逻辑。</p>
        <button type="button" class="iv-note-image iv-note-video" data-iv-note-video aria-label="查看算子定义的视频片段"><img src="${asset('assets/images/video-learning-reference/notes.webp')}" alt="算子的数学含义：Tanh、ReLU、Sigmoid 函数图像"></button></div></details>
      <details class="iv-note-section" open><summary>${icon('note-edit')}<span>Ascend C入门要点</span>${icon('note-chevron')}</summary>
        <div class="iv-note-content"><p>要点：异购系统上的核函数（Kernel ）写在 Device / AI Core 侧，Host 负责调度与数据搬运。</p>
        <div class="iv-note-image iv-note-diagram" role="img" aria-label="AI Core 硬件架构示意图"><img src="${asset('assets/images/video-learning-reference/notes.webp')}" alt="Scalar、Vector、Cube、DMA 及 Local Memory、Global Memory"></div></div></details></div>`,
    cards:()=>`<h3 class="iv-feature-title">已为你生成【一、CANN、达芬奇架构与算子】知识点。</h3><p class="iv-feature-intro">${intro}</p>
      ${stack("学习要点",`<article class="iv-knowledge-card"><h5>${icon('card-book')}<span>Ascend C 算子开发的层级定位</span></h5>
        <div class="iv-knowledge-copy"><span class="iv-knowledge-tag">关键要点</span><p>Ascend C 算子开发位于硬件使能栈的倒数第二层，是CANN中的算子编程语言与开发方式。CANN是昇腾软件栈的基础平台，Ascend C是其中编写算子的专用语言，不等同于整个CANN。</p>
        <span class="iv-knowledge-tag prerequisite">学习前提</span><p>初学者建议先具备C/C++基础，并了解算子的基本概念。</p></div></article>`, topics)}
      ${stack("知识拓展",`<article class="iv-knowledge-card iv-knowledge-extension"><h5>${icon('card-book')}<span>算子的数据载体 - Tensor四要素</span></h5>
        <div class="iv-knowledge-copy"><span class="iv-knowledge-tag extension">拓展理解</span><p>在算子开发中，Tensor的四个属性会直接影响数据读取、计算方式与性能表现。形状决定参与计算的元素范围；数据类型影响精度与内存占用；数据排布格式会影响内存访问效率，常见格式包括ND、NCHW、NHWC等。理解Tensor属性，是阅读算子接口和理解算子输入输出关系的基础。</p>
        <span class="iv-knowledge-tag prerequisite">注意点</span><p>算子输入和输出通常都是Tensor，不是普通单个数值。</p></div></article>`, extensions, true)}`,
    summary:()=>`<h3 class="iv-feature-title">已为你生成【一、CANN、达芬奇架构与算子】AI智能摘要。</h3><p class="iv-feature-intro">${intro}</p>
      <div class="iv-summary-sections"><details class="iv-summary-section" open><summary>一、基础支持${icon('summary-chevron')}</summary>
        <div><p>CANN架构：CANN是昇腾AI的基础软件平台，Ascend C算子开发位于CANN的倒数第二层，负责对接AI框架和硬件。</p><p>AI处理器：AI处理器的核心是AI core，具有耦合和分离两种架构，分别包含cube、vector和scaler等计算单元。</p></div></details>
      <details class="iv-summary-section iv-summary-current" open><summary>二、算子定义及基本概念${icon('summary-chevron')}</summary>
        <div><p>算子：算子是对数据进行处理的操作，可以有数学含义，也可以没有。在应用网络中，算子对应网络的层或节点的计算逻辑。</p><p>算子属性：包括算子名称、类型、数据容器（张量tensor）及其四个属性：名称、形状、数据类型和排布格式。</p></div></details>
      ${summaryActions()}</div>`
  };
})();
