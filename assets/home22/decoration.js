
(() => {
'use strict';

const canvas = document.querySelector('.plan3-floor-particles');
const hero = document.querySelector('.hero');
const header = document.querySelector('.site-nav, .site-header');
const sections = ['scenes', 'certifications', 'events', 'community'].map(id => document.getElementById(id));
const eventArt = document.querySelector('.pl3-events-illustration');
const growthArt = document.querySelector('.pl3-growth-surface');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const bounds = [
  { left: -.49, right: .465, top: -.40, bottom: .305 },
  { left: -.33, right: .33, top: -.10, bottom: .10 },
];
const defaultColor = '#c7cbff';
const defaults = [
  { scale: 70, pointSize: 100, color: "#a1bff4", opacity: 100 },
  { scale: 76, pointSize: 77, color: "#a1bff4", opacity: 100 },
  { scale: 100, color: defaultColor, opacity: 100 },
  { scale: 105, color: defaultColor, opacity: 100 },
];
const sampleCount = 7200;
const clamp = value => Math.max(0, Math.min(1, value));
const mix = (start, end, amount) => start + (end - start) * amount;
const smooth = t => t * t * (3 - 2 * t);
const rgb = hex => [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));

function noise(seed) {
  const n = Math.sin(seed * 127.1 + 17) * 43758.5453;
  return n - Math.floor(n);
}

function createBirdDot([red, green, blue]) {
  const sprite = document.createElement('canvas');
  const side = 32;
  sprite.width = sprite.height = side;
  const ctx = sprite.getContext('2d');
  const image = ctx.createImageData(side, side);

  // Use the soft square edge of Plan 3's point shader.
  for (let pixel = 0; pixel < side * side; pixel++) {
    const x = (pixel % side + .5) / side - .5;
    const y = (Math.floor(pixel / side) + .5) / side - .5;
    const edge = smooth(clamp((Math.max(Math.abs(x), Math.abs(y)) - .39) / .11));
    image.data.set([red, green, blue, Math.round(255 * (1 - edge))], pixel * 4);
  }
  ctx.putImageData(image, 0, 0);
  return sprite;
}

function packDots(dots) {
  const sorted = dots.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const packed = new Float32Array(sampleCount * 4);
  if (!sorted.length) return packed;
  let previous = -1;
  for (let i = 0; i < sampleCount; i++) {
    const index = Math.floor((i + .5) * sorted.length / sampleCount);
    const [x, y, alpha, size] = sorted[index];
    packed.set([x, y, index === previous ? 0 : alpha, size], i * 4);
    previous = index;
  }
  return packed;
}

function repeatGrowth(width, height, scale) {
  const { points } = growthPatternTarget;
  const tileWidth = growthPatternTarget.width * scale;
  const tileHeight = growthPatternTarget.height * scale;
  const columns = Math.ceil(width / tileWidth);
  const rows = Math.ceil(height / tileHeight);
  const dotsPerTile = Math.min(points.length, Math.ceil(sampleCount * 2 / Math.max(1, rows * columns)));
  const dots = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      for (let i = 0; i < dotsPerTile; i++) {
        const [x, y, alpha, size] = points[Math.floor((i + .5) * points.length / dotsPerTile)];
        const tileX = col * tileWidth + x * scale;
        const tileY = row * tileHeight + y * scale;
        if (tileX < width && tileY < height) dots.push([tileX, tileY, alpha, size * scale]);
      }
    }
  }
  return packDots(dots);
}

function mount() {
  const ctx = canvas?.getContext('2d');
  if (!ctx || !hero || !eventArt || !growthArt || sections.some(section => !section)) return;

  const floorSurface = canvas.parentElement;
  const ranges = sections.map(section => {
    const range = document.createRange();
    range.selectNodeContents(section.querySelector('h2'));
    return range;
  });
  const points = Array.from({ length: sampleCount }, (_, i) => ({
    horizontal: noise(i), vertical: noise(i + 6000),
  }));
  // Inside the hero the same moving dots must pass behind the composer and cards.
  // After they cross its bottom edge, the existing floor canvas takes over.
  const relay = document.createElement('canvas');
  relay.setAttribute('aria-hidden', 'true');
  relay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
  relay.hidden = true;
  hero.querySelector('.hero-inner').before(relay);
  const relayCtx = relay.getContext('2d');
  const sourceLayers = hero.querySelectorAll('.source-video-layer, .particle-stage');
  let held = false, captured = null, captureGeometry = '', lastSourceOpacity;
  function updateSource(hold, opacity) {
    if (hold !== held) {
      held = hold;
      try {
        hero.scrollParticleSource?.hold(hold);
      } catch (error) {
        console.warn('Could not synchronize the hero frame.', error);
      }
      captured = null;
    }
    if (opacity !== lastSourceOpacity) {
      for (const layer of sourceLayers) layer.style.opacity = opacity === 1 ? '' : String(opacity);
      lastSourceOpacity = opacity;
    }
  }
  const eventDots = packDots(eventPatternTarget.points.slice());

  let width = 0, height = 0, ratio = 1, kitSpan = 0;
  let layout, timeline, forms, staticInks, growthDots, growthGeometry;
  let birdDot, birdColor;
  let lastEventOpacity, lastGrowthOpacity;
  let pitches = [];
  let frame = 0, needsMeasure = true;
  let previous, elapsed = 0;
  let pointerX = -1e5, pointerY = -1e5;
  let targetX = pointerX, targetY = pointerY;

  function measure() {
    width = document.documentElement.clientWidth;
    height = innerHeight;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    kitSpan = Math.min(width * .66, height * 1.05, 960);
    const nextRatio = Math.min(devicePixelRatio || 1, 1.75);
    const surfaceWidth = Math.round(width * nextRatio), surfaceHeight = Math.round(height * nextRatio);
    if (canvas.width !== surfaceWidth || canvas.height !== surfaceHeight) {
      canvas.width = surfaceWidth;
      canvas.height = surfaceHeight;
    }
    ratio = nextRatio;
    const scroll = scrollY;
    const gutter = Math.max(14, Math.min(42, width * .025));
    const titleGap = Math.max(12, gutter * .5);
    const safeTop = (header?.offsetHeight ?? 0) + 8;
    const titleLine = height * .28;
    const spacing = Math.max(2.5, Math.min(4.5, width * .0032));
    const settings = [window.birdsPattern, window.mountainPattern, window.eventPattern, window.growthPattern]
      .map((api, index) => ({ ...defaults[index], ...api?.get() }));
    if (settings[0].color !== birdColor) {
      birdColor = settings[0].color;
      birdDot = createBirdDot(rgb(birdColor));
    }
    const stops = [], releases = [], gridPitches = [];

    layout = ranges.slice(0, 2).map((range, i) => {
      const shape = bounds[i];
      const text = range.getBoundingClientRect();
      const left = i === 1;
      const shapeWidth = shape.right - shape.left;
      const sideSpace = left ? text.left - gutter - titleGap : width - text.right - gutter - titleGap;
      const preferred = Math.min(kitSpan, width * .40 / shapeWidth);
      const above = sideSpace < shapeWidth * preferred * .62;
      const headroom = Math.max(1, titleLine - safeTop);
      const naturalSpan = above ? preferred : Math.min(preferred, sideSpace / shapeWidth, headroom / -shape.top);
      const config = settings[i];
      const span = naturalSpan * config.scale / 100;
      const titleY = above ? Math.max(titleLine, safeTop + (shape.bottom - shape.top) * span + titleGap) : titleLine;
      const x = left ? gutter - shape.left * span : width - gutter - shape.right * span;
      const y = above ? titleY - titleGap - shape.bottom * span : Math.max(safeTop - shape.top * span, titleY);
      const rect = sections[i].getBoundingClientRect();
      const stop = Math.max((stops.at(-1) ?? 0) + 1, text.top + scroll - titleY);
      stops.push(stop);
      releases.push(Math.max(stop, rect.top + scroll + rect.height * .55 - titleY));
      gridPitches.push(spacing / naturalSpan);
      return {
        x, y, span,
        size: spacing * .64 * config.pointSize * config.scale / 10000,
        color: rgb(config.color),
        opacity: config.opacity / 100 * .77,
      };
    });
    if (!forms || gridPitches.some((pitch, i) => pitch !== pitches[i])) {
      forms = createParticleKitForms(particleKit, sampleCount, gridPitches);
      pitches = gridPitches;
    }

    for (let i = 2; i < sections.length; i++) {
      const text = ranges[i].getBoundingClientRect();
      const rect = sections[i].getBoundingClientRect();
      const stop = Math.max(stops.at(-1) + 1, text.top + scroll - titleLine);
      stops.push(stop);
      releases.push(Math.max(stop, rect.top + scroll + rect.height * .55 - titleLine));
    }
    staticInks = settings.slice(2).map(config => ({ color: rgb(config.color), opacity: config.opacity / 100 }));
    const pattern = growthArt.getBoundingClientRect();
    const displayedHeight = Math.min(pattern.height, height * 1.1);
    const tileScale = settings[3].scale / 100 * pattern.width / Math.max(1, growthArt.offsetWidth);
    const geometry = [pattern.width, displayedHeight, tileScale].join(':');
    if (geometry !== growthGeometry && tileScale > 0) {
      growthDots = repeatGrowth(pattern.width, displayedHeight, tileScale);
      growthGeometry = geometry;
    }

    const heroBottom = hero.getBoundingClientRect().bottom + scroll;
    timeline = {
      start: Math.min(stops[0] - 1, Math.max(Math.min(140, hero.offsetHeight * .15), heroBottom - height * .92)),
      stops, releases,
    };
    needsMeasure = false;
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function invalidate() {
    needsMeasure = true;
    schedule();
  }

  function showNative(eventOpacity, growthOpacity) {
    if (eventOpacity !== lastEventOpacity) {
      eventArt.style.setProperty('--scroll-pattern-opacity', String(eventOpacity));
      lastEventOpacity = eventOpacity;
    }
    if (growthOpacity !== lastGrowthOpacity) {
      growthArt.style.setProperty('--scroll-pattern-opacity', String(growthOpacity));
      lastGrowthOpacity = growthOpacity;
    }
  }

  function pose(stage, birdFrame, heroBox, eventRect, growthRect, pin) {
    if (stage === 0) {
      const geometry = [heroBox.width, heroBox.height, width, height].join(':');
      if (!captured || captureGeometry !== geometry) {
        try {
          captured = packDots(hero.scrollParticleSource?.sample() ?? []);
        } catch (error) {
          // A video frame can become unavailable during resize or suspension.
          console.warn('Could not sample the hero frame.', error);
          captured = packDots([]);
        }
        captureGeometry = geometry;
      }
      return { x: heroBox.left, y: heroBox.top, span: heroBox.width, data: captured,
        stride: 4, color: [255, 255, 255], opacity: 1 };
    }
    if (stage <= 2) {
      return { ...layout[stage - 1], data: forms.get(stage, birdFrame), stride: 3 };
    }
    if (stage === 3) {
      return {
        ...staticInks[0], x: eventRect.left, y: Math.max(pin, eventRect.top),
        span: eventRect.width / eventPatternTarget.width, data: eventDots, stride: 4,
      };
    }
    return { ...staticInks[1], x: growthRect.left, y: Math.min(growthRect.top, height * .80),
      span: 1, data: growthDots, stride: 4 };
  }

  function paint(now) {
    frame = 0;
    if (document.hidden) { previous = undefined; return; }
    if (needsMeasure) measure();
    const scroll = scrollY;
    const { start, stops, releases } = timeline;
    const index = stops.findIndex(stop => scroll < stop);
    const section = index < 0 ? stops.length : index;
    const end = stops[section] ?? scroll;
    const begin = section === 0 ? start : Math.min(releases[section - 1], end - 1);
    const progress = section === 4 ? 0 : smooth(clamp((scroll - begin) / Math.max(1, end - begin)));
    const still = motion.matches;
    let from = section, to = Math.min(4, section + 1), t = progress;
    if (still) {
      from = to = Math.max(1, progress < .5 ? from : to);
      t = 0;
    }
    const transferring = !still && section === 0 && scroll > start;
    const sourceBlend = transferring ? smooth(clamp(t / .2)) : 1;
    updateSource(scroll > start && !still, still || scroll <= start ? 1 : 1 - sourceBlend);
    relay.hidden = !transferring;
    const eventRect = eventArt.getBoundingClientRect();
    const growthRect = growthArt.getBoundingClientRect();
    const safeTop = header?.offsetHeight ?? 0;
    const pin = safeTop + 8;
    const naturalEvent = smooth(clamp((eventRect.top - pin) / 24));
    const arriving = smooth(clamp((t - .78) / .22));
    const departing = 1 - smooth(clamp(t / .22));
    const eventOpacity = still ? 1 : (from === 3 ? departing : to === 3 ? arriving : 0) * naturalEvent;
    const growthOpacity = still || from === 4 ? 1 : to === 4 ? arriving : 0;
    showNative(eventOpacity, growthOpacity);
    const visibleCanvas = 1 - Math.max(still ? 0 : eventOpacity, still ? 0 : growthOpacity);
    canvas.hidden = scroll <= start || (still && section === 0 && progress < .5) || from === 4 || (still && from > 2) || visibleCanvas < .001;
    if (canvas.hidden) { previous = undefined; return; }

    // Points are painted in viewport pixels; anchor the surface there even when
    // a containing block higher up the page would move a fixed-position canvas.
    const origin = floorSurface.getBoundingClientRect();
    canvas.style.transform = `translate(${-origin.left}px, ${-origin.top}px)`;

    const delta = previous === undefined ? 0 : Math.min(.05, (now - previous) / 1000);
    previous = now;
    if (!still) elapsed += delta;
    pointerX = mix(pointerX, targetX, 1 - Math.exp(-delta * 10));
    pointerY = mix(pointerY, targetY, 1 - Math.exp(-delta * 10));
    const birdFrame = still ? 1 : Math.floor(elapsed * forms.fps) % forms.frameCount;
    const heroBox = hero.getBoundingClientRect();
    const heroBottom = heroBox.bottom;
    const a = pose(from, birdFrame, heroBox, eventRect, growthRect, pin);
    const b = pose(to, birdFrame, heroBox, eventRect, growthRect, pin);
    const color = a.color.map((value, index) => Math.round(mix(value, b.color[index], t)));
    const wave = Math.sin(t * Math.PI);
    const travelOpacity = from >= 2 ? .18 * wave * Math.max(a.opacity, b.opacity) : 0;
    const opacity = clamp(mix(a.opacity, b.opacity, t) + travelOpacity) * visibleCanvas * sourceBlend;
    const driftX = .026 * Math.sin(elapsed * .47);
    const driftY = .011 * Math.cos(elapsed * .60);
    const scatter = wave * kitSpan * (from === 0 ? .55 : from >= 2 ? 1.45 : 1);
    const square = from === 0 ? t : 1 - 4 * t * (1 - t);
    const repulsionRange = height * .11;
    const pointerPresent = !still && pointerX >= -repulsionRange;
    const clip = Math.max(0, heroBottom);
    const birdWeight = from === 1 ? 1 - t : to === 1 ? t : 0;
    const birdReveal = smooth(clamp((birdWeight - .85) / .15));
    const settledBird = birdWeight === 1;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgb(' + color.join(',') + ')';
    if (transferring && relayCtx) {
      const w = Math.max(1, Math.round(heroBox.width * ratio));
      const h = Math.max(1, Math.round(heroBox.height * ratio));
      if (relay.width !== w || relay.height !== h) { relay.width = w; relay.height = h; }
      relayCtx.setTransform(1, 0, 0, 1, 0, 0);
      relayCtx.clearRect(0, 0, w, h);
      relayCtx.setTransform(ratio, 0, 0, ratio, -heroBox.left * ratio, -heroBox.top * ratio);
      relayCtx.fillStyle = ctx.fillStyle;
    }
    for (let i = 0; i < sampleCount; i++) {
      const seed = points[i], p = i * a.stride, q = i * b.stride;
      const alpha = mix(a.data[p + 2], b.data[q + 2], t) * opacity;
      if (alpha < .012) continue;
      const x0 = a.x + a.data[p] * a.span + (from === 1 ? driftX * a.span : 0);
      const y0 = a.y + a.data[p + 1] * a.span + (from === 1 ? driftY * a.span : 0);
      const x1 = b.x + (b.data[q] + (to === 1 ? driftX : 0)) * b.span;
      const y1 = b.y + (b.data[q + 1] + (to === 1 ? driftY : 0)) * b.span;
      let x = mix(x0, x1, t) + scatter * (seed.horizontal - .5) * .17;
      let y = mix(y0, y1, t) - scatter * (seed.vertical - .5) * .12;
      if (transferring) {
        // A gentle arc with a scroll-relative lift keeps the stream in sight on tall heroes.
        x += wave * kitSpan * (seed.horizontal - .5) * .16;
        y += wave * (height * (.04 + seed.vertical * .13) + (scroll - start) * .32);
      }
      if (from >= 2) y += wave * height * .06 * seed.vertical;
      if (pointerPresent) {
        const dx = x - pointerX, dy = y - pointerY;
        const distance = Math.hypot(dx, dy);
        const push = Math.max(0, 1 - distance / repulsionRange) ** 2 * height * .045 / Math.max(distance, 1);
        x += dx * push;
        y += dy * push;
      }
      if (x < 0 || x > width || y < safeTop || y > height) continue;
      const edge = !transferring && clip > 0 ? mix(clamp((y - clip) / 28), 1, birdReveal) : 1;
      if (edge === 0) continue;
      const sizeA = a.size ?? a.data[p + 3] * a.span;
      const sizeB = b.size ?? b.data[q + 3] * b.span;
      const size = mix(sizeA, sizeB, t);
      const dotSize = transferring ? size : mix(mix(2.05, 3.4, seed.horizontal), size, square);
      const surface = transferring && y < heroBottom && relayCtx ? relayCtx : ctx;
      surface.globalAlpha = alpha * edge;
      const left = x - dotSize / 2;
      const top = y - dotSize / 2;
      if (settledBird) surface.drawImage(birdDot, left, top, dotSize, dotSize);
      else surface.fillRect(left, top, dotSize, dotSize);
    }
    ctx.globalAlpha = 1;
    const pointerMoving = Math.abs(targetX - pointerX) > 1 || Math.abs(targetY - pointerY) > 1;
    if (!still && (from === 1 || to === 1 || pointerMoving)) schedule();
    else previous = undefined;
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', invalidate, { passive: true });
  addEventListener('floorpatternchange', invalidate);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || canvas.hidden) return;
    if (targetX < -1e4) {
      pointerX = event.clientX;
      pointerY = event.clientY;
    }
    targetX = event.clientX;
    targetY = event.clientY;
    previous ??= performance.now();
    schedule();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointerX = pointerY = targetX = targetY = -1e5;
    schedule();
  });
  if (typeof ResizeObserver === 'function') new ResizeObserver(invalidate).observe(document.querySelector('main'));
  schedule();
}

mount();
})();
