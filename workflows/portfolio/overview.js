function overview(selected){
  const c=cases.find(x=>x.id===selected)||cases[0];
  const link=id=>'<a href="#'+id+'">'+items.find(t=>t.id===id).name+' ↗</a>';
  const panel=(state,label)=>{
    const [file,alt,text]=c[state];
    return '<div class="shot"><button aria-label="放大'+alt+'"><img width="3024" height="1964" src="'+pitch+'pitch-assets/'+file+'.png" alt="'+alt+'"></button><b>'+label+'</b><span>'+alt+'</span><p>'+text+'</p></div>';
  };
  return `<article class="overview">
    <small>昇腾开发者学习中心　 /　 体验设计案例</small>
    <h1 tabindex="-1">把看课、理解和动手实践连起来</h1>
    <p class="lead">学习者在视频里看到一个操作，点开实验链接，却要换到另一个页面重新找步骤。我从这次中断入手，重新设计了从听讲到验证结果的过程。</p>
    <div class="signal"><strong>5 / 5</strong><div>新版问卷的 5 位受访者都把环境配置和代码帮助选为预计常用功能。<br><span>这让我优先解决进入实验和遇错求助两个问题。</span></div><a href="#evidence">研究依据 ↗</a></div>
    <div class="choices" aria-label="设计演进">${cases.map((x,i)=>'<a href="#overview/'+x.id+'" '+(x===c?'aria-current="true"':'')+'>0'+(i+1)+'　'+x.name+'</a>').join('')}</div>
    <h2>${c.question}</h2>
    <div class="shots">${panel('before','原体验')}${panel('after','新方案')}</div>
    <div class="source">图源 · 学练验创新汇报　/　不同课程示例，仅对比操作方式。点击图片可放大。</div>
    <section class="row"><h3>我的设计取舍</h3><p>${c.choice}</p></section>
    <section class="row"><h3>我与 AI 的分工</h3><p>${c.ai}</p></section>
    <section class="row"><h3>如何验证</h3><div><p>${c.check}</p><p class="note">这是测试方案。问卷记录的是使用意愿，实际完成率和节省时间仍需对照测试。</p></div></section>
    <h2>沿着这个案例继续看</h2><div class="related">${c.refs.map((id,i)=>'<div><small>'+groups[i]+'</small>'+link(id)+'</div>').join('')}</div>
    <footer><a href="${pitch}">查看完整项目汇报 ↗</a><a href="#journey">进入产品案例 →</a></footer>
  </article>`;
}
