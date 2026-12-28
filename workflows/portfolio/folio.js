const root='../../', live='https://charlottezhuang97-jpg.github.io/ascend-learn-expertreview/', manual=live+'design-system/delivery-workflow.html', pitch=root+'prototypes/highfi/innovation-pitch/', survey=root+'research/survey-report/index.html#demand-map', skill=id=>root+'catalog.html#workflows/'+id;
const groups=['产品资产','工程资产','方法资产'];
const icons=['M3 4h18v13H3z M8 21h8 M12 17v4','M8 5l-6 7 6 7M16 5l6 7-6 7M14 3l-4 18','M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15'];
const items=[];
function entry(group,id,name,title,lead,art,focus,caption,action,url,method,example,limit,links){
 items.push({group,id,name,title,lead,art,focus,caption,action,url,method,example,limit,links});
}
entry(0,'journey','沉浸式学习','从看懂一节课，到跑通一次实验','昇腾开发者学习中心 · 一次围绕视频、讲解白板与在线实验的学习体验重设计。','video-view','三个视角，一次学习','学习者看完概念，切到白板拆解原理，再进入开发环境动手验证。三个视角共用一个课程入口。','体验课程',live+'learn.html?course=mindie&unit=1-1&mode=video','沿着学习者的路径走一遍完整任务，找出每次切换时必须重新寻找的内容。将课节、助手和模式切换保留在固定位置，把中央空间交给当前任务。','以生成式 AI 概述为例。视频提出“什么是生成式 AI”，白板用输入、模型和输出解释原理，实验再把提示词变成一段可以检查的生成结果。','设计师确定学习路径和核心操作，AI 协助整理课件、实现界面和检查不同视口。下方汇报记录方案，实际学习效果仍需任务测试。',{'查看学练验汇报':pitch,'查看白板设计':'#board','查看研究依据':'#evidence'});
entry(0,'board','白板与知识定位','让学习者回到刚才没听懂的地方','长视频里，时间能告诉人播到了哪一秒，却很难说明这一秒在讲什么。','timeline-preview','给时间加上语义','把知识点、笔记和实践标在同一条时间线上。悬停预览课件，选中后回到对应讲解。','看讲解白板',live+'learn.html?course=mindie&unit=1-1&mode=board','将每段讲解拆成概念、例子和核验问题。白板适合停下来读，视频适合连续观看，两种表达共用知识点。','在“什么是生成式 AI”中，先说明模型如何学习规律，再对照文本和图像的输入输出，最后提醒核验生成结果。长文本用三栏和图表分担阅读。','验收时分别展开、关闭助手。首尾标记必须留在时间与音量控件之间，拖动后核对标题与缩略图。',{'课件生产方法':'#media','原型走查 Skill':skill('prototype-review-loop')});
entry(0,'lab','智能实验','哪些步骤交给 AI，哪些留给学习者？','把环境准备与核心代码分开，才能判断学习者究竟掌握了什么。','lab-view','保留关键一步','图中是文本推理实验。算子场景沿用同一交互思路，把学习任务换成向量减法、Sigmoid 或带偏置矩阵乘法。','打开算子实验',live+'learn.html?course=operator&unit=3-1&mode=ide','把任务划成四步。环境准备、工程载入由系统推进，学习者补全关键代码，再主动运行并读懂 Terminal 反馈。','向量减法要求逐元素计算 x − y。用 x = 1.2、y = 2.3 检查结果是否接近 −1.1。若写成加法，应展示实际差异，让学习者改正后重试。','浏览器原型用于验证交互。设备编译、算力分配和真实性能需要独立的运行记录。',{'实验验证方法':'#runtime','用户需求依据':survey});
entry(0,'assistant','学习助手与笔记','把帮助放在问题发生的地方','学习者遇到困难时，先让他保留当前任务，再提供与这个知识点有关的线索。','board-quiz','同屏提问与自测','左侧保留讲解，右侧承载提问和练习。窄屏通过独立入口打开助手。','查看设计汇报',pitch,'根据任务区分知识解释、笔记回看和代码排错。提示由浅入深，先指出检查位置，再给示例，最后才展开完整答案。','走查时曾发现生成式 AI 白板旁出现算子笔记。因此核对笔记时要同时检查所属课程、课节和知识点，切课后再返回复查。','分层提示是设计原则。截图展示交互形式，不能证明助手已经理解每一次代码修改。',{'查看交互验收':'#gate','查看访谈提纲':'#interview'});
entry(1,'media','课件与缩略图','一次整理知识点，生成多种学习材料','同一节课有多种呈现方式，任何一处沿用旧素材都会打断理解。','timeline-preview','同一个知识点','课件、进度预览与白板围绕同一主题组织，保留不同的信息密度。','查看生产 Skill',skill('ascend-course-media'),'输入课程蓝图和参考材料。先确定知识点标题、正文、表格和示意图，再生成课件与时间轴预览，白板按同一顺序展开。','从 Ascend C 的 Add 算子讲义提取红色标题、蓝色图表和输入输出对照。迁移到生成式 AI 时更换概念和示例，保留阅读层级。','交付时从课程详情进入，分别检查首帧、中间知识点和末尾预览。生成成功只说明文件存在，页面仍需回归。',{'返回课堂':'#board','设计规范 Skill':skill('ascend-learning-visual')});
entry(1,'runtime','实验任务与验证','用同一套检查思路覆盖三类算子','复用欢迎、准备、补全和验证的交互顺序，为不同算法保留各自的判断依据。','lab-view','先定义正确结果','向量减法检查方向，Sigmoid 检查零点，矩阵乘法检查形状和偏置。','查看实验案例','#lab','给每个实验记录输入、待补代码、预期输出、误差范围和失败后的提示。共用的操作只需维护一套交互规范。','例如 Sigmoid(0) 应为 0.5。验证带偏置的矩阵乘法时，可以把乘积设为零，单独检查输出是否等于偏置。再用非零输入排除只返回偏置的错误。','以上是验收用例设计。三类算子的真实硬件执行记录和统一引擎覆盖率不在本案例中宣称。',{'工程交付 Skill':skill('phase2-demo-to-data'),'验收规则':'#gate'});
entry(1,'gate','视觉还原门禁','把“看起来不对”拆成可复核的检查','设计反馈需要指向具体状态、尺寸和对象，才能在下次改动后重现。',null,'从反馈到验收',['参考图与页面状态','桌面及窄屏截图','差异修复与复测','人工确认后合入'],'查看门禁规则',manual+'#gate','将页面按场景拆开。记录路由、视口、截图和补丁摘要，逐项检查结构、颜色、间距、遮挡与操作。缺少确认时保留候选版本。','算子欢迎页用 1440 × 900 和 709 × 758 两个视口检查。预览标题和输入输出共用左边线，窄屏收起 Project 后仍保留侧栏入口；展开助手后还要能关闭。','脚本能检查验收记录和补丁是否匹配。整体视觉仍由人复核，未确认的候选图不进入作品集。',{'场景检查清单':live+'design-system/visual-gate.json','视觉审核 Skill':skill('ux-audit')});
entry(1,'delivery','工程交付与回归','从用户入口重新走一次','代码提交、站点部署和读者实际看到的页面，是三个需要分别验证的结果。',null,'发布后的检查路径',['设计目录','课程详情与课节','视角切换与返回','核对资源与版本'],'查看交付手册',manual+'#delivery','在隔离目录制作候选版本，只发布授权范围内的文件。复用既有站点构建方式，部署完成后从真实入口打开，检查关键交互和资源。','文本推理课程曾出现本地课件已更新、线上仍显示旧图的情况。复查时同时核对视频首屏、缩略图、讲解白板，再返回详情检查是否回到旧模板。','页面响应成功并不代表内容正确。必须核对页面实际呈现，分别记录未完成、失败与已验证的状态。',{'发布 Skill':skill('commit-and-publish'),'返回设计目录':root+'catalog.html'});
entry(2,'decision','需求拆解与决策','先找出真正需要人判断的取舍','把零散的界面反馈还原成用户任务，让决策集中在对体验有影响的地方。',null,'实验入口的取舍',['观察操作阻力','区分学习与准备','集中确认关键选择','制作隔离预览'],'查看需求分析 Skill',skill('phase1-requirement-analysis'),'按改动范围分流。颜色和间距直接做局部比对，场景改版先画任务流程，全站升级先盘点入口与共用组件。把有分歧的方案、代价与建议放入同一张决策表。','三个实验原本需要打开下拉再选择。考虑到任务数量少，右上角改用“换一个实验”循环切换。若任务增加，需要重新评估直接选择的效率。','设计师决定哪些选择交给用户，AI 负责归纳反馈、实现和复测。自动修复连续三轮仍失败时保留现场，交回人工判断。',{'实验案例':'#lab','竞品分析':root+'research/competitive-analysis.html'});
entry(2,'evidence','研究发现与设计依据','为什么先解决实验环境和代码帮助？','从问卷中的使用意愿出发，区分用户想要的功能和已经验证的效果。',null,'预计常用 · 新版问卷',['环境配置　5 / 5','代码帮助　5 / 5'],'查看问卷数据',survey,'新版问卷有 5 份回答，两项功能均被全部 5 人选为预计常用。首版与新版的同题合计有 6 份，这里只用包含该题的新版样本。','将环境配置放在自动准备阶段，将代码帮助安排在学习者开始补全代码之后。这样可以分别观察准备过程是否顺利、提示是否帮助理解。','小样本表达使用意愿，无法推断所有开发者的偏好，也不能据此声称实际完成率提高。',{'原型评估报告':root+'research/prototype-evaluation-report/','研究分析 Skill':skill('research-insights-to-report')});
entry(2,'interview','用户招募与访谈','观察学习者能否独立完成第一次实践','让参与者实际操作，记录他们在哪一步犹豫、求助或放弃。',null,'可用性测试提纲',['最近一次学习经历','独立找到目标课节','补全代码并解释结果','回看困难与帮助'],'查看访谈提纲',manual+'#guide','按是否独立搭建过开发环境、是否完成过算子任务分组。从课程学员、开发者社区和高校社群邀请，说明用途、时长、退出方式，单独征得录音同意。','给出“计算两个向量的差并说明如何确认结果”的任务，不提示按钮。遇到停顿先问“你在找什么？”结束后追问“哪一步让你相信结果正确？”','这是可复用的研究方案。记录自主完成、经提示完成和未完成，公开案例仅使用授权且去标识的材料。',{'招募方法':manual+'#recruit','研究 Skill':skill('user-research-cookiy')});
entry(2,'impact','价值验证与复盘','怎样判断设计真的有帮助？','分别衡量学习者的任务表现和团队的交付成本，让每项结论都能回到原始记录。',null,'指标与证据',['任务完成与耗时','错误恢复与求助','人工干预与返工','门禁发现与线上遗漏'],'查看项目汇报',pitch,'用难度相近的任务对比原流程和新流程，轮换体验顺序。记录首次正确输出耗时、独立完成率和结果解释准确性，保留失败样本。','以向量减法为例，运行成功后再请学习者说明减数顺序。工程侧按同类改动记录澄清、返工、人工干预、门禁发现问题和交付耗时。','这些是验证口径。缺少前后对照数据时，作品集只展示设计选择和可复核材料，不填写提升百分比。',{'研究汇报 Skill':skill('research-to-design-story'),'工作流与技能库':root+'catalog.html#workflows'});
const tree=document.querySelector('nav'), menu=document.querySelector('#menu'), page=document.querySelector('main'), modal=document.querySelector('dialog');
tree.innerHTML='<a class="summary" href="#overview">项目总览</a>'+groups.map((g,i)=>'<section><strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+g+'</strong>'+items.filter(t=>t.group===i).map(t=>'<a href="#'+t.id+'">'+t.name+'</a>').join('')+'</section>').join('')+'<a class="mobile-back" href="../../catalog.html">返回设计目录 ↗</a>';
function toggle(open){tree.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'收起 ×':'目录 ☰'}
menu.onclick=()=>toggle(!tree.classList.contains('open'));
tree.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tree.classList.contains('open')){toggle(false);menu.focus()}});
function render(){
const [,selected]=location.hash.split('/');
const t=items.find(v=>v.id===location.hash.slice(1)),i=items.indexOf(t),next=items[(i+1)%items.length];
document.title=(t?.name||'项目总览')+' · 昇腾开发者学习中心设计作品集';
tree.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+(t?.id||'overview'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
if(!t){
  page.innerHTML=overview(selected);
  if(selected)page.querySelector('.choices').scrollIntoView();
  else window.scrollTo(0,0);
  return;
}
const frame=t.art?'<button aria-label="放大项目截图"><img src="'+pitch+'pitch-assets/innovation-'+t.art+'.png" alt="'+t.name+' · 项目汇报截图"></button>':'<ol>'+t.caption.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
page.innerHTML='<article><small>'+groups[t.group]+'　 /　'+t.name+'</small><h1 tabindex="-1">'+t.title+'</h1><p class="lead">'+t.lead+'</p><figure><figcaption><small>ASCEND LEARN　/　'+String(i+1).padStart(2,'0')+'</small><h2>'+t.focus+'</h2>'+(t.art?'<p>'+t.caption+'</p>':'')+'<a class="cta" href="'+t.url+'">'+t.action+' ↗</a></figcaption>'+frame+'</figure>'+(t.art?'<div class="source">图源 · 学练验创新汇报　/　点击画面放大</div>':'')+
[['设计方法',t.method],['项目中的应用',t.example],['验证与边界',t.limit]].map(([key,val])=>'<section class="row"><h3>'+key+'</h3><p>'+val+'</p></section>').join('')+
'<div class="links">'+Object.entries(t.links).map(([label,url])=>'<a href="'+url+'">'+label+' ↗</a>').join('')+'</div><footer><a href="#overview">回到项目总览</a><a href="#'+next.id+'">下一篇　'+next.name+' →</a></footer></article>';
const related=cases.filter(c=>c.refs.includes(t.id));
for(const c of related){
 const a=document.createElement('a');
 a.href='#overview/'+c.id;a.textContent='对照原体验 · '+c.name+' ↗';
 page.querySelector('.links').append(a);
}
window.scrollTo(0,0);
}
page.addEventListener('click',event=>{
 const source=event.target.closest('button')?.querySelector('img');
 if(!source)return;
 const img=modal.querySelector('img');img.src=source.src;img.alt=source.alt;modal.showModal();
});
window.addEventListener('hashchange',()=>{modal.close();render();(page.querySelector('.choices [aria-current]')||page.querySelector('h1')).focus({preventScroll:true})});render();
