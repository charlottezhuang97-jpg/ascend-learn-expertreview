
(() => {
  const frames = document.querySelectorAll('.integrated-floor-frame');
  function fitFloors() {
    const width = document.documentElement.clientWidth || innerWidth;
    const scale = String(Math.min(1, width / 1920));
    for (const frame of frames) {
      frame.style.setProperty('--integrated-floor-scale', scale);
      frame.toggleAttribute('data-scaled', width >= 1100);
    }
  }
  fitFloors();
  addEventListener('resize', fitFloors, { passive: true });
})();

(() => {
  'use strict';

  const certImages = {"entry": "assets/home22/bcc76d089179c0.svg", "professional": "assets/home22/009f6a5ff891eb.svg", "expert": "assets/home22/7a9a055a1ad94f.svg", "entry-hover": "assets/home22/a12a337e0169df.svg", "professional-hover": "assets/home22/ff0d0d4b6ac452.svg", "expert-hover": "assets/home22/64a77ba688b17d.svg"};
  const courses = [
    {
      title: 'Ascend C 算子开发', course: 'operator', meta: '模型训练 / CANN', chapters: '6章节  |  18讲',
      tags: ['编程模型', '编程范式', 'SIMD模型', '矩阵计算'],
      rows: ['Ascend C 入门简单 Vector 算子开发', 'Ascend C 进阶泛化 Vector 算子开发', 'Ascend C 高级 Cube 算子开发', '学以致用，开启开发实践', 'Ascend C 高级 CV 融合算子'],
      metrics: ['4.84', '2,520', '160'], art: 'CANN 算子体系示意图'
    },
    {
      title: '昇腾算力与 MindSpore 框架', course: 'training', meta: '训练开发 / MindSpore', chapters: '5章节  |  14讲',
      tags: ['数据并行', '梯度同步', '混合精度', '性能调优'],
      rows: ['单卡训练与混合精度入门', '数据并行与梯度同步', '集群训练性能调优', '完成一次可验证的分布式训练'],
      metrics: ['4.70', '1,218', '220'], art: '分布式训练拓扑'
    },
    {
      title: '大模型推理服务部署', course: 'inference', meta: '推理服务 / MindIE', chapters: '4章节  |  12讲',
      tags: ['模型转换', '服务部署', '接口调用', '性能调优'],
      rows: ['模型转换与权重准备', 'MindIE 服务部署', '推理性能与并发调优', '完成一次文本生成请求'],
      metrics: ['4.70', '1,218', '180'], art: '推理服务链路'
    },
    {
      title: '从 RAG 到智能体应用', course: 'agent', meta: 'AI 应用 / 智能体', chapters: '4章节  |  10讲',
      tags: ['RAG', '工具调用', '应用编排', '服务部署'],
      rows: ['检索增强生成入门', '工具调用与工作流编排', '智能体应用部署与观测', '交付一个可用的智能体应用'],
      metrics: ['4.80', '986', '150'], art: '智能体应用结构'
    }
  ];
  const categories = [
    { label: '精选', courses: [0, 1, 2, 3] },
    { label: '训练开发', courses: [1] },
    { label: '推理与部署', courses: [2] },
    { label: '算子开发', courses: [0] },
    { label: '调试与性能调优', tuning: true, courses: [] },
    { label: 'AI应用与智能体', courses: [3] }
  ];
  const tabs = document.getElementById('pl3SceneTabs');
  const track = document.getElementById('pl3SceneTrack');
  let activeCategory = 0;
  let activeCourse = 0;

  function courseMarkup(index, position) {
    const course = courses[index];
    const key=course.course==='inference'?'mindie':course.course;
    const lessons=window.AscendLearningRoutes[key]?.lessons||[];
    const lessonUrl=i=>{
      const practice=i===3;
      const lesson=lessons.filter(l=>l.kind===(practice?'实践':'课程'))[practice?0:i>3?i-1:i];
      return lesson?'learn.html?course='+lesson.courseKey+'&unit='+lesson.id+(practice?'&mode=ide':''):'course-preview.html?course='+course.course;
    };
    const levels = ['初级', '中级', '高级', '实践', '高级'];
    const metrics = ['课程评分', '学习人数', '学习时长'];
    const units = ['分', '人', 'min'];
    const illustration = `<img src="assets/scene-map/${course.course}.svg" alt="查看${course.title}知识图谱">`;
    const mapHref = {
      operator: 'previews/course-knowledge-orbit/index.html',
      training: 'previews/course-knowledge-orbit/index.html?domain=dl',
      inference: 'previews/course-knowledge-orbit/index.html?domain=genai',
      agent: 'previews/course-knowledge-orbit/index.html?domain=agent'
    }[course.course] || 'previews/course-knowledge-orbit/index.html';
    return `<article class="pl3-scene-card${index === activeCourse ? ' is-active' : ''}" data-pl3-course="${index}">
      <button type="button" class="pl3-scene-toggle" data-pl3-select="${index}" aria-expanded="${index === activeCourse}" aria-controls="pl3Course${index}" aria-label="展开${course.title}"><span>0${position + 1}</span><strong>${course.title}</strong></button>
      <i class="pl3-scene-wire" aria-hidden="true"></i>
      <div class="pl3-scene-detail" id="pl3Course${index}">
        <a href="${mapHref}" class="pl3-scene-visual" data-tone="${index}">${illustration}<span class="pl3-scene-index">0${position + 1}</span></a>
        <div class="pl3-scene-body"><div class="pl3-scene-description">
          <div class="pl3-scene-eyebrow"><span class="pl3-scene-badge">微认证</span><span>${course.meta}</span></div>
          <h3>${course.title}</h3><div class="pl3-scene-meta">▤ &nbsp;${course.chapters}</div>
          <div class="pl3-scene-tags">${course.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
          <div class="pl3-scene-metrics">${course.metrics.map((value, i) => `<div><small>${metrics[i]}</small><strong>${value}<i> ${units[i]}</i></strong></div>`).join('')}</div>
        </div><a class="pl3-scene-detail-link" href="course-preview.html?course=${course.course}">课程详情</a>
        <div class="pl3-scene-rows">${course.rows.map((text, i) => `<a class="pl3-scene-row" href="${lessonUrl(i)}"><span class="pl3-level pl3-level--${i}">${levels[i]}</span><span>${text}</span></a>`).join('')}</div></div>
      </div>
    </article>`;
  }

  function selectCourse(index) {
    activeCourse = index;
    track.querySelectorAll('[data-pl3-course]').forEach(card => {
      const selected = Number(card.dataset.pl3Course) === index;
      card.classList.toggle('is-active', selected);
      const toggle = card.querySelector('.pl3-scene-toggle');
      toggle.setAttribute('aria-expanded', String(selected));
      toggle.tabIndex = selected ? -1 : 0;
      card.querySelector('.pl3-scene-detail').inert = !selected;
    });
  }

  function renderCategory(index) {
    activeCategory = index;
    const category = categories[index];
    activeCourse = category.courses[0];
    tabs.innerHTML = categories.map((item, i) => `<button type="button" role="tab" id="pl3Category${i}" aria-controls="pl3SceneTrack" aria-selected="${i === index}" tabindex="${i === index ? 0 : -1}" data-pl3-category="${i}">${item.label}</button>`).join('');
    track.setAttribute('role', 'tabpanel');
    track.setAttribute('aria-labelledby', `pl3Category${index}`);
    track.classList.toggle('tuning',!!category.tuning);
    if(category.tuning){
      const icon=d=>`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" aria-hidden="true"><path d="${d}"/></svg>`;
      track.innerHTML=`<h3>算子开发调试调优</h3><div class="tuning-grid">${window.operatorTuning.map(c=>`
        <a href="${c.url}"><strong>${c.title}</strong>
        <div><small>自主学习课程</small>${c.certificate?'<small>有培训证书</small>':''}</div>
        <p>${c.summary}</p><footer><span><b style="color:#c7000b">★</b>5.0</span>
        <span>${icon('M12 2a7 7 0 1 0 .01 0M7 14l-4 5 4-.5 1 3 4-5 4 5 1-3 4 .5-4-5')}${c.level}</span>
        <span>${icon('M12 2a10 10 0 1 0 .01 0M12 5v7l-4 3')}${c.hours}小时</span>
        <span>${icon('M12 2a5 5 0 1 0 .01 0M3 22a9 9 0 0 1 18 0')}${c.people}</span></footer></a>`).join('')}</div>`;
      return;
    }
    track.innerHTML = category.courses.map(courseMarkup).join('');
    selectCourse(activeCourse);
  }

  if (tabs && track) {
    renderCategory(0);
    const back = courses.findIndex(c=>c.course===new URLSearchParams(location.search).get('scene'));
    if(back>=0) selectCourse(back);
    tabs.addEventListener('click', event => {
      const button = event.target.closest('[data-pl3-category]');
      if (button) renderCategory(Number(button.dataset.pl3Category));
    });
    tabs.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let index = activeCategory;
      if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = categories.length - 1;
      else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + categories.length) % categories.length;
      renderCategory(index);
      tabs.querySelector('[aria-selected=true]').focus();
    });
    track.addEventListener('click', event => {
      const button = event.target.closest('[data-pl3-select]');
      if (button) selectCourse(Number(button.dataset.pl3Select));
    });
  }

  const certifications = [
    ['算子开发认证', 'operator', ['了解昇腾算子开发基础与 Ascend C 编程模型，完成简单算子的编写、运行与验证。','掌握昇腾硬件架构、算子设计与实现，使用 Ascend C 和工具链完成算子开发及调试调优。','面向复杂算子与融合算子，开展架构设计、瓶颈定位和系统级性能优化。']],
    ['训练开发认证', 'training', ['了解昇腾训练软硬件与 MindSpore 基础，完成数据准备、单卡训练和结果评估。','掌握大模型训练架构与关键特性，完成端到端训练开发和性能调优。','面向大规模训练，设计分布式并行方案并解决性能、稳定性与资源效率问题。']],
    ['推理开发认证', 'inference', ['了解模型推理基础与部署流程，完成模型加载、推理请求和结果验证。','完成推理版本与权重校验、服务部署和精度验证，并开展推理性能调优。','面向高并发推理服务，优化多机部署、时延、吞吐与资源成本。']],
    ['AI 应用开发者认证', 'agent', ['了解模型调用与提示词基础，完成一个简单的 AI 问答或内容生成应用。','整合模型调用、RAG 与工具编排，完成 AI 应用的评估、部署及交付。','设计可扩展的智能体与复杂 AI 应用，统筹质量评估、可靠性和持续运营。']]
  ];
  const certGrid = document.getElementById('pl3CertGrid');
  if (certGrid) {
    const levels = [
      ['入门级', 'entry'],
      ['工作级', 'professional'],
      ['专家级', 'expert']
    ];
    certGrid.innerHTML = levels.map(([title, tier], levelIndex) => `<article class="pl3-cert-card">
      <div class="pl3-cert-art" aria-hidden="true">
        <img src="${certImages[tier]}" width="432" height="216" alt="" loading="lazy">
        <img class="pl3-cert-art-hover" src="${certImages[tier + '-hover']}" width="432" height="216" alt="" loading="lazy">
      </div>
      <h3>${title}</h3>${certifications.map(([name, course, descriptions]) => `<a class="pl3-cert-item" href="course-preview.html?course=${course}"><strong>${name}</strong><p>${descriptions[levelIndex]}</p></a>`).join('')}</article>`).join('');
  }

  const eventTypes = {
    operator: { title: 'Ascend C 算子开发训练营', description: '从基础算子实现到性能分析，动手完成开发实践', type: '训练营', tone: 'purple', course: 'operator' },
    training: { title: '昇腾算力与 MindSpore 框架', description: '围绕模型训练与性能优化，完成学习与实践', type: '交流', tone: 'green', course: 'training' },
    cert: { title: '训练开发认证 ACDA训练营', description: '按照认证大纲完成训练开发能力训练', type: '训练营', tone: 'orange', course: 'training' },
    meeting: { title: 'CANN SIG 会议', description: 'CANN 算子开发与社区议题交流', type: '会议', tone: 'blue', course: 'operator' },
    day: { title: 'CANN Developer Day 2026', description: '开发者技术分享与现场交流', type: '峰会', tone: 'green', course: 'training' },
    mindspore: { title: 'MindSpore 开发者交流', description: '模型训练与分布式实践经验分享', type: '交流', tone: 'purple', course: 'training' },
    challenge: { title: 'CANN 算子挑战赛报名', description: '在开发实践中挑战算子优化与性能提升', type: '训练营', tone: 'orange', course: 'operator' }
  };
  const schedule = {
    2: ['operator'], 3: ['training', 'cert'], 5: ['day'], 6: ['mindspore'], 9: ['training'],
    10: ['meeting', 'day'], 13: ['day'], 15: ['cert'], 18: ['cert'], 19: ['mindspore'], 23: ['challenge'], 27: ['cert']
  };
  let calendarYear = 2026;
  let calendarMonth = 10;
  let selectedDay = 23;
  let calendarView = 'month';
  let eventFilter = '全部';
  let selectedEvent = 'day';
  let showSourceOverview = true;
  const body = document.getElementById('pl3CalendarBody');
  const eventList = document.getElementById('pl3EventList');
  const table = document.querySelector('.pl3-calendar-table');

  function keysForDate(date) {
    if (date.getFullYear() !== 2026 || date.getMonth() !== 10) return [];
    return (schedule[date.getDate()] || []).filter(key => eventFilter === '全部' || eventTypes[key].type === eventFilter);
  }

  function renderEventList() {
    const dateLabel = document.getElementById('pl3SideDate');
    dateLabel.innerHTML = `<b>${String(calendarMonth + 1).padStart(2, '0')}</b>/${String(selectedDay).padStart(2, '0')}`;
    const isOriginalMonth = calendarYear === 2026 && calendarMonth === 10;
    const dayKeys = isOriginalMonth ? schedule[selectedDay] || [] : [];
    const defaultKeys = showSourceOverview && isOriginalMonth && selectedDay === 23
      ? ['meeting', 'operator', 'mindspore', 'day']
      : dayKeys;
    const keys = defaultKeys.filter(key => eventFilter === '全部' || eventTypes[key].type === eventFilter);
    if (!keys.includes(selectedEvent)) selectedEvent = keys[0];
    eventList.innerHTML = keys.length ? keys.map(key => {
      const event = eventTypes[key];
      const open = key === selectedEvent;
      return `<div class="pl3-event-entry${open ? ' is-open' : ''}"><button class="pl3-event-entry-toggle" type="button" data-pl3-event="${key}" aria-expanded="${open}"><strong>${event.title}</strong><span>${key === 'day' ? '2026/10/12 &nbsp;09:00-17:00&nbsp; · 峰会' : event.description}</span></button>${open ? `<div class="pl3-event-detail"><p>活动内容 · ${event.description}</p><p>参与方式 · 线下活动</p><p>正式活动以社区公告为准</p><a href="course-preview.html?course=${event.course}">[ 探索相关学习资源 &gt;</a></div>` : ''}</div>`;
    }).join('') : '<p class="pl3-event-empty">这一天暂未安排相关活动，可切换日期或活动类型。</p>';
  }

  function renderCalendar() {
    document.getElementById('pl3MonthLabel').textContent = `${calendarYear} 年 ${calendarMonth + 1}月`;
    const firstWeekday = new Date(calendarYear, calendarMonth, 1).getDay();
    const days = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    let first = 1 - firstWeekday;
    let count = Math.ceil((days + firstWeekday) / 7) * 7;
    if (calendarView === 'week') {
      first = selectedDay - new Date(calendarYear, calendarMonth, selectedDay).getDay();
      count = 7;
    }
    const cells = [];
    for (let index = 0; index < count; index++) {
      const date = new Date(calendarYear, calendarMonth, first + index);
      const currentMonth = date.getMonth() === calendarMonth;
      const day = date.getDate();
      const selected = currentMonth && day === selectedDay;
      const weekday = date.getDay();
      const label = !currentMonth && day === 1 ? `${date.getMonth() + 1} / 01` : String(day).padStart(2, '0');
      const className = `${weekday === 0 || weekday === 6 ? 'is-weekend ' : ''}${currentMonth ? '' : 'is-outside'}`;
      cells.push(`<td class="${className}"><button class="pl3-calendar-day${selected ? ' is-selected' : ''}" type="button" data-pl3-date="${date.getFullYear()}-${date.getMonth()}-${day}" aria-label="${date.getFullYear()}年${date.getMonth() + 1}月${day}日" aria-pressed="${selected}">${label}</button>${keysForDate(date).map(key => `<button class="pl3-calendar-event" type="button" data-pl3-event-date="${day}" data-pl3-event-key="${key}" data-tone="${eventTypes[key].tone}" title="${eventTypes[key].title}">${eventTypes[key].title}</button>`).join('')}</td>`);
    }
    body.innerHTML = Array.from({ length: count / 7 }, (_, row) => `<tr>${cells.slice(row * 7, row * 7 + 7).join('')}</tr>`).join('');
    table.classList.toggle('is-week', calendarView === 'week');
    renderEventList();
  }

  if (body && eventList) {
    renderCalendar();
    for (const [id, direction] of [['pl3PrevMonth', -1], ['pl3NextMonth', 1]]) {
      document.getElementById(id).addEventListener('click', () => {
        const date = new Date(calendarYear, calendarMonth + direction, 1);
        calendarYear = date.getFullYear();
        calendarMonth = date.getMonth();
        selectedDay = 1;
        showSourceOverview = false;
        renderCalendar();
      });
    }
    document.querySelectorAll('.pl3-calendar-views button').forEach(button => button.addEventListener('click', () => {
      calendarView = button.dataset.view;
      document.querySelectorAll('.pl3-calendar-views button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      renderCalendar();
    }));
    document.getElementById('pl3EventKind').addEventListener('change', event => {
      eventFilter = event.target.value;
      renderCalendar();
    });
    body.addEventListener('click', event => {
      const day = event.target.closest('[data-pl3-date]');
      const eventButton = event.target.closest('[data-pl3-event-key]');
      if (day) {
        const values = day.dataset.pl3Date.split('-').map(Number);
        [calendarYear, calendarMonth, selectedDay] = values;
        showSourceOverview = false;
        renderCalendar();
      } else if (eventButton) {
        selectedDay = Number(eventButton.dataset.pl3EventDate);
        selectedEvent = eventButton.dataset.pl3EventKey;
        showSourceOverview = false;
        renderCalendar();
      }
    });
    eventList.addEventListener('click', event => {
      const button = event.target.closest('[data-pl3-event]');
      if (!button) return;
      selectedEvent = button.dataset.pl3Event;
      renderEventList();
    });
  }
})();
