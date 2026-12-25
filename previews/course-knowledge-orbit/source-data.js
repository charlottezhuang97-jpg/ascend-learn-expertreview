/* Imported course content from ascend-course-graph--1228(1), 2026-11-30. */
(() => {
/* =========================================================
 * 图谱数据：坐标全部取自设计稿（1920 × 1080 画板，单位 px）
 * status: done 已掌握（绿） / doing 进行中（蓝） / todo 未学习（灰）
 * ========================================================= */
const CENTER = { x: 1162, y: 556 };
const RING_OUTER = 320; // 椭圆 11405 640×640
const RING_MID = 128;   // 椭圆 11401 256×256

const STATUS_THEME = { done: 'green', doing: 'blue', todo: 'gray' };
const STATUS_TEXT = { done: '已掌握', doing: '进行中', todo: '未学习' };

/* ---------- 中心节点 ---------- */
const ROOT = {
  id: 'cann', level: 'center', name: 'CANN 算子', status: 'doing',
  icon: { x: 1129.5, y: 524, size: 64 },   // 组件集 14
  disc: { x: 1106, y: 500, size: 112 },    // 椭圆 11399
  keywords: 'cann 算子 operator'
};

/* ---------- 中间节点（立方体 48，圆盘 72） ---------- */
const MIDS = [
  { id: 'asc', name: 'Ascend C 算子开发', status: 'doing', icon: { x: 1137.5, y: 404 }, disc: { x: 1125, y: 392 },
    order: ['acIntro', 'acAdv', 'acCube', 'acCV'], keywords: 'ascend c ascendc vector cube' },
  { id: 'catlass', name: 'CATLASS 算子开发', status: 'doing', icon: { x: 1258.5, y: 492 }, disc: { x: 1246, y: 480 },
    order: ['ctIntro', 'ctAdv', 'ctPro'], keywords: 'catlass gemm 模板' },
  { id: 'c950', name: '950系列算子开发', status: 'doing', icon: { x: 1211.5, y: 634 }, disc: { x: 1199, y: 622 },
    order: ['cannArch', 'cannFull', 'opMust', 'perf950'], keywords: '950 ascend950' },
  { id: 'triton', name: 'Triton 算子开发', status: 'done', icon: { x: 1063.5, y: 634 }, disc: { x: 1052, y: 622 },
    order: ['trIntro', 'trAdv', 'trPro'], keywords: 'triton' },
  { id: 'debug', name: '算子开发调试调优', status: 'todo', icon: { x: 1017.5, y: 492 }, disc: { x: 1006, y: 480 },
    order: ['msDebug', 'msTune', 'gemm'], keywords: 'mindstudio 调试 调优 debug' }
];

/* ---------- 外围节点（三棱锥 32） ----------
 * box: 设计稿中“容器”左上角；图标位于 (box.x + 19.5, box.y)
 * curve: 与父节点之间的连线（贝塞尔曲线，已按设计稿描摹拟合，两端裁切到圆盘 / 图标边缘）
 * full:  同一条曲线的完整版本（圆心到图标），用于“外围节点选中”时压在白色圆盘之上的路径高亮
 */
const LEAVES = [
  { id: 'acIntro', parent: 'asc', status: 'done', box: [950, 265], label: ['Ascend C 入门', '简单Vector算子开发'],
    curve: 'M1141.7 398.2C1100.7 357.5 1022.3 341.2 990.3 294.9', full: 'M1162.0 428.0C1135.0 360.1 1019.3 350.1 985.5 287.0' },
  { id: 'acAdv', parent: 'asc', status: 'done', box: [1060, 223], label: ['Ascend C 进阶', '泛化 Vector算子开发'],
    curve: 'M1154.9 392.7C1140.3 349.4 1107.1 302.7 1097.1 253.9', full: 'M1162.0 428.0C1160.4 372.7 1105.0 310.6 1095.5 245.0' },
  { id: 'acCube', parent: 'asc', status: 'doing', box: [1194, 222], label: ['Ascend C 高级', 'Cube 算子开发'],
    curve: 'M1169.4 392.7C1184.7 349.1 1219.4 301.7 1228.2 253.0', full: 'M1162.0 428.0C1163.7 372.6 1222.2 309.4 1229.5 244.0' },
  { id: 'acCV', parent: 'asc', status: 'todo', box: [1302, 265], label: ['Ascend C 高级', 'CV 融合算子'],
    curve: 'M1181.7 397.8C1222.2 358.6 1304.3 344.3 1333.3 295.2', full: 'M1162.0 428.0C1184.4 360.4 1308.1 354.5 1337.5 287.0' },

  { id: 'ctIntro', parent: 'catlass', status: 'done', box: [1395, 355], label: ['CATLASS', '算子开发入门'],
    curve: 'M1314.1 499.6C1354.2 470.3 1374.8 418.3 1422.5 382.6', full: 'M1282.0 516.0C1348.8 494.7 1365.0 420.6 1430.5 377.0' },
  { id: 'ctAdv', parent: 'catlass', status: 'doing', box: [1432, 447], label: ['CATLASS', '算子开发进阶'],
    curve: 'M1316.9 507.1C1364.1 494.0 1412.5 477.6 1457.0 470.5', full: 'M1282.0 516.0C1343.5 501.9 1409.3 476.4 1467.5 469.0' },
  { id: 'ctPro', parent: 'catlass', status: 'todo', box: [1448, 540], label: ['CATLASS', '算子开发高级'],
    curve: 'M1317.9 513.4C1369.1 516.4 1408.7 547.2 1472.5 560.0', full: 'M1282.0 516.0C1356.0 501.3 1398.5 548.4 1483.5 562.0' },

  { id: 'cannArch', parent: 'c950', status: 'done', box: [1431, 633], label: ['CANN 技术架构的', '变与不变'],
    curve: 'M1271.0 658.7C1333.3 656.8 1402.6 642.1 1455.5 652.4', full: 'M1235.0 658.0C1309.3 663.9 1402.5 637.1 1466.5 655.0' },
  { id: 'cannFull', parent: 'c950', status: 'doing', box: [1395, 715], label: ['CANN 算子开发', '全链路体验升级'],
    curve: 'M1266.9 674.7C1313.0 693.5 1375.7 704.1 1420.4 730.5', full: 'M1235.0 658.0C1282.1 691.0 1374.8 698.2 1430.5 737.0' },
  { id: 'opMust', parent: 'c950', status: 'doing', box: [1312, 795], label: ['算子编程必修课', '(Ascend C)'],
    curve: 'M1253.2 689.1C1279.9 728.0 1317.8 765.8 1341.4 805.8', full: 'M1235.0 658.0C1260.7 712.0 1319.5 762.1 1347.5 817.0' },
  { id: 'perf950', parent: 'c950', status: 'todo', box: [1194, 848], label: ['面向 Ascend 950的', '性能调优必修课'],
    curve: 'M1237.8 693.9C1238.5 747.0 1226.1 803.5 1228.6 857.0', full: 'M1235.0 658.0C1245.6 725.0 1222.8 800.6 1229.5 870.0' },

  { id: 'trIntro', parent: 'triton', status: 'done', box: [941, 795], label: ['面向昇腾 Triton', '算子开发入门'],
    curve: 'M1070.3 689.4C1043.5 729.8 1006.5 764.3 982.5 805.8', full: 'M1088.0 658.0C1060.9 717.1 1005.2 759.7 976.5 817.0' },
  { id: 'trAdv', parent: 'triton', status: 'done', box: [858, 715], label: ['面向昇腾 Triton', '算子开发进阶'],
    curve: 'M1060.2 680.9C1018.4 704.9 961.3 704.5 904.0 731.7', full: 'M1088.0 658.0C1044.5 709.2 968.4 696.8 893.5 737.0' },
  { id: 'trPro', parent: 'triton', status: 'done', box: [821, 633], label: ['面向昇腾 Triton', '算子开发高级'],
    curve: 'M1053.6 668.8C996.5 677.4 932.9 647.7 867.5 653.7', full: 'M1088.0 658.0C1019.5 692.6 939.2 642.2 856.5 655.0' },

  { id: 'msDebug', parent: 'debug', status: 'todo', box: [805, 540], label: ['MindStudio 实战精讲', '算子调试工具'],
    curve: 'M1006.0 515.5C958.2 522.3 907.2 554.5 851.5 561.0', full: 'M1042.0 516.0C981.0 503.6 914.9 558.0 840.5 562.0' },
  { id: 'msTune', parent: 'debug', status: 'todo', box: [821, 447], label: ['MindStudio 实战精讲', '算子调优工具'],
    curve: 'M1007.4 505.9C960.0 492.3 911.1 478.7 866.9 470.8', full: 'M1042.0 516.0C980.8 498.2 914.0 478.3 856.5 469.0' },
  { id: 'gemm', parent: 'debug', status: 'todo', box: [858, 356], label: ['GEMM 类', '算子调优'],
    curve: 'M1011.7 496.5C975.9 466.3 942.9 415.7 901.3 383.7', full: 'M1042.0 516.0C991.0 494.4 950.5 417.4 893.5 378.0' }
];

/* ---------- 左上角模块入口 ---------- */
const MODULE_ENTRIES = [
  { id: 'genai', name: '生成式 AI与模型', theme: 'blue', x: 436 },
  { id: 'agent', name: 'AI 应用与智能体', theme: 'gray', x: 555 },
  { id: 'dl', name: '深度学习', theme: 'gray', x: 674 }
];
const TABS = [
  { id: 'all', name: '全部模块' },
  { id: 'cann', name: 'CANN 算子' },
  { id: 'genai', name: '生成式 AI与模型' },
  { id: 'agent', name: 'AI 应用与智能体' },
  { id: 'dl', name: '深度学习' }
];

/* =========================================================
 * 侧栏内容
 * ========================================================= */
const TAGS = {
  urgent: { text: '急需巩固', cls: 'tag-orange' },
  weak: { text: '严重短板', cls: 'tag-blue' },
  steady: { text: '稳步提升', cls: 'tag-blue' },
  good: { text: '掌握良好', cls: 'tag-green' },
  next: { text: '进阶拓展', cls: 'tag-purple' },
  start: { text: '尚未开始', cls: 'tag-gray' },
  first: { text: '优先学习', cls: 'tag-blue' }
};

/* 总览（默认 / 中心节点） */
const OVERVIEW = {
  percent: 62, counts: [8, 5, 7],
  rec: { tag: 'weak', title: 'Ascend C 进阶: Cube 矩阵流水', desc: '建议优先突破该节点，攻克 Vector/Cube 多核流水线调度与双缓冲瓶颈。', target: 'acCube' },
  focus: {
    title: 'Ascend C', tag: 'urgent', target: 'asc',
    desc: 'CANN 核心算子开发范式，基于 C/C++ 原生算子语言',
    checks: ['Vector/Cube 编程范式', 'T-Pipeine 是步流水', '核函数调度'],
    related: [{ name: 'Asend C 原生算子全系列课程', target: 'asc' }]
  },
  button: '开始课程学习'
};

/* 中间节点详情 */
const MID_DETAIL = {
  asc: {
    percent: 58,
    rec: { tag: 'weak', title: 'Ascend C 进阶: Cube 矩阵流水', desc: '建议优先突破该节点，攻克 Vector/Cube 多核流水线调度与双缓冲瓶颈。', target: 'acCube' },
    tag: 'urgent',
    desc: 'CANN 核心算子开发范式，基于 C/C++ 原生算子语言，覆盖 Vector、Cube 与 CV 融合算子的完整开发与调优链路',
    checks: ['Vector/Cube 编程范式', '流水线并行与双缓冲', '核函数调度'],
    related: [{ name: 'Ascend C 原生算子全系列课程', target: 'acIntro' }, { name: '算子编程必修课(Ascend C)', target: 'opMust' }]
  },
  catlass: {
    percent: 40,
    rec: { tag: 'weak', title: 'CATLASS 算子开发全系列课程', desc: '课程重点讲解Swizzle排布方式的优化作用，以及在Atlas A2芯片上性能提升技巧。', target: 'ctAdv' },
    tag: 'urgent',
    desc: '本课程将介绍昇腾算子模板化开发（CATLASS）的实操经验，通过GroupGEMM的算子实现案例，掌握模板参数化设计在矩阵乘法中的扩展应用',
    checks: ['矩阵乘(matmul)算子', 'GroupGEMM的算子实现', '算子模版运用'],
    related: [{ name: '算子开发概述', target: 'cannArch' }, { name: ' Ascend C 算子开发(入门)', target: 'acIntro' }]
  },
  c950: {
    percent: 45,
    rec: { tag: 'first', title: '面向 Ascend 950 的性能调优必修课', desc: '建议结合 950 新架构特性，重点掌握访存带宽优化与多核负载均衡调优方法。', target: 'perf950' },
    tag: 'steady',
    desc: '面向新一代 Ascend 950 系列芯片，系统讲解架构演进、全链路开发工具与性能调优方法，帮助开发者快速迁移与优化算子',
    checks: ['950 架构新特性', '全链路开发工具', '多核负载均衡'],
    related: [{ name: 'CANN 算子开发全链路体验升级', target: 'cannFull' }, { name: '算子编程必修课(Ascend C)', target: 'opMust' }]
  },
  triton: {
    percent: 100,
    rec: { tag: 'next', title: '昇腾 Triton 进阶：自动调优实践', desc: '你已掌握 Triton 基础与进阶内容，建议挑战 autotune 配置与多核切分策略。', target: 'trPro' },
    tag: 'good',
    desc: '基于 Python 的 Triton 算子开发方式，降低昇腾算子开发门槛，覆盖从入门示例到融合算子的高级实践',
    checks: ['Triton 编程模型', 'Block 切分与掩码', 'autotune 自动调优'],
    related: [{ name: '面向昇腾 Triton 算子开发入门', target: 'trIntro' }, { name: '面向昇腾 Triton 算子开发高级', target: 'trPro' }]
  },
  debug: {
    percent: 0,
    rec: { tag: 'first', title: 'MindStudio 实战精讲：算子调试工具', desc: '建议从调试工具入门，掌握 msDebug 断点调试与 msProf 性能采集的基本用法。', target: 'msDebug' },
    tag: 'start',
    desc: '借助 MindStudio 全流程工具链完成算子的功能调试、精度比对与性能调优，定位并解决开发过程中的典型问题',
    checks: ['msDebug 断点调试', 'msProf 性能采集', 'GEMM 类算子调优'],
    related: [{ name: 'MindStudio 实战精讲：算子调试工具', target: 'msDebug' }, { name: 'GEMM 类算子调优', target: 'gemm' }]
  }
};

/* 课程详情（外围节点）
 * chapters: [标签, 标题, [[类型, 名称], ...]]   类型：doc 材料 / video 视频 / cert 认证
 */
const COURSE = {
  acIntro: { title: 'Ascend C 算子开发(入门)', rating: '4.84', learners: '2,520', minutes: 160, level: '中级', progress: 90, lessons: [11, 12],
    chapters: [
      ['章节一：理论篇', '什么是Ascend C 算子', [['doc', '材料：从人工智能到算子'], ['video', '昇腾硬件架构介绍'], ['video', '算子开发的问题与挑战'], ['video', 'Host与Device'], ['video', '核函数'], ['video', '完整核函数泛讲']]],
      ['章节二：实践篇', '算子开发环境搭建', [['doc', '材料：环境部署概述'], ['video', '在CPU上部署开发'], ['video', '在香橙派上部署开发'], ['video', '在华为云ModelArts上部署开发']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '初级算子开发能力认证']]]
    ] },
  acAdv: { title: 'Ascend C 算子开发(进阶)', rating: '4.79', learners: '1,864', minutes: 210, level: '中级', progress: 100,
    chapters: [
      ['章节一：理论篇', '泛化 Vector 算子设计', [['doc', '材料：Vector 算子泛化思路'], ['video', '多数据类型与 Shape 泛化'], ['video', 'Tiling 策略设计'], ['video', '动态 Shape 支持']]],
      ['章节二：实践篇', '泛化算子工程实战', [['doc', '材料：工程模板说明'], ['video', 'Add 算子泛化实现'], ['video', 'LeakyRelu 算子泛化实现']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '中级算子开发能力认证']]]
    ] },
  acCube: { title: 'Ascend C 算子开发(高级)·Cube', rating: '4.81', learners: '1,203', minutes: 240, level: '高级', progress: 45,
    chapters: [
      ['章节一：理论篇', '矩阵计算基础', [['doc', '材料：Cube 单元工作原理'], ['video', 'Matmul 高阶 API'], ['video', '数据搬运与 L0/L1 缓存']]],
      ['章节二：实践篇', 'Cube 算子性能优化', [['doc', '材料：流水线与双缓冲'], ['video', 'Matmul Tiling 调优'], ['video', '多核切分实战']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '高级算子开发能力认证']]]
    ] },
  acCV: { title: 'Ascend C 算子开发(高级)·CV 融合', rating: '4.76', learners: '986', minutes: 260, level: '高级', progress: 0,
    chapters: [
      ['章节一：理论篇', 'CV 融合原理', [['doc', '材料：Vector 与 Cube 协同'], ['video', '融合算子设计范式'], ['video', '核间同步机制']]],
      ['章节二：实践篇', '融合算子实战', [['video', 'FlashAttention 融合实现'], ['video', 'MatmulLeakyRelu 融合实现']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '高级算子开发能力认证']]]
    ] },
  ctIntro: { title: 'CATLASS 算子开发入门', rating: '4.82', learners: '1,532', minutes: 120, level: '初级', progress: 100,
    chapters: [
      ['章节一：理论篇', '认识 CATLASS 模板库', [['doc', '材料：CATLASS 架构概览'], ['video', '分层模板设计'], ['video', '基础 GEMM 示例']]],
      ['章节二：实践篇', '编译与运行环境', [['doc', '材料：环境准备清单'], ['video', '第一个 CATLASS 算子']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'CATLASS 入门能力认证']]]
    ] },
  ctAdv: { title: 'CATLASS 算子开发进阶', rating: '4.86', learners: '1,108', minutes: 180, level: '中级', progress: 52,
    chapters: [
      ['章节一：理论篇', '模板参数化设计', [['doc', '材料：Block / Tile 参数'], ['video', 'Swizzle 排布优化'], ['video', 'Epilogue 定制']]],
      ['章节二：实践篇', 'GroupGEMM 实战', [['video', 'GroupGEMM 算子实现'], ['video', 'Atlas A2 性能调优']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'CATLASS 进阶能力认证']]]
    ] },
  ctPro: { title: 'CATLASS 算子开发高级', rating: '4.73', learners: '642', minutes: 220, level: '高级', progress: 0,
    chapters: [
      ['章节一：理论篇', '高性能 GEMM 进阶', [['doc', '材料：多级流水设计'], ['video', '量化 GEMM 实现']]],
      ['章节二：实践篇', '工程化落地', [['video', '模型集成实践'], ['video', '性能分析与调优']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'CATLASS 高级能力认证']]]
    ] },
  cannArch: { title: 'CANN 技术架构的变与不变', rating: '4.88', learners: '3,416', minutes: 90, level: '初级', progress: 100,
    chapters: [
      ['章节一：理论篇', '架构演进', [['doc', '材料：CANN 分层架构'], ['video', '图引擎与算子库'], ['video', '编程接口演进']]],
      ['章节二：实践篇', '生态与兼容', [['video', '主流框架适配'], ['video', '版本迁移指南']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'CANN 架构认知认证']]]
    ] },
  cannFull: { title: 'CANN 算子开发全链路体验升级', rating: '4.80', learners: '2,047', minutes: 150, level: '中级', progress: 38,
    chapters: [
      ['章节一：理论篇', '全链路开发流程', [['doc', '材料：算子开发全流程'], ['video', '工程创建与编译'], ['video', '调试与精度比对']]],
      ['章节二：实践篇', '工具链实践', [['video', 'msOpGen 工程生成'], ['video', 'msOpST 测试实践']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '全链路开发能力认证']]]
    ] },
  opMust: { title: '算子编程必修课(Ascend C)', rating: '4.90', learners: '4,128', minutes: 200, level: '初级', progress: 66,
    chapters: [
      ['章节一：理论篇', '编程模型', [['doc', '材料：SPMD 编程模型'], ['video', '内存层级与搬运'], ['video', '流水任务与队列']]],
      ['章节二：实践篇', '编程实践', [['video', 'Add 算子开发'], ['video', 'Sinh 算子开发'], ['video', '算子调用方式']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '算子编程基础认证']]]
    ] },
  perf950: { title: '面向 Ascend 950 的性能调优必修课', rating: '4.77', learners: '718', minutes: 170, level: '高级', progress: 0,
    chapters: [
      ['章节一：理论篇', '950 架构特性', [['doc', '材料：950 硬件新特性'], ['video', '访存带宽与缓存']]],
      ['章节二：实践篇', '调优实战', [['video', '多核负载均衡'], ['video', '典型算子性能调优']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '950 性能调优认证']]]
    ] },
  trIntro: { title: '面向昇腾 Triton 算子开发入门', rating: '4.85', learners: '2,286', minutes: 100, level: '初级', progress: 100,
    chapters: [
      ['章节一：理论篇', 'Triton 基础', [['doc', '材料：Triton 编程模型'], ['video', '昇腾 Triton 后端介绍'], ['video', '向量加法示例']]],
      ['章节二：实践篇', '环境搭建', [['video', '安装与运行环境']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'Triton 入门能力认证']]]
    ] },
  trAdv: { title: '面向昇腾 Triton 算子开发进阶', rating: '4.83', learners: '1,476', minutes: 140, level: '中级', progress: 100,
    chapters: [
      ['章节一：理论篇', 'Triton 进阶', [['doc', '材料：Block 切分与掩码'], ['video', '访存优化'], ['video', 'Softmax 实现']]],
      ['章节二：实践篇', '算子实战', [['video', 'LayerNorm 算子'], ['video', '性能对比分析']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'Triton 进阶能力认证']]]
    ] },
  trPro: { title: '面向昇腾 Triton 算子开发高级', rating: '4.78', learners: '893', minutes: 180, level: '高级', progress: 95,
    chapters: [
      ['章节一：理论篇', '高级特性', [['doc', '材料：autotune 自动调优'], ['video', '多核并行策略']]],
      ['章节二：实践篇', '融合实战', [['video', 'FlashAttention Triton 实现'], ['video', '端到端模型集成']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'Triton 高级能力认证']]]
    ] },
  msDebug: { title: 'MindStudio 实战精讲：算子调试工具', rating: '4.72', learners: '1,320', minutes: 110, level: '中级', progress: 0,
    chapters: [
      ['章节一：理论篇', '调试入门', [['doc', '材料：msDebug 工具介绍'], ['video', '断点与单步调试'], ['video', '内存检测 msSanitizer']]],
      ['章节二：实践篇', '问题定位实战', [['video', '精度问题定位'], ['video', '典型案例复盘']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '算子调试能力认证']]]
    ] },
  msTune: { title: 'MindStudio 实战精讲：算子调优工具', rating: '4.74', learners: '1,156', minutes: 130, level: '中级', progress: 0,
    chapters: [
      ['章节一：理论篇', '性能分析', [['doc', '材料：msProf 性能采集'], ['video', '流水线视图解读'], ['video', '瓶颈识别方法']]],
      ['章节二：实践篇', '调优实战', [['video', 'Roofline 分析'], ['video', '调优案例实践']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', '算子调优能力认证']]]
    ] },
  gemm: { title: 'GEMM 类算子调优', rating: '4.69', learners: '734', minutes: 150, level: '高级', progress: 0,
    chapters: [
      ['章节一：理论篇', 'GEMM 性能模型', [['doc', '材料：GEMM 计算访存比'], ['video', 'Tiling 与 L2 复用']]],
      ['章节二：实践篇', '调优实践', [['video', 'Matmul 调优实战'], ['video', 'BatchMatmul 调优实战']]],
      ['章节三：微认证', '检验所学，完成课程认证', [['cert', 'GEMM 调优能力认证']]]
    ] }
};

window.CourseGraphUpdate={ROOT,MIDS,LEAVES,OVERVIEW,MID_DETAIL,COURSE,TAGS};
})();
