
(() => {
  'use strict';
  function fitDesign() {
    const viewport = document.documentElement.clientWidth || innerWidth;
    const desktop = viewport >= 1100;
    const scale = desktop ? Math.min(1, viewport / 1920) : 1;
    const html = document.documentElement;
    html.classList.toggle('design-desktop', desktop);
    html.style.setProperty('--site-scale', String(scale));
    html.dataset.designScale = String(scale);
    dispatchEvent(new Event('layoutscalechange'));
  }
  fitDesign();
  addEventListener('resize', fitDesign, {passive:true});
})();
