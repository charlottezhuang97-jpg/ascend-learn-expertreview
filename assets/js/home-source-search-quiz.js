(() => {
  const courseTab = document.getElementById('courseTab');
  const askTab = document.getElementById('askTab');
  const form = document.getElementById('heroForm');
  const input = document.getElementById('heroInput');
  const hint = document.getElementById('searchFeedback');
  const quickMenu = document.getElementById('quickMenu');
  const selectedPrompt = document.getElementById('selectedPrompt');
  const selectedPromptText = document.getElementById('selectedPromptText');
  const clearShortcut = document.getElementById('clearShortcut');
  const quizHelper = document.getElementById('quizHelper');
  const openQuizButton = document.getElementById('openQuiz');
  const quiz = document.getElementById('learningQuiz');
  const quizBackButton = document.getElementById('quizBack');
  const quizDialog = quiz.querySelector('.quiz-dialog');
  const quizStage = document.getElementById('quizStage');
  let quickOptions = [...quickMenu.querySelectorAll('button')];
  let mode = 'course';
  let quickIndex = -1;
  let lastFocus = null;
  let quizIndex = 0;
  let quizAnswers = [];
  const quizEscape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let selectedShortcut = null;
  let selectedPromptIndex = 0;

  const shortcutPrompts = {
    '新手入门': [
      '我刚接触昇腾，希望从基础开始学习',
      '我想先完成昇腾环境配置并运行第一个模型',
      '我有深度学习基础，想了解如何使用昇腾进行开发'
    ],
    '算子开发': [
      '我想学习 Ascend C 算子开发',
      '我想开发一个自定义算子，并完成编译、运行和验证',
      '我需要排查算子精度或性能问题'
    ],
    '训练开发': [
      '我想学习模型训练并完成一次分布式训练',
      '我想在昇腾环境完成大模型训练和混合精度配置',
      '我需要优化训练吞吐和多卡通信效率'
    ],
    '推理开发': [
      '我想把模型部署到昇腾并完成推理服务验证',
      '我需要完成模型转换、推理适配和服务部署',
      '我想优化推理时延和吞吐，并完成上线验证'
    ],
    '生成式AI应用开发与部署': [
      '我想开发一个 RAG 智能体应用，并部署到昇腾环境',
      '我想学习大模型应用、知识库构建与工具调用',
      '我想完成生成式 AI 应用的部署、评估与持续优化'
    ],
    '环境问题': [
      '我的 CANN 环境安装失败，需要排查依赖或版本兼容问题',
      '运行示例时找不到 Ascend 工具链或环境变量',
      '我需要确认当前驱动、固件与 CANN 版本是否兼容'
    ],
    '模型迁移': [
      '模型转换失败，我需要排查模型迁移和算子支持问题',
      '模型转换后推理精度异常，需要定位适配问题',
      '我想确认模型迁移到昇腾时的版本和依赖要求'
    ],
    '训练异常': [
      '训练出现 OOM 或 loss 不收敛，我该如何定位？',
      '分布式训练吞吐低，需要排查并行策略和通信配置',
      '混合精度训练出现溢出或精度下降，如何处理？'
    ],
    '部署异常': [
      '推理服务启动失败，需要排查模型、环境和服务配置',
      '部署后时延或吞吐不达标，如何做性能分析？',
      '推理结果精度异常，如何验证模型转换和运行时适配？'
    ],
    '算子问题': [
      'AscendC 算子编译失败，需要定位编译或依赖问题',
      '自定义算子运行结果异常，需要排查精度问题',
      '算子性能不足，如何分析 Tiling 和执行效率？'
    ],
    '性能调优': [
      '多卡训练出现通信超时，需要定位 HCCL 问题',
      '程序运行报错或异常退出，需要从错误码开始排查',
      '我想定位训练或推理的性能瓶颈并验证优化结果'
    ],
    '真实任务反推': [
      '我想把单卡图像分类模型改成双卡训练，并验证吞吐是否提升',
      '请从一个真实开发任务反推我需要补齐的能力和学习步骤',
      '我有一个可运行的单卡脚本，希望完成多卡训练验收'
    ],
    '诊断补救': [
      'HCCL 初始化失败，训练无法启动，请根据错误码和日志定位知识缺口',
      '我的分布式训练任务出现通信超时，需要补齐相关知识并重新验证',
      '训练脚本运行失败，请从环境、配置和日志生成一条补救学习路径'
    ]
  };

  const quickMenuConfig = {
    course: [
      ['新手入门', '从环境搭建开始，完成首个昇腾开发任务。'],
      ['算子开发', '开发、调试和优化昇腾自定义算子。'],
      ['训练开发', '完成模型训练、分布式训练和性能优化。'],
      ['推理开发', '学习模型转换、推理适配与部署的上线流程。'],
      ['生成式AI应用开发与部署', '学习大模型、RAG 和智能体应用开发与部署。']
    ],
    ask: [
      ['真实任务反推', '把单卡模型改成双卡训练，从目标任务反推能力与学习步骤。'],
      ['诊断补救', '根据错误码、环境和日志定位知识缺口，补齐后回到原任务验证。'],
      ['环境问题', 'CANN 安装、环境变量、驱动与版本兼容。'],
      ['模型迁移', '模型转换失败、算子支持或推理精度异常。'],
      ['训练异常', 'OOM、loss 不收敛、混合精度与吞吐问题。'],
      ['部署异常', '服务启动、时延吞吐和推理结果异常。'],
      ['算子问题', '算子编译、运行、精度与性能问题。'],
      ['性能调优', '错误码、通信超时与性能瓶颈排查。']
    ]
  };

  const quizSteps = [
    { question: '你的昇腾技术经验', description: '简单三步助你快速开启昇腾学习之旅，请选择你的昇腾技术经验。', options: ['初学者', '具备生产基础知识', '有生产平台开发经验'], avatars: true },
    { question: '感兴趣的技术领域', description: '很好，您对以下哪些技术领域感兴趣？', options: ['CANN', '算子开发', '模型训练', '模型推理', '应用开发', '平台和工具', '其他'], multiple: true },
    { question: '你的学习目标', description: '很好，请问你的学习目标是？', options: ['了解产品', '提升开发能力', '获取认证'], multiple: true }
  ];

  function setQuickMenu(open) {
    quickMenu.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
    if (!open) quickIndex = -1;
  }

  function renderQuickOptions() {
    const options = quickMenuConfig[mode];
    quickMenu.setAttribute('aria-label', mode === 'course' ? '学习快捷选项' : '常见开发问题');
    quickMenu.innerHTML = options.map(([label, description]) => `<button type="button" role="option" data-label="${label}" data-prompt="${shortcutPrompts[label][0]}"><span class="quick-menu-mark" aria-hidden="true"></span><span><b>${label}</b><small>${description}</small></span></button>`).join('');
    quickOptions = [...quickMenu.querySelectorAll('button')];
    quickOptions.forEach(button => button.addEventListener('click', () => chooseShortcut(button)));
  }

  function setQuickActive(nextIndex) {
    quickIndex = (nextIndex + quickOptions.length) % quickOptions.length;
    quickOptions.forEach((option, index) => option.setAttribute('aria-selected', String(index === quickIndex)));
  }

  function updateShortcutActionPosition() {
    if (!selectedShortcut) return;
    const style = window.getComputedStyle(input);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const inputStart = input.offsetLeft + Number.parseFloat(style.paddingLeft);
    const targetLeft = inputStart + context.measureText(input.value).width + 14;
    const maxLeft = form.clientWidth - 214;
    form.style.setProperty('--shortcut-action-left', `${Math.round(Math.min(maxLeft, Math.max(365, targetLeft)))}px`);
  }

  function chooseShortcut(button) {
    selectedShortcut = button.dataset.label || button.textContent.trim();
    selectedPromptIndex = 0;
    selectedPromptText.textContent = selectedShortcut;
    selectedPrompt.hidden = false;
    form.classList.add('has-selection');
    input.value = shortcutPrompts[selectedShortcut]?.[0] || button.dataset.prompt || button.textContent.trim();
    setQuickMenu(false);
    updateShortcutActionPosition();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  }

  function cycleShortcutPrompt() {
    const prompts = shortcutPrompts[selectedShortcut];
    if (!prompts || prompts.length < 2) return;
    selectedPromptIndex = (selectedPromptIndex + 1) % prompts.length;
    input.value = prompts[selectedPromptIndex];
    updateShortcutActionPosition();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.select();
  }

  function clearSelectedShortcut() {
    selectedPrompt.hidden = true;
    form.classList.remove('has-selection');
    selectedShortcut = null;
    selectedPromptIndex = 0;
    input.value = '';
    input.focus();
  }

  function setMode(nextMode) {
    if (mode === nextMode) return;
    mode = nextMode;
    const course = mode === 'course';
    courseTab?.setAttribute('aria-selected', String(course));
    askTab?.setAttribute('aria-selected', String(!course));
    document.getElementById('courseFirstFloor')?.toggleAttribute('hidden', !course);
    document.getElementById('problemFirstFloor')?.toggleAttribute('hidden', course);
    input.placeholder = course ? '今天你想学点什么？使用/获取快捷选项' : '输入正在解决的开发问题，使用/获取常见问题';
    quizHelper.hidden = !course;
    hint.textContent = course ? '' : '输入 / 可调出常见开发问题；也可描述报错、环境与预期结果。';
    clearSelectedShortcut();
    renderQuickOptions();
  }

  courseTab?.addEventListener('click', () => setMode('course'));
  askTab?.addEventListener('click', () => setMode('ask'));
  const problemSlides = Array.from(document.querySelectorAll('[data-problem-slide]'));
  const problemPrev = document.getElementById('problemPrev');
  const problemNext = document.getElementById('problemNext');
  let problemSlideIndex = 0;
  function renderProblemSlide() {
    problemSlides.forEach((slide, index) => {
      slide.hidden = index !== problemSlideIndex;
      slide.setAttribute('aria-current', String(index === problemSlideIndex));
    });
    if (problemPrev) problemPrev.hidden = problemSlideIndex === 0 || problemSlides.length < 2;
    if (problemNext) problemNext.hidden = problemSlides.length < 2;
  }
  problemPrev?.addEventListener('click', () => {
    problemSlideIndex = Math.max(0, problemSlideIndex - 1);
    renderProblemSlide();
  });
  problemNext?.addEventListener('click', () => {
    problemSlideIndex = (problemSlideIndex + 1) % problemSlides.length;
    renderProblemSlide();
  });
  renderProblemSlide();
  document.querySelectorAll('[data-problem-preview]').forEach(button => button.addEventListener('click', () => {
    input.value = button.dataset.problemPreview;
    document.getElementById('top').scrollIntoView({behavior:'smooth', block:'start'});
    input.focus();
  }));
  document.querySelectorAll('[data-problem-submit]').forEach(button => button.addEventListener('click', () => {
    input.value = button.dataset.problemSubmit;
    document.getElementById('top').scrollIntoView({behavior:'smooth', block:'start'});
    requestAnimationFrame(() => form.requestSubmit());
  }));
  if (new URLSearchParams(location.search).get('tab') === 'ask') setMode('ask');
  input.addEventListener('input', () => {
    const isShortcutQuery = input.value.trim() === '/' || input.value.trim() === '／';
    setQuickMenu(isShortcutQuery);
    if (isShortcutQuery) setQuickActive(0);
    if (!isShortcutQuery) updateShortcutActionPosition();
  });
  input.addEventListener('keydown', event => {
    if (event.key === '/' && !input.value) requestAnimationFrame(() => { setQuickMenu(true); setQuickActive(0); });
    if (!quickMenu.hidden && event.key === 'ArrowDown') { event.preventDefault(); setQuickActive(quickIndex + 1); }
    if (!quickMenu.hidden && event.key === 'ArrowUp') { event.preventDefault(); setQuickActive(quickIndex - 1); }
    if (!quickMenu.hidden && event.key === 'Enter') {
      event.preventDefault();
      chooseShortcut(quickOptions[quickIndex < 0 ? 0 : quickIndex]);
      return;
    }
    if (event.key === 'Tab' && selectedShortcut && quickMenu.hidden) {
      event.preventDefault();
      cycleShortcutPrompt();
    }
    if (event.key === 'Enter' && quickMenu.hidden && input.value.trim()) {
      event.preventDefault();
      form.requestSubmit();
    }
    if (event.key === 'Escape') setQuickMenu(false);
  });
  renderQuickOptions();
  clearShortcut.addEventListener('click', clearSelectedShortcut);
  document.addEventListener('click', event => {
    if (!form.contains(event.target)) setQuickMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !quiz.hidden && document.activeElement !== input) return;
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      input.focus();
      input.value = '/';
      setQuickMenu(true);
      setQuickActive(0);
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value || value === '/' || value === '／') {
      hint.textContent = '先写下学习目标或开发问题。';
      input.focus();
      return;
    }
    const match = window.matchAscendHomeCourse?.(value);
    if (match?.target) {
      window.location.href = match.target;
      return;
    }
    window.location.href = window.ascendLiveSearchUrl
      ? window.ascendLiveSearchUrl(value)
      : 'https://www.hiascend.com/developer/edu/find-resource?keyword=' + encodeURIComponent(value);
  });

  const quizRecommendations = {
    training: { title: '昇腾算力与 MindSpore 框架：大语言模型开发与深度调优全栈指南', description: '从昇腾计算栈出发，完成模型训练、分布式并行与性能调优。', duration: '约 20 小时', path: '大模型分布式训练学习路径', pathDescription: '从框架基础到分布式训练实践，逐步建立训练开发能力。', cert: '训练开发认证' },
    inference: { title: '文本生成推理课程', description: '学习生成式 AI 基础，并通过 MindIE 文本生成实验完成推理实践。', duration: '约 3 小时', path: '推理与部署学习路径', pathDescription: '从推理环境搭建到服务部署与性能优化，循序进阶。', cert: '推理开发者认证' },
    operator: { title: 'Ascend C 算子开发', description: '从算子分析与实现出发，完成部署和性能验收。', duration: '约 13 小时', path: 'Ascend C 算子开发学习路径', pathDescription: '从编程模型到算子工程化与调优，逐步完成开发实践。', cert: '算子开发认证' },
    agent: { title: 'RAG 智能体应用开发', description: '从知识库构建到工具调用，完成可评估的智能体应用。', duration: '约 8 小时', path: 'AI 应用与智能体学习路径', pathDescription: '从模型接入到应用编排与评估，逐步完成项目实践。', cert: 'AI应用开发者认证' }
  };

  function quizCourseKey() {
    const interests = quizAnswers[1] || [];
    if (interests.includes('模型推理')) return 'inference';
    if (interests.includes('应用开发')) return 'agent';
    if (interests.includes('算子开发') || interests.includes('CANN')) return 'operator';
    return 'training';
  }

  let quizTimer = 0;
  function renderQuiz() {
    window.clearTimeout(quizTimer);
    const isGenerating = quizIndex === quizSteps.length;
    const isSummary = quizIndex > quizSteps.length;
    quizDialog.classList.toggle('quiz-dialog-results', isSummary);
    quizDialog.querySelector('.quiz-restart-top')?.remove();
    quizDialog.classList.toggle('quiz-dialog-generating', isGenerating);
    if (isGenerating) {
      const experience = quizAnswers[0];
      const interests = (quizAnswers[1] || []).join('、');
      const goal = (quizAnswers[2] || []).join('、');
      const avatarIndex = quizSteps[0].options.indexOf(experience);
      quizStage.innerHTML = `<div class="quiz-generating" role="status" aria-live="polite"><h2>AI 正在为你生成学习路径</h2><div class="quiz-loading" aria-hidden="true"><i></i><i></i><i></i></div><div class="quiz-answer-tags"><span class="quiz-answer-profile"><span class="quiz-avatar quiz-avatar--small" data-avatar="${avatarIndex}" aria-hidden="true"></span><span>${experience}</span></span><span>${quizEscape(interests)}</span><span>${quizEscape(goal)}</span></div><ul class="quiz-generation-checks"><li>分析你的角色与基础...</li><li>匹配适合的学习任务...</li><li>检查前置依赖知识...</li></ul></div>`;
      quizTimer = window.setTimeout(() => { quizIndex += 1; renderQuiz(); quizDialog.focus(); }, 2500);
      return;
    }
    if (isSummary) {
      const [experience, interests, goals] = quizAnswers;
      const goal = (goals || []).join('、');
      const course = quizCourseKey();
      const rec = quizRecommendations[course];
      const profile = encodeURIComponent(`${experience}，关注${interests.join('、')}，希望${goal}`);
      const base = `course-preview.html?course=${course}&source=quiz&profile=${profile}`;
      const cards = [
        { type: '课程', title: rec.title, description: rec.description, duration: rec.duration, relevance: 96, href: base, action: '查看课程', pattern: 'course' },
        { type: '学习路径', title: rec.path, description: rec.pathDescription, duration: rec.duration, relevance: 93, href: base, action: '查看学习路径', pattern: 'path' },
        { type: '认证', title: rec.cert, description: '通过认证学习与能力验证，检验并证明你的开发能力。', duration: '待确定', relevance: 89, href: `${base}&certification=ACDA`, action: '查看认证', pattern: 'cert' }
      ];
      const avatarIndex=quizSteps[0].options.indexOf(experience);
      const metricIcon={star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',level:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h2M7 14h2M13 10h4M13 14h4"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M21 20v-2a6 6 0 0 0-3-5"/>'};
      const metricSvg=key=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${metricIcon[key]}</svg>`;
      let savedPlans=[];try{savedPlans=JSON.parse(localStorage.getItem('ascend-quiz-learning-plans')||'[]');if(!Array.isArray(savedPlans))savedPlans=[];}catch{}
      const planIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2v4M16 2v4M4 9h16M9 15h6M12 12v6"/></svg>';
      quizStage.innerHTML = `<div class="quiz-reference-results"><div class="quiz-reference-heading"><h2>AI已为你生成专属学习路径</h2><p>基于你的技术经验、技术领域和学习目标，匹配适合的学习内容</p><div class="quiz-reference-tags"><span><span class="quiz-avatar quiz-avatar--small" data-avatar="${avatarIndex}" aria-hidden="true"></span>${quizEscape(experience)}</span><span>${quizEscape(interests.join('、'))}</span><span>${quizEscape(goal)}</span></div></div><div class="quiz-reference-rows">${cards.map((card,index)=>{const joined=savedPlans.some(p=>p.id===course+'-'+card.pattern);return `<article class="quiz-reference-row"><a class="quiz-reference-main" href="${card.href}" aria-label="${card.action}：${quizEscape(card.title)}"><img class="quiz-reference-art" src="assets/images/quiz-results/crystal-${card.pattern}.png?v=crystal1229" alt="${card.type}"><div class="quiz-reference-copy"><span class="quiz-result-kind">${card.type}</span><h3>${quizEscape(card.title)}</h3><p>${quizEscape(card.description)}</p><div class="quiz-reference-metrics"><span>${metricSvg('star')}4.9</span><span>${metricSvg('level')}初级</span><span>${metricSvg('users')}2.3K</span></div></div></a><div class="quiz-reference-match"><div class="quiz-match-score"><svg class="quiz-match-ring" viewBox="0 0 28 28" aria-hidden="true"><circle class="quiz-match-track" cx="14" cy="14" r="11"/><circle class="quiz-match-progress" cx="14" cy="14" r="11" pathLength="100" stroke-dasharray="${Math.max(0,card.relevance-4.34)} 100" transform="rotate(-82.2 14 14)"/></svg><span>目标相关性：${card.relevance}%</span></div><div class="quiz-row-actions"><a class="quiz-start-learning" href="${index===0?`learn.html?course=${course}&unit=1-1&mode=video`:card.href}">开始学习<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a><button type="button" class="quiz-add-plan" data-quiz-plan="${index}" aria-pressed="${joined}" aria-label="${joined?'已加入学习计划':'加入学习计划'}" title="${joined?'已加入学习计划':'加入学习计划'}">${planIcon}</button></div></div></article>`}).join('')}</div><p class="quiz-plan-status" role="status" aria-live="polite"></p></div>`;
      const restart=document.createElement('button');restart.type='button';restart.className='quiz-restart-top';restart.textContent='重新测评';quizDialog.querySelector('.quiz-header').append(restart);
      restart.addEventListener('click',()=>{quizIndex=0;quizAnswers=[];renderQuiz();quizDialog.scrollTop=0;quizDialog.focus();});
      quizStage.querySelectorAll('[data-quiz-plan]').forEach(button=>button.addEventListener('click',()=>{
        const card=cards[Number(button.dataset.quizPlan)],id=course+'-'+card.pattern,joined=button.getAttribute('aria-pressed')==='true';
        const next=savedPlans.filter(p=>p.id!==id);if(!joined)next.push({id,course,title:card.title,type:card.type,href:card.href,createdAt:new Date().toISOString()});
        try{localStorage.setItem('ascend-quiz-learning-plans',JSON.stringify(next));savedPlans=next;button.setAttribute('aria-pressed',String(!joined));button.setAttribute('aria-label',joined?'加入学习计划':'已加入学习计划');button.title=joined?'加入学习计划':'已加入学习计划';quizStage.querySelector('.quiz-plan-status').textContent=joined?'已从学习计划移除':'已加入学习计划';}catch{quizStage.querySelector('.quiz-plan-status').textContent='暂时无法保存，请重试';}
      }));
      return;
    }
    const step = quizSteps[quizIndex];
    const chosen = quizAnswers[quizIndex];
    const multi = step.multiple === true;
    const selected = multi && Array.isArray(chosen) ? chosen : [];
    const otherValue = quizIndex === 1 ? (selected.find(value => value.startsWith('其他：')) || '').slice(3) : '';
    quizStage.innerHTML = `<div class="quiz-content"><div class="quiz-prompt"><h2 aria-label="${step.question}">${step.description}</h2>${multi?'<p class="quiz-multi-hint">可多选，至少选择一项</p>':''}</div><div class="quiz-options ${step.avatars?'quiz-options--avatars':'quiz-options--numbered'} ${multi?'quiz-options--multi':''} quiz-options--count-${step.options.length}">${step.options.map((option,index) => option === '其他' ? `<label class="quiz-option quiz-option-other"><span class="quiz-option-number" aria-hidden="true">${index+1}</span><input class="quiz-other-input" type="text" maxlength="60" aria-label="其他感兴趣的技术领域" placeholder="其他，请输入感兴趣的内容" value="${quizEscape(otherValue)}"><span class="quiz-option-check" aria-hidden="true"><img src="assets/images/quiz-selected-check.svg" alt=""></span></label>` : `<button class="quiz-option" type="button" data-answer="${option}" aria-pressed="${multi?selected.includes(option):chosen===option}">${step.avatars?`<span class="quiz-avatar" data-avatar="${index}" aria-hidden="true"></span>`:`<span class="quiz-option-number" aria-hidden="true">${index+1}</span>`}<span class="quiz-option-label">${option}</span><span class="quiz-option-check" aria-hidden="true"><img src="assets/images/quiz-selected-check.svg" alt=""></span></button>`).join('')}</div>${multi?`<div class="quiz-step-actions"><button class="quiz-step-next" type="button" ${selected.length?'':'disabled'}>继续${selected.length?`（${selected.length}）`:''}</button></div>`:''}</div>`;
    quizStage.querySelectorAll('button.quiz-option[data-answer]').forEach(button => {
      button.addEventListener('click', () => {
        if (multi) {
          const values = new Set(Array.isArray(quizAnswers[quizIndex]) ? quizAnswers[quizIndex] : []);
          if (values.has(button.dataset.answer)) values.delete(button.dataset.answer); else values.add(button.dataset.answer);
          quizAnswers[quizIndex] = [...values];
          button.setAttribute('aria-pressed', String(values.has(button.dataset.answer)));
          const next = quizStage.querySelector('.quiz-step-next');
          next.disabled = values.size === 0;
          next.textContent = values.size ? `继续（${values.size}）` : '继续';
          return;
        }
        quizStage.querySelectorAll('.quiz-option').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
        quizAnswers[quizIndex] = button.dataset.answer;
        window.clearTimeout(quizTimer);
        quizTimer = window.setTimeout(() => { quizIndex += 1; renderQuiz(); quizDialog.focus(); }, 160);
      });
    });
    quizStage.querySelector('.quiz-other-input')?.addEventListener('input', event => {
      const values = (quizAnswers[1] || []).filter(value => !value.startsWith('其他：'));
      const value = event.target.value.trim();
      if (value) values.push(`其他：${value}`);
      quizAnswers[1] = values;
      const next = quizStage.querySelector('.quiz-step-next');
      next.disabled = values.length === 0;
      next.textContent = values.length ? `继续（${values.length}）` : '继续';
      event.target.closest('.quiz-option-other').classList.toggle('is-selected', Boolean(value));
    });
    if (multi) quizStage.querySelector('.quiz-step-next').addEventListener('click', () => {
      if (!(quizAnswers[quizIndex] || []).length) return;
      quizIndex += 1;
      renderQuiz();
      quizDialog.focus();
    });
  }

  function openQuiz() {
    lastFocus = document.activeElement;
    quizIndex = 0;
    quizAnswers = [];
    renderQuiz();
    quiz.hidden = false;
    [document.querySelector('.october-nav'), document.querySelector('main'), document.querySelector('footer')].forEach(element => { if (element) element.inert = true; });
    quizDialog.focus();
  }

  function closeQuiz() {
    window.clearTimeout(quizTimer);
    quiz.hidden = true;
    [document.querySelector('.october-nav'), document.querySelector('main'), document.querySelector('footer')].forEach(element => { if (element) element.inert = false; });
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  openQuizButton.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    openQuiz();
  });
  quizBackButton.addEventListener('click', closeQuiz);
  quiz.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeQuiz(); }
    if (event.key === 'Tab') {
      const focusables = [...quiz.querySelectorAll('button:not([disabled]), a[href]')];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  const sceneButtons = [...document.querySelectorAll('.scene-tabs button')];
  const sceneCards = [...document.querySelectorAll('.scene-card')];
  document.querySelectorAll('a.scene-card, a.continue-card').forEach(card => {
    card.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = card.getAttribute('href');
      if (!href) return;
      event.preventDefault();
      window.location.assign(href);
    });
  });
  sceneButtons.forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      sceneButtons.forEach(item => item.setAttribute('aria-selected', String(item === button)));
      sceneCards.forEach(card => { card.hidden = filter !== '精选' && card.dataset.category !== filter; });
    });
  });

  setMode('course');
})();
