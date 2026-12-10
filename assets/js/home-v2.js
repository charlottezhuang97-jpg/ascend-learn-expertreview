(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2400);
  }

  /* ---------- hero question ---------- */
  const topics = [
    ['大模型训练', '训练性能'],
    ['推理部署', '显存占用'],
    ['算子开发', '算子调优'],
    ['智能体应用', '工具调用']
  ];
  const learnEl = $('[data-topic-learn]');
  const problemEl = $('[data-topic-problem]');
  const question = $('.hero-question');
  const fields = [learnEl, problemEl];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let topicIndex = 0, fieldIndex = 0, deleting = false, timer;
  function typeTopic() {
    if (document.hidden) { timer = setTimeout(typeTopic, 250); return; }
    const pair = topics[topicIndex];
    const field = fields[fieldIndex];
    fields.forEach((node, i) => node.classList.toggle('is-typing', i === fieldIndex));
    const chars = [...field.textContent];
    if (deleting) {
      chars.pop(); field.textContent = chars.join('');
      if (!chars.length) {
        if (fieldIndex === 1) fieldIndex = 0;
        else { deleting = false; topicIndex = (topicIndex + 1) % topics.length; }
        timer = setTimeout(typeTopic, 160); return;
      }
    } else {
      const target = [...pair[fieldIndex]];
      field.textContent = target.slice(0, chars.length + 1).join('');
      if (chars.length + 1 >= target.length) {
        field.classList.remove('is-typing');
        if (fieldIndex === 0) { fieldIndex = 1; timer = setTimeout(typeTopic, 220); return; }
        question.setAttribute('aria-label', `你想学${pair[0]}，或正在解决${pair[1]}问题？`);
        deleting = true; timer = setTimeout(typeTopic, 2400); return;
      }
    }
    timer = setTimeout(typeTopic, deleting ? 50 : 100);
  }
  function startTopics() {
    clearTimeout(timer); fields.forEach(node => node.classList.remove('is-typing'));
    if (motion.matches) { fields.forEach((node, i) => node.textContent = topics[topicIndex][i]); return; }
    fields.forEach(node => node.textContent = ''); fieldIndex = 0; deleting = false; typeTopic();
  }
  motion.addEventListener('change', startTopics);
  startTopics();

  /* ---------- scene data ---------- */
  const svgArt = (kind, tone = '#6f94ff', label = '') => {
    const tones = { blue: '#6f94ff', teal: '#51c8c0', violet: '#a487f5', orange: '#f0a45e', pink: '#ef8fc4' };
    const c = tones[tone] || tone;
    const shapes = {
      cube: `<g transform="translate(174 116)"><path d="M0-44 52-16 0 12-52-16Z" fill="#fff" stroke="${c}" stroke-width="1.4"/><path d="M-52-16 0 12v52L-52 36Z" fill="${c}" opacity=".18"/><path d="M52-16 0 12v52l52-28Z" fill="${c}" opacity=".32"/><path d="M0-44v56M-52-16 0 12l52-28" fill="none" stroke="${c}" stroke-width="1.1" opacity=".8"/></g>`,
      chip: `<g transform="translate(174 118)"><rect x="-46" y="-46" width="92" height="92" rx="14" fill="#fff" stroke="${c}" stroke-width="1.4"/><rect x="-26" y="-26" width="52" height="52" rx="8" fill="${c}" opacity=".14"/><path d="M-46-20h-16M-46 0h-16M-46 20h-16M62-20h-16M62 0h-16M62 20h-16M-20-46v-16M0-46v-16M20-46v-16M-20 62v-16M0 62v-16M20 62v-16" stroke="${c}" stroke-width="1.2"/></g>`,
      rocket: `<g transform="translate(174 116) rotate(-18)"><path d="M0-58c22 18 30 40 30 62 0 14-10 26-30 34-20-8-30-20-30-34 0-22 8-44 30-62Z" fill="#fff" stroke="${c}" stroke-width="1.4"/><circle cx="0" cy="-10" r="12" fill="${c}" opacity=".22" stroke="${c}" stroke-width="1.2"/><path d="M-30 24-52 46l26-4M30 24 52 46l-26-4" fill="${c}" opacity=".35" stroke="${c}" stroke-width="1"/></g>`,
      network: `<g transform="translate(174 116)"><circle cx="0" cy="0" r="26" fill="#fff" stroke="${c}" stroke-width="1.4"/><circle cx="0" cy="0" r="9" fill="${c}" opacity=".5"/><path d="M-26-18-72-50M26-18 72-50M-40 6-84 18M40 6 84 18M-18 26-46 62M18 26 46 62" stroke="${c}" stroke-width="1.2"/><circle cx="-72" cy="-50" r="9" fill="#fff" stroke="${c}" stroke-width="1.2"/><circle cx="72" cy="-50" r="9" fill="#fff" stroke="${c}" stroke-width="1.2"/><circle cx="-84" cy="18" r="9" fill="#fff" stroke="${c}" stroke-width="1.2"/><circle cx="84" cy="18" r="9" fill="#fff" stroke="${c}" stroke-width="1.2"/><circle cx="-46" cy="62" r="9" fill="#fff" stroke="${c}" stroke-width="1.2"/><circle cx="46" cy="62" r="9" fill="#fff" stroke="${c}" stroke-width="1.2"/></g>`,
      gauge: `<g transform="translate(174 120)"><path d="M-64 0a64 64 0 0 1 128 0" fill="#fff" stroke="${c}" stroke-width="1.4"/><path d="M-52 0a52 52 0 0 1 104 0" fill="none" stroke="${c}" stroke-width="1" opacity=".5"/><path d="M0 0 34-38" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="0" r="6" fill="${c}"/><path d="M-64 18h128" stroke="${c}" stroke-width="1.2" opacity=".6"/></g>`
    };
    return `<div class="scene-visual"><svg viewBox="0 0 348 248" aria-hidden="true"><defs><linearGradient id="bg-${tone}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef7fd"/><stop offset="1" stop-color="#f8fbff"/></linearGradient></defs><rect width="348" height="248" fill="url(#bg-${tone})"/>${shapes[kind] || shapes.cube}</svg>${label ? `<span style="position:absolute;left:24px;bottom:18px;font-size:12px;color:#191919;letter-spacing:.4px">${esc(label)}</span>` : ''}</div>`;
  };

  const row = (lv, tone, text, current = false) => ({ lv, tone, text, current });
  const scenes = [
    {
      label: '精选',
      slides: [
        {
          kind: '微认证', meta: '模型训练 / CANN', title: 'Ascend C 算子开发', chapters: '6章节 ｜ 18讲',
          tags: ['编程模型', '编程范式', 'SIMD模型', '矩阵计算'],
          rows: [row('初级', 'b', 'Ascend C 入门简单 Vector 算子开发'), row('中级', 'm', 'Ascend C 进阶泛化 Vector 算子开发'), row('高级', 'a', 'Ascend C 高级 Cube 算子开发', true), row('高级', 'a', 'Ascend C 高级 CV 融合算子'), row('实践', 'p', '学以致用，开启开发实践')],
          metrics: [['课程评分', '4.84', ' 分'], ['学习人数', '2,520', ' 人'], ['学习时长', '160', ' min']],
          course: 'operator', art: `<div class="scene-visual"><img src="assets/design/scenario-art.png" alt="CANN 算子体系示意图"></div>`
        },
        {
          kind: '微认证', meta: '训练开发 / MindSpore', title: '昇腾算力与 MindSpore 框架', chapters: '5章节 ｜ 14讲',
          tags: ['数据并行', '梯度同步', '混合精度', '性能调优'],
          rows: [row('初级', 'b', '单卡训练与混合精度入门'), row('中级', 'm', '数据并行与梯度同步', true), row('高级', 'a', '集群训练性能调优'), row('实践', 'p', '完成一次可验证的分布式训练')],
          metrics: [['课程评分', '4.70', ' 分'], ['学习人数', '1,218', ' 人'], ['学习时长', '220', ' min']],
          course: 'training', art: svgArt('network', 'violet', '分布式训练拓扑')
        },
        {
          kind: '微认证', meta: '推理服务 / MindIE', title: '大模型推理服务部署', chapters: '4章节 ｜ 12讲',
          tags: ['模型转换', '服务部署', '接口调用', '性能调优'],
          rows: [row('初级', 'b', '模型转换与权重准备'), row('中级', 'm', 'MindIE 服务部署', true), row('高级', 'a', '推理性能与并发调优'), row('实践', 'p', '完成一次文本生成请求')],
          metrics: [['课程评分', '4.70', ' 分'], ['学习人数', '1,218', ' 人'], ['学习时长', '180', ' min']],
          course: 'inference', art: svgArt('rocket', 'orange', '推理服务链路')
        },
        {
          kind: '认证', meta: 'AI 应用 / 智能体', title: '从 RAG 到智能体应用', chapters: '4章节 ｜ 10讲',
          tags: ['RAG', '工具调用', '应用编排', '服务部署'],
          rows: [row('初级', 'b', '检索增强生成入门'), row('中级', 'm', '工具调用与工作流编排'), row('高级', 'a', '智能体应用部署与观测', true), row('实践', 'p', '交付一个可用的智能体应用')],
          metrics: [['课程评分', '4.80', ' 分'], ['学习人数', '986', ' 人'], ['学习时长', '150', ' min']],
          course: 'agent', art: svgArt('cube', 'pink', '智能体应用结构')
        }
      ]
    },
    {
      label: '训练开发',
      slides: [
        { kind: '微认证', meta: '模型训练 / CANN', title: '大模型分布式训练', chapters: '5章节 ｜ 16讲', tags: ['数据并行', '集合通信', '混合精度', '断点续训'], rows: [row('初级', 'b', '数据并行与梯度同步'), row('中级', 'm', 'AllReduce 与通信优化', true), row('高级', 'a', '集群训练性能调优'), row('实践', 'p', '完成一次可验证的分布式训练')], metrics: [['课程评分', '4.82', ' 分'], ['学习人数', '2,106', ' 人'], ['学习时长', '240', ' min']], course: 'training', art: svgArt('network', 'violet', '数据并行拓扑') },
        { kind: '课程', meta: '性能优化 / 混合精度', title: '混合精度与训练性能', chapters: '3章节 ｜ 9讲', tags: ['AMP', 'Loss Scale', '显存', '吞吐'], rows: [row('初级', 'b', '混合精度基本原理'), row('中级', 'm', 'Loss Scale 与溢出处理', true), row('实践', 'p', '对比混合精度前后的吞吐')], metrics: [['课程评分', '4.66', ' 分'], ['学习人数', '864', ' 人'], ['学习时长', '120', ' min']], course: 'training', art: svgArt('gauge', 'teal', '吞吐与精度') },
        { kind: '课程', meta: '稳定性 / 断点续训', title: '训练稳定性与断点续训', chapters: '3章节 ｜ 8讲', tags: ['Loss 收敛', '溢出检测', 'Checkpoint', '恢复'], rows: [row('初级', 'b', '识别训练异常'), row('中级', 'm', '断点保存与恢复', true), row('实践', 'p', '从中断点继续训练')], metrics: [['课程评分', '4.61', ' 分'], ['学习人数', '732', ' 人'], ['学习时长', '110', ' min']], course: 'training', art: svgArt('chip', 'blue', '训练稳定性') }
      ]
    },
    {
      label: '推理与部署',
      slides: [
        { kind: '微认证', meta: '推理服务 / MindIE', title: '大模型推理服务部署', chapters: '4章节 ｜ 12讲', tags: ['模型转换', '服务部署', '接口调用', '性能调优'], rows: [row('初级', 'b', '模型转换与权重准备'), row('中级', 'm', 'MindIE 服务部署', true), row('高级', 'a', '推理性能与并发调优'), row('实践', 'p', '完成一次文本生成请求')], metrics: [['课程评分', '4.70', ' 分'], ['学习人数', '1,218', ' 人'], ['学习时长', '180', ' min']], course: 'inference', art: svgArt('rocket', 'orange', '推理服务链路') },
        { kind: '实践', meta: '文本生成 / MindIE', title: 'MindIE 文本生成推理', chapters: '8步实验 ｜ 1个手册', tags: ['容器', '权重挂载', 'generate', '日志'], rows: [row('初级', 'b', '检查 NPU 与 Docker'), row('中级', 'm', '配置模型与可见 NPU', true), row('实践', 'p', '发送提示词并查看文本')], metrics: [['课程评分', '4.74', ' 分'], ['学习人数', '1,024', ' 人'], ['学习时长', '160', ' min']], course: 'inference', art: svgArt('cube', 'blue', '文本生成推理') },
        { kind: '课程', meta: '推理性能 / 并发', title: '推理性能与并发调优', chapters: '3章节 ｜ 10讲', tags: ['Batch', 'KV Cache', '并发', '时延'], rows: [row('初级', 'b', '时延与吞吐指标'), row('中级', 'm', '批处理与 KV Cache', true), row('实践', 'p', '压测并定位性能瓶颈')], metrics: [['课程评分', '4.58', ' 分'], ['学习人数', '690', ' 人'], ['学习时长', '130', ' min']], course: 'inference', art: svgArt('gauge', 'orange', '时延与吞吐') }
      ]
    },
    {
      label: '算子开发',
      slides: [
        { kind: '微认证', meta: '模型训练 / CANN', title: 'Ascend C 算子开发', chapters: '6章节 ｜ 18讲', tags: ['编程模型', '编程范式', 'SIMD模型', '矩阵计算'], rows: [row('初级', 'b', 'Ascend C 入门简单 Vector 算子开发'), row('中级', 'm', 'Ascend C 进阶泛化 Vector 算子开发'), row('高级', 'a', 'Ascend C 高级 Cube 算子开发', true), row('高级', 'a', 'Ascend C 高级 CV 融合算子'), row('实践', 'p', '学以致用，开启开发实践')], metrics: [['课程评分', '4.84', ' 分'], ['学习人数', '2,520', ' 人'], ['学习时长', '160', ' min']], course: 'operator', art: `<div class="scene-visual"><img src="assets/design/scenario-art.png" alt="CANN 算子体系示意图"></div>` },
        { kind: '课程', meta: 'Triton / 算子', title: 'Triton 算子开发入门', chapters: '4章节 ｜ 11讲', tags: ['Triton', 'Kernel', '自动调优', '迁移'], rows: [row('初级', 'b', '从 Python 到 Triton Kernel'), row('中级', 'm', '矩阵乘法与自动调优', true), row('实践', 'p', '把 Triton 算子迁移到昇腾')], metrics: [['课程评分', '4.63', ' 分'], ['学习人数', '912', ' 人'], ['学习时长', '140', ' min']], course: 'operator', art: svgArt('chip', 'teal', 'Triton Kernel') },
        { kind: '课程', meta: 'Cube / 性能', title: 'Cube 算子性能优化', chapters: '3章节 ｜ 9讲', tags: ['Cube', 'Tiling', 'Double Buffer', 'Pipe'], rows: [row('中级', 'm', 'Cube 计算单元与数据流'), row('高级', 'a', 'Tiling 与双缓冲', true), row('实践', 'p', '优化一个 Cube 算子')], metrics: [['课程评分', '4.71', ' 分'], ['学习人数', '608', ' 人'], ['学习时长', '150', ' min']], course: 'operator', art: svgArt('cube', 'blue', 'Cube 计算') }
      ]
    },
    {
      label: '调试与性能调优',
      slides: [
        { kind: '课程', meta: '性能 / Profiling', title: '昇腾性能调优实战', chapters: '5章节 ｜ 15讲', tags: ['Profiling', '瓶颈定位', '通信', '算子'], rows: [row('初级', 'b', '采集一次 Profiling 数据'), row('中级', 'm', '定位计算与通信瓶颈', true), row('高级', 'a', '端到端性能优化'), row('实践', 'p', '输出一份调优报告')], metrics: [['课程评分', '4.79', ' 分'], ['学习人数', '1,402', ' 人'], ['学习时长', '200', ' min']], course: 'training', art: svgArt('gauge', 'teal', '性能瓶颈定位') },
        { kind: '课程', meta: '通信 / 重叠', title: '计算通信重叠调优', chapters: '3章节 ｜ 8讲', tags: ['AllReduce', '梯度桶', '重叠', '吞吐'], rows: [row('中级', 'm', '识别通信等待'), row('高级', 'a', '梯度桶与重叠策略', true), row('实践', 'p', '验证吞吐提升')], metrics: [['课程评分', '4.68', ' 分'], ['学习人数', '744', ' 人'], ['学习时长', '120', ' min']], course: 'training', art: svgArt('network', 'blue', '计算通信重叠') },
        { kind: '课程', meta: '算子 / 调试', title: '算子调试与 Profiling', chapters: '3章节 ｜ 7讲', tags: ['精度比对', 'Dump', 'Profiling', '异常'], rows: [row('初级', 'b', '算子精度比对'), row('中级', 'm', 'Dump 与异常定位', true), row('实践', 'p', '定位一个算子精度问题')], metrics: [['课程评分', '4.57', ' 分'], ['学习人数', '536', ' 人'], ['学习时长', '100', ' min']], course: 'operator', art: svgArt('chip', 'violet', '算子调试') }
      ]
    },
    {
      label: 'AI应用与智能体',
      slides: [
        { kind: '认证', meta: 'AI 应用 / 智能体', title: '从 RAG 到智能体应用', chapters: '4章节 ｜ 10讲', tags: ['RAG', '工具调用', '应用编排', '服务部署'], rows: [row('初级', 'b', '检索增强生成入门'), row('中级', 'm', '工具调用与工作流编排'), row('高级', 'a', '智能体应用部署与观测', true), row('实践', 'p', '交付一个可用的智能体应用')], metrics: [['课程评分', '4.80', ' 分'], ['学习人数', '986', ' 人'], ['学习时长', '150', ' min']], course: 'agent', art: svgArt('cube', 'pink', '智能体应用结构') },
        { kind: '课程', meta: '应用 / 编排', title: '大模型应用编排', chapters: '3章节 ｜ 9讲', tags: ['Prompt', 'Workflow', '工具', '评测'], rows: [row('初级', 'b', 'Prompt 与应用编排'), row('中级', 'm', '工具调用与评测', true), row('实践', 'p', '搭建一条应用工作流')], metrics: [['课程评分', '4.62', ' 分'], ['学习人数', '802', ' 人'], ['学习时长', '120', ' min']], course: 'agent', art: svgArt('network', 'pink', '应用工作流') },
        { kind: '课程', meta: '服务 / 部署', title: '智能体服务部署', chapters: '3章节 ｜ 8讲', tags: ['API', '容器', '观测', '灰度'], rows: [row('中级', 'm', '智能体服务封装'), row('高级', 'a', '观测与灰度发布', true), row('实践', 'p', '部署一个可调用服务')], metrics: [['课程评分', '4.55', ' 分'], ['学习人数', '512', ' 人'], ['学习时长', '110', ' min']], course: 'agent', art: svgArt('rocket', 'violet', '智能体服务') }
      ]
    }
  ];

  // Curated learning groups use real lesson ids; display text always comes from the curriculum.
  const lessonGroups={
    '混合精度与训练性能':{title:'模型适配与精度对齐',ids:['7-1','7-4','7-3']},
    '训练稳定性与断点续训':{title:'训练稳定性与故障诊断',ids:['9-1','9-2','9-3']},
    '推理性能与并发调优':{course:'deployment',ids:['2-1','1-1','3-1']},
    'Triton 算子开发入门':{title:'Ascend C 工程化开发',meta:'Ascend C / 工程',tags:['工程创建','编译','框架调用'],ids:['2-1','8-1','7-1']},
    'Cube 算子性能优化':{title:'Tiling 与流水调优',meta:'Ascend C / 性能',tags:['Tiling','Double Buffer','Pipe'],ids:['4-1','5-1','6-1']},
    '计算通信重叠调优':{ids:['10-1','10-2','10-4']},
    '算子调试与 Profiling':{ids:['8-1','5-1','9-1']},
    '大模型应用编排':{ids:['1-1','2-1','3-1']},
    '智能体服务部署':{title:'智能体评估与交付',ids:['2-1','3-1','3-2']}
  };
  scenes.forEach(scene=>scene.slides.forEach(slide=>{
    if(slide.source)return;
    const group=lessonGroups[slide.title];if(!group)return;
    if(group.course)slide.course=group.course;
    const key=slide.course==='inference'?'mindie':slide.course,items=window.AscendLearningRoutes?.[key]?.lessons||[];
    const lessons=group.ids.map(id=>items.find(l=>l.id===id)).filter(Boolean);
    if(lessons.length){slide.rows=lessons.map(l=>({...row(l.kind==='实践'?'实践':'课程',l.kind==='实践'?'p':'b',l.title),lessonId:l.id}));}
    if(group.title){slide.art=slide.art.replace(/Triton Kernel/g,'Ascend C 工程').replace(/Cube 计算/g,'Tiling 与流水');slide.title=group.title;}
    if(group.meta)slide.meta=group.meta;if(group.tags)slide.tags=group.tags;
  }));

  scenes.forEach(scene=>scene.slides.forEach(slide=>{if(slide.title==='大模型推理服务部署'){slide.course='deployment';slide.chapters='3模块 ｜ 6课节';}if(slide.title==='昇腾性能调优实战'){slide.course='tuning';slide.chapters='3模块 ｜ 6课节';}if(slide.title==='从 RAG 到智能体应用')slide.chapters='3模块 ｜ 6课节';if(slide.title==='大模型分布式训练')slide.chapters='10单元 ｜ 50课节';}));

  // Official learning paths requested for featured cards 02–04.
  const officialPaths=[
    {kind:'微认证',meta:'模型训练 / MindSpeed LLM',title:'大语言模型训练',chapters:'6门课程 ｜ 1项微认证 ｜ 1个案例',tags:['分布式预训练','指令微调','LoRA微调','模型适配'],rows:[row('初级','b','大模型预训练-初级'),row('中级','m','大模型预训练-中级'),row('高级','a','大模型预训练-高级'),row('微调','m','大模型微调-中级 / 高级'),row('实践','p','Qwen2.5模型预训练实践'),row('实践','p','Qwen3模型微调实践'),row('适配','a','MindSpeed LLM基于Qwen2.5-7B模型的开发实践')],metrics:[['课程评分','暂无评分',''],['学习人数','731',' 人'],['学习时长','120',' min']],course:'training',source:'https://www.hiascend.com/edu/growth/details/f81218a9cc1641fa8ca1467651da1418',art:svgArt('network','violet','MindSpeed LLM · 大语言模型训练')},
    {kind:'微认证',meta:'模型训练 / MindSpeed MM',title:'多模态大模型训练',chapters:'1门课程 ｜ 1项微认证 ｜ 2个案例',tags:['多模态','分布式训练','预训练','微调'],rows:[row('课程','b','多模态大模型训练微调'),row('实践','p','Qwen3VL-30B-MoE模型微调实践'),row('实践','p','Wan2.2模型微调实践'),row('案例','m','完全分片数据并行 fsdp2'),row('案例','m','张量并行 tensor-parallel'),row('适配','a','模型迁移指导手册'),row('开发','a','新模型开发')],metrics:[['课程评分','暂无评分',''],['学习人数','67',' 人'],['学习时长','120',' min']],course:'training',source:'https://www.hiascend.com/edu/growth/details/c80f8b9d99bf42969ef0c67d286febfb',art:svgArt('network','blue','MindSpeed MM · 多模态大模型训练')},
    {kind:'微认证',meta:'AI 应用 / RAG SDK',title:'RAG应用开发',chapters:'2门课程 ｜ 1项微认证 ｜ 1个案例',tags:['检索增强生成','RAG SDK','知识库','问答应用'],rows:[row('原理','b','RAG SDK技术原理和功能介绍'),row('开发','m','RAG SDK部署和应用开发'),row('案例','a','chat_with_ascend'),row('认证','p','昇腾RAG SDK能力认证')],metrics:[['课程评分','暂无评分',''],['学习人数','318',' 人'],['学习时长','60',' min']],course:'agent',source:'https://www.hiascend.com/edu/growth/details/d75ff158fb3046e087440a47745b40f1',art:svgArt('network','pink','RAG SDK · 检索增强问答')}
  ];
  officialPaths.forEach((path,i)=>{path.metrics[0]=['课程评分（示例）',['4.86','4.82','4.88'][i],' 分'];path.rows.forEach(r=>{if(r.lv==='适配')r.lv='高级'});path.official=true;scenes[0].slides[i+1]=path;});

  let sceneIndex = 0;
  let slideIndex = 0;

  function renderTabs() {
    $('#sceneTabs').innerHTML = scenes.map((s, i) => `<button type="button" role="tab" data-scene="${i}" aria-selected="${i === sceneIndex}"><span>${esc(s.label)}</span></button>`).join('');
  }

  function renderScene() {
    const scene = scenes[sceneIndex];
    const slide = scene.slides[slideIndex];
    const tab=$('#sceneTabs [aria-selected="true"]');if(tab){tab.style.setProperty('--card-progress',`${(slideIndex+1)/scene.slides.length*100}%`);tab.title=`当前路径 ${slideIndex+1} / ${scene.slides.length}`;}
    const renderDeck = indices => indices.map((n) => {
      const target = scene.slides[n];
      const cube = `<svg class="wire" viewBox="0 0 60 60" fill="none" stroke="#a9b6d8" stroke-width=".9" aria-hidden="true"><path d="M30 9 51 20 30 31 9 20Z"/><path d="M9 20v19l21 12V31M51 20v19L30 51"/><path d="M30 31v10" opacity=".6"/></svg>`;
      if (!target) return `<button class="scene-slide" type="button" disabled aria-label="暂无更多课程"><span class="idx">0${n + 1}</span>${cube}</button>`;
      return `<button class="scene-slide" type="button" data-slide="${n}" style="--stack-depth:${Math.abs(n-slideIndex)}" aria-current="${n === slideIndex}" aria-label="查看课程：${esc(target.title)}"><span class="idx">0${n + 1}</span>${cube}</button>`;
    }).join('');
    const before=scene.slides.map((_,i)=>i).filter(i=>i<slideIndex),after=scene.slides.map((_,i)=>i).filter(i=>i>slideIndex);
    const renderedLessons=new Set();
    const rowHtml = (r, index=0) => {
      const practice=r.tone==='p',course=slide.course==='inference'?'mindie':slide.course;
      const candidates=(window.AscendLearningRoutes?.[course]?.lessons||[]).filter(l=>l.kind===(practice?'实践':'课程'));
      const lectureIndex=slide.rows.slice(0,index).filter(row=>practice?row.tone==='p':row.tone!=='p').length;
      const lesson=r.lessonId?candidates.find(l=>l.id===r.lessonId):candidates[Math.min(lectureIndex,candidates.length-1)];
      if(!slide.source&&lesson){const identity=lesson.kind+':'+lesson.id;if(renderedLessons.has(identity))return '';renderedLessons.add(identity);}
      const href=slide.source||(lesson?`learn.html?course=${encodeURIComponent(lesson.courseKey)}&unit=${encodeURIComponent(lesson.id)}${practice?'&mode=ide':''}`:`course-preview.html?course=${encodeURIComponent(course)}`);
      const title=slide.source?r.text:lesson?.title||r.text;
      return `<a class="scene-row${r.current ? ' is-current' : ''}" href="${esc(href)}"><span class="lv ${r.tone}">${r.lv}</span><span title="${esc(title)}">${esc(title)}</span></a>`;
    };
    const rightRows = slide.rows.length >= 4 ? rowHtml(slide.rows[3],3) : '';
    const leftRows = slide.rows.filter((_, i) => i !== 3).map(r=>rowHtml(r,slide.rows.indexOf(r))).join('');
    const metrics = slide.metrics.map(([label, value, unit]) => `<div class="scene-metric"><small>${label}</small><strong>${value}<i>${unit}</i></strong></div>`).join('');
    $('#scenePanel').innerHTML = `<section class="scene-panel scene-stack" style="--stack-before:${before.length};--stack-after:${after.length}" aria-label="开发场景课程卡片">
      <div class="scene-deck scene-deck-before" aria-label="前面的课程" ${before.length?'':'hidden'}>${renderDeck(before)}</div>
      <article class="scene-expanded" tabindex="-1" aria-label="${String(slideIndex+1).padStart(2,'0')} ${esc(slide.title)}">${slide.art.replace('</div>',`<span class="scene-selected-index">${String(slideIndex+1).padStart(2,'0')}</span></div>`)}
      <div class="scene-body">
        <div class="scene-left">
          <div class="scene-eyebrow"><span class="badge${slide.kind === '实践' ? ' practice' : ''}">${esc(slide.kind)}</span><span>${esc(slide.meta)}</span></div>
          <div class="scene-title"><h3>${esc(slide.title)}</h3></div>
          <div class="scene-meta"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6"/></svg>${esc(slide.chapters)}</div>
          <div class="scene-tags">${slide.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          <div class="scene-metrics">${metrics}</div>
        </div>
        <a class="scene-detail" href="${slide.source||`course-preview.html?course=${encodeURIComponent(slide.course)}`}">课程详情</a>
        <div class="scene-rows${slide.official?' scene-official-rows':''}">${slide.official?slide.rows.map((r,i)=>`<div class="scene-official-cell" style="grid-column:${Math.floor(i/4)+1};grid-row:${i%4+1}">${rowHtml(r)}</div>`).join(''):`<div class="scene-col">${leftRows}</div><div class="scene-col scene-col-secondary">${rightRows}</div>`}</div>
      </div>
      </article><div class="scene-deck scene-deck-after" aria-label="后面的课程" ${after.length?'':'hidden'}>${renderDeck(after)}</div>
    </section>`;
  }

  function selectScene(i) {
    sceneIndex = i;
    slideIndex = 0;
    renderTabs();
    renderScene();
  }

  renderTabs();
  renderScene();
  $('#sceneTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-scene]');
    if (b) selectScene(Number(b.dataset.scene));
  });
  $('#scenePanel').addEventListener('click', (e) => {
    const b = e.target.closest('[data-slide]');
    if (b) { slideIndex = Number(b.dataset.slide); renderScene(); $('#scenePanel .scene-expanded')?.focus({preventScroll:true}); }
  });

  /* ---------- events ---------- */
  const eventCatalog = [
    { id: 'sig', title: 'CANN SIG 会议', desc: 'CANN 算子开发与社区议题交流', kind: '会议', date: '2026-11-03', time: '14:00–16:00', place: '线上会议', note: '围绕 CANN 算子开发实践与社区协作展开交流。', topics: ['Ascend C 算子开发中的常见问题与性能调优实践', 'CANN 工具链体验、接口演进与开发者反馈', '算子样例共建、文档完善及 SIG 后续分享计划', '开放讨论：社区协作提案与开发者需求'] },
    { id: 'operator-camp', title: 'Ascend C 算子开发训练营', desc: '从基础算子实现到性能分析，动手完成开发实践', kind: '活动', date: '2026-11-03', time: '09:30–17:00', place: '线下训练营', note: '从 Vector 算子开始，完成一次可运行的算子实践与性能分析。' },
    { id: 'mindspore', title: 'MindSpore 开发者交流', desc: '模型训练与分布式实践经验分享', kind: '活动', date: '2026-11-06', time: '19:00–20:30', place: '线上直播', note: '围绕数据并行、梯度同步与训练稳定性展开经验分享。' },
    { id: 'devday', title: 'CANN Developer Day 2026', desc: '2026/10/12 09:00–17:00 ｜ 峰会', kind: '峰会', date: '2026-11-23', time: '09:00–17:00', place: '线下峰会', note: '开发者技术分享、社区共建与现场交流。具体日程以社区公告为准。' },
    { id: 'challenge', title: 'CANN 算子挑战赛报名', desc: '以赛代练，完成算子实现与调优', kind: '活动', date: '2026-11-23', time: '全天', place: '线上报名', note: '报名后可按赛题完成算子实现与性能调优，优秀作品将在社区展示。' },
    { id: 'cert-training', title: '训练开发认证 ACDA 训练营', desc: '按认证大纲完成训练开发能力训练', kind: '活动', date: '2026-11-27', time: '14:00–17:00', place: '线上训练营', note: '围绕训练开发认证的四个能力域，安排一次集中训练与答疑。' },
    { id: 'sig-10', title: 'CANN SIG 会议训练营', desc: 'CANN 算子开发与社区议题交流', kind: '会议', date: '2026-11-10', time: '14:00–16:00', place: '线上会议', note: '本期聚焦算子开发中的常见问题与社区协作方式。' },
    { id: 'dev-10', title: 'CANN Developer Day 2026', desc: '开发者技术分享与现场交流', kind: '峰会', date: '2026-11-10', time: '09:00–17:00', place: '线下峰会', note: '面向开发者的技术分享、社区共建与现场交流。' },
    { id: 'cert-18', title: '训练开发认证 ACDA 训练营', desc: '按认证大纲完成训练开发能力训练', kind: '活动', date: '2026-11-18', time: '14:00–17:00', place: '线上训练营', note: '认证前的集中训练，包含实验与答疑。' }
  ];
  const kindClass = { 会议: 'blue', 活动: 'green', 峰会: 'purple' };
  let calDate = new Date(2026, 10, 1);
  let selectedDate = '2026-11-23';
  let selectedEvent = 'devday';
  let calView = 'month';
  let kindFilter = '全部';

  function ymd(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function eventsOn(date) {
    return eventCatalog.filter((e) => e.date === date && (kindFilter === '全部' || e.kind === kindFilter));
  }
  function renderCalendar() {
    $('#calendarMonth').textContent = `${calDate.getFullYear()} 年 ${calDate.getMonth() + 1}月`;
    const area = $('#calendarArea');
    if (calView === 'week') {
      const base = new Date(`${selectedDate}T00:00:00`);
      const start = new Date(base); start.setDate(base.getDate() - base.getDay());
      const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
      area.innerHTML = `<div class="week-list">${days.map((d) => {
        const key = ymd(d);
        const list = eventsOn(key);
        return `<div class="week-row"><time>${d.getMonth() + 1}/${d.getDate()} 周${'日一二三四五六'[d.getDay()]}</time><div class="week-items">${list.length ? list.map((e) => `<button class="cal-chip ${kindClass[e.kind] || 'blue'}" type="button" data-event="${e.id}" title="${esc(e.title)}">${esc(e.title)}</button>`).join('') : '<span style="font-size:13px;color:#999">暂无活动</span>'}</div></div>`;
      }).join('')}</div>`;
      return;
    }
    const first = new Date(calDate.getFullYear(), calDate.getMonth(), 1);
    const start = new Date(first); start.setDate(1 - first.getDay());
    const weekdays = ['周日 / SUN', '周一 / MON', '周二 / TUE', '周三 / WED', '周四 / THU', '周五 / FRI', '周六 / SAT'];
    let html = `<div class="calendar" role="grid" aria-label="${calDate.getFullYear()}年${calDate.getMonth() + 1}月活动日历">${weekdays.map((w, i) => `<div class="weekday${i === 1 ? ' mon' : ''}" role="columnheader">${w}</div>`).join('')}`;
    for (let i = 0; i < 35; i += 1) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const key = ymd(d);
      const out = d.getMonth() !== calDate.getMonth();
      const isSel = key === selectedDate;
      const list = eventsOn(key);
      const dayLabel = out && d.getDate() === 1 ? `${d.getMonth() + 1} / 01` : d.getDate();
      html += `<div class="cal-day${out ? ' out' : ''}${isSel ? ' selected' : ''}" role="gridcell" data-day="${key}"${isSel ? ' aria-selected="true"' : ''}><span class="d">${dayLabel}</span><div class="cal-events">${list.slice(0, 2).map((e) => `<button class="cal-chip ${kindClass[e.kind] || 'blue'}" type="button" data-event="${e.id}" title="${esc(e.title)} · ${esc(e.desc)}">${esc(e.title)}</button>`).join('')}</div></div>`;
    }
    html += '</div>';
    area.innerHTML = html;
  }

  function renderSide() {
    const event = eventCatalog.find((e) => e.id === selectedEvent) || eventCatalog[3];
    const d = new Date(`${event.date}T00:00:00`);
    $('#sideDate').innerHTML = `${d.getMonth() + 1}<small>/${String(d.getDate()).padStart(2, '0')}</small>`;
    const featured = eventCatalog.filter((e) => ['sig', 'operator-camp', 'mindspore', 'devday'].includes(e.id));
    if(!featured.some(e=>e.id===event.id))featured.push(event);
    const topics=event.topics?.length?`<section class="event-topics" aria-label="会议议题"><strong>本次议题</strong><ul>${event.topics.map(topic=>`<li>${esc(topic)}</li>`).join('')}</ul></section>`:'';
    const detail=`<div class="event-detail" id="eventDetail"><div class="event-detail-meta"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17M8 14h2M14 14h2M8 17h2"/></svg>${esc(event.date)} ${esc(event.time)}</span><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7V4h6v3M4 7h16v14H4zM4 12h16M10 12v3h4v-3"/></svg>${esc(event.kind)}</span></div><div class="event-detail-note">${esc(event.note)}</div>${topics}<a href="course-preview.html?course=${event.kind === '峰会' ? 'training' : 'operator'}">[ 探索相关学习资源 &gt;</a></div>`;
    $('#eventList').innerHTML = featured.map(e=>`<div class="event-entry"><button class="event-item ${kindClass[e.kind] || 'blue'}" type="button" data-event="${e.id}" aria-current="${e.id===selectedEvent}" aria-expanded="${e.id===selectedEvent}"${e.id===selectedEvent?' aria-controls="eventDetail"':''}><strong>${esc(e.title)}</strong><span>${esc(e.desc)}</span></button>${e.id===selectedEvent?detail:''}</div>`).join('');
  }

  function renderEvents() {
    renderCalendar();
    renderSide();
  }
  renderEvents();

  $('#prevMonth').addEventListener('click', () => { calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1); renderCalendar(); });
  $('#nextMonth').addEventListener('click', () => { calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1); renderCalendar(); });
  $('#eventKind').addEventListener('change', (e) => { kindFilter = e.target.value; renderEvents(); });
  $$('[data-cal-view]').forEach((b) => b.addEventListener('click', () => {
    calView = b.dataset.calView;
    $$('[data-cal-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderCalendar();
  }));
  $('#calendarArea').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-event]');
    if (chip) {
      selectedEvent = chip.dataset.event;
      const ev = eventCatalog.find((x) => x.id === selectedEvent);
      if (ev) { selectedDate = ev.date; calDate = new Date(`${ev.date}T00:00:00`); }
      renderEvents();
      return;
    }
    const day = e.target.closest('[data-day]');
    if (day) {
      selectedDate = day.dataset.day;
      const list = eventsOn(selectedDate);
      if (list[0]) selectedEvent = list[0].id;
      renderEvents();
    }
  });
  $('#eventList').addEventListener('click', (e) => {
    const b = e.target.closest('[data-event]');
    if (!b) return;
    selectedEvent = b.dataset.event;
    const ev = eventCatalog.find((x) => x.id === selectedEvent);
    if (ev) { selectedDate = ev.date; calDate = new Date(`${ev.date}T00:00:00`); }
    renderEvents();
  });

  /* ---------- smooth anchor offset for sticky-free nav ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', `#${id}`);
    });
  });
})();
