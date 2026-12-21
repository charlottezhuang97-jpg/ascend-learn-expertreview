
(() => {
  function normalizeColor(value) {
    if (typeof value !== 'string') return null;
    const digits = value.trim().replace(/^#/, '');
    return /^[a-f\d]{6}$/i.test(digits) ? '#' + digits.toLowerCase() : null;
  }

  function bound(value, input, fallback) {
    if (!Number.isFinite(value)) return fallback;
    const bounded = Math.max(Number(input.min), Math.min(Number(input.max), value));
    const step = Number(input.step);
    return Number((Math.round(bounded / step) * step).toFixed(1));
  }

  function mount(name, defaults, { width, height, artwork = false, version, migrate = saved => ({ ...saved, color: defaults.color }) }) {
    const controls = document.querySelector(`[data-pattern-controls="${name}"]`);
    const surface = document.querySelector(`[data-pattern-surface="${name}"]`);
    if (!controls || !surface) return;

    const groups = [['scale', 'scale'], ['opacity', 'opacity']];
    if (defaults.pointSize !== undefined) groups.push(['pointSize', 'point-size']);
    const keyPrefix = `ascend-${name}-pattern-v`;
    const storageKey = keyPrefix + version;
    const field = id => controls.querySelector(`#${name}-pattern-${id}`);
    const swatch = field('color');
    const hex = field('hex');
    const ranges = groups.map(([key, id]) => ({ key, slider: field(id), number: field(id + '-value') }));

    function values(input, fallback) {
      const next = { color: normalizeColor(input?.color) ?? fallback.color };
      for (const { key, slider } of ranges) next[key] = bound(input?.[key], slider, fallback[key]);
      return next;
    }

    let current = { ...defaults };
    for (let savedVersion = version; savedVersion > 0; savedVersion--) {
      let saved;
      try { saved = JSON.parse(localStorage.getItem(keyPrefix + savedVersion)); } catch { continue; }
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) continue;
      const upgrading = savedVersion !== version;
      current = values(upgrading ? migrate(saved, savedVersion) : saved, defaults);
      if (upgrading) persist();
      break;
    }

    function render(typingField) {
      const style = surface.style;
      if (width !== undefined) {
        style.setProperty('--floor-pattern-width', width * current.scale / 100 + 'px');
        style.setProperty('--floor-pattern-height', height * current.scale / 100 + 'px');
      }
      if (artwork) {
        style.setProperty('--event-pattern-scale', String(current.scale / 100));
        surface.setAttribute('data-event-pattern-tint', '');
      }
      style.setProperty('--floor-pattern-color', current.color);
      style.setProperty('--floor-pattern-opacity', String(current.opacity / 100));
      for (const { key, slider, number } of ranges) {
        slider.value = String(current[key]);
        if (number !== typingField) number.value = slider.value;
      }
      swatch.value = current.color;
      if (typingField !== hex) hex.value = current.color.toUpperCase();
    }

    function persist() {
      try { localStorage.setItem(storageKey, JSON.stringify(current)); } catch {}
    }

    function set(patch, typingField) {
      current = values(patch, current);
      render(typingField);
      persist();
      window.dispatchEvent(new Event('floorpatternchange'));
      return { ...current };
    }

    function reset() {
      current = { ...defaults };
      render();
      persist();
      window.dispatchEvent(new Event('floorpatternchange'));
      return { ...current };
    }

    for (const { key, slider, number } of ranges) {
      slider.addEventListener('input', () => set({ [key]: slider.valueAsNumber }));
      number.addEventListener('input', () => {
        if (number.validity.valid && Number.isFinite(number.valueAsNumber)) set({ [key]: number.valueAsNumber }, number);
      });
      number.addEventListener('blur', () => render());
    }
    swatch.addEventListener('input', () => set({ color: swatch.value }));
    hex.addEventListener('input', () => {
      if (normalizeColor(hex.value)) set({ color: hex.value }, hex);
    });
    hex.addEventListener('blur', () => render());
    controls.querySelector('.floor-pattern-reset').addEventListener('click', reset);
    render();
    return Object.freeze({ get: () => ({ ...current }), set: patch => set(patch), reset });
  }

  const color = '#c7cbff';
  const skyColor = '#a1bff4';
  window.birdsPattern = mount('birds', { scale: 70, pointSize: 100, color: skyColor, opacity: 100 }, {
    version: 5, migrate: saved => ({ ...saved, scale: 70, color: skyColor }),
  });
  window.mountainPattern = mount('mountain', { scale: 76, pointSize: 77, color: skyColor, opacity: 100 }, { version: 4 });
  window.eventPattern = mount('event', { scale: 100, color, opacity: 100 }, { artwork: true, version: 4 });
  window.growthPattern = mount('growth', { scale: 105, color, opacity: 100 }, {
    width: 1200, height: 801, version: 6,
    migrate: (saved, savedVersion) => savedVersion === 5 ? { ...saved, opacity: 100 } : {},
  });
  const hub = document.querySelector('.pattern-hub');
  const selector = hub.querySelector('#pattern-floor');
  const panels = hub.querySelectorAll('[data-pattern-controls]');
  function selectFloor() {
    for (const panel of panels) panel.hidden = panel.dataset.patternControls !== selector.value;
  }
  selector.addEventListener('change', selectFloor);
  hub.addEventListener('keydown', event => {
    if (event.key === 'Escape' && hub.open) {
      hub.open = false;
      hub.querySelector('summary').focus();
    }
  });
  selectFloor();
  hub.hidden = new URLSearchParams(location.search).get("patterns") !== "1";
})();
