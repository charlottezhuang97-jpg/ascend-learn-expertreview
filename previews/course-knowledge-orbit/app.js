(() => {
  const source = window.CourseGraphUpdate;
  if (!source) return;

  const $ = s => document.querySelector(s);
  const stage = $('#stage');
  const nodeLayer = $('#nodes');
  const edgeLayer = $('#edges');
  const ringLayer = $('#rings');
  const seqArrowLayer = $('#seqArrows');

  /* =========================================================
   * Domain definitions (4 modules)
   * CANN uses exact Pixso 1920x1080 coordinates & curves.
   * Other 3 domains use the exact same 3-ring geometry.
   * ========================================================= */
  const DOMAINS = [
    {
      id: 'cann',
      name: 'CANN 算子',
      status: 'doing',
      route: 'operator',
      usePixsoExact: true
    },
    {
      id: 'genai',
      name: '生成式 AI与模型',
      status: 'doing',
      route: 'inference',
      percent: 48,
      counts: [5, 5, 5],
      rec: {
        tag: 'weak',
        title: 'MindIE 文本生成推理实战',
        desc: '建议优先完成 MindIE 推理服务部署与参数调优，打通从模型权重到在线推理的闭环。',
        target: 'genai-3-0'
      },
      focus: {
        title: '生成式 AI 与模型',
        tag: 'urgent',
        desc: '从生成式 AI 基础原理出发，系统掌握大模型训练、推理部署与性能优化全链路。',
        checks: ['Transformer 与注意力机制', '大语言模型训练与微调', 'MindIE 推理服务部署'],
        related: [{ name: '大语言模型训练与推理全系列课程', target: 'genai-3-0' }]
      },
      groups: [
        {
          id: 'genai-0', name: '生成式 AI 基础', status: 'done',
          desc: '理解生成式 AI 的核心范式、提示工程与典型应用场景。',
          checks: ['生成式 AI 演进路线', 'Prompt 设计技巧', 'AIGC 应用边界'],
          courses: [
            ['什么是生成式 AI', 'done'],
            ['Prompt 与模型交互', 'done'],
            ['传统 AI 与生成式 AI', 'done'],
            ['从 PGC、UGC 到 AIGC', 'done']
          ]
        },
        {
          id: 'genai-1', name: '大模型原理', status: 'doing',
          desc: '深入理解 Token 预测、Transformer 架构与预训练/微调机制。',
          checks: ['Token 与逐词预测', 'Transformer 注意力', '预训练与指令微调'],
          courses: [
            ['Token 与逐词预测', 'done'],
            ['预训练与微调', 'doing'],
            ['Transformer 与注意力', 'doing'],
            ['文本生成参数', 'todo']
          ]
        },
        {
          id: 'genai-2', name: '模型训练', status: 'doing',
          desc: '围绕数据处理、分布式并行策略与训练评估构建大模型训练能力。',
          checks: ['数据工程与清洗', '分布式并行训练', '模型评测指标'],
          courses: [
            ['大语言模型训练', 'doing'],
            ['多模态大模型训练', 'todo'],
            ['数据处理与模型评估', 'todo']
          ]
        },
        {
          id: 'genai-3', name: '模型推理部署', status: 'doing',
          desc: '借助 MindIE 与量化压缩技术，将大模型高效部署为高吞吐服务。',
          checks: ['MindIE 服务部署', '模型量化与压缩', '推理性能调优'],
          courses: [
            ['MindIE 文本生成实验', 'doing'],
            ['推理服务部署', 'doing'],
            ['模型量化与压缩', 'todo'],
            ['推理性能调优', 'todo']
          ]
        }
      ]
    },
    {
      id: 'agent',
      name: 'AI 应用与智能体',
      status: 'todo',
      route: 'agent',
      percent: 18,
      counts: [2, 2, 9],
      rec: {
        tag: 'first',
        title: 'RAG 应用开发与向量检索实战',
        desc: '建议从知识切分与向量检索入手，构建可追溯、可评测的企业级 RAG 应用。',
        target: 'agent-1-0'
      },
      focus: {
        title: 'AI 应用与智能体',
        tag: 'start',
        desc: '以真实业务场景为中心，整合 AscendCL、RAG 检索增强与 Agent 工具编排能力。',
        checks: ['AscendCL 推理应用接口', 'RAG 检索增强链路', 'Agent 工具调用与规划'],
        related: [{ name: 'RAG 与智能体应用开发全系列', target: 'agent-1-0' }]
      },
      groups: [
        {
          id: 'agent-0', name: 'AscendCL 应用开发', status: 'doing',
          desc: '掌握 AscendCL 运行时管理、模型加载与推理执行基础流程。',
          checks: ['运行时与资源管理', '模型加载与执行', '前后处理流水线'],
          courses: [
            ['运行时与资源管理', 'done'],
            ['模型加载与执行', 'doing'],
            ['输入输出数据处理', 'todo']
          ]
        },
        {
          id: 'agent-1', name: 'RAG 应用开发', status: 'doing',
          desc: '构建高质量知识库切分、向量检索重排与引用溯源评估系统。',
          checks: ['文档切分与向量化', '检索重排序策略', '回答评估与引用'],
          courses: [
            ['知识切分与向量化', 'done'],
            ['检索与重排序', 'doing'],
            ['上下文构造', 'todo'],
            ['回答评估与引用', 'todo']
          ]
        },
        {
          id: 'agent-2', name: '智能体工作流', status: 'todo',
          desc: '编排模型规划、外部工具调用与长短期记忆状态。',
          checks: ['Function Calling', '任务规划与反思', '记忆与状态管理'],
          courses: [
            ['工具调用与参数', 'todo'],
            ['任务规划与编排', 'todo'],
            ['记忆与会话状态', 'todo']
          ]
        },
        {
          id: 'agent-3', name: '应用交付与评估', status: 'todo',
          desc: '从服务部署、自动化评测集到可观测性保障生产级交付。',
          checks: ['服务部署与网关', '任务集效果评测', '可观测性与防护'],
          courses: [
            ['应用部署与接口', 'todo'],
            ['任务集与效果评估', 'todo'],
            ['可观测性与异常处理', 'todo']
          ]
        }
      ]
    },
    {
      id: 'dl',
      name: '深度学习',
      status: 'todo',
      route: 'training',
      percent: 25,
      counts: [3, 2, 7],
      rec: {
        tag: 'first',
        title: 'MindSpore 框架核心与自动微分',
        desc: '建议从张量与自动微分基础出发，掌握 MindSpore 动态图与静态图执行机制。',
        target: 'dl-1-0'
      },
      focus: {
        title: '深度学习',
        tag: 'start',
        desc: '系统构建面向昇腾平台的深度学习理论与 MindSpore 工程实践能力。',
        checks: ['张量与自动微分', 'MindSpore 网络构建', '分布式训练与调优'],
        related: [{ name: 'MindSpore 深度学习入门到实战', target: 'dl-1-0' }]
      },
      groups: [
        {
          id: 'dl-0', name: '基础概念', status: 'done',
          desc: '夯实张量运算、损失函数与梯度下降优化基础。',
          checks: ['张量与自动微分', '损失函数设计', '泛化与正则化'],
          courses: [
            ['张量与自动微分', 'done'],
            ['损失函数与梯度下降', 'done'],
            ['训练、验证与泛化', 'done']
          ]
        },
        {
          id: 'dl-1', name: 'MindSpore 框架', status: 'doing',
          desc: '掌握 MindSpore 数据管道、网络定义与动静统一执行机制。',
          checks: ['Dataset 数据管道', 'Cell 网络与优化器', '动静统一加速'],
          courses: [
            ['数据管道与预处理', 'doing'],
            ['网络构建与优化器', 'doing'],
            ['动态图与静态图', 'todo']
          ]
        },
        {
          id: 'dl-2', name: '典型网络', status: 'todo',
          desc: '通过 CNN、序列模型与 Transformer 掌握核心网络建模。',
          checks: ['卷积神经网络', '序列建模架构', 'Transformer 基础'],
          courses: [
            ['卷积神经网络', 'todo'],
            ['序列建模', 'todo'],
            ['Transformer 基础', 'todo']
          ]
        },
        {
          id: 'dl-3', name: '训练与评估', status: 'todo',
          desc: '面向多卡分布式训练、精度性能分析与模型部署交付。',
          checks: ['分布式并行训练', '精度与性能 Profiling', '模型导出与部署'],
          courses: [
            ['分布式训练', 'todo'],
            ['精度与性能分析', 'todo'],
            ['模型保存与部署', 'todo']
          ]
        }
      ]
    }
  ];

  const PIXSO_CENTER = { x: 1162, y: 556 };
  const RING_MID = 128;
  const RING_OUTER = 320;

  let currentDomain = DOMAINS[0];
  let activeTab = 'all'; // Default tab is 全部模块 (课程知识图谱0)
  let graphNodes = [];
  let selectedId = null; // null = default state (课程知识图谱0)
  let hoveredRoot = false; // hover on center node => 课程知识图谱1
  let pan = { x: 0, y: 0 };
  let zoom = 1;
  let baseScale = 1;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function iconPath(type, status) {
    const st = status === 'done' ? 'done' : status === 'doing' ? 'doing' : 'todo';
    return `assets/pixso/${type}-${st}.svg?v=crystal1224`;
  }

  /* =========================================================
   * Build Graph Data (world coords relative to center 0,0)
   * ========================================================= */
  function buildGraph(domain) {
    const nodes = [];
    if (domain.usePixsoExact) {
      nodes.push({
        id: source.ROOT.id,
        type: 'root',
        title: source.ROOT.name,
        status: source.ROOT.status,
        x: 0,
        y: 0,
        parent: null,
        keywords: source.ROOT.keywords
      });

      source.MIDS.forEach(m => {
        const cx = m.disc.x + 36 - PIXSO_CENTER.x;
        const cy = m.disc.y + 36 - PIXSO_CENTER.y;
        nodes.push({
          id: m.id,
          type: 'branch',
          title: m.name,
          status: m.status,
          x: cx,
          y: cy,
          parent: source.ROOT.id,
          order: m.order.slice(),
          keywords: `${m.name} ${m.keywords}`
        });
      });

      source.LEAVES.forEach(l => {
        // Icon center in Pixso: box[0] + 19.5 + 16, box[1] + 16
        const lx = l.box[0] + 35.5 - PIXSO_CENTER.x;
        const ly = l.box[1] + 16 - PIXSO_CENTER.y;
        const course = source.COURSE[l.id];
        const kw = [
          l.label.join(' '),
          course?.title || '',
          ...(course?.chapters || []).flatMap(c => [c[1], ...c[2].map(it => it[1])])
        ].join(' ');
        nodes.push({
          id: l.id,
          type: 'course',
          title: l.label.join('\n'),
          status: l.status,
          x: lx,
          y: ly,
          parent: l.parent,
          pixsoCurve: l.curve,
          pixsoFull: l.full,
          keywords: kw
        });
      });
      return nodes;
    }

    // Generic 3-ring radial layout for GenAI / Agent / DL
    nodes.push({
      id: domain.id,
      type: 'root',
      title: domain.name,
      status: domain.status,
      x: 0,
      y: 0,
      parent: null,
      keywords: domain.name
    });

    const totalCourses = domain.groups.reduce((s, g) => s + g.courses.length, 0);
    const step = (Math.PI * 2) / totalCourses;
    const startAngle = -Math.PI / 2 - ((domain.groups[0].courses.length - 1) / 2) * step;
    let offset = 0;

    domain.groups.forEach(g => {
      const midAngle = startAngle + (offset + (g.courses.length - 1) / 2) * step;
      const mx = Math.cos(midAngle) * RING_MID;
      const my = Math.sin(midAngle) * RING_MID;
      const order = [];
      g.courses.forEach(([cname, cstatus], j) => {
        const cid = `${g.id}-${j}`;
        order.push(cid);
        const ca = startAngle + (offset + j) * step;
        nodes.push({
          id: cid,
          type: 'course',
          title: cname,
          status: cstatus,
          x: Math.cos(ca) * RING_OUTER,
          y: Math.sin(ca) * RING_OUTER,
          parent: g.id,
          keywords: `${g.name} ${cname}`
        });
      });
      nodes.push({
        id: g.id,
        type: 'branch',
        title: g.name,
        status: g.status,
        x: mx,
        y: my,
        parent: domain.id,
        order,
        groupData: g,
        keywords: `${g.name} ${g.desc}`
      });
      offset += g.courses.length;
    });

    return nodes;
  }

  /* =========================================================
   * Coordinate Transform (World -> Screen)
   * ========================================================= */
  function getTransform() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    baseScale = Math.max(0.55, Math.min(w / 820, h / 780, 1.06));
    const scale = baseScale * zoom;
    const cx = w * 0.52 + pan.x;
    const cy = h * 0.51 + pan.y;
    return { cx, cy, scale };
  }

  function worldToScreen(wx, wy, tf) {
    return { x: tf.cx + wx * tf.scale, y: tf.cy + wy * tf.scale };
  }

  function transformPixsoPath(d, tf) {
    // Convert Pixso absolute SVG path (centered at 1162, 556) into screen coordinates
    return d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, xStr, yStr) => {
      const sx = tf.cx + (parseFloat(xStr) - PIXSO_CENTER.x) * tf.scale;
      const sy = tf.cy + (parseFloat(yStr) - PIXSO_CENTER.y) * tf.scale;
      return `${sx.toFixed(1)} ${sy.toFixed(1)}`;
    });
  }

  /* =========================================================
   * Render Topbar Tabs & Top-Left Module Shortcuts
   * ========================================================= */
  function renderChrome() {
    const tabs = [{ id: 'all', name: '全部模块' }, ...DOMAINS];
    $('#modules').innerHTML = tabs.map(t =>
      `<button type="button" data-tab="${t.id}" aria-pressed="${t.id === activeTab}">${esc(t.name)}</button>`
    ).join('');

    const shortcuts = DOMAINS.filter(d => d.id !== currentDomain.id);
    $('#domainShortcuts').innerHTML = shortcuts.map(d =>
      `<button type="button" class="domain-shortcut" data-switch-domain="${d.id}">
        <img src="${iconPath('domain', d.status)}" alt="">
        <span>${esc(d.name)}</span>
      </button>`
    ).join('');
  }

  /* =========================================================
   * Build DOM Elements for Graph
   * ========================================================= */
  function mountGraph() {
    ringLayer.innerHTML =
      `<circle class="ring-outer" id="ringOuter" />` +
      `<circle class="ring-mid" id="ringMid" />`;

    edgeLayer.innerHTML = graphNodes
      .filter(n => n.parent)
      .map(n => `<path class="graph-edge" data-edge="${n.id}" />`)
      .join('');

    seqArrowLayer.innerHTML = '';

    nodeLayer.innerHTML = graphNodes.map(n => {
      if (n.type === 'root') {
        return `<button type="button" class="g-node root" data-node="${n.id}" aria-label="${esc(n.title)}">
          <span class="node-disc-wrap">
            <span class="node-halo" aria-hidden="true"></span>
            <span class="node-disc">
              <img class="node-icon" src="${iconPath('domain', n.status)}" alt="">
            </span>
          </span>
          <span class="node-label">${esc(n.title)}</span>
        </button>`;
      }
      if (n.type === 'branch') {
        return `<button type="button" class="g-node branch" data-node="${n.id}" aria-label="${esc(n.title)}">
          <span class="node-disc">
            <img class="node-icon" src="${iconPath('branch', n.status)}" alt="">
          </span>
          <span class="node-label">${esc(n.title)}</span>
        </button>`;
      }
      return `<button type="button" class="g-node course" data-node="${n.id}" aria-label="${esc(n.title.replace(/\n/g, ' '))}">
        <span class="node-leaf-wrap">
          <span class="node-leaf-halo" aria-hidden="true"></span>
          <span class="node-leaf-disc">
            <img class="node-icon" src="${iconPath('course', n.status)}" alt="">
          </span>
        </span>
        <span class="node-label">${esc(n.title)}</span>
      </button>`;
    }).join('');

    // Hover on center node previews 课程知识图谱1 when nothing is clicked
    const rootEl = nodeLayer.querySelector('.g-node.root');
    if (rootEl) {
      rootEl.addEventListener('pointerenter', () => {
        if (!selectedId) {
          hoveredRoot = true;
          updateGraphStates();
        }
      });
      rootEl.addEventListener('pointerleave', () => {
        if (hoveredRoot) {
          hoveredRoot = false;
          updateGraphStates();
        }
      });
    }
  }

  /* =========================================================
   * Draw Geometry (Nodes, Rings, Edges, Sequence Arrows)
   * ========================================================= */
  function draw() {
    const tf = getTransform();
    const posMap = new Map();

    // Rings
    const ringOuter = $('#ringOuter');
    const ringMid = $('#ringMid');
    if (ringOuter) {
      ringOuter.setAttribute('cx', tf.cx);
      ringOuter.setAttribute('cy', tf.cy);
      ringOuter.setAttribute('r', RING_OUTER * tf.scale);
    }
    if (ringMid) {
      ringMid.setAttribute('cx', tf.cx);
      ringMid.setAttribute('cy', tf.cy);
      ringMid.setAttribute('r', RING_MID * tf.scale);
    }

    // Nodes
    graphNodes.forEach(n => {
      const p = worldToScreen(n.x, n.y, tf);
      posMap.set(n.id, p);
      const el = nodeLayer.querySelector(`[data-node="${n.id}"]`);
      if (el) {
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      }
    });

    // Edges
    const selectedNode = selectedId ? graphNodes.find(n => n.id === selectedId) : null;
    graphNodes.filter(n => n.parent).forEach(n => {
      const pathEl = edgeLayer.querySelector(`[data-edge="${n.id}"]`);
      if (!pathEl) return;
      if (n.type === 'course' && n.pixsoCurve) {
        const useFull = selectedNode && selectedNode.id === n.id;
        pathEl.setAttribute('d', transformPixsoPath(useFull ? n.pixsoFull : n.pixsoCurve, tf));
      } else {
        const p = posMap.get(n.parent);
        const q = posMap.get(n.id);
        if (n.type === 'branch') {
          pathEl.setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
        } else {
          // Smooth outward cubic bezier for non-CANN domains
          const mx = p.x + (q.x - p.x) * 0.45;
          const my = p.y + (q.y - p.y) * 0.45;
          pathEl.setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
        }
      }
    });

    // Sequence arrows between child courses ONLY when a branch node is selected!
    // NEVER draw arrows between middle-ring branch nodes (strictly per user requirement).
    drawCourseSequenceArrows(selectedNode, tf, posMap);
  }

  function drawCourseSequenceArrows(selectedNode, tf, posMap) {
    if (!selectedNode || selectedNode.type !== 'branch' || !selectedNode.order || selectedNode.order.length < 2) {
      seqArrowLayer.innerHTML = '';
      return;
    }

    const r = RING_OUTER * tf.scale;
    const orderedNodes = selectedNode.order
      .map(id => graphNodes.find(n => n.id === id))
      .filter(Boolean);

    let html = '';
    for (let i = 0; i < orderedNodes.length - 1; i++) {
      const aNode = orderedNodes[i];
      const bNode = orderedNodes[i + 1];
      const p1 = posMap.get(aNode.id);
      const p2 = posMap.get(bNode.id);
      if (!p1 || !p2) continue;

      const ang1 = Math.atan2(p1.y - tf.cy, p1.x - tf.cx);
      const ang2 = Math.atan2(p2.y - tf.cy, p2.x - tf.cx);

      // Compute shortest signed angular delta
      let delta = ang2 - ang1;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;

      const dir = delta >= 0 ? 1 : -1;
      // Leave clean padding around each 32px leaf icon
      const padStart = (22 / Math.max(r, 120)) * dir;
      const padEnd = (24 / Math.max(r, 120)) * dir;

      if (Math.abs(delta) <= Math.abs(padStart) + Math.abs(padEnd)) continue;

      const sAng = ang1 + padStart;
      const eAng = ang2 - padEnd;

      const sx = tf.cx + Math.cos(sAng) * r;
      const sy = tf.cy + Math.sin(sAng) * r;
      const ex = tf.cx + Math.cos(eAng) * r;
      const ey = tf.cy + Math.sin(eAng) * r;

      const sweep = dir > 0 ? 1 : 0;
      html += `<path class="seq-arc" d="M${sx.toFixed(1)} ${sy.toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}" />`;

      // Tangent direction at arrow tip
      const tangent = eAng + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      const sz = 7.5;
      const tipX = ex + Math.cos(tangent) * 2;
      const tipY = ey + Math.sin(tangent) * 2;
      const leftX = tipX - Math.cos(tangent - 0.52) * sz;
      const leftY = tipY - Math.sin(tangent - 0.52) * sz;
      const rightX = tipX - Math.cos(tangent + 0.52) * sz;
      const rightY = tipY - Math.sin(tangent + 0.52) * sz;

      html += `<polygon class="seq-arrow" points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${leftX.toFixed(1)},${leftY.toFixed(1)} ${rightX.toFixed(1)},${rightY.toFixed(1)}" />`;
    }

    seqArrowLayer.innerHTML = html;
  }

  /* =========================================================
   * Update Visual Highlight States (4 Pixso States)
   * ========================================================= */
  function updateGraphStates() {
    const rootNode = graphNodes[0];
    const selectedNode = selectedId ? graphNodes.find(n => n.id === selectedId) : null;
    const isRootFocus = (!selectedNode && hoveredRoot) || (selectedNode && selectedNode.type === 'root');
    const isBranchFocus = selectedNode && selectedNode.type === 'branch';
    const isCourseFocus = selectedNode && selectedNode.type === 'course';
    const hasFocus = Boolean(isRootFocus || isBranchFocus || isCourseFocus);

    const ringOuter = $('#ringOuter');
    const ringMid = $('#ringMid');
    if (ringOuter) ringOuter.classList.toggle('has-focus', hasFocus);
    if (ringMid) ringMid.classList.toggle('visible', isRootFocus || isCourseFocus);

    // Determine highlighted nodes & edges
    const activeNodes = new Set();
    const activeEdges = new Set();

    if (isRootFocus) {
      // Frame 4 (课程知识图谱1): root + all direct middle branches (NO arrows between branches!)
      activeNodes.add(rootNode.id);
      graphNodes.filter(n => n.type === 'branch').forEach(b => {
        activeNodes.add(b.id);
        activeEdges.add(b.id);
      });
    } else if (isBranchFocus) {
      // Frame 2 (704-95590): root + selected branch + its child courses + sequence arrows
      activeNodes.add(rootNode.id);
      activeNodes.add(selectedNode.id);
      activeEdges.add(selectedNode.id);
      graphNodes.filter(n => n.parent === selectedNode.id).forEach(c => {
        activeNodes.add(c.id);
        activeEdges.add(c.id);
      });
    } else if (isCourseFocus) {
      // Frame 1 (704-96725): root + parent branch + selected course
      activeNodes.add(rootNode.id);
      activeNodes.add(selectedNode.parent);
      activeNodes.add(selectedNode.id);
      activeEdges.add(selectedNode.parent);
      activeEdges.add(selectedNode.id);
    }

    graphNodes.forEach(n => {
      const el = nodeLayer.querySelector(`[data-node="${n.id}"]`);
      if (!el) return;
      el.classList.remove('dimmed', 'is-active', 'is-selected', 'is-related', 'is-path');

      if (!hasFocus) return; // Default state (课程知识图谱0)

      if (!activeNodes.has(n.id)) {
        el.classList.add('dimmed');
        return;
      }

      if (n.type === 'root') {
        if (isRootFocus || isBranchFocus) el.classList.add('is-active');
        else if (isCourseFocus) el.classList.add('is-path');
      } else if (n.type === 'branch') {
        if (isBranchFocus && n.id === selectedNode.id) el.classList.add('is-selected');
        else if (isCourseFocus) el.classList.add('is-path');
        else el.classList.add('is-related');
      } else if (n.type === 'course') {
        if (isCourseFocus && n.id === selectedNode.id) el.classList.add('is-selected');
        else el.classList.add('is-related');
      }
    });

    graphNodes.filter(n => n.parent).forEach(n => {
      const edgeEl = edgeLayer.querySelector(`[data-edge="${n.id}"]`);
      if (!edgeEl) return;
      edgeEl.classList.remove('active', 'dimmed');
      if (!hasFocus) return;
      if (activeEdges.has(n.id)) edgeEl.classList.add('active');
      else edgeEl.classList.add('dimmed');
    });

    draw();
  }

  /* =========================================================
   * Render Left Sidebar (Overview / Branch / Course Detail)
   * ========================================================= */
  function renderTag(key) {
    const t = source.TAGS[key];
    if (!t) return '';
    return `<span class="pill-tag ${esc(t.cls)}">${esc(t.text)}</span>`;
  }

  function renderGauge(percent, subtitle) {
    const pct = Math.max(0, Math.min(100, percent));
    const r = 48;
    const cx = 60;
    const cy = 58;
    const angle = (pct / 100) * Math.PI;
    const endX = cx - r * Math.cos(angle);
    const endY = cy - r * Math.sin(angle);
    const largeArc = 0;
    const trackD = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
    const fillD = pct > 0 ? `M ${cx - r} ${cy} A ${r} ${r} 0 ${largeArc} 1 ${endX.toFixed(1)} ${endY.toFixed(1)}` : '';

    return `<div class="gauge">
      <svg viewBox="0 0 120 68" fill="none">
        <path d="${trackD}" stroke="#eef0f4" stroke-width="8" stroke-linecap="round"/>
        ${fillD ? `<path d="${fillD}" stroke="#0a59f7" stroke-width="8" stroke-linecap="round"/>` : ''}
      </svg>
      <div class="gauge-val">${pct}%</div>
      <div class="gauge-sub">${esc(subtitle)}</div>
    </div>`;
  }

  function lessonTypeIcon(type) {
    if (type === 'video') {
      return `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.25">
        <circle cx="8" cy="8" r="6"/>
        <path d="M6.8 5.6 10.6 8l-3.8 2.4V5.6Z" fill="currentColor" stroke="none"/>
      </svg>`;
    }
    if (type === 'cert') {
      return `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5.5 2.5h5M6.5 2.5v3.8L3.2 12.5a1 1 0 0 0 .9 1.5h7.8a1 1 0 0 0 .9-1.5L9.5 6.3V2.5"/>
        <path d="M5 10.5h6"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 2h5.5L13 5.5V14H4V2Z"/>
      <path d="M9.5 2v3.5H13M6 8.5h5M6 11h3.5"/>
    </svg>`;
  }

  function lessonStatusRing(state) {
    if (state === 'done') {
      return `<svg class="lesson-ring" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="6" stroke="#09aa71" stroke-width="2"/>
      </svg>`;
    }
    if (state === 'doing') {
      return `<svg class="lesson-ring" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="6" stroke="rgba(0,0,0,0.08)" stroke-width="2"/>
        <path d="M8 2 A6 6 0 1 1 2.8 11" stroke="#0a59f7" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg class="lesson-ring" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>
    </svg>`;
  }

  function chapterBadgeIcon(isCert) {
    if (isCert) {
      return `<span class="chapter-badge-icon blue">
        <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round">
          <circle cx="9" cy="9" r="6.5"/>
          <path d="M9 5.5l1.1 2.2 2.4.35-1.75 1.7.4 2.4L9 11l-2.15 1.15.4-2.4-1.75-1.7 2.4-.35L9 5.5Z"/>
        </svg>
      </span>`;
    }
    return `<span class="chapter-badge-icon green">
      <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 4.5C7 3.2 4.2 3.2 2.5 4v9.8c1.7-.8 4.5-.8 6.5.5 2-1.3 4.8-1.3 6.5-.5V4c-1.7-.8-4.5-.8-6.5.5ZM9 4.5v9.8"/>
      </svg>
    </span>`;
  }

  function buildGenericCourse(node) {
    const title = node.title.replace(/\n/g, ' ');
    const progress = node.status === 'done' ? 100 : node.status === 'doing' ? 55 : 0;
    return {
      title,
      rating: '4.82',
      learners: '1,640',
      minutes: 140,
      level: '中级',
      progress,
      lessons: [Math.round(8 * progress / 100), 8],
      chapters: [
        ['章节一：理论篇', `${title} 核心原理`, [
          ['doc', '材料：概念与体系介绍'],
          ['video', '核心机制与工作流程'],
          ['video', '关键参数与设计要点']
        ]],
        ['章节二：实践篇', '环境搭建与工程实战', [
          ['doc', '材料：实验环境说明'],
          ['video', '基础示例运行与调试'],
          ['video', '典型场景进阶优化']
        ]],
        ['章节三：微认证', '检验所学，完成课程认证', [
          ['cert', '课程能力微认证']
        ]]
      ]
    };
  }

  function renderSidebar() {
    const selectedNode = selectedId ? graphNodes.find(n => n.id === selectedId) : null;
    const cta = $('#learn');
    const detailEl = $('#detail');

    // State 4: Course leaf detail (704-96725.png)
    if (selectedNode && selectedNode.type === 'course') {
      const course = (currentDomain.usePixsoExact && source.COURSE[selectedNode.id])
        ? source.COURSE[selectedNode.id]
        : buildGenericCourse(selectedNode);

      $('#panelTitle').textContent = course.title;

      const totalLessons = course.chapters.reduce((s, c) => s + c[2].length, 0);
      const doneCount = course.lessons ? course.lessons[0] : Math.round(totalLessons * course.progress / 100);
      const totalCount = course.lessons ? course.lessons[1] : totalLessons;

      let runningIndex = 0;
      const chaptersHtml = course.chapters.map(([tagLabel, chTitle, lessons], ci) => {
        const isCert = ci === course.chapters.length - 1 || tagLabel.includes('微认证');
        const rowsHtml = lessons.map(([ltype, ltext], li) => {
          runningIndex++;
          let ringState = 'todo';
          if (course.progress === 100) ringState = 'done';
          else if (runningIndex <= doneCount) ringState = 'done';
          else if (runningIndex === doneCount + 1 && course.progress > 0) ringState = 'doing';
          return `<li class="lesson-row">
            <span class="lesson-left">
              <span class="lesson-type-icon">${lessonTypeIcon(ltype)}</span>
              <span class="lesson-text">${li + 1}. ${esc(ltext)}</span>
            </span>
            ${lessonStatusRing(ringState)}
          </li>`;
        }).join('');

        return `<section class="chapter-card">
          <div class="chapter-top">
            ${chapterBadgeIcon(isCert)}
            <span class="chapter-tag">${esc(tagLabel)}</span>
          </div>
          <h4 class="chapter-title">${esc(chTitle)}</h4>
          <ol class="lesson-list">${rowsHtml}</ol>
        </section>`;
      }).join('');

      detailEl.innerHTML = `
        <div class="course-metrics">
          <div class="course-metric"><small>课程评分</small><strong>${esc(course.rating)}<span>分</span></strong></div>
          <div class="course-metric"><small>学习人数</small><strong>${esc(course.learners)}<span>人</span></strong></div>
          <div class="course-metric"><small>学习时长</small><strong>${esc(course.minutes)}<span>min</span></strong></div>
          <div class="course-metric"><small>难度等级</small><strong>${esc(course.level)}</strong></div>
        </div>
        <div class="course-progress-head">
          <span>学习进度：${course.progress}%</span>
          <small>已学 ${doneCount} / ${totalCount} 课时</small>
        </div>
        <div class="course-progress-track" role="progressbar" aria-valuenow="${course.progress}" aria-valuemin="0" aria-valuemax="100">
          <i class="course-progress-fill" style="width:${course.progress}%"></i>
        </div>
        <div class="course-cert-row">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.2">
            <circle cx="8" cy="8" r="6"/>
            <path d="M5.5 8l1.7 1.7L10.8 6"/>
          </svg>
          <span>课程认证</span>
        </div>
        ${chaptersHtml}
      `;

      cta.textContent = course.progress >= 90 ? '开始认证' : '开始课程学习';
      cta.href = `../../course-preview.html?course=${currentDomain.route}`;
      cta.removeAttribute('data-target-node');
      detailEl.scrollTop = 0;
      return;
    }

    // Overview (default / root) OR Middle Branch (e.g. CATLASS)
    $('#panelTitle').textContent = '课程掌握状态图谱';

    let percent, counts, rec, focus, ctaTarget;

    if (selectedNode && selectedNode.type === 'branch') {
      const childCourses = graphNodes.filter(n => n.parent === selectedNode.id);
      counts = [
        childCourses.filter(c => c.status === 'done').length,
        childCourses.filter(c => c.status === 'doing').length,
        childCourses.filter(c => c.status === 'todo').length
      ];
      if (currentDomain.usePixsoExact && source.MID_DETAIL[selectedNode.id]) {
        const md = source.MID_DETAIL[selectedNode.id];
        percent = md.percent;
        rec = md.rec;
        focus = {
          title: selectedNode.title,
          tag: md.tag,
          desc: md.desc,
          checks: md.checks,
          related: md.related
        };
      } else {
        const g = selectedNode.groupData;
        percent = childCourses.length
          ? Math.round(((counts[0] + counts[1] * 0.5) / childCourses.length) * 100)
          : 0;
        const firstNext = childCourses.find(c => c.status !== 'done') || childCourses[0];
        rec = {
          tag: percent === 100 ? 'next' : percent === 0 ? 'first' : 'weak',
          title: `${selectedNode.title} 系列课程`,
          desc: g.desc,
          target: firstNext ? firstNext.id : selectedNode.id
        };
        focus = {
          title: selectedNode.title,
          tag: percent === 100 ? 'good' : percent === 0 ? 'start' : 'urgent',
          desc: g.desc,
          checks: g.checks,
          related: childCourses.slice(0, 2).map(c => ({ name: c.title.replace(/\n/g, ' '), target: c.id }))
        };
      }
      ctaTarget = (childCourses.find(c => c.status !== 'done') || childCourses[0])?.id || rec.target;
    } else if (currentDomain.usePixsoExact) {
      percent = source.OVERVIEW.percent;
      counts = source.OVERVIEW.counts;
      rec = source.OVERVIEW.rec;
      focus = source.OVERVIEW.focus;
      ctaTarget = rec.target;
    } else {
      percent = currentDomain.percent;
      counts = currentDomain.counts;
      rec = currentDomain.rec;
      focus = currentDomain.focus;
      ctaTarget = rec.target;
    }

    detailEl.innerHTML = `
      <div class="progress-overview">
        ${renderGauge(percent, '总体进度')}
        <div class="counts">
          <div class="count-item">
            <span class="count-label"><i class="done"></i>已掌握</span>
            <div class="count-num">${counts[0]}<span>门</span></div>
          </div>
          <div class="count-item">
            <span class="count-label"><i class="doing"></i>进行中</span>
            <div class="count-num">${counts[1]}<span>门</span></div>
          </div>
          <div class="count-item">
            <span class="count-label"><i class="todo"></i>未学习</span>
            <div class="count-num">${counts[2]}<span>门</span></div>
          </div>
        </div>
      </div>

      <button type="button" class="recommend-card" data-target-node="${esc(rec.target)}">
        <div class="recommend-head">
          <span class="recommend-title">
            <img src="assets/pixso/sparkle.svg" alt="">
            智能推荐学习
          </span>
          ${renderTag(rec.tag)}
        </div>
        <div class="recommend-inner">
          <h4>${esc(rec.title)}</h4>
          <p>${esc(rec.desc)}</p>
        </div>
      </button>

      <div class="focus-head">
        <h3>${esc(focus.title)}</h3>
        ${renderTag(focus.tag)}
      </div>
      <p class="focus-desc">${esc(focus.desc)}</p>

      <span class="section-label">常见考查能力/考核点</span>
      <ul class="check-list">
        ${focus.checks.map(c => `<li><svg class="check-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M3.2 8.2 6.4 11.4 12.8 4.8" stroke="#0a59f7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(c)}</span></li>`).join('')}
      </ul>

      <span class="section-label">推荐关联课程/实战项目</span>
      <div class="related-list">
        ${focus.related.map(r => `
          <button type="button" class="related-item" data-target-node="${esc(r.target)}">
            <span class="related-item-left">
              <img src="assets/pixso/course-doc.svg" alt="">
              <span>${esc(r.name)}</span>
            </span>
            <img class="related-arrow" src="assets/pixso/chevron-right.svg" alt="">
          </button>
        `).join('')}
      </div>
    `;

    cta.textContent = '开始课程学习';
    cta.href = `#${ctaTarget}`;
    cta.dataset.targetNode = ctaTarget;
    detailEl.scrollTop = 0;
  }

  /* =========================================================
   * Selection & Domain Switching
   * ========================================================= */
  function selectNode(id) {
    if (!id) {
      selectedId = null;
      hoveredRoot = false;
      updateGraphStates();
      renderSidebar();
      $('#announcement').textContent = '已返回课程知识图谱默认视图';
      return;
    }
    const target = graphNodes.find(n => n.id === id);
    if (!target) return;
    selectedId = target.id;
    hoveredRoot = false;
    updateGraphStates();
    renderSidebar();
    $('#announcement').textContent = `已选择 ${target.title.replace(/\n/g, ' ')}`;
  }

  function switchDomain(domainId, tabId) {
    currentDomain = DOMAINS.find(d => d.id === domainId) || DOMAINS[0];
    activeTab = tabId || domainId;
    selectedId = null;
    hoveredRoot = false;
    pan = { x: 0, y: 0 };
    zoom = 1;
    graphNodes = buildGraph(currentDomain);
    renderChrome();
    mountGraph();
    updateGraphStates();
    renderSidebar();
  }

  function resetView() {
    pan = { x: 0, y: 0 };
    zoom = 1;
    selectNode(null);
  }

  function zoomBy(factor) {
    zoom = Math.max(0.6, Math.min(1.75, zoom * factor));
    draw();
  }

  /* =========================================================
   * Event Listeners
   * ========================================================= */
  document.addEventListener('click', e => {
    const nodeBtn = e.target.closest('[data-node]');
    if (nodeBtn) {
      const nid = nodeBtn.dataset.node;
      // Clicking already-selected node toggles back to default view
      selectNode(selectedId === nid ? null : nid);
      return;
    }

    const targetBtn = e.target.closest('[data-target-node]');
    if (targetBtn) {
      e.preventDefault();
      const tid = targetBtn.dataset.targetNode;
      if (graphNodes.some(n => n.id === tid)) {
        selectNode(tid);
      }
      return;
    }

    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      const tid = tabBtn.dataset.tab;
      switchDomain(tid === 'all' ? 'cann' : tid, tid);
      $('#search').value = '';
      $('#results').hidden = true;
      return;
    }

    const shortcutBtn = e.target.closest('[data-switch-domain]');
    if (shortcutBtn) {
      const did = shortcutBtn.dataset.switchDomain;
      switchDomain(did, did);
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const act = actionBtn.dataset.action;
      if (act === 'in') zoomBy(1.12);
      else if (act === 'out') zoomBy(1 / 1.12);
      else if (act === 'reset') resetView();
      else if (act === 'collapse') {
        document.body.classList.toggle('panel-collapsed');
        $('#expand').hidden = !document.body.classList.contains('panel-collapsed');
        requestAnimationFrame(draw);
      }
    }
  });

  // Search
  $('#search').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    const results = $('#results');
    results.hidden = !q;
    if (!q) return;
    const matches = graphNodes.filter(n =>
      (n.keywords || n.title).toLowerCase().replace(/\n/g, ' ').includes(q)
    );
    results.innerHTML = matches.length
      ? matches.slice(0, 8).map(n =>
          `<button type="button" data-target-node="${n.id}">
            <span>${esc(n.title.replace(/\n/g, ' '))}</span>
            <small>${n.type === 'course' ? '课程' : n.type === 'branch' ? '分类' : '模块'}</small>
          </button>`
        ).join('')
      : '<p>当前模块未找到匹配节点</p>';
  });

  $('#results').addEventListener('click', () => {
    $('#results').hidden = true;
  });

  $('#search').addEventListener('keydown', e => {
    if (e.key === 'Escape') $('#results').hidden = true;
    if (e.key === 'Enter') $('#results button')?.click();
  });

  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.search')) $('#results').hidden = true;
  });

  // Pan & click-empty-stage-to-reset
  let drag = null;
  let dragged = false;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a')) return;
    drag = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    dragged = false;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragged = true;
    pan = { x: drag.px + dx, y: drag.py + dy };
    draw();
  });
  stage.addEventListener('pointerup', e => {
    if (drag && !dragged && !e.target.closest('button, a')) {
      if (selectedId) selectNode(null);
    }
    drag = null;
  });
  stage.addEventListener('pointercancel', () => { drag = null; });

  stage.addEventListener('wheel', e => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 1.05 : 1 / 1.05);
  }, { passive: false });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && selectedId) selectNode(null);
  });

  new ResizeObserver(draw).observe(stage);

  // Initialize view (default: 课程知识图谱0: 全部模块 + CANN 算子; supports ?domain= & ?select=)
  const params = new URLSearchParams(location.search);
  const domainAlias = {
    cann: 'cann', operator: 'cann',
    genai: 'genai', inference: 'genai',
    agent: 'agent',
    dl: 'dl', training: 'dl'
  };
  const requestedDomain = domainAlias[params.get('domain')];
  if (requestedDomain) {
    switchDomain(requestedDomain, requestedDomain === 'cann' ? 'all' : requestedDomain);
  } else {
    switchDomain('cann', 'all');
  }
  const initialSelect = params.get('select');
  if (initialSelect && graphNodes.some(n => n.id === initialSelect)) {
    selectNode(initialSelect);
  }
})();
