(() => {
const domains=[
{id:'cann',name:'CANN 算子',route:'operator',desc:'CANN 核心算子开发体系：从硬件架构与并行编程，到算子实现、性能调优和工程验证。',skills:['Vector / Cube 编程范式','Host 与 Device 协同','核函数调度与性能验证'],recommend:'Ascend C 高级 · Cube 算子开发',reason:'从向量计算继续走向矩阵计算，理解数据搬运、多核流水与双缓冲。',groups:[
['Ascend C 算子开发','从原生算子语言入手，完成 Tiling、Kernel 实现、编译与验证。',['Ascend C 入门\n简单 Vector 算子开发','Ascend C 进阶\n泛化 Vector 算子开发','Ascend C 高级\nCube 算子开发','Ascend C 高级\nCV 融合算子']],
['CATLASS 算子开发','通过模板化组件与参数化设计，组合矩阵计算和数据搬运能力。',['CATLASS\n算子开发入门','CATLASS\n算子开发进阶','CATLASS\n算子开发高级']],
['950 系列算子开发','沿技术架构、工程链路与性能验证理解新平台的算子开发。',['CANN 技术架构的\n变与不变','CANN 算子开发\n全链路体验升级','算子编程必修课\nAscend C','面向 Ascend 950\n性能调优必修课']],
['Triton 算子开发','以并行划分和内存访问为主线，完成 Triton Kernel 的迁移与验证。',['面向昇腾 Triton\n算子开发入门','面向昇腾 Triton\n算子开发进阶','面向昇腾 Triton\n算子开发高级']],
['算子开发调试调优','通过工具定位精度与性能瓶颈，用前后指标验证优化收益。',['MindStudio 实战精讲\n算子调试工具','MindStudio 实战精讲\n算子调优工具','GEMM 类\n算子调优']]]},
{id:'genai',name:'生成式 AI 与模型',route:'inference',desc:'从生成式 AI 的基础概念出发，理解模型训练、推理部署与结果评估，建立完整的大模型工程视角。',skills:['理解 Token 与文本生成','区分预训练、微调和推理','完成一次文本生成请求'],recommend:'文本生成推理课程',reason:'先理解提示词与推理参数，再用 MindIE 实验完成从环境到结果核验的闭环。',groups:[
['生成式 AI 基础','理解生成内容的方式、适用场景与能力边界。',['什么是生成式 AI','Prompt 与模型交互','传统 AI 与生成式 AI','从 PGC、UGC 到 AIGC']],
['大模型原理','认识模型如何学习、如何生成内容，以及输出如何受到参数影响。',['Token 与逐词预测','预训练与微调','Transformer 与注意力','文本生成参数']],
['模型训练','围绕数据、训练配置和评估组织模型开发。',['大语言模型训练','多模态大模型训练','数据处理与模型评估']],
['模型推理部署','把模型权重与环境配置连接成可调用、可验证的服务。',['MindIE 文本生成实验','推理服务部署','模型量化与压缩','推理性能调优']]]},
{id:'agent',name:'AI 应用与智能体',route:'agent',desc:'以真实任务为中心，将模型服务、知识检索、工具调用与应用评测组织成可运行的 AI 应用。',skills:['构建检索与生成链路','编排工具调用流程','建立可追溯的评测依据'],recommend:'RAG 应用开发',reason:'把知识切分、向量检索、上下文组织与回答验证连接起来，形成可评估的应用。',groups:[
['AscendCL 应用开发','理解应用与计算平台的连接方式，完成基础推理应用。',['运行时与资源管理','模型加载与执行','输入输出数据处理']],
['RAG 应用开发','让生成结果建立在可检索、可回溯的知识之上。',['知识切分与向量化','检索与重排序','上下文构造','回答评估与引用']],
['智能体工作流','组合模型决策、工具和状态，实现可控的任务执行。',['工具调用与参数','任务规划与编排','记忆与会话状态']],
['应用交付与评估','从效果、可靠性和部署体验检验应用是否完成目标。',['应用部署与接口','任务集与效果评估','可观测性与异常处理']]]},
{id:'deep',name:'深度学习',route:'training',desc:'以数据、网络结构、训练与评估为主线，建立面向昇腾平台的深度学习工程基础。',skills:['构建数据与训练流程','理解网络结构与优化','复现实验并分析指标'],recommend:'MindSpore 训练入门',reason:'从完整的小规模训练任务开始，依次认识数据、网络、损失函数与评估。',groups:[
['基础概念','为模型训练建立数学、优化与神经网络基础。',['张量与自动微分','损失函数与梯度下降','训练、验证与泛化']],
['MindSpore 框架','理解数据、网络与执行机制，完成基础训练流程。',['数据管道与预处理','网络构建与优化器','动态图与静态图']],
['典型网络','通过代表性结构认识不同任务的建模方式。',['卷积神经网络','序列建模','Transformer 基础']],
['训练与评估','将可复现的训练流程延伸到分布式、调优和交付。',['分布式训练','精度与性能分析','模型保存与部署']]]}
];
const source=window.CourseGraphUpdate;
if(source){const cann=domains.find(d=>d.id==='cann');cann.groups=source.MIDS.map(mid=>[mid.name,source.MID_DETAIL[mid.id].desc,mid.order.map(id=>source.LEAVES.find(n=>n.id===id).label.join('\n')),mid]);}
const sourceStatus=status=>status==='doing'?'learning':status;
const $=s=>document.querySelector(s),stage=$('#stage'),nodeLayer=$('#nodes'),edgeLayer=$('#edges'),ringLayer=$('#rings');
let domain=domains[0],nodes=[],selected=null,angle=0,pan={x:0,y:0},zoom=1,baseScale=1,animation=0,home=true;
const iconStyles=['original','glass','chip','knowledge','geometry','prism','luminous'];
let savedIconStyle='original';try{savedIconStyle=localStorage.getItem('ascend-graph-icon-style')||'original';}catch{}
let iconStyle=new URLSearchParams(location.search).get('iconStyle')||savedIconStyle;if(!iconStyles.includes(iconStyle))iconStyle='original';
const nodeIcon=node=>iconStyle==='original'?`assets/${node.type==='root'?'domain':node.type==='branch'?'branch':'course'}.svg`:`assets/node-styles/${iconStyle}/${node.type}-${node.status}.svg?v=gem7`;
function refreshIcons(){nodes.forEach(n=>{const button=nodeLayer.querySelector(`[data-node="${n.id}"]`);button.classList.toggle('custom-icon',iconStyle!=='original');button.querySelector('.node-symbol img').src=nodeIcon(n);});$('#domainShortcuts').querySelectorAll('img').forEach(image=>image.src=nodeIcon({type:'root',status:'todo'}));}
window.addEventListener('storage',event=>{if(event.key==='ascend-graph-icon-style'&&iconStyles.includes(event.newValue)){iconStyle=event.newValue;refreshIcons();}});
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const route=()=>`../../course-preview.html?course=${domain.route}`;
function coordinates(n,a=angle){return {x:n.x*Math.cos(a)-n.y*Math.sin(a),y:n.x*Math.sin(a)+n.y*Math.cos(a)};}
function dimensions(){return {cx:stage.clientWidth/2,cy:stage.clientHeight*.5,scale:baseScale*zoom};}
function setDomain(id,all=false){cancelAnimationFrame(animation);domain=domains.find(d=>d.id===id)||domains[0];nodes=[{id:domain.id,title:domain.name,type:'root',status:'learning',x:0,y:0,parent:null,desc:domain.desc}];const courseTotal=domain.groups.reduce((sum,g)=>sum+g[2].length,0),step=Math.PI*2/courseTotal,start=-Math.PI/2-(domain.groups[0][2].length-1)/2*step;let courseOffset=0;domain.groups.forEach((g,i)=>{const a=start+(courseOffset+(g[2].length-1)/2)*step;const branch={id:g[3]?.id||`${domain.id}-${i}`,title:g[0],desc:g[1],type:'branch',status:g[3]?sourceStatus(g[3].status):['learning','learning','learning','done','todo'][i],x:140*Math.cos(a),y:140*Math.sin(a),parent:domain.id,group:i};nodes.push(branch);g[2].forEach((title,j)=>{const b=start+(courseOffset+j)*step;nodes.push({id:g[3]?.order[j]||`${branch.id}-${j}`,title,type:'course',status:g[3]?sourceStatus(source.LEAVES.find(n=>n.id===g[3].order[j]).status):['done','learning','todo'][(i+j)%3],x:332*Math.cos(b),y:332*Math.sin(b),parent:branch.id,desc:`${g[1]} 本课聚焦${title.replace(/\n/g,'，')}，结合概念理解与动手练习完成学习。`,group:i,order:j});});courseOffset+=g[2].length;});
if(domain.id==='cann'&&source)nodes.forEach(n=>{const course=source.COURSE[n.id];n.keywords=[n.title,source.MIDS.find(m=>m.id===n.id)?.keywords||'',course?.title||'',...(course?.chapters||[]).flatMap(c=>[c[1],...c[2].map(l=>l[1])])].join(' ');});
selected=nodes[0];angle=0;pan={x:0,y:0};zoom=1;home=true;
$('#modules').innerHTML=[{id:'all',name:'全部模块'},...domains].map(d=>`<button data-domain="${d.id}" aria-pressed="${all?d.id==='all':d.id===domain.id}">${d.name}</button>`).join('');
$('#domainShortcuts').innerHTML=domains.filter(d=>d.id!==domain.id).map(d=>`<button data-domain="${d.id}"><img src="assets/domain.svg" alt="">${d.name}</button>`).join('');
nodeLayer.innerHTML=nodes.map(n=>`<button class="graph-node ${n.type} ${n.status} ${iconStyle!=='original'?'custom-icon':''}" data-node="${n.id}" aria-label="${esc(n.title.replace(/\n/g,' '))}" aria-pressed="false"><span class="node-symbol"><i class="node-ripple" aria-hidden="true"></i><i class="node-ripple" aria-hidden="true"></i><i class="node-ripple" aria-hidden="true"></i><img src="${nodeIcon(n)}" alt=""></span><span class="node-label">${esc(n.title)}</span></button>`).join('');
edgeLayer.innerHTML=nodes.filter(n=>n.parent).map(n=>`<path data-edge="${n.id}"/>`).join('');
ringLayer.innerHTML='<circle data-radius="140"/><circle data-radius="332"/>';
refreshIcons();resize();updateSelection();renderDetail();$('#breadcrumb').textContent=`全部模块 / ${domain.name}`;
}
function resize(){baseScale=Math.max(.45,Math.min(stage.clientWidth/840,stage.clientHeight/870,1.15));if(!home){const c=coordinates(selected);pan={x:-c.x*baseScale*zoom,y:-c.y*baseScale*zoom};}draw();}
function draw(){const {cx,cy,scale}=dimensions();const points=new Map();nodes.forEach(n=>{const p=coordinates(n),x=cx+pan.x+p.x*scale,y=cy+pan.y+p.y*scale;points.set(n.id,{x,y});const el=nodeLayer.querySelector(`[data-node="${n.id}"]`);const r=n.type==='root'?46:n.type==='branch'?33:28;el.style.transform=`translate(${x-72}px,${y-r}px)`;});nodes.filter(n=>n.parent).forEach(n=>{const p=points.get(n.parent),q=points.get(n.id);const path=edgeLayer.querySelector(`[data-edge="${n.id}"]`);path.setAttribute('d',`M${p.x},${p.y} Q${(p.x+q.x)/2+12},${(p.y+q.y)/2-8} ${q.x},${q.y}`);});ringLayer.querySelectorAll('circle').forEach(c=>{c.setAttribute('cx',cx+pan.x);c.setAttribute('cy',cy+pan.y);c.setAttribute('r',Number(c.dataset.radius)*scale);});$('#zoom').textContent=`${Math.round(zoom*100)}%`;}
function updateSelection(){const related=new Set([selected.id,...nodes.filter(n=>n.parent===selected.id).map(n=>n.id)]);let cursor=selected;while(cursor?.parent){related.add(cursor.parent);cursor=nodes.find(n=>n.id===cursor.parent);}nodes.forEach(n=>{const e=nodeLayer.querySelector(`[data-node="${n.id}"]`);e.classList.toggle('selected',!home&&n.id===selected.id);e.classList.toggle('is-breathing',n.id===selected.id);e.classList.toggle('dimmed',!home&&!related.has(n.id));e.setAttribute('aria-pressed',String(n.id===selected.id));});nodes.filter(n=>n.parent).forEach(n=>{const active=!home&&related.has(n.id)&&related.has(n.parent);const e=edgeLayer.querySelector(`[data-edge="${n.id}"]`);e.classList.toggle('active',active);e.style.opacity=home||active?'1':'.25';});}

function move(targetAngle,targetPan){cancelAnimationFrame(animation);const start=performance.now(),fromAngle=angle,fromPan={...pan};const duration=reduced()?0:950;function frame(now){const t=duration?Math.min(1,(now-start)/duration):1,e=1-Math.pow(1-t,4);angle=fromAngle+(targetAngle-fromAngle)*e;pan={x:fromPan.x+(targetPan.x-fromPan.x)*e,y:fromPan.y+(targetPan.y-fromPan.y)*e};draw();if(t<1)animation=requestAnimationFrame(frame);else $('#instruction').textContent=home?'点击节点，旋转至画面中央':'已聚焦 · 可继续点击关联节点';}animation=requestAnimationFrame(frame);}
function turnNodeIcon(node){
  if(reduced()||!['root','branch'].includes(node.type))return;
  const image=nodeLayer.querySelector(`[data-node="${node.id}"] .node-symbol img`);
  if(!image)return;
  image.getAnimations().forEach(animation=>animation.cancel());
  image.animate([
    {transform:'perspective(240px) rotateY(0deg) scale(1)'},
    {transform:'perspective(240px) rotateY(180deg) scale(1.08)',offset:.5},
    {transform:'perspective(240px) rotateY(360deg) scale(1)'}
  ],{duration:850,easing:'cubic-bezier(.22,.7,.22,1)'});
}
function select(id){const n=nodes.find(n=>n.id===id);if(!n)return;turnNodeIcon(n);selected=n;home=false;const targetAngle=n.type==='root'?angle:angle+wrap(-Math.PI/2-Math.atan2(n.y,n.x)-angle);const p=coordinates(n,targetAngle),scale=dimensions().scale;updateSelection();renderDetail();move(targetAngle,{x:-p.x*scale,y:-p.y*scale});$('#announcement').textContent=`已选择${n.title.replace(/\n/g,' ')}，正在旋转聚焦`;$('#breadcrumb').textContent=`${domain.name} / ${n.title.replace(/\n/g,' ')}`;}
function reset(){selected=nodes[0];home=true;updateSelection();renderDetail();move(angle+wrap(-angle),{x:0,y:0});$('#breadcrumb').textContent=`全部模块 / ${domain.name}`;}
function renderDetail(){if(domain.id==='cann'&&source){renderSourceDetail();renderEvidence();return;}const courseNodes=nodes.filter(n=>n.type==='course'),counts=['done','learning','todo'].map(s=>courseNodes.filter(n=>n.status===s).length),progress=Math.round((counts[0]+counts[1]*.5)/courseNodes.length*100);const a=progress/100*Math.PI,arc=`M8 70 A58 58 0 0 1 ${66-58*Math.cos(a)} ${70-58*Math.sin(a)}`;
const overview=`<div class="progress-overview"><div class="gauge"><svg viewBox="0 0 132 80"><path d="M8 70 A58 58 0 0 1 124 70" stroke="#f0f1f4"/><path d="${arc}" stroke="#2776f9"/></svg><strong>${progress}<small style="position:static;font-size:13px;color:inherit">%</small></strong><small>总体进度</small></div><div class="counts">${counts.map((n,i)=>`<div><span>${['已掌握','进行中','未学习'][i]}</span><b>${n}<span> 门</span></b></div>`).join('')}</div></div>`;
$('#panelTitle').textContent=selected.type==='course'?selected.title.replace(/\n/g,' '):'课程掌握状态图谱';$('#learn').href=route();$('#learn').innerHTML=selected.type==='course'?'查看课程详情 <span>↗</span>':'开始课程学习 <span>↗</span>';
if(selected.type!=='course'){const group=selected.type==='branch'?domain.groups[selected.group]:null;const skills=group?group[2].slice(0,3).map(x=>x.replace(/\n/g,' ')):domain.skills;$('#detail').innerHTML=overview+`<div class="recommend"><div><b>✦ 智能推荐学习</b><small>下一步</small></div><h4>${esc(group?group[2][0].replace(/\n/g,' '):domain.recommend)}</h4><p>${esc(group?group[1]:domain.reason)}</p></div><h3>${esc(group?group[0]:domain.name)}</h3><p>${esc(selected.desc)}</p><span class="section-label">关键能力与学习重点</span><ul class="skills">${skills.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><span class="section-label">推荐关联课程 / 实践</span>${(group?group[2].slice(0,2):[domain.recommend]).map(x=>`<a class="resource" href="${route()}"><span>${esc(x.replace(/\n/g,' '))}</span><span>›</span></a>`).join('')}`;}else{const cann=domain.id==='cann'&&selected.group===0&&selected.order===0;const theory=cann?['材料：从人工智能到算子','昇腾硬件架构介绍','算子开发的问题与挑战','Host 与 Device','核函数','完整核函数泛讲']:domain.id==='genai'?['核心概念与任务目标','关键流程与参数理解','典型应用及能力边界']:['任务目标与基础概念','核心机制与开发流程','示例解析与验证方法'];const practice=cann?['环境部署概述','在 CPU 上部署开发','在香橙派上部署开发','在华为云 ModelArts 上部署开发']:['准备实验环境与数据','完成核心开发步骤','运行并检查结果'];$('#detail').innerHTML=`<div class="node-meta"><span>课程节点</span><b>${{'done':'已掌握','learning':'进行中','todo':'未学习'}[selected.status]}</b></div><p>${esc(selected.desc)}</p><span class="section-label">课程内容结构</span>${[["理论篇",cann?'什么是 Ascend C 算子':'理解核心原理',theory],["实践篇",cann?'算子开发环境搭建':'从准备到实践验证',practice],["能力验证",'检验所学，完成结果核验',['检查输出与预期结果','保存本次学习成果']]].map(([label,title,items])=>`<section class="chapter"><small>${label}</small><h4>${title}</h4><ol>${items.map(x=>`<li>${x}</li>`).join('')}</ol></section>`).join('')}`;}
$('#detail').scrollTop=0;}
function renderSourceDetail(){
  const isCourse=selected.type==='course',isBranch=selected.type==='branch';
  const detail=isBranch?source.MID_DETAIL[selected.id]:source.OVERVIEW;
  $('#panelTitle').textContent=isCourse?source.COURSE[selected.id].title:'课程掌握状态图谱';
  const learn=$('#learn');learn.href=route();learn.onclick=null;learn.removeAttribute('data-target-node');
  const resource=item=>`<button class="resource" data-target-node="${esc(item.target)}"><span>${esc(item.name)}</span><span>›</span></button>`;
  const tag=key=>{const t=source.TAGS[key];return t?`<small class="source-tag ${esc(t.cls)}">${esc(t.text)}</small>`:'';};
  const miniIcon=type=>type==='video'?'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6"/><path d="m6.5 5.5 4 2.5-4 2.5Z"/></svg>':type==='cert'?'<svg viewBox="0 0 16 16"><path d="M5 2h6M6 2v4l-4 7h12l-4-7V2M4 10h8"/></svg>':'<svg viewBox="0 0 16 16"><path d="M4 1.5h6l3 3v10H3v-13ZM10 1.5v3h3M5 8h6M5 11h4"/></svg>';
  if(isCourse){
    const course=source.COURSE[selected.id];const lessonCount=course.chapters.reduce((sum,c)=>sum+c[2].length,0);const complete=course.lessons?.[0]??Math.round(lessonCount*course.progress/100),total=course.lessons?.[1]??lessonCount;
    const chapters=course.chapters.map(([label,title,lessons])=>`<section class="chapter"><small>${esc(label)}</small><h4>${esc(title)}</h4><ol class="source-lessons">${lessons.map(([type,text],i)=>`<li><span class="lesson-type">${miniIcon(type)}</span><span>${i+1}. ${esc(text)}</span></li>`).join('')}</ol></section>`).join('');
    $('#detail').innerHTML=`<div class="source-metrics">${[['课程评分',course.rating,'分'],['学习人数',course.learners,'人'],['学习时长',course.minutes,'min'],['难度等级',course.level,'']].map(([label,value,unit])=>`<div><small>${label}</small><strong>${esc(value)} <span>${unit}</span></strong></div>`).join('')}</div><div class="source-progress-heading"><span>学习进度 ${course.progress}%</span><small>已学 ${complete} / ${total} 课时</small></div><div class="source-progress" role="progressbar" aria-label="课程学习进度" aria-valuenow="${course.progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${course.progress}%"></i></div>${chapters}`;
    learn.innerHTML=course.progress>=90?'查看课程认证 <span>↗</span>':'继续课程学习 <span>↗</span>';
  }else{
    const group=source.MIDS.find(n=>n.id===selected.id);const mid=group?source.MID_DETAIL[group.id]:null;const focus=mid?{title:group.name,tag:mid.tag,desc:mid.desc,checks:mid.checks,related:mid.related}:source.OVERVIEW.focus;
    const counts=group?group.order.reduce((acc,id)=>{acc[['done','doing','todo'].indexOf(source.LEAVES.find(n=>n.id===id).status)]++;return acc;},[0,0,0]):source.OVERVIEW.counts;
    const progress=detail.percent;const a=progress/100*Math.PI,arc=`M8 70 A58 58 0 0 1 ${66-58*Math.cos(a)} ${70-58*Math.sin(a)}`;const rec=detail.rec;
    $('#detail').innerHTML=`<div class="progress-overview"><div class="gauge"><svg viewBox="0 0 132 80"><path d="M8 70 A58 58 0 0 1 124 70" stroke="#f0f1f4"/><path d="${arc}" stroke="#2776f9"/></svg><strong>${progress}<small style="position:static;font-size:13px;color:inherit">%</small></strong><small>${group?'方向进度':'总体进度'}</small></div><div class="counts">${counts.map((n,i)=>`<div><span>${['已掌握','进行中','未学习'][i]}</span><b>${n}<span> 门</span></b></div>`).join('')}</div></div><button class="recommend source-recommend" data-target-node="${esc(rec.target)}"><div><b>✦ 智能推荐学习</b>${tag(rec.tag)}</div><h4>${esc(rec.title)}</h4><p>${esc(rec.desc)}</p></button><div class="source-focus-heading"><h3>${esc(focus.title)}</h3>${tag(focus.tag)}</div><p>${esc(focus.desc)}</p><span class="section-label">常见考查能力 / 考核点</span><ul class="skills">${focus.checks.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><span class="section-label">推荐关联课程 / 实践项目</span>${focus.related.map(resource).join('')}`;
    learn.innerHTML='开始课程学习 <span>↗</span>';learn.href='#';learn.dataset.targetNode=group?(group.order.find(id=>source.LEAVES.find(n=>n.id===id).status!=='done')||group.order[0]):rec.target;learn.onclick=e=>e.preventDefault();
  }
  $('.demo-note').textContent='评分、进度与章节内容沿用最新原型示例';$('#detail').scrollTop=0;
}
function renderEvidence(){
  if(!['asc','acIntro'].includes(selected.id))return;
  const requested=new URLSearchParams(location.search).get('evidence');
  const records=[
    {id:'quiz',type:'测验',title:'入门测验 · 核函数执行位置',status:'第 4 题答错',fact:'题目询问核函数在哪一侧执行。示例作答选择 Host，参考答案为 Device。',meaning:'该次作答反映 Host / Device 职责理解有误，建议先复习主机侧调度与设备侧计算的分工。',action:'复习课程概念',href:'../../course-preview.html?course=operator'},
    {id:'lab',type:'IDE 实验',title:'Vector Add · 核函数调用',status:'第 2 次提交编译失败',fact:'示例编译记录提示核函数调用参数类型不匹配：调用处传入的参数类型与函数声明不一致。',meaning:'接口声明与调用参数核对存在遗漏，需练习按声明逐项检查参数类型、顺序及含义。',action:'进入 IDE 修正参数',href:'../../learn.html?course=operator&mode=ide'},
    {id:'example',type:'代码示例',title:'Add 示例改写 · 尾块处理',status:'输出对比失败',fact:'示例将输入长度改为 1000，程序运行结束，但末尾元素与参考结果不一致；示例代码仍按完整分块处理尾块。',meaning:'该次改写遗漏尾块有效长度检查，需补练非整块输入的边界处理，并重新比对全部输出。',action:'进入 IDE 复验尾块',href:'../../learn.html?course=operator&mode=ide'}
  ];
  const section=document.createElement('section');section.className='ability-evidence';
  section.innerHTML=`<a class="evidence-back" href="../../?companion=open">← 返回学习助手</a><div class="evidence-title"><h3>能力判断依据</h3><small>示例数据</small></div><div class="evidence-conclusion"><b>待补强 · 算子独立开发</b><p>3 条演示错误记录关联概念理解、接口调用和边界处理。</p></div>${records.map(r=>`<details id="evidence-${r.id}" ${requested==='all'||requested===r.id?'open':''}><summary><img class="evidence-category-icon" src="../../assets/images/ability-evidence-${r.id}.svg" alt=""><span><small>${r.type} · ${r.status}</small><strong>${r.title}</strong></span></summary><dl><dt>记录事实</dt><dd>${r.fact}</dd><dt>判断依据</dt><dd>${r.meaning}</dd></dl><a href="${r.href}">${r.action} →</a></details>`).join('')}<p class="evidence-footnote">以上题目、提交与运行结果均为演示编造，用于说明判断过程。单次错误仅提示补练方向，需复验后更新能力判断。</p>`;
  $('#detail').prepend(section);
  $('.demo-note').textContent='能力依据为交互示例，尚未接入真实学习记录';
}
function zoomBy(factor){zoom=Math.max(.55,Math.min(1.8,zoom*factor));if(!home){const p=coordinates(selected);pan={x:-p.x*baseScale*zoom,y:-p.y*baseScale*zoom};}draw();}
document.addEventListener('click',e=>{const node=e.target.closest('[data-node],[data-target-node]');if(node){if(node.hasAttribute('data-target-node'))e.preventDefault();select(node.dataset.node||node.dataset.targetNode);return;}const module=e.target.closest('[data-domain]');if(module){setDomain(module.dataset.domain==='all'?'cann':module.dataset.domain,module.dataset.domain==='all');$('#search').value='';$('#results').hidden=true;return;}const action=e.target.closest('[data-action]')?.dataset.action;if(action==='in')zoomBy(1.12);if(action==='out')zoomBy(1/1.12);if(action==='reset')reset();if(action==='collapse'){document.body.classList.toggle('panel-collapsed');$('#expand').hidden=!document.body.classList.contains('panel-collapsed');requestAnimationFrame(resize);}});
$('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase(),results=$('#results');results.hidden=!q;if(!q)return;const matches=nodes.filter(n=>(n.keywords||n.title).toLowerCase().replace(/\n/g,' ').includes(q));results.innerHTML=matches.length?matches.slice(0,8).map(n=>`<button data-node="${n.id}">${esc(n.title.replace(/\n/g,' '))}<small>${n.type==='course'?'课程':n.type==='branch'?'知识分区':'领域'}</small></button>`).join(''):'<p>当前领域没有匹配节点</p>';});$('#results').addEventListener('click',()=>$('#results').hidden=true);$('#search').addEventListener('keydown',e=>{if(e.key==='Escape')$('#results').hidden=true;if(e.key==='Enter')$('#results button')?.click();});document.addEventListener('pointerdown',e=>{if(!e.target.closest('.search'))$('#results').hidden=true;});
let drag=null;stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;cancelAnimationFrame(animation);drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};stage.setPointerCapture(e.pointerId);});stage.addEventListener('pointermove',e=>{if(!drag)return;pan={x:drag.px+e.clientX-drag.x,y:drag.py+e.clientY-drag.y};draw();});stage.addEventListener('pointerup',()=>drag=null);stage.addEventListener('pointercancel',()=>drag=null);stage.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY<0?1.05:1/1.05);},{passive:false});stage.addEventListener('dblclick',e=>{if(!e.target.closest('button'))reset();});stage.addEventListener('keydown',e=>{if(e.target!==stage)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const index=nodes.indexOf(selected);select(nodes[(index+(e.key==='ArrowRight'?1:-1)+nodes.length)%nodes.length].id);}if(e.key==='Escape')reset();});new ResizeObserver(resize).observe(stage);setDomain('cann',true);const initial=new URLSearchParams(location.search).get('select');if(initial&&nodes.some(n=>n.id===initial))select(initial);
})();
