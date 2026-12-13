import * as THREE from 'three';

export interface PBRMapSet {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
}

export interface TextureBundle {
  oak: PBRMapSet;
  porcelain: PBRMapSet;
  marble: PBRMapSet;
  subway: PBRMapSet;
  framingWood: PBRMapSet;
  osbSheathing: PBRMapSet;
  stucco: PBRMapSet;
  cedar: PBRMapSet;
  deck: PBRMapSet;
  linen: PBRMapSet;
  rug: PBRMapSet;
  insulationAlbedo: THREE.CanvasTexture;
  artworkAlbedo: THREE.CanvasTexture;
  grassAlbedo: THREE.CanvasTexture;
  grassNormal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  aoCornerGradient: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  wrap = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a grayscale heightmap canvas into a true OpenGL tangent-space Normal Map
 * using a seamless tileable 3x3 Sobel filter.
 */
function heightToNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength = 2.4,
): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const [outCanvas, outCtx] = makeCanvas(w, h);
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = tr + 2 * r + br - (tl + 2 * l + bl);
      const dy = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dx * strength;
      let ny = -dy * strength;
      let nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function buildOakSet(anisotropy: number): PBRMapSet {
  const W = 1024;
  const H = 1024;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(101);

  ctxA.fillStyle = '#bc9266';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#c8c8c8';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#757575'; // ~0.46 satin lacquer base
  ctxR.fillRect(0, 0, W, H);

  const cols = 8;
  const plankW = W / cols;

  for (let col = 0; col < cols; col++) {
    const x = col * plankW;
    const joints = [0, Math.floor((0.22 + rand() * 0.52) * H), H];

    for (let j = 0; j < joints.length - 1; j++) {
      const y0 = joints[j];
      const y1 = joints[j + 1];
      const h = y1 - y0;

      const tone = (rand() - 0.5) * 28;
      const r = Math.min(255, Math.max(0, 194 + tone));
      const g = Math.min(255, Math.max(0, 152 + tone * 0.82));
      const b = Math.min(255, Math.max(0, 108 + tone * 0.68));

      // Plank base color gradient
      const grad = ctxA.createLinearGradient(x, y0, x + plankW, y0);
      grad.addColorStop(0, `rgb(${r - 10},${g - 8},${b - 6})`);
      grad.addColorStop(0.45, `rgb(${r + 6},${g + 4},${b + 3})`);
      grad.addColorStop(1, `rgb(${r - 12},${g - 10},${b - 8})`);
      ctxA.fillStyle = grad;
      ctxA.fillRect(x, y0, plankW, h);

      // Per-plank subtle roughness variation (realistic matte-satin brushed oak)
      const roughVal = Math.floor(92 + rand() * 42);
      ctxR.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      ctxR.fillRect(x, y0, plankW, h);

      // Cathedral wood grain arches & fine open wood pores
      const archCenterX = x + plankW * (0.25 + rand() * 0.5);
      const archCenterY = y0 + h * (0.25 + rand() * 0.5);
      ctxA.save();
      ctxA.beginPath();
      ctxA.rect(x + 2, y0 + 2, plankW - 4, h - 4);
      ctxA.clip();

      for (let ring = 0; ring < 14; ring++) {
        const rx = 10 + ring * 9;
        const ry = 42 + ring * 38;
        ctxA.strokeStyle = `rgba(98, 62, 30, ${0.06 + (ring % 2) * 0.05})`;
        ctxA.lineWidth = 1.4;
        ctxA.beginPath();
        ctxA.ellipse(archCenterX, archCenterY, rx, ry, 0, 0, Math.PI * 2);
        ctxA.stroke();

        ctxH.strokeStyle = 'rgba(95, 95, 95, 0.16)';
        ctxH.lineWidth = 1.2;
        ctxH.beginPath();
        ctxH.ellipse(archCenterX, archCenterY, rx, ry, 0, 0, Math.PI * 2);
        ctxH.stroke();
      }
      ctxA.restore();

      // Long fine longitudinal fibers & open-grain micro-pores
      for (let s = 0; s < 56; s++) {
        const sx = x + 3 + rand() * (plankW - 6);
        const alpha = 0.04 + rand() * 0.09;
        ctxA.strokeStyle =
          rand() > 0.38
            ? `rgba(88, 55, 25, ${alpha})`
            : `rgba(235, 206, 166, ${alpha * 0.85})`;
        ctxA.lineWidth = 0.7 + rand() * 1.5;
        ctxA.beginPath();
        ctxA.moveTo(sx, y0 + 2);
        const wave = (rand() - 0.5) * 10;
        ctxA.bezierCurveTo(
          sx + wave,
          y0 + h * 0.35,
          sx - wave,
          y0 + h * 0.68,
          sx + (rand() - 0.5) * 5,
          y1 - 2,
        );
        ctxA.stroke();

        ctxH.strokeStyle = `rgba(90,90,90,${alpha * 1.1})`;
        ctxH.lineWidth = 1;
        ctxH.beginPath();
        ctxH.moveTo(sx, y0 + 2);
        ctxH.lineTo(sx + wave * 0.25, y1 - 2);
        ctxH.stroke();

        ctxR.strokeStyle = 'rgba(175,175,175,0.22)';
        ctxR.lineWidth = 1;
        ctxR.beginPath();
        ctxR.moveTo(sx, y0 + 2);
        ctxR.lineTo(sx + wave * 0.25, y1 - 2);
        ctxR.stroke();
      }

      // Occasional tight oak knot with dark ring
      if (rand() > 0.58) {
        const kx = x + plankW * (0.22 + rand() * 0.56);
        const ky = y0 + h * (0.18 + rand() * 0.64);
        const kw = 4 + rand() * 4;
        const kh = 8 + rand() * 8;
        ctxA.fillStyle = 'rgba(78, 48, 24, 0.42)';
        ctxA.beginPath();
        ctxA.ellipse(kx, ky, kw, kh, 0, 0, Math.PI * 2);
        ctxA.fill();
        ctxH.fillStyle = '#555555';
        ctxH.beginPath();
        ctxH.ellipse(kx, ky, kw, kh, 0, 0, Math.PI * 2);
        ctxH.fill();
        ctxR.fillStyle = '#d4d4d4';
        ctxR.beginPath();
        ctxR.ellipse(kx, ky, kw * 1.2, kh * 1.2, 0, 0, Math.PI * 2);
        ctxR.fill();
      }

      // Micro-bevel V-groove plank seam (crisp in Normal + matte in Roughness)
      ctxA.strokeStyle = 'rgba(64, 42, 22, 0.68)';
      ctxA.lineWidth = 2.2;
      ctxA.strokeRect(x + 0.5, y0 + 0.5, plankW - 1, h - 1);

      ctxH.strokeStyle = '#181818';
      ctxH.lineWidth = 3.5;
      ctxH.strokeRect(x + 0.5, y0 + 0.5, plankW - 1, h - 1);

      ctxR.strokeStyle = '#f2f2f2';
      ctxR.lineWidth = 3.5;
      ctxR.strokeRect(x + 0.5, y0 + 0.5, plankW - 1, h - 1);
    }
  }

  const cN = heightToNormalCanvas(cH, 2.2);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 3.2, 4.8),
    normal: finalizeTexture(cN, false, anisotropy, 3.2, 4.8),
    roughness: finalizeTexture(cR, false, anisotropy, 3.2, 4.8),
  };
}

function buildPorcelainSet(anisotropy: number): PBRMapSet {
  const W = 1024;
  const H = 1024;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(202);

  ctxA.fillStyle = '#d0c6b7';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#e0e0e0';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#5c5c5c'; // honed silky porcelain ~0.36
  ctxR.fillRect(0, 0, W, H);

  const grid = 2;
  const tile = W / grid;

  for (let gx = 0; gx < grid; gx++) {
    for (let gy = 0; gy < grid; gy++) {
      const tx = gx * tile;
      const ty = gy * tile;
      const delta = (rand() - 0.5) * 9;
      ctxA.fillStyle = `rgb(${210 + delta}, ${200 + delta}, ${186 + delta})`;
      ctxA.fillRect(tx + 3, ty + 3, tile - 6, tile - 6);

      // Subtle mineral limestone clouding + satin roughness variance
      for (let i = 0; i < 65; i++) {
        const cx = tx + rand() * tile;
        const cy = ty + rand() * tile;
        const rad = 22 + rand() * 92;
        const light = rand() > 0.5;
        const g = ctxA.createRadialGradient(cx, cy, 2, cx, cy, rad);
        g.addColorStop(
          0,
          light ? 'rgba(240,235,225,0.09)' : 'rgba(160,148,132,0.085)',
        );
        g.addColorStop(1, 'rgba(210,200,186,0)');
        ctxA.fillStyle = g;
        ctxA.fillRect(tx + 3, ty + 3, tile - 6, tile - 6);

        const rg = ctxR.createRadialGradient(cx, cy, 2, cx, cy, rad);
        rg.addColorStop(0, light ? 'rgba(65,65,65,0.22)' : 'rgba(128,128,128,0.22)');
        rg.addColorStop(1, 'rgba(92,92,92,0)');
        ctxR.fillStyle = rg;
        ctxR.fillRect(tx + 3, ty + 3, tile - 6, tile - 6);
      }

      // Fine mineral speckle
      for (let m = 0; m < 220; m++) {
        const mx = tx + 4 + rand() * (tile - 8);
        const my = ty + 4 + rand() * (tile - 8);
        ctxA.fillStyle =
          rand() > 0.5 ? 'rgba(155,146,134,0.14)' : 'rgba(242,238,230,0.14)';
        ctxA.fillRect(mx, my, 2, 2);
      }

      // Rectified crisp 2mm grout joint (deep normal groove + high roughness)
      ctxA.strokeStyle = '#a09585';
      ctxA.lineWidth = 4;
      ctxA.strokeRect(tx, ty, tile, tile);

      ctxH.strokeStyle = '#202020';
      ctxH.lineWidth = 6;
      ctxH.strokeRect(tx, ty, tile, tile);

      ctxR.strokeStyle = '#ececec';
      ctxR.lineWidth = 6;
      ctxR.strokeRect(tx, ty, tile, tile);
    }
  }

  const cN = heightToNormalCanvas(cH, 2.0);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 2.8, 6.2),
    normal: finalizeTexture(cN, false, anisotropy, 2.8, 6.2),
    roughness: finalizeTexture(cR, false, anisotropy, 2.8, 6.2),
  };
}

function buildCalacattaMarbleSet(anisotropy: number): PBRMapSet {
  const W = 1024;
  const H = 1024;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(303);

  ctxA.fillStyle = '#f4f2ed';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#d8d8d8';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#242424'; // mirror-honed polished marble ~0.14
  ctxR.fillRect(0, 0, W, H);

  // Soft cloudy warm gray mineral undertones
  for (let i = 0; i < 45; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 65 + rand() * 175;
    const g = ctxA.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(182, 176, 168, 0.14)');
    g.addColorStop(1, 'rgba(244, 242, 237, 0)');
    ctxA.fillStyle = g;
    ctxA.fillRect(0, 0, W, H);
  }

  // Sweeping multi-layered Calacatta veins (outer soft aura + sharp dark fracture + slight mineral relief)
  for (let v = 0; v < 16; v++) {
    let x = rand() * W * 0.45;
    let y = rand() * H;
    const pts: [number, number][] = [[x, y]];
    for (let step = 0; step < 20; step++) {
      x += 34 + rand() * 40;
      y -= 16 + (rand() - 0.36) * 62;
      pts.push([x, y]);
    }

    const isWarm = rand() > 0.68;

    // Soft feathered mineral wash
    ctxA.strokeStyle = isWarm
      ? `rgba(170, 150, 124, ${0.14 + rand() * 0.12})`
      : `rgba(128, 126, 124, ${0.12 + rand() * 0.16})`;
    ctxA.lineWidth = 8 + rand() * 14;
    ctxA.lineCap = 'round';
    ctxA.lineJoin = 'round';
    ctxA.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctxA.moveTo(px, py) : ctxA.lineTo(px, py)));
    ctxA.stroke();

    // Crisp inner vein core
    ctxA.strokeStyle = isWarm
      ? 'rgba(138, 118, 92, 0.32)'
      : 'rgba(84, 82, 80, 0.36)';
    ctxA.lineWidth = 1.4 + rand() * 2.2;
    ctxA.stroke();

    // Subtle matte mineral seam in roughness & micro-dent in heightmap
    ctxR.strokeStyle = 'rgba(72, 72, 72, 0.45)';
    ctxR.lineWidth = 3;
    ctxR.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctxR.moveTo(px, py) : ctxR.lineTo(px, py)));
    ctxR.stroke();

    ctxH.strokeStyle = 'rgba(195, 195, 195, 0.45)';
    ctxH.lineWidth = 2;
    ctxH.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctxH.moveTo(px, py) : ctxH.lineTo(px, py)));
    ctxH.stroke();
  }

  const cN = heightToNormalCanvas(cH, 0.8);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 1, 1),
    normal: finalizeTexture(cN, false, anisotropy, 1, 1),
    roughness: finalizeTexture(cR, false, anisotropy, 1, 1),
  };
}

function buildSubwayTileSet(anisotropy: number): PBRMapSet {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(404);

  // Grout background
  ctxA.fillStyle = '#d5cfc6';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#181818';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#ebebeb'; // matte sanded grout
  ctxR.fillRect(0, 0, W, H);

  const rows = 12;
  const cols = 4;
  const tileH = H / rows;
  const tileW = W / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? tileW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * tileW + offset;
      const y = r * tileH;
      const shade = 232 + Math.floor((rand() - 0.5) * 18);

      const grad = ctxA.createLinearGradient(x, y, x, y + tileH);
      grad.addColorStop(0, `rgb(${shade + 8},${shade + 6},${shade + 3})`);
      grad.addColorStop(0.5, `rgb(${shade},${shade - 2},${shade - 6})`);
      grad.addColorStop(1, `rgb(${shade - 12},${shade - 14},${shade - 16})`);
      ctxA.fillStyle = grad;
      ctxA.fillRect(x + 2.5, y + 2.5, tileW - 5, tileH - 5);

      // Handcrafted pillowed ceramic bevel in heightmap so Sobel normal map catches real glaze highlights!
      const hGrad = ctxH.createLinearGradient(x, y, x, y + tileH);
      hGrad.addColorStop(0.0, '#707070');
      hGrad.addColorStop(0.18, '#dcdcdc');
      hGrad.addColorStop(0.5, '#f2f2f2');
      hGrad.addColorStop(0.82, '#dcdcdc');
      hGrad.addColorStop(1.0, '#707070');
      ctxH.fillStyle = hGrad;
      ctxH.fillRect(x + 3, y + 3, tileW - 6, tileH - 6);

      // Subtle handmade wave ripple on tile center
      const ripple = Math.floor(215 + (rand() - 0.5) * 32);
      ctxH.fillStyle = `rgb(${ripple},${ripple},${ripple})`;
      ctxH.fillRect(x + 12, y + 9, tileW - 24, tileH - 18);

      // Glossy glaze roughness (~0.08-0.14)
      const rv = Math.floor(20 + rand() * 18);
      ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctxR.fillRect(x + 3, y + 3, tileW - 6, tileH - 6);
    }
  }

  const cN = heightToNormalCanvas(cH, 3.2);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 3.5, 1.3),
    normal: finalizeTexture(cN, false, anisotropy, 3.5, 1.3),
    roughness: finalizeTexture(cR, false, anisotropy, 3.5, 1.3),
  };
}

function buildFramingWoodSet(anisotropy: number): PBRMapSet {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(505);

  ctxA.fillStyle = '#b47b47';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#b8b8b8';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#c6c6c6'; // raw kiln-dried lumber ~0.78
  ctxR.fillRect(0, 0, W, H);

  for (let i = 0; i < 190; i++) {
    const x = rand() * W;
    ctxA.strokeStyle =
      rand() > 0.45
        ? `rgba(105, 58, 22, ${0.12 + rand() * 0.22})`
        : `rgba(222, 168, 112, ${0.08 + rand() * 0.15})`;
    ctxA.lineWidth = 1 + rand() * 3.2;
    ctxA.beginPath();
    ctxA.moveTo(x, 0);
    ctxA.bezierCurveTo(
      x + (rand() - 0.5) * 18,
      H * 0.35,
      x + (rand() - 0.5) * 18,
      H * 0.7,
      x,
      H,
    );
    ctxA.stroke();

    ctxH.strokeStyle = rand() > 0.5 ? 'rgba(65,65,65,0.28)' : 'rgba(220,220,220,0.2)';
    ctxH.lineWidth = 1.4;
    ctxH.beginPath();
    ctxH.moveTo(x, 0);
    ctxH.lineTo(x + (rand() - 0.5) * 6, H);
    ctxH.stroke();
  }

  for (let k = 0; k < 5; k++) {
    const kx = 40 + rand() * (W - 80);
    const ky = 40 + rand() * (H - 80);
    ctxA.fillStyle = 'rgba(70, 36, 12, 0.62)';
    ctxA.beginPath();
    ctxA.ellipse(kx, ky, 7 + rand() * 6, 14 + rand() * 10, 0, 0, Math.PI * 2);
    ctxA.fill();

    ctxH.fillStyle = '#3a3a3a';
    ctxH.beginPath();
    ctxH.ellipse(kx, ky, 7, 13, 0, 0, Math.PI * 2);
    ctxH.fill();
  }

  // Authentic faint lumber mill stamp on Douglas Fir framing!
  ctxA.save();
  ctxA.translate(W * 0.42, H * 0.52);
  ctxA.rotate(-Math.PI / 2);
  ctxA.fillStyle = 'rgba(42, 34, 28, 0.28)';
  ctxA.font = 'bold 18px monospace';
  ctxA.fillText('KD-HT  #2 DOUG FIR  S-DRY', -110, 0);
  ctxA.restore();

  const cN = heightToNormalCanvas(cH, 2.4);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 1, 2),
    normal: finalizeTexture(cN, false, anisotropy, 1, 2),
    roughness: finalizeTexture(cR, false, anisotropy, 1, 2),
  };
}

function buildOsbSheathingSet(anisotropy: number): PBRMapSet {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(555);

  ctxA.fillStyle = '#a38965';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#888888';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#dfdfdf';
  ctxR.fillRect(0, 0, W, H);

  // Compressed wood flakes for realistic OSB architectural sheathing inside stud bays
  for (let i = 0; i < 420; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const fw = 12 + rand() * 34;
    const fh = 6 + rand() * 16;
    const ang = (rand() - 0.5) * Math.PI;
    const shade = (rand() - 0.5) * 38;

    ctxA.save();
    ctxA.translate(x, y);
    ctxA.rotate(ang);
    ctxA.fillStyle = `rgb(${164 + shade}, ${136 + shade * 0.85}, ${98 + shade * 0.7})`;
    ctxA.fillRect(-fw / 2, -fh / 2, fw, fh);
    ctxA.strokeStyle = 'rgba(72, 52, 28, 0.25)';
    ctxA.lineWidth = 0.8;
    ctxA.strokeRect(-fw / 2, -fh / 2, fw, fh);
    ctxA.restore();

    ctxH.save();
    ctxH.translate(x, y);
    ctxH.rotate(ang);
    const hv = Math.floor(110 + rand() * 90);
    ctxH.fillStyle = `rgb(${hv},${hv},${hv})`;
    ctxH.fillRect(-fw / 2, -fh / 2, fw, fh);
    ctxH.restore();
  }

  const cN = heightToNormalCanvas(cH, 2.2);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 2, 3),
    normal: finalizeTexture(cN, false, anisotropy, 2, 3),
    roughness: finalizeTexture(cR, false, anisotropy, 2, 3),
  };
}

function buildStuccoSet(anisotropy: number): PBRMapSet {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(707);

  ctxA.fillStyle = '#edeae3';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#c4c4c4';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#dcdcdc';
  ctxR.fillRect(0, 0, W, H);

  for (let i = 0; i < 4200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const v = rand() > 0.5 ? 244 : 225;
    ctxA.fillStyle = `rgba(${v},${v - 2},${v - 6},0.25)`;
    ctxA.fillRect(x, y, 2, 2);

    const hv = rand() > 0.5 ? 235 : 145;
    ctxH.fillStyle = `rgba(${hv},${hv},${hv},0.35)`;
    ctxH.fillRect(x, y, 2, 2);
  }

  const cN = heightToNormalCanvas(cH, 1.35);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 4, 4),
    normal: finalizeTexture(cN, false, anisotropy, 4, 4),
    roughness: finalizeTexture(cR, false, anisotropy, 4, 4),
  };
}

function buildCedarSet(anisotropy: number): PBRMapSet {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(808);

  const strips = 10;
  const sh = H / strips;
  for (let i = 0; i < strips; i++) {
    const y = i * sh;
    const d = (rand() - 0.5) * 32;
    ctxA.fillStyle = `rgb(${156 + d}, ${106 + d * 0.78}, ${66 + d * 0.58})`;
    ctxA.fillRect(0, y, W, sh);

    const rv = Math.floor(138 + rand() * 35);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(0, y + 3, W, sh - 3);

    ctxH.fillStyle = '#d4d4d4';
    ctxH.fillRect(0, y + 3, W, sh - 3);

    for (let g = 0; g < 26; g++) {
      const gy = y + 3 + rand() * (sh - 5);
      ctxA.strokeStyle = `rgba(74, 40, 16, ${0.1 + rand() * 0.16})`;
      ctxA.lineWidth = 1.2;
      ctxA.beginPath();
      ctxA.moveTo(0, gy);
      ctxA.lineTo(W, gy + (rand() - 0.5) * 3);
      ctxA.stroke();

      ctxH.strokeStyle = 'rgba(130,130,130,0.35)';
      ctxH.lineWidth = 1;
      ctxH.beginPath();
      ctxH.moveTo(0, gy);
      ctxH.lineTo(W, gy);
      ctxH.stroke();
    }

    // Crisp tongue-and-groove shadow reveal gap
    ctxA.fillStyle = '#2e1d10';
    ctxA.fillRect(0, y, W, 3.5);
    ctxH.fillStyle = '#121212';
    ctxH.fillRect(0, y, W, 4);
    ctxR.fillStyle = '#f5f5f5';
    ctxR.fillRect(0, y, W, 4);
  }

  const cN = heightToNormalCanvas(cH, 2.8);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 2.5, 2.5),
    normal: finalizeTexture(cN, false, anisotropy, 2.5, 2.5),
    roughness: finalizeTexture(cR, false, anisotropy, 2.5, 2.5),
  };
}

function buildDeckSet(anisotropy: number): PBRMapSet {
  const W = 1024;
  const H = 1024;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(909);

  const boards = 14;
  const bh = H / boards;
  for (let i = 0; i < boards; i++) {
    const y = i * bh;
    const d = (rand() - 0.5) * 24;
    ctxA.fillStyle = `rgb(${168 + d}, ${126 + d * 0.85}, ${88 + d * 0.65})`;
    ctxA.fillRect(0, y + 4.5, W, bh - 4.5);

    const rv = Math.floor(135 + rand() * 40);
    ctxR.fillStyle = `rgb(${rv},${rv},${rv})`;
    ctxR.fillRect(0, y + 4.5, W, bh - 4.5);

    ctxH.fillStyle = '#dcdcdc';
    ctxH.fillRect(0, y + 4.5, W, bh - 4.5);

    for (let g = 0; g < 36; g++) {
      const gy = y + 5 + rand() * (bh - 7);
      ctxA.strokeStyle =
        rand() > 0.45 ? 'rgba(86, 52, 24, 0.18)' : 'rgba(218, 178, 136, 0.13)';
      ctxA.lineWidth = 1.2;
      ctxA.beginPath();
      ctxA.moveTo(0, gy);
      ctxA.lineTo(W, gy + (rand() - 0.5) * 4);
      ctxA.stroke();

      ctxH.strokeStyle = 'rgba(135,135,135,0.3)';
      ctxH.lineWidth = 1;
      ctxH.beginPath();
      ctxH.moveTo(0, gy);
      ctxH.lineTo(W, gy);
      ctxH.stroke();
    }

    // Open drainage gap between deck planks
    ctxA.fillStyle = '#2d1f14';
    ctxA.fillRect(0, y, W, 4.5);
    ctxH.fillStyle = '#0c0c0c';
    ctxH.fillRect(0, y, W, 5);
    ctxR.fillStyle = '#f8f8f8';
    ctxR.fillRect(0, y, W, 5);
  }

  const cN = heightToNormalCanvas(cH, 2.8);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 3, 4.5),
    normal: finalizeTexture(cN, false, anisotropy, 3, 4.5),
    roughness: finalizeTexture(cR, false, anisotropy, 3, 4.5),
  };
}

function buildLinenSet(anisotropy: number): PBRMapSet {
  const W = 256;
  const H = 256;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(1111);

  ctxA.fillStyle = '#dad2c6';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#a8a8a8';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#e4e4e4';
  ctxR.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 4) {
    for (let x = 0; x < W; x += 4) {
      const horiz = ((x + y) / 4) % 2 === 0;
      const v = (rand() - 0.5) * 14;
      ctxA.fillStyle = `rgb(${216 + v}, ${208 + v}, ${196 + v})`;
      ctxA.fillRect(x, y, horiz ? 4 : 2, horiz ? 2 : 4);

      const hv = horiz ? 210 : 120;
      ctxH.fillStyle = `rgb(${hv},${hv},${hv})`;
      ctxH.fillRect(x, y, 3, 3);
    }
  }

  const cN = heightToNormalCanvas(cH, 1.4);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 6, 6),
    normal: finalizeTexture(cN, false, anisotropy, 6, 6),
    roughness: finalizeTexture(cR, false, anisotropy, 6, 6),
  };
}

function buildRugSet(anisotropy: number): PBRMapSet {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const [cR, ctxR] = makeCanvas(W, H);
  const rand = mulberry32(1010);

  ctxA.fillStyle = '#c8bfb2';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#888888';
  ctxH.fillRect(0, 0, W, H);
  ctxR.fillStyle = '#efefef';
  ctxR.fillRect(0, 0, W, H);

  for (let y = 0; y < H; y += 6) {
    for (let x = 0; x < W; x += 14) {
      const shift = ((y / 6) % 2) * 7;
      const v = (rand() - 0.5) * 20;
      ctxA.fillStyle = `rgb(${198 + v}, ${188 + v}, ${174 + v})`;
      ctxA.fillRect(x + shift, y + 1, 11, 4);

      ctxH.fillStyle = '#e8e8e8';
      ctxH.fillRect(x + shift, y + 1, 11, 4);
    }
  }

  const cN = heightToNormalCanvas(cH, 2.2);
  return {
    albedo: finalizeTexture(cA, true, anisotropy, 3, 4),
    normal: finalizeTexture(cN, false, anisotropy, 3, 4),
    roughness: finalizeTexture(cR, false, anisotropy, 3, 4),
  };
}

function buildInsulation(anisotropy: number): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const [c, ctx] = makeCanvas(W, H);
  const rand = mulberry32(606);

  ctx.fillStyle = '#baa06c';
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 820; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const len = 10 + rand() * 26;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle =
      rand() > 0.5 ? 'rgba(232, 214, 160, 0.38)' : 'rgba(126, 102, 56, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  return finalizeTexture(c, true, anisotropy, 2, 2);
}

function buildArtwork(anisotropy: number): THREE.CanvasTexture {
  const W = 512;
  const H = 640;
  const [c, ctx] = makeCanvas(W, H);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#ebe7df');
  bg.addColorStop(0.58, '#dcd6ca');
  bg.addColorStop(1, '#cfc7ba');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(130, 114, 96, 0.35)';
  ctx.beginPath();
  ctx.ellipse(W * 0.48, H * 0.55, 220, 48, -0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(66, 61, 56, 0.55)';
  ctx.beginPath();
  ctx.ellipse(W * 0.58, H * 0.61, 165, 26, 0.04, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(196, 178, 152, 0.45)';
  ctx.fillRect(40, H * 0.64, W - 80, 18);

  return finalizeTexture(c, true, anisotropy, 1, 1, false);
}

function buildGrass(anisotropy: number): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const W = 512;
  const H = 512;
  const [cA, ctxA] = makeCanvas(W, H);
  const [cH, ctxH] = makeCanvas(W, H);
  const rand = mulberry32(1212);

  ctxA.fillStyle = '#6c8b4a';
  ctxA.fillRect(0, 0, W, H);
  ctxH.fillStyle = '#909090';
  ctxH.fillRect(0, 0, W, H);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const g = 118 + Math.floor(rand() * 52);
    ctxA.fillStyle = `rgba(${Math.floor(g * 0.7)}, ${g}, ${Math.floor(g * 0.4)}, 0.48)`;
    ctxA.fillRect(x, y, 2 + rand() * 3, 4 + rand() * 6);

    const hv = Math.floor(90 + rand() * 140);
    ctxH.fillStyle = `rgb(${hv},${hv},${hv})`;
    ctxH.fillRect(x, y, 2, 5);
  }

  const cN = heightToNormalCanvas(cH, 1.8);
  return [
    finalizeTexture(cA, true, anisotropy, 10, 10),
    finalizeTexture(cN, false, anisotropy, 10, 10),
  ];
}

function buildContactShadow(): THREE.CanvasTexture {
  const W = 256;
  const H = 256;
  const [c, ctx] = makeCanvas(W, H);
  const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2);
  g.addColorStop(0, 'rgba(12, 10, 8, 0.54)');
  g.addColorStop(0.52, 'rgba(12, 10, 8, 0.22)');
  g.addColorStop(1, 'rgba(12, 10, 8, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildAoCornerGradient(): THREE.CanvasTexture {
  const W = 64;
  const H = 128;
  const [c, ctx] = makeCanvas(W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(18, 15, 12, 0.34)');
  g.addColorStop(0.35, 'rgba(18, 15, 12, 0.11)');
  g.addColorStop(1, 'rgba(18, 15, 12, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createArchitecturalTextures(anisotropy: number): TextureBundle {
  const oak = buildOakSet(anisotropy);
  const porcelain = buildPorcelainSet(anisotropy);
  const marble = buildCalacattaMarbleSet(anisotropy);
  const subway = buildSubwayTileSet(anisotropy);
  const framingWood = buildFramingWoodSet(anisotropy);
  const osbSheathing = buildOsbSheathingSet(anisotropy);
  const stucco = buildStuccoSet(anisotropy);
  const cedar = buildCedarSet(anisotropy);
  const deck = buildDeckSet(anisotropy);
  const linen = buildLinenSet(anisotropy);
  const rug = buildRugSet(anisotropy);
  const insulationAlbedo = buildInsulation(anisotropy);
  const artworkAlbedo = buildArtwork(anisotropy);
  const [grassAlbedo, grassNormal] = buildGrass(anisotropy);
  const contactShadow = buildContactShadow();
  const aoCornerGradient = buildAoCornerGradient();

  const sets = [
    oak,
    porcelain,
    marble,
    subway,
    framingWood,
    osbSheathing,
    stucco,
    cedar,
    deck,
    linen,
    rug,
  ];
  const extras: THREE.Texture[] = [
    insulationAlbedo,
    artworkAlbedo,
    grassAlbedo,
    grassNormal,
    contactShadow,
    aoCornerGradient,
  ];

  return {
    oak,
    porcelain,
    marble,
    subway,
    framingWood,
    osbSheathing,
    stucco,
    cedar,
    deck,
    linen,
    rug,
    insulationAlbedo,
    artworkAlbedo,
    grassAlbedo,
    grassNormal,
    contactShadow,
    aoCornerGradient,
    dispose: () => {
      for (const s of sets) {
        s.albedo.dispose();
        s.normal.dispose();
        s.roughness.dispose();
      }
      for (const t of extras) t.dispose();
    },
  };
}
