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

document.querySelectorAll('.screenshot-carousel').forEach(carousel => {
  const track = carousel.querySelector('.screenshot-track');
  const count = track.children.length;
  const status = carousel.querySelector('[aria-live]');
  const current = () => Math.round(track.scrollLeft / track.clientWidth);

  function move(step) {
    const index = (current() + step + count) % count;
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  carousel.querySelector('.previous').addEventListener('click', () => move(-1));
  carousel.querySelector('.next').addEventListener('click', () => move(1));
  track.addEventListener('scroll', () => {
    const label = `${current() + 1} / ${count}`;
    if (status.textContent !== label) status.textContent = label;
  });
});
