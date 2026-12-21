
function createParticleKitForms(kit, count, gridPitches) {
  const order = (a, b) => a[0] - b[0] || a[1] - b[1];
  const all = kit.frames.flat();
  const xs = all.map(([x]) => x);
  const ys = all.map(([,y]) => y);
  const left = Math.min(...xs);
  const width = Math.max(...xs) - left;
  const middle = (Math.min(...ys) + Math.max(...ys)) / 2;
  const birdMasks = kit.frames.map((frame) => new Set(frame.map(([x,y]) => x + ',' + y)));
  const cache = new Map();

  function birds(frame, pitch) {
    const points = [];
    for (const [scale, cx, cy, phase] of [[.46, .20, -.055, 0], [.29, -.13, .07, 7], [.21, -.36, .14, 16]]) {
      const index = (frame + phase) % kit.frames.length;
      const mask = birdMasks[index];
      const heights = kit.frames[index].map(([,y]) => y);
      const top = cy + (Math.min(...heights) - .5 - middle) * scale / width;
      const bottom = cy + (Math.max(...heights) + .5 - middle) * scale / width;
      for (let col = Math.floor((cx - scale / 2) / pitch); col <= Math.ceil((cx + scale / 2) / pitch); col++) {
        const x = col * pitch;
        const sourceX = Math.round(((x - cx) / scale + .5) * width + left);
        for (let row = Math.floor(top / pitch); row <= Math.ceil(bottom / pitch); row++) {
          const y = row * pitch;
          const sourceY = Math.round((y - cy) * width / scale + middle);
          if (mask.has(sourceX + ',' + sourceY)) points.push([x, y, .85]);
        }
      }
    }
    return points.sort(order);
  }

  function landscape(encoded, pitch) {
    const mask = atob(encoded);
    const stride = pitch / (.65 / 165);
    const half = stride / 2;
    const rows = mask.length / 240;
    const points = [];
    for (let col = Math.ceil(-155 / stride); col <= 84 / stride; col++) {
      const x = 155 + col * stride;
      for (let row = Math.ceil(-69 / stride); row <= (rows - 70) / stride; row++) {
        const y = 69 + row * stride;
        let sum = 0;
        let samples = 0;
        for (let iy = Math.max(0, Math.ceil(y - half)); iy < Math.min(rows, y + half); iy++) {
          for (let ix = Math.max(0, Math.ceil(x - half)); ix < Math.min(240, x + half); ix++) {
            sum += mask.charCodeAt(iy * 240 + ix);
            samples++;
          }
        }
        const coverage = sum / Math.max(1, samples);
        if (coverage > 24) points.push([col * pitch, row * pitch, .28 + .6 * coverage / 255]);
      }
    }
    return points;
  }

  function activityBirds() {
    const { points, aspect } = perchedBirdsArtwork;
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const centerX = (minX + maxX) / 2;
    const centerY = (Math.min(...ys) + Math.max(...ys)) / 2;
    const scale = .63 / (maxX - minX);
    return points.map(([x, y, alpha]) => [
      (x - centerX) * scale, (y - centerY) * scale * aspect, alpha
    ]).sort(order);
  }

  function resample(points, sourcePitch, targetPitch) {
    const cells = new Map();
    const half = sourcePitch / 2;
    const cellArea = targetPitch * targetPitch;
    for (const [x, y, alpha = .92] of points) {
      const firstCol = Math.floor((x - half) / targetPitch + .5);
      const lastCol = Math.floor((x + half) / targetPitch + .5);
      const firstRow = Math.floor((y - half) / targetPitch + .5);
      const lastRow = Math.floor((y + half) / targetPitch + .5);
      for (let col = firstCol; col <= lastCol; col++) {
        const left = (col - .5) * targetPitch;
        const overlapX = Math.min(x + half, left + targetPitch) - Math.max(x - half, left);
        for (let row = firstRow; row <= lastRow; row++) {
          const top = (row - .5) * targetPitch;
          const overlapY = Math.min(y + half, top + targetPitch) - Math.max(y - half, top);
          const area = Math.max(0, overlapX) * Math.max(0, overlapY);
          if (!area) continue;
          const key = col + ',' + row;
          let cell = cells.get(key);
          if (!cell) {
            cell = { col, row, area: 0, alpha: 0 };
            cells.set(key, cell);
          }
          cell.area += area;
          cell.alpha += area * alpha;
        }
      }
    }
    return [...cells.values()]
      .filter(({ area }) => area >= .19 * cellArea)
      .map(({ col, row, area, alpha }) => [col * targetPitch, row * targetPitch, alpha / area])
      .sort(order);
  }

  function get(stage, frame) {
    const key = stage === 1 ? 'birds:' + frame : stage;
    if (cache.has(key)) return cache.get(key);
    const pitch = gridPitches[stage - 1];
    let shape;
    switch (stage) {
      case 1:
        shape = birds(frame, pitch);
        break;
      case 2:
        shape = typeof mountainArtwork === 'undefined'
          ? landscape(kit.masks[0], pitch)
          : resample(mountainArtwork.points, .00613, pitch);
        break;
      case 3:
        shape = resample(activityBirds(), .0055, pitch);
        break;
      default:
        shape = typeof forestArtwork === 'undefined'
          ? landscape(kit.masks[1], pitch)
          : resample(forestArtwork.points, .00309, pitch);
    }
    const result = new Float32Array(count * 3);
    for (let i = 0; i < count && shape.length; i++) {
      const index = Math.floor((i + .5) * shape.length / count);
      const previous = Math.floor((i - .5) * shape.length / count);
      const [x, y, alpha = .92] = shape[index];
      result.set([x, y, index === previous ? 0 : alpha], i * 3);
    }
    cache.set(key, result);
    return result;
  }

  return { get, fps: kit.fps, frameCount: kit.frames.length };
}
