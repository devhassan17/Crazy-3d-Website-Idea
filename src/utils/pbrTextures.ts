import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Sobel height-to-tangent-space Normal Map generator for realistic micro-surface lighting.
 */
function generateNormalFromHeight(heightCanvas: HTMLCanvasElement, strength = 1.5): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d')!.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const dstImg = outCtx.createImageData(w, h);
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
      const dZ = 1.0;

      const invLen = 1.0 / Math.sqrt(dX * dX + dY * dY + dZ * dZ);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(dstImg, 0, 0);
  return outCanvas;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

class PBRTextureEngine {
  private pbrCache = new Map<string, PBRTextureSet>();
  private flatCache = new Map<string, THREE.CanvasTexture>();

  private seeded(seed: number) {
    let s = seed % 2147483647;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  /**
   * Hand-Troweled Venetian Limewash Plaster (Warm Organic Luxury Boutique Walls)
   */
  public getLimewashPlasterPBR(repeatX = 6, repeatY = 2): PBRTextureSet {
    const key = `plaster_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 512;
    const rand = this.seeded(5123);

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = size;
    heightCanvas.height = size;
    const hCtx = heightCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;

    // Warm Mediterranean ivory-sandstone plaster base
    cCtx.fillStyle = '#E6DDD0';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#888888';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#B8B8B8';
    rCtx.fillRect(0, 0, size, size);

    // Organic overlapping limewash trowel clouds
    for (let i = 0; i < 160; i++) {
      const gx = rand() * size;
      const gy = rand() * size;
      const rx = 28 + rand() * 88;
      const ry = 18 + rand() * 64;
      const lighter = rand() > 0.45;
      const grad = cCtx.createRadialGradient(gx, gy, 2, gx, gy, rx);
      grad.addColorStop(
        0,
        lighter ? 'rgba(244, 238, 228, 0.24)' : 'rgba(186, 172, 152, 0.2)'
      );
      grad.addColorStop(1, 'rgba(230, 221, 208, 0)');
      cCtx.fillStyle = grad;
      cCtx.beginPath();
      cCtx.ellipse(gx, gy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      cCtx.fill();

      const hv = lighter ? 155 : 108;
      const hGrad = hCtx.createRadialGradient(gx, gy, 2, gx, gy, rx * 0.8);
      hGrad.addColorStop(0, `rgba(${hv}, ${hv}, ${hv}, 0.25)`);
      hGrad.addColorStop(1, 'rgba(136, 136, 136, 0)');
      hCtx.fillStyle = hGrad;
      hCtx.fillRect(gx - rx, gy - rx, rx * 2, rx * 2);

      const rv = lighter ? 165 : 210;
      rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.14)`;
      rCtx.beginPath();
      rCtx.arc(gx, gy, rx * 0.6, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Fine mineral sand grain
    for (let i = 0; i < 3500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const delta = (rand() - 0.5) * 28;
      const v = (212 + delta) | 0;
      cCtx.fillStyle = `rgba(${v}, ${(v - 8) | 0}, ${(v - 18) | 0}, 0.16)`;
      cCtx.fillRect(x, y, 1.5, 1.5);
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.25);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /**
   * Honed Warm Italian Limestone & Subtle Terrazzo Gallery Floor
   */
  public getHonedLimestonePBR(repeatX = 6, repeatY = 6): PBRTextureSet {
    const key = `limestone_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 512;
    const rand = this.seeded(8411);

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = size;
    heightCanvas.height = size;
    const hCtx = heightCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;

    // Warm satin travertine-limestone base
    cCtx.fillStyle = '#D5CBBF';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#A8A8A8';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#707070';
    rCtx.fillRect(0, 0, size, size);

    // Soft natural stone clouds
    for (let i = 0; i < 65; i++) {
      const gx = rand() * size;
      const gy = rand() * size;
      const gr = 35 + rand() * 95;
      const grad = cCtx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      grad.addColorStop(0, rand() > 0.5 ? 'rgba(232, 224, 212, 0.35)' : 'rgba(176, 164, 148, 0.25)');
      grad.addColorStop(1, 'rgba(213, 203, 191, 0)');
      cCtx.fillStyle = grad;
      cCtx.fillRect(0, 0, size, size);
    }

    // Subtle organic terrazzo stone aggregate chips
    const chipPalette = ['#B8AA98', '#E9E2D8', '#968775', '#C7B8A2', '#6E6459'];
    for (let i = 0; i < 420; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const r = 1.2 + rand() * 3.4;
      cCtx.fillStyle = chipPalette[(rand() * chipPalette.length) | 0];
      cCtx.globalAlpha = 0.38;
      cCtx.beginPath();
      cCtx.ellipse(cx, cy, r, r * (0.5 + rand() * 0.7), rand() * Math.PI, 0, Math.PI * 2);
      cCtx.fill();

      rCtx.fillStyle = 'rgba(55, 55, 55, 0.45)';
      rCtx.beginPath();
      rCtx.arc(cx, cy, r, 0, Math.PI * 2);
      rCtx.fill();
    }
    cCtx.globalAlpha = 1.0;

    // Fine architectural slab joints (subtle, refined)
    const tile = 256;
    cCtx.strokeStyle = 'rgba(128, 118, 106, 0.28)';
    cCtx.lineWidth = 1.5;
    hCtx.strokeStyle = '#484848';
    hCtx.lineWidth = 2.5;
    rCtx.strokeStyle = '#DCDCDC';
    rCtx.lineWidth = 2.5;

    for (let p = 0; p <= size; p += tile) {
      cCtx.beginPath(); cCtx.moveTo(p, 0); cCtx.lineTo(p, size); cCtx.stroke();
      cCtx.beginPath(); cCtx.moveTo(0, p); cCtx.lineTo(size, p); cCtx.stroke();
      hCtx.beginPath(); hCtx.moveTo(p, 0); hCtx.lineTo(p, size); hCtx.stroke();
      hCtx.beginPath(); hCtx.moveTo(0, p); hCtx.lineTo(size, p); hCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(p, 0); rCtx.lineTo(p, size); rCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(0, p); rCtx.lineTo(size, p); rCtx.stroke();
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.3);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Honed Roman Travertine Stone for Fluted Columns & Sculptural Pedestals */
  public getTravertinePBR(repeatX = 3, repeatY = 2): PBRTextureSet {
    const key = `travertine_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 512;
    const rand = this.seeded(1042);

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = size;
    heightCanvas.height = size;
    const hCtx = heightCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;

    cCtx.fillStyle = '#E0D5C5';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#B8B8B8';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#7C7C7C';
    rCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 3) {
      const wave = Math.sin(y * 0.045) * 9 + (rand() - 0.5) * 14;
      const r = Math.min(255, Math.max(0, 222 + wave)) | 0;
      const g = Math.min(255, Math.max(0, 210 + wave * 0.92)) | 0;
      const b = Math.min(255, Math.max(0, 192 + wave * 0.85)) | 0;
      cCtx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.45)`;
      cCtx.fillRect(0, y, size, 3 + rand() * 3);

      const hv = Math.min(255, Math.max(0, 180 + wave * 2.2)) | 0;
      hCtx.fillStyle = `rgba(${hv}, ${hv}, ${hv}, 0.35)`;
      hCtx.fillRect(0, y, size, 3);
    }

    for (let i = 0; i < 600; i++) {
      const px = rand() * size;
      const py = rand() * size;
      const pw = 3 + rand() * 16;
      const ph = 1 + rand() * 2.2;
      cCtx.fillStyle = 'rgba(136, 120, 98, 0.24)';
      cCtx.fillRect(px, py, pw, ph);
      hCtx.fillStyle = 'rgba(72, 72, 72, 0.48)';
      hCtx.fillRect(px, py, pw, ph);
      rCtx.fillStyle = 'rgba(205, 205, 205, 0.55)';
      rCtx.fillRect(px, py, pw, ph);
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.7);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Honed Nero Marquina / Charcoal Marble for Horology & Tech Pedestals */
  public getDarkMarblePBR(repeatX = 2, repeatY = 2): PBRTextureSet {
    const key = `dark_marble_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 512;
    const rand = this.seeded(7719);

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = size;
    heightCanvas.height = size;
    const hCtx = heightCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;

    cCtx.fillStyle = '#1D2026';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#909090';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#525252';
    rCtx.fillRect(0, 0, size, size);

    for (let v = 0; v < 22; v++) {
      const isGold = v % 3 === 0;
      cCtx.strokeStyle = isGold ? 'rgba(214, 180, 102, 0.26)' : 'rgba(220, 224, 232, 0.18)';
      cCtx.lineWidth = 0.6 + rand() * 1.4;
      let vx = rand() * size;
      let vy = 0;
      cCtx.beginPath();
      cCtx.moveTo(vx, vy);
      while (vy < size) {
        vx += (rand() - 0.48) * 36;
        vy += 20 + rand() * 28;
        cCtx.lineTo(vx, vy);
      }
      cCtx.stroke();
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.1);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Warm Natural Oak & Walnut Wood Grain (Curved Boutique Millwork & Lounge Tables) */
  public getWarmWalnutPBR(repeatX = 3, repeatY = 2): PBRTextureSet {
    const key = `warm_walnut_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 512;
    const rand = this.seeded(4492);

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = size;
    heightCanvas.height = size;
    const hCtx = heightCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;

    cCtx.fillStyle = '#6E4B32';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#7E7E7E';
    rCtx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 2) {
      const wave = Math.sin(x * 0.08) * 14 + (rand() - 0.5) * 16;
      const r = Math.min(255, Math.max(0, 112 + wave)) | 0;
      const g = Math.min(255, Math.max(0, 76 + wave * 0.72)) | 0;
      const b = Math.min(255, Math.max(0, 50 + wave * 0.52)) | 0;
      cCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      cCtx.fillRect(x, 0, 2, size);

      const hv = Math.min(255, Math.max(0, 128 + wave * 1.8)) | 0;
      hCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      hCtx.fillRect(x, 0, 2, size);
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.4);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Soft Tactile Cream Bouclé Upholstery Texture for Sculptural Lounge Sofas */
  public getBoucleFabricPBR(repeatX = 4, repeatY = 4): PBRTextureSet {
    const key = `boucle_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 256;
    const rand = this.seeded(6182);

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d')!;

    const heightCanvas = document.createElement('canvas');
    heightCanvas.width = size;
    heightCanvas.height = size;
    const hCtx = heightCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rCtx = roughCanvas.getContext('2d')!;

    cCtx.fillStyle = '#EFE9DF';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#DFDFDF';
    rCtx.fillRect(0, 0, size, size);

    // Woven wool bouclé nubs
    for (let i = 0; i < 4500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const v = (218 + (rand() - 0.5) * 34) | 0;
      cCtx.fillStyle = `rgb(${v}, ${(v - 6) | 0}, ${(v - 14) | 0})`;
      cCtx.beginPath();
      cCtx.arc(x, y, 1.1 + rand() * 1.3, 0, Math.PI * 2);
      cCtx.fill();

      const hv = (95 + rand() * 120) | 0;
      hCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      hCtx.fillRect(x, y, 2, 2);
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 2.2);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Refined Embossed Gallery Typography Plaque (Translucent Ivory/Stone Feel) */
  public getGallerySignTexture(title: string, subtitle: string): THREE.CanvasTexture {
    const key = `sign_v2_${title}_${subtitle}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 220;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 1024, 220);

    // Subtle dark brushed bronze text on stone feel
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1E1B18';
    ctx.font = '500 58px "Space Grotesk", sans-serif';
    ctx.fillText(title, 512, 86);

    ctx.fillStyle = '#A67C46';
    ctx.fillRect(462, 134, 100, 2);

    ctx.fillStyle = '#6E5A44';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(subtitle.toUpperCase(), 512, 168);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.flatCache.set(key, tex);
    return tex;
  }

  /** Physical 3D Studio Creator Plaque Texture */
  public getCreatorPlaqueTexture(studioName: string, roleTitle: string): THREE.CanvasTexture {
    const key = `plaque_v2_${studioName}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, '#F5F0E7');
    grad.addColorStop(1, '#E6DCCB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = '#B8925A';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, 468, 596);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9A743E';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText('MANAGEMYWEB.CO • 3D FLAGSHIP', 256, 86);

    ctx.fillStyle = '#181614';
    ctx.font = '600 38px "Space Grotesk", sans-serif';
    ctx.fillText('BUILD & MANAGE', 256, 178);
    ctx.fillText('YOUR OWN', 256, 228);
    ctx.fillText('3D STORE', 256, 278);

    ctx.fillStyle = '#B8925A';
    ctx.fillRect(206, 322, 100, 2);

    ctx.fillStyle = '#2A2520';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText(studioName.toUpperCase(), 256, 384);

    ctx.fillStyle = '#6B5E50';
    ctx.font = '400 16px Inter, sans-serif';
    ctx.fillText('managemyweb.co/pricing', 256, 428);

    ctx.fillStyle = '#181614';
    ctx.fillRect(86, 498, 340, 64);
    ctx.fillStyle = '#F5F0E7';
    ctx.font = '600 19px "Space Grotesk", sans-serif';
    ctx.fillText('VIEW PRICING & BUY →', 256, 537);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.flatCache.set(key, tex);
    return tex;
  }

  /** Minimalist Framed Fine-Art Architectural Print (Museum Mat + Charcoal Abstraction) */
  public getFramedArtTexture(variant: 'arch' | 'horizon'): THREE.CanvasTexture {
    const key = `art_print_${variant}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 680;
    const ctx = canvas.getContext('2d')!;

    // Archival cotton museum mat board
    ctx.fillStyle = '#F3EFE8';
    ctx.fillRect(0, 0, 512, 680);

    // Subtle inner beveled window mat border
    ctx.strokeStyle = 'rgba(40, 35, 30, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 62, 404, 556);

    // Warm paper art print ground
    ctx.fillStyle = '#E6DFD3';
    ctx.fillRect(56, 64, 400, 552);

    if (variant === 'arch') {
      // Minimalist charcoal architectural colonnade & shadow study
      ctx.fillStyle = '#262320';
      ctx.beginPath();
      ctx.moveTo(126, 560);
      ctx.lineTo(126, 260);
      ctx.arc(256, 260, 130, Math.PI, 0, false);
      ctx.lineTo(386, 560);
      ctx.closePath();
      ctx.fill();

      // Sunlit inner plaster cutout
      ctx.fillStyle = '#DFD6C7';
      ctx.beginPath();
      ctx.moveTo(168, 560);
      ctx.lineTo(168, 285);
      ctx.arc(256, 285, 88, Math.PI, 0, false);
      ctx.lineTo(344, 560);
      ctx.closePath();
      ctx.fill();

      // Diagonal afternoon shadow across arch interior
      ctx.fillStyle = 'rgba(38, 35, 32, 0.25)';
      ctx.beginPath();
      ctx.moveTo(168, 560);
      ctx.lineTo(168, 320);
      ctx.lineTo(344, 470);
      ctx.lineTo(344, 560);
      ctx.closePath();
      ctx.fill();
    } else {
      // Minimalist stoneware & terracotta organic form study
      ctx.fillStyle = '#C7BBA8';
      ctx.fillRect(56, 360, 400, 256);

      ctx.fillStyle = '#2B2825';
      ctx.beginPath();
      ctx.arc(256, 300, 108, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8F6A4A';
      ctx.beginPath();
      ctx.arc(310, 395, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.flatCache.set(key, tex);
    return tex;
  }
}

export const pbrTextures = new PBRTextureEngine();
