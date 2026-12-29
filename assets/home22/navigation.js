
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const openingFrame = $('.opening-frame');
  const header = $('.site-header');
  const menuButton = header.querySelector('.menu-button');
  const nav = header.querySelector('nav');
  const compactNav = matchMedia('(max-width: 1100px)');
  let heroBoundary;

  function updateHeader() {
    header.toggleAttribute('data-past-hero', window.scrollY >= heroBoundary);
  }
  function measureHeaderBoundary() {
    heroBoundary = Math.ceil(openingFrame.getBoundingClientRect().bottom + window.scrollY) - header.offsetHeight;
    updateHeader();
  }
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  }

  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  compactNav.addEventListener?.('change', () => setMenu(false));
  window.addEventListener('scroll', updateHeader, {passive: true});
  window.addEventListener('resize', measureHeaderBoundary, {passive: true});
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(measureHeaderBoundary);
    observer.observe(openingFrame);
    observer.observe(header);
  }
  measureHeaderBoundary();

  const firstFloor = $('#scenes');
  if (openingFrame && firstFloor) {
    let deepestScroll = 0;
    let enteredFloor = false;
    function compactCardsOnReturn() {
      const scrollRoot = document.scrollingElement || document.documentElement;
      const bottom = scrollRoot.scrollHeight - scrollRoot.clientHeight;
      const y = Math.max(0, Math.min(window.scrollY, bottom));
      deepestScroll = Math.max(deepestScroll, y);
      if (!enteredFloor) {
        enteredFloor = y > 48 && firstFloor.getBoundingClientRect().top <= innerHeight * 0.55;
      }
      if (enteredFloor && deepestScroll - y >= 8) {
        window.removeEventListener('scroll', compactCardsOnReturn);
        openingFrame.classList.add('cards-compact');
      }
    }
    window.addEventListener('scroll', compactCardsOnReturn, {passive: true});
    compactCardsOnReturn();
  }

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
  let topicIndex = 0;
  function setTopic(i) {
    const [learn, problem] = topics[i % topics.length];
    learnEl.textContent = learn;
    problemEl.innerHTML = esc(problem) + '<span class="caret" aria-hidden="true"></span>';
    $('.hero-question').setAttribute('aria-label', `你想学${learn}，或正在解决${problem}问题？`);
  }
  if (!reduced()) setInterval(() => { topicIndex += 1; setTopic(topicIndex); }, 3600);
  setTopic(0);

  const input = $('#heroInput');
  const showShortcuts=()=>{
    input.focus({preventScroll:true});
    input.value='/';
    input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  $('#quickToggle').addEventListener('click',e=>{
    e.stopPropagation();
    if($('#quickMenu').hidden) showShortcuts();
    else input.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  });
  $('#navSearch').addEventListener('click',()=>{
    setMenu(false);
    openingFrame.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'});
    showShortcuts();
  });
  $$('[data-hero-prompt]').forEach(button=>button.addEventListener('click',()=>{
    input.value=button.dataset.heroPrompt;
    input.focus();
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }));
})();


// Preserve textarea composition and multiline input with the shared single-line search handler.
(() => {
  const input=document.getElementById('heroInput');
  const quick=document.getElementById('quickMenu');
  const toggle=document.getElementById('quickToggle');
  const sync=()=>toggle.setAttribute('aria-expanded',String(!quick.hidden));
  new MutationObserver(sync).observe(quick,{attributes:true,attributeFilter:['hidden']});
  input.addEventListener('keydown',event=>{
    if(event.isComposing || event.keyCode===229 || (event.shiftKey && event.key==='Enter'))event.stopImmediatePropagation();
  },true);
  input.addEventListener('input',()=>document.getElementById('searchFeedback').textContent='');
  const header=document.querySelector('.site-header');
  const dialogs=[document.getElementById('learningQuiz'),document.getElementById('courseFlow')].filter(Boolean);
  const update=()=>{
    header.inert=dialogs.some(d=>!d.hidden);
    if(!header.inert && document.activeElement===input) input.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}));
  };
  dialogs.forEach(d=>new MutationObserver(update).observe(d,{attributes:true,attributeFilter:['hidden']}));
})();
