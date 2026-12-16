import * as THREE from 'three';

export interface ProductPBR {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function sobelNormal(heightCanvas: HTMLCanvasElement, strength = 1.8): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  const dstImg = ctx.createImageData(w, h);
  const dst = dstImg.data;

  const sample = (x: number, y: number) => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    return src[(cy * w + cx) * 4] / 255;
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

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const invLen = 1.0 / Math.sqrt(dX * dX + dY * dY + 1.0);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  ctx.putImageData(dstImg, 0, 0);
  return out;
}

function makeTex(
  canvas: HTMLCanvasElement,
  rx: number,
  ry: number,
  isColor: boolean,
  repeat = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeat) tex.repeat.set(rx, ry);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seeded(seed: number) {
  let s = seed % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

class ProductMaterialFactory {
  private pbrCache = new Map<string, ProductPBR>();
  private flatCache = new Map<string, THREE.CanvasTexture>();

  /** 1. Tumbled Italian Leather & Suede Micro-Grain PBR (Sneakers, Straps, Camera Grip, Earpads) */
  public getLeatherGrainPBR(repeatX = 4, repeatY = 4, fine = false): ProductPBR {
    const key = `leather_${repeatX}_${repeatY}_${fine}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 256;
    const rand = seeded(fine ? 2109 : 4871);

    const cCan = document.createElement('canvas');
    const hCan = document.createElement('canvas');
    const rCan = document.createElement('canvas');
    cCan.width = hCan.width = rCan.width = size;
    cCan.height = hCan.height = rCan.height = size;

    const cCtx = cCan.getContext('2d')!;
    const hCtx = hCan.getContext('2d')!;
    const rCtx = rCan.getContext('2d')!;

    cCtx.fillStyle = '#F2F2F2';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = fine ? '#989898' : '#787878';
    rCtx.fillRect(0, 0, size, size);

    // Organic cellular pebble / suede fiber texture
    const count = fine ? 5200 : 2600;
    for (let i = 0; i < count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = fine ? 0.8 + rand() * 1.4 : 1.6 + rand() * 3.2;
      const bright = rand() > 0.45;
      const v = bright ? 248 : 220;
      cCtx.fillStyle = `rgba(${v},${v},${v},0.32)`;
      cCtx.beginPath();
      cCtx.arc(x, y, rad, 0, Math.PI * 2);
      cCtx.fill();

      const hv = bright ? 168 : 88;
      hCtx.fillStyle = `rgba(${hv},${hv},${hv},0.55)`;
      hCtx.beginPath();
      hCtx.arc(x, y, rad, 0, Math.PI * 2);
      hCtx.fill();

      const rv = bright ? 115 : 185;
      rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.35)`;
      rCtx.beginPath();
      rCtx.arc(x, y, rad, 0, Math.PI * 2);
      rCtx.fill();
    }

    const nCan = sobelNormal(hCan, fine ? 2.4 : 2.1);
    const out: ProductPBR = {
      map: makeTex(cCan, repeatX, repeatY, true),
      normalMap: makeTex(nCan, repeatX, repeatY, false),
      roughnessMap: makeTex(rCan, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, out);
    return out;
  }

  /** 2. Breathable Woven Technical Knit / Ripstop Mesh PBR (Footwear Uppers) */
  public getKnitMeshPBR(repeatX = 6, repeatY = 4): ProductPBR {
    const key = `knit_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 256;
    const cCan = document.createElement('canvas');
    const hCan = document.createElement('canvas');
    const rCan = document.createElement('canvas');
    cCan.width = hCan.width = rCan.width = size;
    cCan.height = hCan.height = rCan.height = size;

    const cCtx = cCan.getContext('2d')!;
    const hCtx = hCan.getContext('2d')!;
    const rCtx = rCan.getContext('2d')!;

    cCtx.fillStyle = '#D8D8D8';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#404040';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#E0E0E0';
    rCtx.fillRect(0, 0, size, size);

    const step = 16;
    for (let y = 0; y < size; y += step) {
      const shift = ((y / step) % 2) * (step / 2);
      for (let x = -step; x < size + step; x += step) {
        // Interlocking knitted yarn rib
        cCtx.strokeStyle = '#FFFFFF';
        cCtx.lineWidth = 4.2;
        cCtx.beginPath();
        cCtx.moveTo(x + shift, y);
        cCtx.lineTo(x + shift + step * 0.5, y + step * 0.85);
        cCtx.lineTo(x + shift + step, y);
        cCtx.stroke();

        hCtx.strokeStyle = '#E5E5E5';
        hCtx.lineWidth = 4.5;
        hCtx.beginPath();
        hCtx.moveTo(x + shift, y);
        hCtx.lineTo(x + shift + step * 0.5, y + step * 0.85);
        hCtx.lineTo(x + shift + step, y);
        hCtx.stroke();

        // Micro ventilation pore
        cCtx.fillStyle = 'rgba(0,0,0,0.22)';
        cCtx.beginPath();
        cCtx.arc(x + shift + step * 0.5, y + step * 0.35, 2.2, 0, Math.PI * 2);
        cCtx.fill();

        hCtx.fillStyle = '#181818';
        hCtx.beginPath();
        hCtx.arc(x + shift + step * 0.5, y + step * 0.35, 2.5, 0, Math.PI * 2);
        hCtx.fill();
      }
    }

    const nCan = sobelNormal(hCan, 2.6);
    const out: ProductPBR = {
      map: makeTex(cCan, repeatX, repeatY, true),
      normalMap: makeTex(nCan, repeatX, repeatY, false),
      roughnessMap: makeTex(rCan, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, out);
    return out;
  }

  /** 3. Kvadrat Acoustic Woven Wool Fabric PBR (Floor Speaker & Acoustic Grilles) */
  public getAcousticWoolPBR(repeatX = 8, repeatY = 5): ProductPBR {
    const key = `wool_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 256;
    const rand = seeded(9183);
    const cCan = document.createElement('canvas');
    const hCan = document.createElement('canvas');
    const rCan = document.createElement('canvas');
    cCan.width = hCan.width = rCan.width = size;
    cCan.height = hCan.height = rCan.height = size;

    const cCtx = cCan.getContext('2d')!;
    const hCtx = hCan.getContext('2d')!;
    const rCtx = rCan.getContext('2d')!;

    cCtx.fillStyle = '#CCCCCC';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#555555';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#DCDCDC';
    rCtx.fillRect(0, 0, size, size);

    const cell = 8;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const horiz = ((x / cell + y / cell) % 2) === 0;
        const tone = 215 + Math.floor((rand() - 0.5) * 30);
        cCtx.fillStyle = `rgb(${tone},${tone},${tone})`;
        hCtx.fillStyle = horiz ? '#D5D5D5' : '#A8A8A8';
        if (horiz) {
          cCtx.fillRect(x, y + 1, cell, cell - 2);
          hCtx.fillRect(x, y + 1, cell, cell - 2);
        } else {
          cCtx.fillRect(x + 1, y, cell - 2, cell);
          hCtx.fillRect(x + 1, y, cell - 2, cell);
        }
      }
    }

    const nCan = sobelNormal(hCan, 2.3);
    const out: ProductPBR = {
      map: makeTex(cCan, repeatX, repeatY, true),
      normalMap: makeTex(nCan, repeatX, repeatY, false),
      roughnessMap: makeTex(rCan, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, out);
    return out;
  }

  /** 4. Diamond-Knurled CNC Metal PBR (Camera Focus Ring, Watch Crown, Lens Barrel) */
  public getKnurledMetalPBR(repeatX = 12, repeatY = 2): ProductPBR {
    const key = `knurl_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 128;
    const cCan = document.createElement('canvas');
    const hCan = document.createElement('canvas');
    const rCan = document.createElement('canvas');
    cCan.width = hCan.width = rCan.width = size;
    cCan.height = hCan.height = rCan.height = size;

    const cCtx = cCan.getContext('2d')!;
    const hCtx = hCan.getContext('2d')!;
    const rCtx = rCan.getContext('2d')!;

    cCtx.fillStyle = '#DEDEDE';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#303030';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#606060';
    rCtx.fillRect(0, 0, size, size);

    // Fine vertical machined ridges
    for (let x = 0; x < size; x += 4) {
      cCtx.fillStyle = '#FFFFFF';
      cCtx.fillRect(x, 0, 2, size);
      cCtx.fillStyle = '#999999';
      cCtx.fillRect(x + 2, 0, 2, size);

      hCtx.fillStyle = '#F0F0F0';
      hCtx.fillRect(x, 0, 2, size);
      hCtx.fillStyle = '#202020';
      hCtx.fillRect(x + 2, 0, 2, size);
    }

    const nCan = sobelNormal(hCan, 2.8);
    const out: ProductPBR = {
      map: makeTex(cCan, repeatX, repeatY, true),
      normalMap: makeTex(nCan, repeatX, repeatY, false),
      roughnessMap: makeTex(rCan, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, out);
    return out;
  }

  /** 5. Raw Hand-Thrown Speckled Ceramic Clay PBR (Stoneware Reed Diffuser) */
  public getSpeckledCeramicPBR(repeatX = 3, repeatY = 2): ProductPBR {
    const key = `ceramic_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 256;
    const rand = seeded(3031);
    const cCan = document.createElement('canvas');
    const hCan = document.createElement('canvas');
    const rCan = document.createElement('canvas');
    cCan.width = hCan.width = rCan.width = size;
    cCan.height = hCan.height = rCan.height = size;

    const cCtx = cCan.getContext('2d')!;
    const hCtx = hCan.getContext('2d')!;
    const rCtx = rCan.getContext('2d')!;

    cCtx.fillStyle = '#F4F2EE';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#888888';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#B8B8B8';
    rCtx.fillRect(0, 0, size, size);

    // Subtle wheel-thrown horizontal throwing ridges
    for (let y = 0; y < size; y += 3) {
      const wave = Math.sin(y * 0.25) * 18;
      const hv = (135 + wave) | 0;
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(0, y, size, 3);
    }

    // Iron-oxide stoneware mineral speckles
    for (let i = 0; i < 600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 0.6 + rand() * 1.4;
      cCtx.fillStyle = 'rgba(62, 52, 42, 0.36)';
      cCtx.beginPath();
      cCtx.arc(x, y, rad, 0, Math.PI * 2);
      cCtx.fill();
    }

    const nCan = sobelNormal(hCan, 1.8);
    const out: ProductPBR = {
      map: makeTex(cCan, repeatX, repeatY, true),
      normalMap: makeTex(nCan, repeatX, repeatY, false),
      roughnessMap: makeTex(rCan, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, out);
    return out;
  }

  /** 6. High-Resolution Sunburst Mechanical Watch Dial (60-sec Track, Subdials, Date Window, Swiss Typography) */
  public getWatchDialTexture(dialHex: string, accentHex: string, isDress: boolean): THREE.CanvasTexture {
    const key = `watch_dial_${dialHex}_${accentHex}_${isDress}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const size = 512;
    const cx = size / 2;
    const cy = size / 2;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    // Deep sunburst radial gradient
    const baseCol = new THREE.Color(dialHex);
    const lighter = baseCol.clone().offsetHSL(0, 0, 0.12).getStyle();
    const darker = baseCol.clone().offsetHSL(0, 0, -0.08).getStyle();
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 250);
    grad.addColorStop(0, lighter);
    grad.addColorStop(0.65, dialHex);
    grad.addColorStop(1, darker);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine sunburst brushed radial hairlines
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 250, cy + Math.sin(a) * 250);
      ctx.stroke();
    }

    // Outer 60-second precision railway minute track
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const isFive = i % 5 === 0;
      const rIn = isFive ? 202 : 216;
      const rOut = 230;
      ctx.strokeStyle = isFive ? accentHex : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = isFive ? 3.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.stroke();
    }

    // Concentric subtle guilloché chapter ring
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 194, 0, Math.PI * 2);
    ctx.stroke();

    // Recessed GMT / Small-Seconds Subdial at 6 o'clock
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.arc(cx, cy + 86, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 34, cy + 86 + Math.sin(a) * 34);
      ctx.lineTo(cx + Math.cos(a) * 43, cy + 86 + Math.sin(a) * 43);
      ctx.stroke();
    }

    // Beveled Date Window at 3 o'clock
    ctx.fillStyle = '#F3F0EA';
    ctx.fillRect(cx + 106, cy - 16, 42, 32);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx + 106, cy - 16, 42, 32);
    ctx.fillStyle = '#141414';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('16', cx + 127, cy + 1);

    // Dial Typography
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(isDress ? 'GENÈVE' : 'CALIBRE 41', cx, cy - 78);
    ctx.fillStyle = accentHex;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText(isDress ? 'CHRONOMÈTRE GMT' : 'AUTOMATIC • 100M', cx, cy - 52);

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText('SWISS MADE', cx, cy + 168);

    const tex = makeTex(canvas, 1, 1, true, false);
    this.flatCache.set(key, tex);
    return tex;
  }

  /** 7. Engraved Camera Lens Front Ring Texture (APO-SUMMICRON 1:1.4/35 ASPH) */
  public getLensRingTexture(): THREE.CanvasTexture {
    if (this.flatCache.has('lens_ring')) return this.flatCache.get('lens_ring')!;

    const size = 512;
    const cx = size / 2;
    const cy = size / 2;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#111216';
    ctx.fillRect(0, 0, size, size);

    // Concentric light-baffle rings inside lens hood
    for (let r = 135; r < 245; r += 8) {
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Curved engraved lens lettering around perimeter
    const text = 'APO-M  1:1.4 / 35 ASPH.  •  E46  •  GERMANY   ';
    ctx.fillStyle = '#D8D4CC';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < text.length; i++) {
      const a = -Math.PI * 0.8 + (i / text.length) * Math.PI * 1.65;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 195, cy + Math.sin(a) * 195);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }

    const tex = makeTex(canvas, 1, 1, true, false);
    this.flatCache.set('lens_ring', tex);
    return tex;
  }

  /** 8. Authentic Cotton Paper Perfume Label (Le Labo / Byredo Style) */
  public getPerfumeLabelTexture(title: string, notes: string): THREE.CanvasTexture {
    const key = `perfume_lbl_${title}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Textured cream cotton paper stock
    ctx.fillStyle = '#F5F0E6';
    ctx.fillRect(0, 0, 512, 512);

    const rand = seeded(6022);
    for (let i = 0; i < 2000; i++) {
      const v = (225 + rand() * 25) | 0;
      ctx.fillStyle = `rgba(${v},${v - 5},${v - 12},0.35)`;
      ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
    }

    ctx.strokeStyle = '#1D1B18';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.fillStyle = '#1D1B18';
    ctx.textAlign = 'center';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText('MANAGEMYWEB.CO', 256, 92);

    ctx.fillRect(196, 114, 120, 1.5);

    ctx.font = '500 50px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(title, 256, 220);

    ctx.fillStyle = '#554E45';
    ctx.font = '400 20px "JetBrains Mono", monospace';
    ctx.fillText(notes, 256, 278);

    ctx.fillStyle = '#1D1B18';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('EXTRAIT DE PARFUM', 256, 366);
    ctx.fillStyle = '#6B645B';
    ctx.font = '400 16px "JetBrains Mono", monospace';
    ctx.fillText('50 ML  ·  1.7 FL.OZ.  ·  GRASSE', 256, 412);

    const tex = makeTex(canvas, 1, 1, true, false);
    this.flatCache.set(key, tex);
    return tex;
  }
}

export const productMaterials = new ProductMaterialFactory();

