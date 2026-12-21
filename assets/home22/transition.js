
(() => {
  'use strict';
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

  class OriginalVideoBridge {
    constructor(hero) {
      this.hero = hero;
      this.video = hero.querySelector('video.handoff-source');
      this.canvas = hero.querySelector('canvas.source-video-layer');
      this.source = window.VIDEO_HANDOFF_DATA;
      if (!this.video || !this.canvas || !this.source) throw new Error('Original video bridge requires its video, canvas and source data.');
      this.context = this.canvas.getContext('2d', { alpha: true });
      this.foreground = document.createElement('canvas');
      this.foregroundContext = this.foreground.getContext('2d', { alpha: true });
      this.poster = new Image();
      this.poster.src = this.video.poster;
      this.video.muted = true;
      this.video.playsInline = true;
      this.layout = { scale: 1, offsetX: 0, offsetY: 0, width: 0, height: 0 };
      this._lastWall = null;
      this._lastM = 0;
      this._activeVideo = true;
      this._rewindRequested = false;
      this._playBlocked = false;
      this._playPending = null;
      this._cycle = 0;
      this._makeMask();
      this._resize = this.resize.bind(this);
      this._onReady = () => { this._tryRewind(); this._maybePlay(); };
      this._onVisibility = () => {
        if (document.hidden) this.video.pause();
        else if (this._activeVideo) this._maybePlay();
      };
      this.video.addEventListener('loadedmetadata', this._onReady);
      this.video.addEventListener('loadeddata', this._onReady);
      this.video.addEventListener('seeked', this._onReady);
      document.addEventListener('visibilitychange', this._onVisibility);
      addEventListener('resize', this._resize, { passive: true });
      addEventListener('layoutscalechange', this._resize);
      this._observer = new ResizeObserver(this._resize);
      this._observer.observe(hero);
      this.resize();
      this.reset();
    }

    _makeMask() {
      const width = this.source.width, height = this.source.height;
      this.mask = document.createElement('canvas');
      this.mask.width = width;
      this.mask.height = height;
      const ctx = this.mask.getContext('2d');
      const image = ctx.createImageData(width, height);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const radius = Math.hypot((x - 645) / 590, (y - 280) / 280);
          const index = (y * width + x) * 4;
          image.data[index] = image.data[index + 1] = image.data[index + 2] = 255;
          image.data[index + 3] = Math.round((1 - ease((radius - .7) / .3)) * 255);
        }
      }
      ctx.putImageData(image, 0, 0);
    }

    resize() {
      const width = this.hero.clientWidth, height = this.hero.clientHeight;
      if (!width || !height) return;
      const rect = this.hero.getBoundingClientRect();
      const layoutScale = rect.height / height || 1;
      const input = this.hero.querySelector('#heroForm');
      const question = this.hero.querySelector('.hero-question');
      const inputTop = input ? (input.getBoundingClientRect().top - rect.top) / layoutScale : height * .5;
      const questionBottom = question ? (question.getBoundingClientRect().bottom - rect.top) / layoutScale : height * .25;
      const book = this.source.bookBounds;
      const combinedTop = Math.min(book[1], this.source.birdBounds[1]);
      const fitted = Math.max(.45, Math.min(width * .58 / (book[2] - book[0]),
        (inputTop + 24 - questionBottom - 18) / (book[3] - combinedTop)));
      const desktop = width >= 760;
      const scale = fitted * (desktop ? 1.28 * 1.35 : 1.15);
      const offsetX = width * .5 - (book[0] + book[2]) * .5 * scale;
      const offsetY = inputTop + 24 + (book[3] - combinedTop) * (scale - fitted) - book[3] * scale - (desktop ? 44 : 0);
      this.layout = { scale, offsetX, offsetY, width, height };
      this.ratio = Math.min(devicePixelRatio || 1, 2);
      this.canvas.width = this.foreground.width = Math.max(1, Math.round(width * this.ratio));
      this.canvas.height = this.foreground.height = Math.max(1, Math.round(height * this.ratio));
      Object.assign(this.canvas.dataset, {
        zoom: desktop ? '1.35' : '1', lift: desktop ? '44' : '0', sourceScale: scale.toFixed(6),
      });
      if (this._lastWall !== null) this.draw(this._lastWall, this._lastM);
    }

    _tryRewind() {
      if (!this._rewindRequested || this.video.readyState < 1) return;
      try {
        if (Math.abs(this.video.currentTime) > .002) this.video.currentTime = 0;
        this._rewindRequested = false;
      } catch (_) { /* Metadata readiness will retry once. */ }
    }

    _maybePlay() {
      if (this.suspended || !this._activeVideo || document.hidden || this._playBlocked || this._playPending) return;
      this._tryRewind();
      if (this._rewindRequested || this.video.seeking || !this.video.paused) return;
      const cycle = this._cycle;
      try {
        const pending = this.video.play();
        if (pending && typeof pending.then === 'function') {
          this._playPending = pending;
          pending.catch(error => {
            if (cycle === this._cycle && this._activeVideo && error?.name !== 'AbortError') this._playBlocked = true;
          }).finally(() => { if (this._playPending === pending) this._playPending = null; });
        }
      } catch (_) { this._playBlocked = true; }
    }

    reset() {
      this._cycle++;
      this.video.pause();
      this._activeVideo = true;
      this._playBlocked = false;
      this._rewindRequested = true;
      this._lastWall = null;
      this._tryRewind();
      this._maybePlay();
    }

    draw(wall, m) {
      const time = Math.max(0, Number(wall) || 0) % 15.725;
      const mountain = clamp(Number(m) || 0);
      if (this._lastWall !== null && time < this._lastWall - .000001) this.reset();
      this._lastWall = time;
      this._lastM = mountain;
      this._activeVideo = time < 3.175;
      if (this._activeVideo && !document.hidden) this._maybePlay();
      else if (!this.video.paused) this.video.pause();
      let alpha = 0;
      if (time < 1.125) alpha = 1;
      else if (time < 3.175) alpha = 1 - ease((time - 1.125) / 2.05);
      else if (time >= 12.525) alpha = 1 - ease((mountain - .08) / .82);
      const { scale, offsetX, offsetY, width, height } = this.layout;
      const ctx = this.context;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      Object.assign(this.canvas.dataset, {
        videoTime: (Number(this.video.currentTime) || 0).toFixed(3), videoAlpha: alpha.toFixed(4),
      });
      if (!alpha || !width || !height) return;
      const posterReady = this.poster.complete && this.poster.naturalWidth > 0;
      const image = time >= 12.525 ? (posterReady ? this.poster : null)
        : this.video.readyState >= 2 && !this.video.seeking ? this.video : posterReady ? this.poster : null;
      if (!image) return;
      const fg = this.foregroundContext;
      fg.setTransform(1, 0, 0, 1, 0, 0);
      fg.globalAlpha = 1;
      fg.globalCompositeOperation = 'source-over';
      fg.clearRect(0, 0, this.foreground.width, this.foreground.height);
      fg.setTransform(this.ratio * scale, 0, 0, this.ratio * scale, this.ratio * offsetX, this.ratio * offsetY);
      fg.drawImage(image, 0, 0, this.source.width, this.source.height);
      fg.globalCompositeOperation = 'destination-in';
      fg.drawImage(this.mask, 0, 0);
      fg.globalCompositeOperation = 'source-over';
      ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.foreground, 0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    destroy() {
      this.video.pause();
      this._observer.disconnect();
      this.video.removeEventListener('loadedmetadata', this._onReady);
      this.video.removeEventListener('loadeddata', this._onReady);
      this.video.removeEventListener('seeked', this._onReady);
      document.removeEventListener('visibilitychange', this._onVisibility);
      removeEventListener('resize', this._resize);
      removeEventListener('layoutscalechange', this._resize);
    }
  }

  window.OriginalVideoBridge = OriginalVideoBridge;
})();
