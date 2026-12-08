/* Keep scene navigation visually aligned with catalog category pills. */
(() => {
  const nav = document.querySelector('.scene-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  function sync() {
    const target = links.some(link => link.hash === location.hash) ? location.hash : '#main';
    for (const link of links) {
      if (link.hash === target) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', sync);
  sync();
})();
