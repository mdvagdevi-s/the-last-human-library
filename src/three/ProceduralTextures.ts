import * as THREE from 'three';

const textureCache = new Map<string, THREE.Texture>();

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function hash2d(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Weathered Mediterranean limestone (#D8D0BE) with fine grain, subtle patina,
 * moss/olive mineral hints, and realistic stone masonry seams.
 */
export function getTravertinePBR(repeatX = 2, repeatY = 2): PBRTextureSet {
  const key = `limestone_pbr:${repeatX}:${repeatY}`;
  if (textureCache.has(`${key}:map`)) {
    return {
      map: textureCache.get(`${key}:map`) as THREE.CanvasTexture,
      bumpMap: textureCache.get(`${key}:bump`) as THREE.CanvasTexture,
      roughnessMap: textureCache.get(`${key}:rough`) as THREE.CanvasTexture,
    };
  }

  const size = 512;
  const [cColor, ctxColor] = createCanvas(size, size);
  const [cBump, ctxBump] = createCanvas(size, size);
  const [cRough, ctxRough] = createCanvas(size, size);

  ctxColor.fillStyle = '#cfc6b3';
  ctxColor.fillRect(0, 0, size, size);
  ctxBump.fillStyle = '#8a8a8a';
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = '#dedede';
  ctxRough.fillRect(0, 0, size, size);

  // Subtle sedimentary mottling & olive/ochre mineral patina
  for (let i = 0; i < 110; i++) {
    const x = hash2d(i * 3.7) * size;
    const y = hash2d(i * 7.1) * size;
    const r = 30 + hash2d(i * 5.9) * 85;
    const tone = i % 4 === 0 ? 'rgba(101, 106, 80, 0.11)' : i % 2 === 0 ? 'rgba(148, 134, 110, 0.16)' : 'rgba(243, 237, 224, 0.14)';
    const grad = ctxColor.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, tone);
    grad.addColorStop(1, 'rgba(207, 198, 179, 0)');
    ctxColor.fillStyle = grad;
    ctxColor.fillRect(x - r, y - r, r * 2, r * 2);

    const rGrad = ctxRough.createRadialGradient(x, y, 2, x, y, r);
    rGrad.addColorStop(0, i % 2 === 0 ? 'rgba(246,246,246,0.28)' : 'rgba(180,180,180,0.24)');
    rGrad.addColorStop(1, 'rgba(222,222,222,0)');
    ctxRough.fillStyle = rGrad;
    ctxRough.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine stone pitting & natural mineral flecks
  for (let i = 0; i < 3200; i++) {
    const x = hash2d(i * 11.3) * size;
    const y = hash2d(i * 17.9) * size;
    const pw = 1.0 + hash2d(i * 23.1) * 3.8;
    const ph = 1.0 + hash2d(i * 29.7) * 1.8;
    const dark = hash2d(i * 31.3) > 0.42;

    ctxColor.fillStyle = dark ? 'rgba(72, 64, 52, 0.16)' : 'rgba(245, 240, 228, 0.14)';
    ctxColor.fillRect(x, y, pw, ph);

    ctxBump.fillStyle = dark ? 'rgba(48, 48, 48, 0.35)' : 'rgba(205, 205, 205, 0.28)';
    ctxBump.fillRect(x, y, pw, ph);
  }

  // Subtle hairline fractures
  for (let c = 0; c < 12; c++) {
    let cx = hash2d(c * 43.1) * size;
    let cy = hash2d(c * 51.7) * size;
    ctxColor.beginPath();
    ctxBump.beginPath();
    ctxColor.moveTo(cx, cy);
    ctxBump.moveTo(cx, cy);
    for (let s = 0; s < 9; s++) {
      cx += (hash2d(c * 100 + s * 3.7) - 0.5) * 28;
      cy += (hash2d(c * 100 + s * 7.1) - 0.35) * 22;
      ctxColor.lineTo(cx, cy);
      ctxBump.lineTo(cx, cy);
    }
    ctxColor.strokeStyle = 'rgba(76, 66, 54, 0.2)';
    ctxColor.lineWidth = 0.9;
    ctxColor.stroke();
    ctxBump.strokeStyle = 'rgba(35, 35, 35, 0.45)';
    ctxBump.lineWidth = 1.2;
    ctxBump.stroke();
  }

  // Fine dressed limestone ashlar joints (subtle, architectural)
  ctxColor.strokeStyle = 'rgba(84, 74, 60, 0.2)';
  ctxColor.lineWidth = 1.5;
  ctxBump.strokeStyle = 'rgba(40, 40, 40, 0.55)';
  ctxBump.lineWidth = 2.0;

  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    [ctxColor, ctxBump].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    });
    const offset = row % 2 === 0 ? 0 : 128;
    for (let col = 0; col < 2; col++) {
      const x = (col * 256 + offset) % size;
      [ctxColor, ctxBump].forEach((ctx) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 128);
        ctx.stroke();
      });
    }
  }

  const wrap = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const map = wrap(cColor, true);
  const bumpMap = wrap(cBump, false);
  const roughnessMap = wrap(cRough, false);

  textureCache.set(`${key}:map`, map);
  textureCache.set(`${key}:bump`, bumpMap);
  textureCache.set(`${key}:rough`, roughnessMap);
  return { map, bumpMap, roughnessMap };
}

/**
 * Honed antique limestone-marble (#D8D0BE / #F3EDE0) for library floors & columns.
 * Realistic matte-honed finish (not bright glossy plastic).
 */
export function getMarblePBR(repeatX = 3, repeatY = 3): PBRTextureSet {
  const key = `honed_marble_pbr:${repeatX}:${repeatY}`;
  if (textureCache.has(`${key}:map`)) {
    return {
      map: textureCache.get(`${key}:map`) as THREE.CanvasTexture,
      bumpMap: textureCache.get(`${key}:bump`) as THREE.CanvasTexture,
      roughnessMap: textureCache.get(`${key}:rough`) as THREE.CanvasTexture,
    };
  }

  const size = 512;
  const [cColor, ctxColor] = createCanvas(size, size);
  const [cBump, ctxBump] = createCanvas(size, size);
  const [cRough, ctxRough] = createCanvas(size, size);

  const grad = ctxColor.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#dcd4c3');
  grad.addColorStop(0.5, '#cfc5b2');
  grad.addColorStop(1, '#dfd7c6');
  ctxColor.fillStyle = grad;
  ctxColor.fillRect(0, 0, size, size);

  ctxBump.fillStyle = '#888888';
  ctxBump.fillRect(0, 0, size, size);
  ctxRough.fillStyle = '#c4c4c4';
  ctxRough.fillRect(0, 0, size, size);

  for (let v = 0; v < 24; v++) {
    ctxColor.beginPath();
    ctxRough.beginPath();
    let x = hash2d(v * 9.3) * size;
    let y = 0;
    ctxColor.moveTo(x, y);
    ctxRough.moveTo(x, y);
    for (let step = 0; step <= 18; step++) {
      y = (step / 18) * size;
      x += Math.sin(step * 0.85 + v * 1.3) * 22 + (hash2d(v * 31 + step) - 0.5) * 14;
      ctxColor.lineTo(x, y);
      ctxRough.lineTo(x, y);
    }
    ctxColor.strokeStyle =
      v % 4 === 0 ? 'rgba(136, 114, 77, 0.16)' : 'rgba(98, 88, 74, 0.15)';
    ctxColor.lineWidth = v % 5 === 0 ? 2.0 : 0.9;
    ctxColor.stroke();

    ctxRough.strokeStyle = 'rgba(220, 220, 220, 0.35)';
    ctxRough.lineWidth = 1.8;
    ctxRough.stroke();
  }

  // Honed floor slab joints (skip on seamless column/pedestal variant)
  if (repeatX >= 4) {
    ctxColor.strokeStyle = 'rgba(72, 62, 48, 0.18)';
    ctxColor.lineWidth = 1.6;
    ctxBump.strokeStyle = 'rgba(40, 40, 40, 0.45)';
    ctxBump.lineWidth = 2.0;
    ctxColor.strokeRect(0, 0, size, size);
    ctxColor.beginPath();
    ctxColor.moveTo(256, 0);
    ctxColor.lineTo(256, size);
    ctxColor.moveTo(0, 256);
    ctxColor.lineTo(size, 256);
    ctxColor.stroke();
    ctxBump.beginPath();
    ctxBump.moveTo(256, 0);
    ctxBump.lineTo(256, size);
    ctxBump.moveTo(0, 256);
    ctxBump.lineTo(size, 256);
    ctxBump.stroke();
  }

  const wrap = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const map = wrap(cColor, true);
  const bumpMap = wrap(cBump, false);
  const roughnessMap = wrap(cRough, false);

  textureCache.set(`${key}:map`, map);
  textureCache.set(`${key}:bump`, bumpMap);
  textureCache.set(`${key}:rough`, roughnessMap);
  return { map, bumpMap, roughnessMap };
}

export function getWalnutTexture(): THREE.CanvasTexture {
  const key = 'deep_walnut';
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#34261e';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(20, 14, 10, 0.45)' : 'rgba(84, 62, 46, 0.25)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 9, 340, y - Math.cos(i) * 9, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getBookCoverTexture(
  title = 'CODEX HUMANITAS',
  subtitle = 'SANCTUARY ARCHIVE'
): THREE.CanvasTexture {
  const key = `cover_bronze:${title}:${subtitle}`;
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 768);
  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, '#443126');
  grad.addColorStop(0.5, '#2a1e16');
  grad.addColorStop(1, '#36271e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  for (let i = 0; i < 2400; i++) {
    const px = hash2d(i * 19.3) * 512;
    const py = hash2d(i * 41.7) * 768;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(243,237,224,0.04)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Restrained antique bronze tooling (#88724D)
  ctx.strokeStyle = '#9a825a';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 448, 704);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 46, 420, 676);

  ctx.beginPath();
  ctx.arc(256, 384, 88, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(154, 130, 90, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(256, 384, 66, 0, Math.PI * 2);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#e6dac4';
  ctx.textAlign = 'center';
  ctx.font = '500 30px Georgia, serif';
  const words = title.split(' ');
  if (words.length >= 2) {
    ctx.fillText(words[0], 256, 174);
    ctx.fillText(words.slice(1).join(' '), 256, 214);
  } else {
    ctx.fillText(title, 256, 194);
  }

  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#c5b89e';
  ctx.fillText(subtitle, 256, 615);

  ctx.font = '500 13px sans-serif';
  ctx.fillStyle = '#88724d';
  ctx.fillText('VOL. I · MEDITERRANEAN SANCTUARY', 256, 666);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getParchmentPageTexture(
  heading: string,
  lines: string[],
  folioNum: string,
  withAstrolabeDiagram = false
): THREE.CanvasTexture {
  const key = `page_ivory:${heading}:${folioNum}:${withAstrolabeDiagram}`;
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 720);
  const grad = ctx.createRadialGradient(256, 360, 40, 256, 360, 420);
  grad.addColorStop(0, '#f7f1e3');
  grad.addColorStop(0.75, '#e8dcc4');
  grad.addColorStop(1, '#cbbba0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 74, 52, 0.04)' : 'rgba(255, 251, 240, 0.05)';
    ctx.fillRect(hash2d(i * 4.1) * 512, hash2d(i * 8.9) * 720, 3, 2);
  }

  ctx.strokeStyle = 'rgba(136, 114, 77, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(38, 38, 436, 644);

  ctx.fillStyle = '#88724d';
  ctx.font = '500 13px sans-serif';
  ctx.fillText(folioNum, 60, 78);

  ctx.fillStyle = '#2a1f18';
  ctx.font = '500 28px Georgia, serif';
  ctx.fillText(heading, 60, 130);

  ctx.strokeStyle = '#88724d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(60, 148);
  ctx.lineTo(200, 148);
  ctx.stroke();

  ctx.fillStyle = '#3d2e24';
  ctx.font = 'italic 20px Georgia, serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 60, 198 + idx * 38);
  });

  if (withAstrolabeDiagram) {
    ctx.save();
    ctx.translate(256, 495);
    ctx.strokeStyle = 'rgba(52, 38, 30, 0.5)';
    [108, 84, 58, 28].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.lineWidth = idx === 0 ? 1.8 : 1;
      ctx.stroke();
    });
    for (let a = 0; a < 12; a++) {
      const rad = (a / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(rad) * 108, Math.sin(rad) * 108);
      ctx.stroke();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Generates an equirectangular Mediterranean Blue Sky texture for PMREM IBL reflections.
 */
export function getMediterraneanEnvTexture(): THREE.CanvasTexture {
  const key = 'mediterranean_env_eq';
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const w = 1024;
  const h = 512;
  const [canvas, ctx] = createCanvas(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#123346');
  grad.addColorStop(0.28, '#1f5370');
  grad.addColorStop(0.47, '#75a2b8');
  grad.addColorStop(0.51, '#dfd2bc');
  grad.addColorStop(0.58, '#183a4a');
  grad.addColorStop(1.0, '#2b2018');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Loads an image and applies a smooth elliptical dark vignette + outer feather
 * so classical oil paintings recess naturally into candlelit walnut/stone alcoves
 * without harsh rectangular borders.
 */
export function loadVignettedPaintingTexture(src: string): Promise<THREE.Texture> {
  const key = `vignette:${src}`;
  if (textureCache.has(key)) return Promise.resolve(textureCache.get(key)!);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const [canvas, ctx] = createCanvas(w, h);
      ctx.drawImage(img, 0, 0);

      // Soft elliptical edge alpha fade using destination-in compositing
      ctx.globalCompositeOperation = 'destination-in';
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.28,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.54
      );
      grad.addColorStop(0.0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.75, 'rgba(255,255,255,0.92)');
      grad.addColorStop(1.0, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      textureCache.set(key, tex);
      resolve(tex);
    };
    img.onerror = reject;
    img.src = src;
  });
}

export function loadKeyedCutoutTexture(
  src: string,
  whiteThreshold = 236
): Promise<THREE.Texture> {
  const key = `keyed:${src}:${whiteThreshold}`;
  if (textureCache.has(key)) return Promise.resolve(textureCache.get(key)!);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const [canvas, ctx] = createCanvas(w, h);
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const isBright = (idx: number) => {
        const p = idx * 4;
        return (
          data[p] >= whiteThreshold &&
          data[p + 1] >= whiteThreshold &&
          data[p + 2] >= whiteThreshold
        );
      };

      const enqueue = (x: number, y: number) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        const idx = y * w + x;
        if (!visited[idx] && isBright(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        enqueue(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        enqueue(0, y);
        enqueue(w - 1, y);
      }

      while (head < tail) {
        const idx = queue[head++];
        data[idx * 4 + 3] = 0;
        const x = idx % w;
        const y = (idx - x) / w;
        enqueue(x + 1, y);
        enqueue(x - 1, y);
        enqueue(x, y + 1);
        enqueue(x, y - 1);
      }

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (!visited[idx]) {
            const adjTransparent =
              visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w];
            if (adjTransparent) {
              const p = idx * 4;
              const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
              if (lum > 210) {
                data[p + 3] = Math.max(0, Math.round((255 - lum) * 3.5));
              }
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      textureCache.set(key, tex);
      resolve(tex);
    };
    img.onerror = reject;
    img.src = src;
  });
}
