const courses = {
  training: {
    title: '昇腾算力与 MindSpore 框架：大语言模型开发与深度调优全栈指南',
    summary: '从昇腾计算栈与 MindSpore 机制出发，完成大模型分布式训练、适配、微调、诊断与深度调优。',
    previewTitle: '完成一次可验证的分布式训练',
    outcomeTitle: '独立完成一次可验证的分布式训练',
    intro: '沿着“理解计算栈—搭建训练工程—启动规模化训练—完成模型适配—诊断并优化”的链路，逐步完成可复现的大语言模型训练任务。',
    meta: ['10 单元', '50 课节', '约 20 小时', '适合：有 Python 与深度学习基础'],
    outcome: '保存训练脚本、指标对比与异常诊断记录，沉淀为可复用的能力证明。',
    stages: [
      {title:'建立训练基线',unitRange:'单元 1–2',reason:'先理解昇腾计算栈与 MindSpore 的运行方式，再建立后续训练可比较的共同基线。',units:[
        {number:1,title:'昇腾计算架构与 CANN 软件栈深度解构',description:'看懂训练任务如何从框架下发到 NPU，并明确各层的职责边界。',lessons:[['课程','昇腾 NPU 与 Da Vinci 计算架构','22 分钟'],['课程','CANN 软件栈与训练任务执行链','24 分钟'],['实践','追踪一次训练任务的下发路径','32 分钟'],['课程','片上内存、数据搬运与算力单元','26 分钟'],['测验','架构与软件栈理解测验','12 分钟']]},
        {number:2,title:'MindSpore 核心机制：动静统一与图模式切换',description:'理解网络、计算图与自动微分的关系，建立可复现的单卡运行基线。',lessons:[['课程','动态图、静态图与动静统一','24 分钟'],['课程','Cell、计算图与执行生命周期','26 分钟'],['实践','把动态图训练脚本切换为图模式','36 分钟'],['课程','自动微分与参数更新链路','23 分钟'],['测验','MindSpore 运行机制测验','12 分钟']]}
      ]},
      {title:'搭建训练工程',unitRange:'单元 3–4',reason:'先用 MindFormers 组织可维护的训练配置，再为模型规模选择匹配的并行组合。',units:[
        {number:3,title:'MindFormers 生态：模块化配置与 YAML 控制流',description:'用统一配置组织模型、数据、训练器与运行环境。',lessons:[['课程','MindFormers 组件与训练入口','22 分钟'],['课程','YAML 配置的继承与覆盖规则','24 分钟'],['实践','搭建可复用的大模型训练配置','38 分钟'],['课程','Tokenizer、数据集与 Checkpoint 装配','26 分钟'],['测验','MindFormers 工程配置测验','13 分钟']]},
        {number:4,title:'分布式并行策略：从 DP 到混合并行',description:'理解数据、张量、流水线与序列并行的适用边界。',lessons:[['课程','数据并行与梯度同步','25 分钟'],['课程','张量并行、流水线并行与序列并行','30 分钟'],['实践','为 7B 模型计算并行切分方案','40 分钟'],['课程','混合并行配置与通信代价','28 分钟'],['测验','并行策略选择测验','14 分钟']]}
      ]},
      {title:'启动规模化训练',unitRange:'单元 5–6',reason:'先跑通 MindSpeed-LLM 多卡启动，再用稳定的数据流水线持续供给训练任务。',units:[
        {number:5,title:'MindSpeed-LLM 与大规模分布式启动实战',description:'完成多机多卡参数配置、集合通信初始化与首轮训练启动。',lessons:[['课程','MindSpeed-LLM 工程结构与启动器','24 分钟'],['课程','Rank Table、通信域与启动参数','28 分钟'],['实践','启动双机八卡训练任务','46 分钟'],['实践','从 HCCL 日志确认设备协同','34 分钟'],['测验','分布式启动流程测验','13 分钟']]},
        {number:6,title:'LLM 数据工程：MindRecord 与二进制索引格式',description:'把原始语料转成可切分、可复现并能持续供给训练的数据集。',lessons:[['课程','大模型语料处理流水线','24 分钟'],['课程','MindRecord 与二进制索引格式','27 分钟'],['实践','转换并校验一份训练语料','42 分钟'],['课程','数据分片、打乱与流式读取','26 分钟'],['测验','训练数据工程测验','13 分钟']]}
      ]},
      {title:'完成模型适配与微调',unitRange:'单元 7–8',reason:'先完成异构框架权重对齐，再选择全量微调或 LoRA 获得目标任务能力。',units:[
        {number:7,title:'异构算力适配：权重转换、精度对齐与校验',description:'把已有模型可靠迁移到昇腾环境，并留下精度一致性的证据。',lessons:[['课程','异构迁移中的结构与算子差异','25 分钟'],['课程','权重映射、切分与合并规则','28 分钟'],['实践','转换并加载一份模型权重','44 分钟'],['课程','Logits、Loss 与精度对齐方法','27 分钟'],['测验','异构适配与校验测验','14 分钟']]},
        {number:8,title:'大模型微调实战：从 SFT 到高效 LoRA 适配',description:'围绕目标数据集完成微调配置、运行、评估与结果保存。',lessons:[['课程','SFT 数据组织与训练目标','24 分钟'],['课程','LoRA 原理与关键超参数','26 分钟'],['实践','配置一组 LoRA 微调任务','36 分钟'],['实践','运行微调并比较基础模型结果','45 分钟'],['测验','SFT 与 LoRA 方案测验','14 分钟']]}
      ]},
      {title:'诊断并优化训练',unitRange:'单元 9–10',reason:'先用日志和指标定位故障与收敛问题，再结合 Profiling 提升 NPU 利用率。',units:[
        {number:9,title:'工程诊断：分布式训练故障排查与收敛优化',description:'从启动、通信、数值和收敛四层定位训练失败的真正原因。',lessons:[['课程','分布式训练故障分层诊断法','25 分钟'],['课程','Loss 异常、溢出与梯度问题','28 分钟'],['实践','定位一次 HCCL 初始化失败','42 分钟'],['课程','收敛曲线与超参数联合分析','27 分钟'],['测验','训练故障诊断测验','14 分钟']]},
        {number:10,title:'深度调优：NPU 性能分析与硬件利用率提升',description:'用 Profiling 数据定位空闲、等待与通信瓶颈，完成可验证的性能优化。',lessons:[['课程','吞吐、时延、显存与利用率指标','24 分钟'],['课程','MindSpore Profiler 与时间线分析','28 分钟'],['实践','读取并标注一份性能时间线','38 分钟'],['实践','优化计算通信重叠与数据供给','46 分钟'],['测验','性能调优与课程结业测验','16 分钟']]}
      ]}
    ],
    peers:[['NPU_Leo','搭建训练工程',35,'male'],['林深见鹿','启动规模化训练',60,'female-left'],['KernelCat','诊断并优化训练',78,'female-right']],
    peerTotal:'1000+',
    proofIntro:'已在 Ascend 910B、MindSpore 2.4 环境复现双卡训练流程。',
    proof:[['18','个真实复现案例','▤'],['12','项关键指标已核验','▥']],
    proofVersion:'适用 MindSpore 2.4 · 最近验证 2026.09'
  },
  operator: {
    title:'Ascend C 算子开发', summary:'完成从任务分析、Kernel 与 Tiling 实现，到工程部署和性能验收的完整链路。', previewTitle:'完成一次可运行的自定义算子开发', intro:'依据官方工程化流程，从输入输出分析开始，逐步完成 Kernel、Host 侧 Tiling、编译部署、单算子调用与入图验证。', meta:['9 单元','约 13 小时','4 个实践','适合：有 C/C++ 基础'], outcome:'提交可运行的自定义算子、正确性测试与性能对比，形成可复用的工程记录。',
    stages:[
      {title:'明确算子边界',unitRange:'单元 1–2',reason:'先确认输入输出、数据类型和计算图位置，避免在 Kernel 实现后反复修改接口。',units:[['课程','单元 1：算子任务分析与规格定义','28 分钟','梳理输入输出、张量形状与数据类型，明确计算规则和验收条件。'],['课程','单元 2：Ascend C 编程模型与流水任务','36 分钟','认识 Host 与 Device 分工，理解搬运、计算与同步任务的协作方式。']]},
      {title:'完成 Kernel 实现',unitRange:'单元 3–4',reason:'先掌握 CopyIn、Compute、CopyOut 的职责，再完成可运行的矢量算子。',units:[['实践','单元 3：Add 矢量算子 Kernel','48 分钟','实现 CopyIn、Compute 与 CopyOut，完成输入相加和结果写回。'],['课程','单元 4：Queue、Pipe 与 Double Buffer','35 分钟','管理张量的申请、入队、出队与释放，通过双缓冲协调搬运和计算。']]},
      {title:'适配动态输入',unitRange:'单元 5–6',reason:'Local Memory 无法容纳全部数据，需要由 Host 侧 Tiling 指导多核与分块计算。',units:[['课程','单元 5：Host 侧 Tiling 与 TilingData','38 分钟','根据输入规模确定分核与分块参数，通过 TilingData 传递切分方案。'],['实践','单元 6：多核与尾块切分','52 分钟','为多个 AI Core 分配数据块，处理尾部元素并检查越界。']]},
      {title:'工程化与入图',unitRange:'单元 7–8',reason:'完成编译部署和单算子验证后，再接入图执行流程并定位工程问题。',units:[['实践','单元 7：工程创建、编译与单算子调用','46 分钟','搭建算子工程、编译部署并执行单算子测试，对照参考结果验证输出。'],['课程','单元 8：算子入图与框架调用','32 分钟','将自定义算子接入计算图与框架调用流程，检查接口、参数和运行结果。']]},
      {title:'性能验收',unitRange:'单元 9',reason:'正确性通过后，用 Profiling 结果验证数据搬运、并行切分与吞吐收益。',units:[['实践','单元 9：自定义算子性能优化挑战','60 分钟','采集 Profiling 数据，定位性能瓶颈，对比优化前后的正确性和性能。']]}
    ],
    peers:[['NPU_Leo','完成 Kernel 实现',35,'male'],['林深见鹿','适配动态输入',60,'female-left'],['KernelCat','工程化与入图',78,'female-right']],peerTotal:'860+',proofIntro:'已在 CANN 8.0.RC3、Ascend 910B 环境复现 Kernel、Tiling、编译与单算子调用流程。',proof:[['16','个真实复现案例','▤'],['10','项关键指标已核验','▥']],proofVersion:'适用 CANN 8.0.RC3 · 最近验证 2026.09'
  },
  inference:{
    title:'文本生成推理课程',
    summary:'从生成式 AI 基础出发，认识昇腾软硬件平台，并在 MindIE 中完成文本生成推理实验。',
    previewTitle:'完成一次文本生成推理实验',
    intro:'先理解生成式 AI 与昇腾平台，再通过 MindIE 文本生成实验完成推理快速入门。',
    meta:['2 章节','9 小节','约 4 小时','适合：希望入门模型推理的开发者'],
    outcome:'沿预训练、微调、模型适配内容学习，实践了解数据处理、权重转换、训练和评估等操作。',
    stages:[
      {title:'推理基础',unitRange:'章节 1',reason:'了解生成式 AI、昇腾平台及典型应用，为文本生成推理实验建立基础。',units:[
        {number:1,title:'生成式AI基础知识',description:'从基本概念到昇腾平台应用，建立生成式 AI 的整体认识。',lessons:[['课程','生成式AI概述','20 分钟'],['课程','昇腾AI基础软硬件平台','20 分钟'],['课程','生成式AI在昇腾平台上的应用案例','20 分钟'],['课程','生成式AI展望','15 分钟']]},
        {number:2,title:'大模型与文本生成原理',description:'理解大模型如何生成文本，认识提示词与推理参数，为 MindIE 文本生成实验做好准备。',lessons:[['课程','大模型如何生成文本：Token 与逐词预测','15 分钟'],['课程','从预训练、微调到推理：理解模型的学习与使用','20 分钟'],['课程','提示词基础：任务、上下文与输出要求','15 分钟'],['课程','文本生成参数：输出长度、温度与采样','15 分钟']]}
      ]},
      {title:'基于MindIE的生成式AI入门',unitRange:'章节 2',reason:'通过文本生成推理快速入门，完成一次 MindIE 实验。',units:[
        {number:1,title:'文本生成推理快速入门',description:'在实验环境中依次完成准备、推理请求与结果查看。',lessons:[['实践','文本生成实验','90 分钟']]}
      ]}
    ],
    peers:[['NPU_Leo','推理基础',0,'male'],['林深见鹿','文本生成实验',0,'female-left'],['KernelCat','文本生成实验',0,'female-right']],
    peerTotal:'730+',proofIntro:'MindIE 文本生成实验提供示例环境和逐步操作。',proof:[['1','项推理实验','▤'],['2','个学习章节','▥']],proofVersion:'MindIE 实验 · 学习示例'
  },
  agent:{
    title:'RAG 智能体应用开发',summary:'完成从知识库构建、工具调用到应用评估纠错的完整链路。',previewTitle:'完成一个可评估的 RAG 智能体应用',intro:'先区分检索、生成和工具调用，再搭建可评估、可纠错的应用工作流。',meta:['6 单元','约 8 小时','1 个项目','适合：有 Python 基础'],outcome:'构建可检索、可调用工具并能够评估纠错的 RAG 应用。',
    stages:[{title:'明确系统边界',unitRange:'单元 1',reason:'先确认检索和生成的职责，才能准备合适的数据。',units:[['课程','单元 1：RAG 应用全景','24 分钟']]},{title:'建立知识库',unitRange:'单元 2–3',reason:'召回内容可靠后，生成回答才有依据。',units:[['课程','单元 2：知识库构建与检索','36 分钟'],['实践','单元 3：召回效果评估','40 分钟']]},{title:'编排工作流',unitRange:'单元 4–5',reason:'工作流运行后，再系统评估工具调用和回答质量。',units:[['课程','单元 4：提示词与工具调用','32 分钟'],['测验','单元 5：应用评估','20 分钟']]},{title:'评估与交付',unitRange:'单元 6',reason:'达到评估标准后，整理并交付可维护的应用。',units:[['实践','单元 6：RAG 应用项目','50 分钟']]}],
    peers:[['NPU_Leo','建立知识库',35,'male'],['林深见鹿','编排工作流',60,'female-left'],['KernelCat','评估与交付',78,'female-right']],peerTotal:'680+',proofIntro:'关键检索与工具调用示例经过运行验证，并标注适用框架版本。',proof:[['13','个真实复现案例','▤'],['9','项关键指标已核验','▥']],proofVersion:'适用框架版本已标注 · 最近验证 2026.09'
  }
};

window.extendCourseCatalog?.(courses);
window.AscendCourseCatalog = courses;

if (document.getElementById('stageNav')) {
const requestedCourse = new URLSearchParams(location.search).get('course') || 'training';
const courseKey = window.CourseDetailRoute?.key || (requestedCourse === 'mindie' ? 'inference' : requestedCourse);
const course = courses[courseKey] || courses.training;
document.title = course.title + ' · 课程详情';
const startLink=document.querySelector('.start-button');
if(startLink)startLink.href=`learn.html?course=${encodeURIComponent(courseKey==='inference'?'mindie':courseKey)}&unit=1-1`;
if(courseKey==='inference'){
  document.body.classList.add('inference-course');
  document.querySelector('.custom-plan-card')?.remove();
  const progress=document.querySelector('.learning-progress-block');
  progress.querySelector('.progress-head strong span').textContent='0%';
  progress.querySelector('.progress-head>span').textContent='已学 0 / 9 课时';
  progress.querySelector('.progress-track').setAttribute('aria-valuenow','0');
}
const setText = (selector,value)=>document.querySelectorAll(selector).forEach(el=>el.textContent=value);
setText('[data-course-title]',course.title);
setText('[data-course-summary]',course.summary);
setText('[data-preview-title]',course.previewTitle);
setText('[data-outcome-title]',course.outcomeTitle||course.previewTitle);
setText('[data-unit-intro]',course.intro);
setText('[data-route-outcome]',course.outcome);
setText('[data-peer-total]',course.peerTotal);
setText('[data-proof-intro]',course.proofIntro);

const blueprint=window.CourseLessonBlueprints?.[courseKey];
if(blueprint){
 document.title=blueprint.title+' · 课程详情';
 const minutes=Math.round(blueprint.modules.flatMap(m=>m.lessons).reduce((sum,l)=>sum+l.durationSeconds,0)/60);
 const durationStat=[...document.querySelectorAll('.stat-item')].find(el=>el.querySelector(':scope>small')?.textContent==='学习时长');
 if(durationStat)durationStat.querySelector('strong').innerHTML=minutes+' <small>min</small>';
 const nextKey=({training:'deployment',deployment:'tuning',tuning:'agent',agent:'deployment'})[courseKey],next=window.CourseLessonBlueprints[nextKey];
 const recommendation=document.querySelector('.popular-course');
 if(recommendation&&next){recommendation.href='course-preview.html?course='+nextKey;recommendation.querySelector('strong').textContent=next.title;recommendation.querySelector(':scope>span').textContent=next.modules[0].description;recommendation.querySelector('.popular-metrics').textContent=next.modules.length+' 模块 · '+next.modules.flatMap(m=>m.lessons).length+' 学习环节';}
}
const escapeHtml = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const meta=document.querySelector('.preview-meta');
if(meta)meta.replaceChildren(...[`${course.stages.length} 课程模块`,...course.meta].map(value=>{const chip=document.createElement('span');chip.textContent=value;return chip;}));

const nav=document.querySelector('#stageNav');
const route=document.querySelector('#courseRoute');
const normalizeUnit=(raw,fallbackNumber)=>Array.isArray(raw)
  ? {number:fallbackNumber,title:raw[1].replace(/^单元\s*\d+[：:]\s*/,''),description:'',lessons:[raw]}
  : raw;
const kindIcon={课程:'⊙',实践:'▧',测验:'♙'};
const kindResource={课程:'视频课节',实践:'IDE 实践',测验:'章节测验',认证:'官方认证考试',微认证:'官方微认证考试'};
const lessonUrl=(id,kind)=>blueprint?window.courseLessonUrl(courseKey,id,kind):`learn.html?course=${encodeURIComponent(courseKey==='inference'?'mindie':courseKey)}&unit=${id}${kind==='实践'?'&mode=ide':''}`;
let lessonCount=0;
let unitCount=0;
let resourceItems=[];
const moduleRoman=['一','二','三','四','五','六','七','八'];
const timelineBookIcon='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 8.2c-3.9-2.7-8-2.9-12-2.4v17.5c4-.5 8.1-.3 12 2.4 3.9-2.7 8-2.9 12-2.4V5.8c-4-.5-8.1-.3-12 2.4Z"/><path d="M16 8.2v17.5M20 11.2h5M20 15h5M20 18.8h4"/></svg>';
const learningContentIcon='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/></svg>';
const practiceIcon='<img src="assets/images/course-detail/practice-line.svg" width="27" height="27" alt="">';
nav.innerHTML=course.stages.map((stage,index)=>{
  const selected=index===0;
  const previousUnits=course.stages.slice(0,index).reduce((count,item)=>count+item.units.length,0);
  const units=stage.units.map((raw,unitIndex)=>normalizeUnit(raw,previousUnits+unitIndex+1));
  unitCount+=units.length;
  const count=units.reduce((sum,unit)=>sum+unit.lessons.length,0);
  lessonCount+=count;
  const unitRows=units.map((unit,unitIndex)=>{
    const displayNumber=courseKey==='inference'?previousUnits+unitIndex+1:unit.number;
    const lessons=unit.lessons.map(([kind,title,duration,description,routeId],lessonIndex)=>{
      resourceItems.push({kind,title,duration,unit:unit.number});
      return `<li class="stage-unit lesson-row" data-kind="${escapeHtml(kind)}"><a class="lesson-link" href="${lessonUrl(routeId||`${unit.number}-${lessonIndex+1}`,kind)}"><span class="lesson-play" aria-hidden="true">${courseKey==='inference'?learningContentIcon:'⊙'}</span><span class="lesson-number">${courseKey==='inference'?`${displayNumber}.${lessonIndex+1}`:`${lessonIndex+1}.`}</span><span class="unit-title">${escapeHtml(description||title)}</span><span class="unit-duration">${escapeHtml(duration)}</span><span class="lesson-status" aria-hidden="true"></span></a></li>`;
    }).join('');
    const heading=units.length>1||courseKey==='inference'||document.documentElement.dataset.courseLayout==='reference'?`<div class="unit-card-head"><span class="unit-card-number">${displayNumber}</span><div><h4>${escapeHtml(unit.title)}</h4>${unit.description?`<p>${escapeHtml(unit.description)}</p>`:''}</div></div>`:'';
    return `<li class="unit-card" data-unit-number="${displayNumber}">${heading}<ol class="lesson-list" aria-label="单元 ${unit.number} 的课节">${lessons}</ol></li>`;
  }).join('');
  const kinds=units.flatMap(u=>u.lessons.map(l=>l[0])),onlyExams=kinds.every(k=>['测验','认证','微认证'].includes(k)),onlyPractice=kinds.every(k=>k==='实践');
  const phase=blueprint?(onlyExams?'考试与认证':onlyPractice?'IDE 实践':'课程学习'):index===0?'理论篇':'实践篇';
  const start=index===0?`<a class="module-start" href="learn.html?course=${encodeURIComponent(courseKey==='inference'?'mindie':courseKey)}&unit=${units[0]?.number||1}-1">从这开始学</a>`:'';
  return `<li class="module-item"><span class="timeline-node" aria-hidden="true">${courseKey==='inference'&&index===1?practiceIcon:timelineBookIcon}</span><article class="module-card"><div class="module-card-heading"><div class="module-heading-top"><span class="module-kicker">章节${moduleRoman[index]||index+1}：${phase}</span><div class="module-heading-actions"><span class="module-meta">${count}项学习内容</span><button type="button" class="module-toggle" data-stage-index="${index}" aria-controls="module-content-${index}" aria-expanded="true" aria-pressed="${selected}" ${selected?'aria-current="step"':''}>收起⌃</button></div></div><h3>${escapeHtml(stage.title)}</h3><div class="module-description-row"><p>${escapeHtml(stage.reason)}</p>${start}</div></div><div class="module-content" id="module-content-${index}"><ol class="module-units" aria-label="${escapeHtml(stage.title)}课程内容">${unitRows}</ol>${onlyExams&&kinds.some(k=>['认证','微认证'].includes(k))?'<p class="module-certificate">通过昇腾社区正式考试及身份审核后，由社区发放对应证书。</p>':''}</div></article></li>`;
}).join('');
const totalLessons=course.stages.reduce((sum,stage)=>sum+stage.units.reduce((inner,raw,index)=>inner+normalizeUnit(raw,index+1).lessons.length,0),0);
const curriculumTotal=document.querySelector('#curriculumTotal');
if(curriculumTotal)curriculumTotal.textContent=`${unitCount} 个单元 · ${totalLessons} 项学习内容`;
document.querySelector('#resourceCount').textContent=String(resourceItems.length);
setText('[data-route-outcome]',course.outcome);
const outcomeList=document.querySelector('#outcomeList');
outcomeList.innerHTML=(courseKey==='inference'?[{title:'了解什么是预训练、微调、模型。'},{title:'完成实践，了解数据处理、权重转换、训练和评估等操作。'}]:course.stages.slice(0,3)).map((stage,index)=>`<li><span aria-hidden="true">✓</span><span>${escapeHtml(courseKey==='inference'?stage.title:index===0?`理解${stage.title}的核心概念`:index===1?`完成${stage.title}相关实践`:`掌握${stage.title}并验证学习成果`)}</span></li>`).join('');
if(courseKey==='inference'){
  document.querySelector('.outcome-result').hidden=true;
  document.querySelector('#peerTitle').textContent='推荐您下一步学';
  document.querySelector('.peer-summary').textContent='和你学习方向相似的同学也在学这个';
  document.querySelectorAll('.stat-item').forEach(item=>{if(item.querySelector('small')?.textContent==='学习时长')item.querySelector('strong').innerHTML='230 <small>min</small>';});
}
if(route)route.hidden=true;


const activateStage=index=>{
  document.querySelectorAll('[data-stage-index]').forEach(button=>{
    const active=Number(button.dataset.stageIndex)===index;
    button.toggleAttribute('aria-current',active);
    button.setAttribute('aria-pressed',String(active));
  });
};

document.querySelectorAll('[data-stage-index]').forEach(button=>button.addEventListener('click',()=>{
  const expanded=button.getAttribute('aria-expanded')==='true';
  const content=document.getElementById(button.getAttribute('aria-controls'));
  button.setAttribute('aria-expanded',String(!expanded));
  if(content)content.hidden=expanded;
  activateStage(Number(button.dataset.stageIndex));
  const firstLesson=content?.querySelector('.lesson-link');
  if(firstLesson){const start=document.querySelector('.module-start');if(start)start.href=firstLesson.href;}
}));

document.querySelector('#planButton')?.addEventListener('click',event=>{
  const button=event.currentTarget;
  const joined=button.dataset.joined==='true';
  button.dataset.joined=String(!joined);
  button.innerHTML=joined?'<img class="course-plan-icon" src="assets/images/course-detail/icons/plus.svg" width="16" height="16" alt=""><span>加入学习计划</span>':'<svg class="course-plan-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 8 3.3 3.3L13 4.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>已加入计划</span>';
  button.setAttribute('aria-pressed',String(!joined));
});
document.querySelector('#customPlanButton')?.addEventListener('click',()=>document.querySelector('#planButton')?.click());
document.querySelectorAll('[data-toggle-panel]').forEach(button=>button.addEventListener('click',()=>{
  const panel=document.getElementById(button.dataset.togglePanel);
  const expanded=button.getAttribute('aria-expanded')==='true';
  if(panel)panel.hidden=expanded;
  button.setAttribute('aria-expanded',String(!expanded));
  button.innerHTML=expanded?'展开 <span aria-hidden="true">⌄</span>':'收起 <span aria-hidden="true">⌃</span>';
}));
const reviewsTab=document.querySelector('#reviewsTab');
const resourcesTab=document.querySelector('#resourcesTab');
const reviewsContent=document.querySelector('#reviewsContent');
const reviewResources=document.querySelector('#reviewResources');
function setReviewTab(resource,moveFocus=true){
  reviewsTab.setAttribute('aria-selected',String(!resource));
  resourcesTab.setAttribute('aria-selected',String(resource));
  reviewsContent.hidden=false;
  document.querySelector('#reviewsListing').hidden=resource;
  reviewResources.hidden=!resource;
  reviewsContent.setAttribute('aria-labelledby',resource?'resourcesTab':'reviewsTab');
  if(moveFocus)(resource?resourcesTab:reviewsTab).focus({preventScroll:true});
}
reviewsTab.addEventListener('click',()=>setReviewTab(false,false));
resourcesTab.addEventListener('click',()=>setReviewTab(true,false));
[reviewsTab,resourcesTab].forEach((tab,index)=>tab.addEventListener('keydown',event=>{
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();setReviewTab(index===0,true);
  }
}));
document.querySelector('#resourceList').innerHTML=resourceItems.map(item=>`<li><span>▤ ${escapeHtml(item.title)}</span><small>${escapeHtml(kindResource[item.kind]||item.kind)} · 单元 ${item.unit} · ${escapeHtml(item.duration)}</small></li>`).join('');
// Fictional reviews for the prototype, not collected learner feedback.
const reviewSamples=[
  [
    "林间风",
    "4.5",
    "2026-11-28",
    "按章节走下来，终于把开发流程串起来了。实践里的结果核对也让我知道该怎样判断任务是否完成。"
  ],
  [
    "代码小舟",
    "4.0",
    "2026-11-26",
    "概念讲解比较清楚，配图能帮助理解各部分的关系。建议难点章节多补一个完整案例，第一次学会更容易跟上。"
  ],
  [
    "小满",
    "5.0",
    "2026-11-24",
    "视频和讲解白板切换很方便，遇到不理解的地方可以停下来做笔记。回到对应时间点复习也省了不少时间。"
  ],
  [
    "星河",
    "4.5",
    "2026-11-22",
    "课程把准备环境、实现和验证放在同一条学习路径里，顺序很清晰。跟着做完后，能独立检查自己的输出结果。"
  ],
  [
    "向量猫",
    "4.0",
    "2026-11-20",
    "理论部分适合先建立整体认识，再结合实践巩固。部分接口细节我还需要查资料，希望后续补充常见问题。"
  ],
  [
    "晨光",
    "5.0",
    "2026-11-18",
    "每个单元都有明确的学习目标，学完知道自己应该掌握什么。保存笔记后回看关键步骤，对复习很有帮助。"
  ],
  [
    "木木",
    "4.5",
    "2026-11-16",
    "从基础概念逐步进入动手练习，难度安排比较自然。遇到错误时对照验证步骤排查，比直接看答案更有收获。"
  ],
  [
    "北斗",
    "4.0",
    "2026-11-14",
    "讲解有条理，章节之间的衔接比较顺畅。实践环节如果增加更多错误示例，会更贴近实际开发。"
  ],
  [
    "纸飞机",
    "4.5",
    "2026-11-12",
    "喜欢把知识点和对应实践连起来的安排，不容易学完就忘。现在会先明确输入和预期结果，再开始实现。"
  ],
  [
    "青禾",
    "5.0",
    "2026-11-10",
    "课程内容拆分得比较合适，可以利用零散时间完成一个单元。完成练习再回顾理论，理解比第一次看时更扎实。"
  ]
];
const reviewList=document.querySelector('#reviewList');
let reviewSequence=0;
function reviewReactionButton(kind,label){
  const button=document.createElement('button');button.type='button';button.className='review-reaction';
  button.setAttribute('aria-pressed','false');
  const icon=document.createElement('img');icon.src='assets/images/review-reactions/'+kind+'-outline.svg';icon.alt='';icon.width=18;icon.height=18;icon.setAttribute('aria-hidden','true');
  const text=document.createElement('span');text.textContent=label;button.append(icon,text);
  return button;
}
function setReviewReaction(button,kind,selected){
  button.setAttribute('aria-pressed',String(selected));
  button.querySelector('img').src='assets/images/review-reactions/'+kind+(selected?'-solid.svg':'-outline.svg');
}
function addReview(name,score,time,message){
  const id='course-review-'+(++reviewSequence);
  const article=document.createElement('article');article.className='review-item';
  const head=document.createElement('div');head.className='review-head';
  const author=document.createElement('strong');author.textContent=name;
  const rating=document.createElement('span');rating.className='review-stars';rating.textContent='★ '+score;rating.setAttribute('aria-label',score+' 分，满分 5 分');
  const date=document.createElement('time');date.textContent=time;
  head.append(author,rating,date);
  const body=document.createElement('p');body.className='review-body';body.textContent=message;
  const actions=document.createElement('div');actions.className='review-reactions';
  const helpful=reviewReactionButton('helpful','有帮助');
  const reply=reviewReactionButton('reply','回复');
  reply.setAttribute('aria-expanded','false');reply.setAttribute('aria-controls',id+'-reply');
  actions.append(helpful,reply);
  const replyPanel=document.createElement('div');replyPanel.className='review-reply-panel';replyPanel.id=id+'-reply';replyPanel.hidden=true;
  const replies=document.createElement('div');replies.className='review-local-replies';
  const form=document.createElement('form');form.className='review-reply-form';
  const label=document.createElement('label');label.htmlFor=id+'-input';label.textContent='回复 '+name;
  const input=document.createElement('textarea');input.id=id+'-input';input.name='reply';input.rows=2;input.maxLength=240;input.required=true;input.placeholder='写下你的回复';
  const submit=document.createElement('button');submit.type='submit';submit.textContent='添加回复';
  const status=document.createElement('p');status.className='review-reply-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  form.append(label,input,submit,status);replyPanel.append(replies,form);
  helpful.addEventListener('click',()=>setReviewReaction(helpful,'helpful',helpful.getAttribute('aria-pressed')!=='true'));
  reply.addEventListener('click',()=>{
    const expanded=reply.getAttribute('aria-expanded')!=='true';
    replyPanel.hidden=!expanded;reply.setAttribute('aria-expanded',String(expanded));setReviewReaction(reply,'reply',expanded);
    if(expanded)input.focus({preventScroll:true});
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();const text=input.value.trim();
    if(!text){input.setCustomValidity('请填写回复内容');input.reportValidity();return;}
    const entry=document.createElement('p');entry.className='review-local-reply';
    const who=document.createElement('strong');who.textContent='我';
    const content=document.createElement('span');content.textContent=text;
    entry.append(who,content);replies.append(entry);input.value='';status.textContent='回复已添加，仅在本页预览中可见。';
  });
  input.addEventListener('input',()=>input.setCustomValidity(''));
  article.append(head,body,actions,replyPanel);reviewList.append(article);
}
reviewSamples.forEach(item=>addReview(...item));
reviewList.setAttribute('tabindex','0');reviewList.setAttribute('aria-label','课程评价列表，向下滚动查看更多');
document.querySelector('#reviewForm').addEventListener('submit',event=>{
  event.preventDefault();const input=event.currentTarget.elements.review;const message=input.value.trim();if(!message)return;
  addReview('我','5.0','刚刚',message);reviewList.scrollTop=reviewList.scrollHeight;input.value='';document.querySelector('#reviewFeedback').textContent='评论已加入本页预览。发布服务尚未连接。';
});
}
