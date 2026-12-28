// Keep the learning workspace and its controls on a single fixed surface.
(() => {
  if (!document.body.classList.contains('fixed1030')) return;
  const floors = document.createElement('div');
  floors.className = 'fixed1030-floors';
  floors.id = 'learningFloors1030';
  const learning = document.createElement('section');
  learning.className = 'fixed1030-floor-learning';
  learning.setAttribute('aria-label', '学习区');
  document.body.append(floors);
  floors.append(learning);
  for (const selector of ['#learningRoom', '#videoWorkspace', '.mindie-glass-progress', '.fixed1030-footer']) {
    const element = document.querySelector(selector);
    if (element) learning.append(element);
  }
})();
