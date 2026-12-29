(() => {
  const sidebar = document.getElementById('catalogSidebar');
  if (!sidebar) return;

  const body = document.body;
  const toggleBtn = sidebar.querySelector('[data-sidebar-toggle]');
  const openBtn = document.querySelector('[data-sidebar-open]');
  const backdrop = document.querySelector('.catalog-sidebar-backdrop');
  const desktopMq = window.matchMedia('(min-width: 961px)');

  function syncState() {
    const isDesktop = desktopMq.matches;
    const isExpanded = isDesktop
      ? !body.classList.contains('catalog-sidebar-collapsed')
      : body.classList.contains('catalog-sidebar-mobile-open');

    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(isExpanded));
    if (openBtn) openBtn.setAttribute('aria-expanded', String(isExpanded));
    if (backdrop) backdrop.setAttribute('aria-hidden', String(isDesktop || !isExpanded));
  }

  function closeMobileDrawer() {
    if (body.classList.contains('catalog-sidebar-mobile-open')) {
      body.classList.remove('catalog-sidebar-mobile-open');
      syncState();
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (desktopMq.matches) {
        body.classList.toggle('catalog-sidebar-collapsed');
      } else {
        body.classList.remove('catalog-sidebar-mobile-open');
      }
      syncState();
    });
  }

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (desktopMq.matches) {
        body.classList.remove('catalog-sidebar-collapsed');
      } else {
        body.classList.add('catalog-sidebar-mobile-open');
      }
      syncState();
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeMobileDrawer);
  }

  sidebar.addEventListener('click', (event) => {
    if (!desktopMq.matches && event.target.closest('a')) {
      closeMobileDrawer();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !desktopMq.matches) {
      closeMobileDrawer();
    }
  });

  const handleMqChange = () => {
    if (desktopMq.matches) {
      body.classList.remove('catalog-sidebar-mobile-open');
    }
    syncState();
  };

  if (typeof desktopMq.addEventListener === 'function') {
    desktopMq.addEventListener('change', handleMqChange);
  } else if (typeof desktopMq.addListener === 'function') {
    desktopMq.addListener(handleMqChange);
  }

  syncState();
})();
