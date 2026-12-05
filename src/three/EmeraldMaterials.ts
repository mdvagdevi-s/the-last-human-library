import * as THREE from 'three';

const cache = new Map<string, THREE.Texture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export interface PBRSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  srgb: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Deep emerald marble & blackened bronze inlaid sanctuary floor.
 */
export function getEmeraldObsidianFloorPBR(repeatX = 8, repeatY = 8): PBRSet {
  const key = `emerald_floor:${repeatX}:${repeatY}`;
  if (cache.has(`${key}:map`)) {
    return {
      map: cache.get(`${key}:map`) as THREE.CanvasTexture,
      bumpMap: cache.get(`${key}:bump`) as THREE.CanvasTexture,
      roughnessMap: cache.get(`${key}:rough`) as THREE.CanvasTexture,
    };
  }

  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = '#071b14';
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = '#828282';
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = '#4a4a4a';
  ctxRgh.fillRect(0, 0, size, size);

  // Deep emerald mineral clouds
  for (let i = 0; i < 65; i++) {
    const x = hash(i * 3.1) * size;
    const y = hash(i * 5.7) * size;
    const r = 40 + hash(i * 7.9) * 110;
    const g = ctxCol.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(17, 58, 42, 0.42)' : 'rgba(5, 19, 14, 0.48)');
    g.addColorStop(1, 'rgba(7, 27, 20, 0)');
    ctxCol.fillStyle = g;
    ctxCol.fillRect(x - r, y - r, r * 2, r * 2);

    const rg = ctxRgh.createRadialGradient(x, y, 4, x, y, r);
    rg.addColorStop(0, i % 2 === 0 ? 'rgba(120,120,120,0.35)' : 'rgba(55,55,55,0.35)');
    rg.addColorStop(1, 'rgba(74,74,74,0)');
    ctxRgh.fillStyle = rg;
    ctxRgh.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Subtle gold-amber quartz veins
  for (let v = 0; v < 14; v++) {
    let vx = hash(v * 13.7) * size;
    let vy = hash(v * 19.3) * size;
    ctxCol.beginPath();
    ctxCol.moveTo(vx, vy);
    for (let s = 0; s < 12; s++) {
      vx += (hash(v * 100 + s * 4.1) - 0.38) * 34;
      vy += (hash(v * 100 + s * 8.3) - 0.45) * 28;
      ctxCol.lineTo(vx, vy);
    }
    ctxCol.strokeStyle = v % 3 === 0 ? 'rgba(200, 157, 72, 0.14)' : 'rgba(26, 86, 63, 0.25)';
    ctxCol.lineWidth = v % 3 === 0 ? 0.9 : 1.4;
    ctxCol.stroke();
  }

  // Architectural bronze tile seams
  ctxCol.strokeStyle = 'rgba(138, 104, 38, 0.26)';
  ctxCol.lineWidth = 2;
  ctxBmp.strokeStyle = 'rgba(30, 30, 30, 0.75)';
  ctxBmp.lineWidth = 3;
  ctxRgh.strokeStyle = 'rgba(195, 195, 195, 0.6)';
  ctxRgh.lineWidth = 3;

  const step = 128;
  for (let g = 0; g < size; g += step) {
    [ctxCol, ctxBmp, ctxRgh].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(size, g);
      ctx.moveTo(g, 0);
      ctx.lineTo(g, size);
      ctx.stroke();
    });
  }

  const map = finalizeTexture(cCol, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBmp, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRgh, repeatX, repeatY, false);

  cache.set(`${key}:map`, map);
  cache.set(`${key}:bump`, bumpMap);
  cache.set(`${key}:rough`, roughnessMap);
  return { map, bumpMap, roughnessMap };
}

/**
 * Oxidized blackened bronze with subtle verdigris patina.
 */
export function getBlackenedBronzePBR(repeatX = 2, repeatY = 2): PBRSet {
  const key = `bronze_pbr:${repeatX}:${repeatY}`;
  if (cache.has(`${key}:map`)) {
    return {
      map: cache.get(`${key}:map`) as THREE.CanvasTexture,
      bumpMap: cache.get(`${key}:bump`) as THREE.CanvasTexture,
      roughnessMap: cache.get(`${key}:rough`) as THREE.CanvasTexture,
    };
  }

  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const [cRgh, ctxRgh] = makeCanvas(size, size);

  ctxCol.fillStyle = '#261d14';
  ctxCol.fillRect(0, 0, size, size);
  ctxBmp.fillStyle = '#808080';
  ctxBmp.fillRect(0, 0, size, size);
  ctxRgh.fillStyle = '#686868';
  ctxRgh.fillRect(0, 0, size, size);

  for (let i = 0; i < 45; i++) {
    const x = hash(i * 4.3) * size;
    const y = hash(i * 9.1) * size;
    const r = 14 + hash(i * 6.7) * 44;
    const g = ctxCol.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(
      0,
      i % 4 === 0
        ? 'rgba(18, 55, 41, 0.28)'
        : i % 2 === 0
          ? 'rgba(72, 54, 34, 0.35)'
          : 'rgba(18, 13, 9, 0.45)'
    );
    g.addColorStop(1, 'rgba(38, 29, 20, 0)');
    ctxCol.fillStyle = g;
    ctxCol.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let i = 0; i < 600; i++) {
    const y = hash(i * 2.3) * size;
    ctxCol.fillStyle = i % 2 === 0 ? 'rgba(188, 148, 76, 0.06)' : 'rgba(10, 8, 6, 0.14)';
    ctxCol.fillRect(0, y, size, 1);
    ctxRgh.fillStyle = i % 2 === 0 ? 'rgba(90,90,90,0.2)' : 'rgba(145,145,145,0.2)';
    ctxRgh.fillRect(0, y, size, 1);
  }

  const map = finalizeTexture(cCol, repeatX, repeatY, true);
  const bumpMap = finalizeTexture(cBmp, repeatX, repeatY, false);
  const roughnessMap = finalizeTexture(cRgh, repeatX, repeatY, false);

  cache.set(`${key}:map`, map);
  cache.set(`${key}:bump`, bumpMap);
  cache.set(`${key}:rough`, roughnessMap);
  return { map, bumpMap, roughnessMap };
}

/**
 * Illuminated antique parchment page with ruled calligraphic lines & gilded border.
 */
export function getAntiqueParchmentTexture(variant = 0): THREE.CanvasTexture {
  const key = `parchment:${variant}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const w = 512;
  const h = 640;
  const [c, ctx] = makeCanvas(w, h);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, 40, w * 0.5, h * 0.5, w * 0.85);
  bg.addColorStop(0, '#f2e6cf');
  bg.addColorStop(0.68, '#dcc79f');
  bg.addColorStop(1, '#a98e62');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  for (let i = 0; i < 1200; i++) {
    const x = hash(i * 11.7 + variant) * w;
    const y = hash(i * 17.3 + variant) * h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 68, 38, 0.07)' : 'rgba(255, 248, 232, 0.09)';
    ctx.fillRect(x, y, 2 + hash(i) * 4, 1);
  }

  // Gilded double border
  ctx.strokeStyle = 'rgba(164, 122, 46, 0.68)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.strokeStyle = 'rgba(120, 88, 34, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, w - 68, h - 68);

  // Illuminated drop-cap & astronomical medallion
  ctx.fillStyle = 'rgba(176, 124, 38, 0.85)';
  ctx.fillRect(54, 58, 56, 56);
  ctx.strokeStyle = '#3b2814';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 58, 56, 56);

  ctx.fillStyle = '#2d1e10';
  ctx.font = 'bold 34px Georgia, serif';
  const glyphs = ['M', 'A', 'S', 'L'];
  ctx.fillText(glyphs[variant % glyphs.length], 67, 98);

  // Handwritten manuscript lines
  ctx.fillStyle = 'rgba(46, 33, 20, 0.72)';
  for (let row = 0; row < 24; row++) {
    const y = 70 + row * 21;
    const startX = row < 3 ? 124 : 56;
    const lineW = (row % 5 === 4 ? 0.62 : 0.88) * (w - startX - 56);
    let cursor = startX;
    while (cursor < startX + lineW) {
      const seg = 10 + hash(row * 41 + cursor + variant * 13) * 28;
      ctx.fillRect(cursor, y, Math.min(seg, startX + lineW - cursor), 2.2);
      cursor += seg + 5;
    }
  }

  // Circular diagram at bottom of selected variants
  if (variant % 2 === 1) {
    ctx.strokeStyle = 'rgba(148, 108, 38, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(w / 2, h - 115, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h - 115, 24, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Translucent glowing inscription texture for floating glyphs, equations, or music notes.
 */
export function getGlowingSymbolTexture(
  symbols: string[],
  color = '#f2c777'
): THREE.CanvasTexture {
  const key = `sym:${symbols.join('|')}:${color}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  symbols.forEach((sym, idx) => {
    const angle = (idx / symbols.length) * Math.PI * 2;
    const rad = 110 + (idx % 2) * 58;
    const x = size / 2 + Math.cos(angle) * rad;
    const y = size / 2 + Math.sin(angle) * rad;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.font = `${24 + (idx % 3) * 6}px Georgia, serif`;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.fillText(sym, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/**
 * Soft radial light/dust glow sprite texture.
 */
export function getSoftGlowTexture(inner = 'rgba(255, 224, 158, 1)', outer = 'rgba(200, 157, 72, 0)'): THREE.CanvasTexture {
  const key = `glow:${inner}:${outer}`;
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const size = 128;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, 'rgba(232, 186, 102, 0.55)');
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}
