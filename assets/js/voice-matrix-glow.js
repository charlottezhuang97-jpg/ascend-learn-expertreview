/* Lesson Audio Playback + Subtle Ambient Bottom Dot-Matrix Glow */
(() => {
  if (window.AscendVoiceMatrix) return;

  const params = new URLSearchParams(location.search);
  const course = params.get('course') || 'operator';
  const isMindieCourse = course === 'mindie' || course === 'inference';

  const layer = document.createElement('div');
  layer.className = 'voice-matrix-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="voice-matrix-aurora"></div><canvas class="voice-matrix-canvas"></canvas>';
  document.body.appendChild(layer);

  const canvas = layer.querySelector('.voice-matrix-canvas');
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Bind real lesson recording for the Ascend Generative AI (MindIE) course
  const audio = new Audio();
  audio.preload = 'auto';
  if (isMindieCourse) {
    audio.src = 'assets/audio/mindie-lesson.wav';
  }

  let audioCtx = null;
  let analyser = null;
  let freqData = null;

  function ensureAnalyser() {
    if (analyser || !isMindieCourse) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      analyser = null;
    }
  }

  function getVoiceLevel() {
    if (!analyser || !freqData || audio.paused) return 0;
    analyser.getByteFrequencyData(freqData);
    let sum = 0;
    for (let i = 0; i < 16; i++) sum += freqData[i];
    return Math.min(1, sum / (16 * 150));
  }

  let active = false;
  let pendingAutoplay = false;
  let rafId = null;
  let startTime = performance.now();
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = layer.clientWidth || window.innerWidth;
    height = layer.clientHeight || 176;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (active && reducedMotion) drawFrame(0);
  }

  function drawFrame(elapsed) {
    ctx.clearRect(0, 0, width, height);

    const spacing = 14;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    const t = elapsed * 0.0021;
    const voiceBoost = getVoiceLevel();

    for (let r = 0; r < rows; r++) {
      const y = height - r * spacing - 5;
      const ny = Math.max(0, 1 - r / (rows - 1));
      const verticalFalloff = Math.pow(ny, 1.55);
      if (verticalFalloff < 0.03) continue;

      for (let c = 0; c < cols; c++) {
        const x = c * spacing;
        const nx = x / Math.max(width, 1);

        const centerWeight = 0.40 + 0.60 * Math.sin(nx * Math.PI);
        const wave1 = Math.sin(nx * 9.8 - t * 1.35) * 0.5 + 0.5;
        const wave2 = Math.sin(nx * 16.5 + t * 1.95 + r * 0.22) * 0.5 + 0.5;
        const pulse = Math.sin(t * 2.5 + nx * 4.2) * 0.5 + 0.5;

        const baseEnergy = (wave1 * 0.52 + wave2 * 0.30 + pulse * 0.18) * centerWeight;
        const energy = Math.min(1, baseEnergy * (0.85 + voiceBoost * 0.55));
        const alpha = verticalFalloff * (0.10 + energy * 0.46);
        if (alpha < 0.025) continue;

        const radius = 1.05 + verticalFalloff * energy * 1.35;
        const rCol = Math.round(64 + wave2 * 64);
        const gCol = Math.round(112 + wave1 * 56);
        const bCol = 255;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }
  }

  function loop(now) {
    if (!active) return;
    drawFrame(now - startTime);
    rafId = requestAnimationFrame(loop);
  }

  function syncSoundButtons() {
    document.querySelectorAll('[data-iv-sound], #toggleBoardSound').forEach(btn => {
      btn.classList.toggle('is-voice-active', active);
      btn.setAttribute('aria-pressed', String(active));
      const label = active ? '课程语音已开启，点击关闭' : '点击开启课程语音';
      btn.setAttribute('aria-label', label);
      btn.title = label;
    });
  }

  async function playLessonAudio() {
    if (!isMindieCourse || !audio.src) return;
    ensureAnalyser();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { await audioCtx.resume(); } catch {}
    }
    try {
      await audio.play();
      pendingAutoplay = false;
    } catch {
      pendingAutoplay = true;
    }
  }

  function setActive(next, withAudio = true) {
    const nextState = Boolean(next);
    active = nextState;
    layer.classList.toggle('is-active', active);
    document.body.classList.toggle('is-voice-broadcasting', active);
    syncSoundButtons();

    if (active) {
      resize();
      startTime = performance.now();
      if (reducedMotion) {
        drawFrame(0);
      } else {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      }
      if (withAudio) playLessonAudio();
    } else {
      pendingAutoplay = false;
      cancelAnimationFrame(rafId);
      rafId = null;
      if (!audio.paused) audio.pause();
    }
  }

  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    setActive(false, false);
  });

  // Intercept clicks on the speaker icon button so it toggles lesson.wav + bottom ambient glow
  document.addEventListener('click', event => {
    const soundBtn = event.target.closest('[data-iv-sound], #toggleBoardSound');
    if (soundBtn) {
      event.preventDefault();
      event.stopImmediatePropagation();
      setActive(!active, true);
      return;
    }
    if (pendingAutoplay && active) {
      playLessonAudio();
    }
  }, true);

  // Keep button visual state in sync when DOM mounts dynamically
  const observer = new MutationObserver(() => syncSoundButtons());
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', resize);

  window.AscendVoiceMatrix = {
    setActive,
    toggle: () => setActive(!active, true),
    isActive: () => active,
    audio
  };

  if (params.get('voice') === '1') {
    setActive(true, true);
  } else {
    syncSoundButtons();
  }
})();
