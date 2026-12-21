
(() => {
  const stage = document.querySelector('[data-footer-dlc]');
  const canvas = stage?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  const mask = document.createElement('canvas');
  const ink = mask.getContext('2d', { willReadFrequently: true });
  if (!ctx || !ink) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(any-hover: hover)');
  const font = '900 200px "Arial Black", system-ui, sans-serif';
  const breathInterval = 5000;
  const breathDuration = 3000;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const mix = (from, to, progress) => from + (to - from) * progress;
  const hash = value => {
    const n = Math.sin(value * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  let points = [];
  let width = 0, height = 0;
  let dpr = 0, dotSize = 0, radius = 0;
  let frame = 0, lastPaint = -Infinity;
  let visible = typeof IntersectionObserver !== 'function';
  let breathStart;
  const pointer = { x: 0, y: 0, nextX: 0, nextY: 0, strength: 0, active: false };

  function resize() {
    const bounds = stage.getBoundingClientRect();
    const nextWidth = Math.round(bounds.width);
    const nextHeight = Math.round(bounds.height);
    const nextDpr = Math.min(devicePixelRatio || 1, 2);
    if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height && nextDpr === dpr)) return;
    width = mask.width = nextWidth;
    height = mask.height = nextHeight;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ink.font = font;
    const label = 'DLC';
    const metrics = ink.measureText(label);
    const left = metrics.actualBoundingBoxLeft ?? 0;
    const right = metrics.actualBoundingBoxRight ?? metrics.width;
    const ascent = metrics.actualBoundingBoxAscent || 145;
    const descent = metrics.actualBoundingBoxDescent || 0;
    const textWidth = left + right;
    const textHeight = ascent + descent;
    const weight = Math.min(width * .94 / (textWidth * 1.08), height * .82 / textHeight);
    const horizontal = weight * 1.08;
    ink.translate((width - textWidth * horizontal) / 2 + left * horizontal,
      (height - textHeight * weight) / 2 + ascent * weight);
    ink.scale(horizontal, weight);
    ink.fillText(label, 0, 0);

    const pixels = ink.getImageData(0, 0, width, height).data;
    const pitch = clamp(Math.round(width / 233), 3, 7);
    dotSize = pitch * .61;
    radius = clamp(width * .155, 70, 205);
    points = [];
    for (let y = pitch >> 1; y < height; y += pitch) {
      for (let x = pitch >> 1; x < width; x += pitch) {
        if (pixels[(y * width + x) * 4 + 3] < 145) continue;
        const key = x + y * width;
        const grain = hash(key);
        const base = 27 + grain * 18;
        const shimmer = hash(key + 4.18);
        points.push({
          x, y, grain, base,
          neutral: `rgb(${Math.round(base)},${Math.round(base + 2)},${Math.round(base + 8)})`,
          twinkles: shimmer > .945,
          period: 3 + 4.5 * shimmer + hash(key + 5.1) * 2,
          phase: hash(key + 2.2),
          duration: .50 + hash(key + 9.7) * .55,
        });
      }
    }
    if (points.length) {
      stage.setAttribute('data-ready', '');
      draw(performance.now());
    }
    schedule();
  }

  function glowAt(dot, x, y, radiusSquared) {
    const dx = dot.x - x, dy = dot.y - y;
    return Math.max(0, 1 - (dx * dx + dy * dy) / radiusSquared) ** 2;
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    const time = now / 1000;
    const radiusSquared = radius * radius;
    const half = dotSize / 2;
    const breathElapsed = now - (breathStart ?? now);
    const breathPhase = breathElapsed % breathInterval;
    const autoStrength = !reduced.matches && breathPhase < breathDuration
      ? .86 * Math.sin(Math.PI * breathPhase / breathDuration) ** 2
      : 0;
    const lightRight = Math.floor(breathElapsed / breathInterval) % 2 === 1;
    const autoX = width * (lightRight ? .65 : .37);
    const autoY = height * (lightRight ? .53 : .42);
    for (const dot of points) {
      let star = 0;
      if (dot.twinkles) {
        const cycle = reduced.matches ? dot.phase * dot.period : (time + dot.phase * dot.period) % dot.period;
        if (cycle < dot.duration) star = Math.sin(Math.PI * cycle / dot.duration) ** 3;
      }
      const hoverLight = pointer.strength > .005
        ? glowAt(dot, pointer.x, pointer.y, radiusSquared) * pointer.strength
        : 0;
      const autoLight = autoStrength > .005 ? glowAt(dot, autoX, autoY, radiusSquared) * autoStrength : 0;
      const light = Math.max(hoverLight, autoLight) * (.44 + dot.grain * .76);
      if (star < .015 && light < .01) {
        ctx.fillStyle = dot.neutral;
        ctx.fillRect(dot.x - half, dot.y - half, dotSize, dotSize);
        continue;
      }
      const r = mix(dot.base, 102 + 34 * dot.grain, light) + star * 124;
      const g = mix(dot.base + 2, 133 + 30 * dot.grain, light) + star * 132;
      const b = mix(dot.base + 8, 239 + 14 * dot.grain, light) + star * 147;
      ctx.fillStyle = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
      ctx.fillRect(dot.x - half, dot.y - half, dotSize, dotSize);
    }
  }

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function paint(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    breathStart ??= now;
    const elapsed = now - lastPaint;
    if (elapsed >= 30 || reduced.matches) {
      const rate = reduced.matches ? 1 : 1 - Math.exp(-Math.min(elapsed, 90) / 95);
      pointer.x = mix(pointer.x, pointer.nextX, rate);
      pointer.y = mix(pointer.y, pointer.nextY, rate);
      pointer.strength = mix(pointer.strength, Number(pointer.active), rate);
      if (pointer.strength < .005 && !pointer.active) pointer.strength = 0;
      draw(now);
      lastPaint = now;
    }
    if (!reduced.matches) schedule();
  }

  stage.addEventListener('pointermove', event => {
    if (!hover.matches || event.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    pointer.nextX = event.clientX - rect.left;
    pointer.nextY = event.clientY - rect.top;
    if (!pointer.active && pointer.strength < .01) {
      pointer.x = pointer.nextX;
      pointer.y = pointer.nextY;
    }
    pointer.active = true;
    schedule();
  });
  const clearPointer = () => { pointer.active = false; schedule(); };
  stage.addEventListener('pointerleave', clearPointer);
  stage.addEventListener('pointercancel', clearPointer);
  reduced.addEventListener('change', () => {
    breathStart = undefined;
    schedule();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) breathStart = undefined;
    schedule();
  });
  addEventListener('resize', resize, { passive: true });
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(stage);
  if (!visible) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        breathStart = undefined;
        pointer.active = false;
        pointer.strength = 0;
      }
      schedule();
    }).observe(stage);
  }
  resize();
})();
