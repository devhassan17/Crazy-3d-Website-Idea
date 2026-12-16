import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Converts a grayscale height canvas into a true tangent-space RGB Normal Map
 * using a Sobel filter so WebGL directional & environment lights catch realistic micro-relief.
 */
function generateNormalFromHeight(heightCanvas: HTMLCanvasElement, strength = 1.6): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, w, h).data;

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
      const nx = -dX * invLen;
      const ny = -dY * invLen;
      const nz = dZ * invLen;

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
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

  // Deterministic pseudo-random helper so patterns look clean & repeatable
  private seeded(seed: number) {
    let s = seed % 2147483647;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  /** Honed Roman Travertine Stone (Paired Albedo + Normal + Roughness) */
  public getTravertinePBR(repeatX = 4, repeatY = 4): PBRTextureSet {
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

    // Base warm cream-sandstone tone
    cCtx.fillStyle = '#DDD3C3';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#B8B8B8';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#787878';
    rCtx.fillRect(0, 0, size, size);

    // Sedimentary horizontal mineral veins
    for (let y = 0; y < size; y += 3) {
      const wave = Math.sin(y * 0.045) * 8 + (rand() - 0.5) * 14;
      const r = Math.min(255, Math.max(0, 218 + wave));
      const g = Math.min(255, Math.max(0, 206 + wave * 0.92));
      const b = Math.min(255, Math.max(0, 188 + wave * 0.85));
      cCtx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.42)`;
      cCtx.fillRect(0, y, size, 3 + rand() * 3);

      const hVal = Math.min(255, Math.max(0, 180 + wave * 2.2)) | 0;
      hCtx.fillStyle = `rgba(${hVal}, ${hVal}, ${hVal}, 0.35)`;
      hCtx.fillRect(0, y, size, 3);
    }

    // Subtle natural travertine micro-pores
    for (let i = 0; i < 650; i++) {
      const px = rand() * size;
      const py = rand() * size;
      const pw = 3 + rand() * 14;
      const ph = 1 + rand() * 2.2;
      cCtx.fillStyle = 'rgba(130, 114, 92, 0.22)';
      cCtx.fillRect(px, py, pw, ph);
      hCtx.fillStyle = 'rgba(70, 70, 70, 0.45)';
      hCtx.fillRect(px, py, pw, ph);
      rCtx.fillStyle = 'rgba(195, 195, 195, 0.55)';
      rCtx.fillRect(px, py, pw, ph);
    }

    // Large architectural ashlar slab grout seams
    const tile = 256;
    cCtx.strokeStyle = 'rgba(95, 84, 70, 0.32)';
    cCtx.lineWidth = 2;
    hCtx.strokeStyle = '#303030';
    hCtx.lineWidth = 3;
    rCtx.strokeStyle = '#E0E0E0';
    rCtx.lineWidth = 3;

    for (let x = 0; x <= size; x += tile) {
      cCtx.beginPath(); cCtx.moveTo(x, 0); cCtx.lineTo(x, size); cCtx.stroke();
      hCtx.beginPath(); hCtx.moveTo(x, 0); hCtx.lineTo(x, size); hCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.lineTo(x, size); rCtx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
      cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(size, y); cCtx.stroke();
      hCtx.beginPath(); hCtx.moveTo(0, y); hCtx.lineTo(size, y); hCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(0, y); rCtx.lineTo(size, y); rCtx.stroke();
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.8);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Honed Obsidian / Nero Marquina Basalt Marble for Gallery Floor & Vitrines */
  public getDarkMarblePBR(repeatX = 6, repeatY = 6): PBRTextureSet {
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

    // Deep charcoal-basalt stone base
    cCtx.fillStyle = '#15181E';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#909090';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#484848';
    rCtx.fillRect(0, 0, size, size);

    // Subtle tonal slab clouds
    for (let i = 0; i < 45; i++) {
      const gx = rand() * size;
      const gy = rand() * size;
      const gr = 40 + rand() * 110;
      const grad = cCtx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      grad.addColorStop(0, 'rgba(38, 42, 52, 0.25)');
      grad.addColorStop(1, 'rgba(21, 24, 30, 0)');
      cCtx.fillStyle = grad;
      cCtx.fillRect(0, 0, size, size);

      const rGrad = rCtx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      rGrad.addColorStop(0, 'rgba(110, 110, 110, 0.35)');
      rGrad.addColorStop(1, 'rgba(65, 65, 65, 0)');
      rCtx.fillStyle = rGrad;
      rCtx.fillRect(0, 0, size, size);
    }

    // Fine gold & silver calcite mineral veins
    for (let v = 0; v < 16; v++) {
      const isGold = v % 3 === 0;
      cCtx.strokeStyle = isGold ? 'rgba(212, 175, 55, 0.22)' : 'rgba(210, 218, 230, 0.14)';
      cCtx.lineWidth = 0.6 + rand() * 1.4;
      rCtx.strokeStyle = 'rgba(30, 30, 30, 0.6)';
      rCtx.lineWidth = 1.5;

      let vx = rand() * size;
      let vy = 0;
      cCtx.beginPath();
      rCtx.beginPath();
      cCtx.moveTo(vx, vy);
      rCtx.moveTo(vx, vy);
      while (vy < size) {
        vx += (rand() - 0.48) * 34;
        vy += 20 + rand() * 28;
        cCtx.lineTo(vx, vy);
        rCtx.lineTo(vx, vy);
      }
      cCtx.stroke();
      rCtx.stroke();
    }

    // Large architectural floor tile lines
    const tile = 256;
    cCtx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    cCtx.lineWidth = 2;
    hCtx.strokeStyle = '#202020';
    hCtx.lineWidth = 3;
    rCtx.strokeStyle = '#D0D0D0';
    rCtx.lineWidth = 3;

    for (let x = 0; x <= size; x += tile) {
      cCtx.beginPath(); cCtx.moveTo(x, 0); cCtx.lineTo(x, size); cCtx.stroke();
      hCtx.beginPath(); hCtx.moveTo(x, 0); hCtx.lineTo(x, size); hCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.lineTo(x, size); rCtx.stroke();
    }
    for (let y = 0; y <= size; y += tile) {
      cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(size, y); cCtx.stroke();
      hCtx.beginPath(); hCtx.moveTo(0, y); hCtx.lineTo(size, y); hCtx.stroke();
      rCtx.beginPath(); rCtx.moveTo(0, y); rCtx.lineTo(size, y); rCtx.stroke();
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 1.5);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Architectural Fluted Walnut Timber Paneling (Paired PBR) */
  public getWalnutSlatsPBR(repeatX = 5, repeatY = 2): PBRTextureSet {
    const key = `walnut_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 512;
    const rand = this.seeded(3391);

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

    // Deep acoustic felt backing between slats
    cCtx.fillStyle = '#121010';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#181818';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#F0F0F0';
    rCtx.fillRect(0, 0, size, size);

    const slatPitch = 32;
    const slatW = 22;

    for (let x = 0; x < size; x += slatPitch) {
      const tone = (rand() - 0.5) * 18;
      const grad = cCtx.createLinearGradient(x, 0, x + slatW, 0);
      grad.addColorStop(0, `rgb(${(72 + tone) | 0}, ${(46 + tone * 0.7) | 0}, ${(28 + tone * 0.5) | 0})`);
      grad.addColorStop(0.5, `rgb(${(102 + tone) | 0}, ${(66 + tone * 0.7) | 0}, ${(42 + tone * 0.5) | 0})`);
      grad.addColorStop(1, `rgb(${(66 + tone) | 0}, ${(42 + tone * 0.7) | 0}, ${(25 + tone * 0.5) | 0})`);
      cCtx.fillStyle = grad;
      cCtx.fillRect(x + 2, 0, slatW, size);

      // Vertical wood grain streaks
      cCtx.fillStyle = 'rgba(30, 16, 8, 0.22)';
      for (let g = 0; g < 6; g++) {
        cCtx.fillRect(x + 3 + rand() * (slatW - 4), 0, 1.2, size);
      }

      // Elevated slat height profile
      const hGrad = hCtx.createLinearGradient(x + 2, 0, x + 2 + slatW, 0);
      hGrad.addColorStop(0, '#909090');
      hGrad.addColorStop(0.2, '#E5E5E5');
      hGrad.addColorStop(0.8, '#E5E5E5');
      hGrad.addColorStop(1, '#909090');
      hCtx.fillStyle = hGrad;
      hCtx.fillRect(x + 2, 0, slatW, size);

      // Satin oiled walnut roughness
      rCtx.fillStyle = '#707070';
      rCtx.fillRect(x + 2, 0, slatW, size);
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 2.6);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Brushed Architectural Titanium Metal (Paired PBR) */
  public getBrushedMetalPBR(repeatX = 3, repeatY = 2): PBRTextureSet {
    const key = `metal_${repeatX}_${repeatY}`;
    if (this.pbrCache.has(key)) return this.pbrCache.get(key)!;

    const size = 256;
    const rand = this.seeded(9921);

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

    cCtx.fillStyle = '#242830';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#555555';
    rCtx.fillRect(0, 0, size, size);

    // Fine brushed hairline streaks
    for (let i = 0; i < 900; i++) {
      const y = rand() * size;
      const v = 30 + rand() * 35;
      cCtx.fillStyle = `rgba(${v + 25}, ${v + 28}, ${v + 34}, 0.25)`;
      cCtx.fillRect(0, y, size, 1);

      const hv = (110 + rand() * 40) | 0;
      hCtx.fillStyle = `rgb(${hv}, ${hv}, ${hv})`;
      hCtx.fillRect(0, y, size, 1);
    }

    const normalCanvas = generateNormalFromHeight(heightCanvas, 0.9);
    const set: PBRTextureSet = {
      map: configureTexture(colorCanvas, repeatX, repeatY, true),
      normalMap: configureTexture(normalCanvas, repeatX, repeatY, false),
      roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false)
    };
    this.pbrCache.set(key, set);
    return set;
  }

  /** Minimalist Architectural Wall Branding / Department Header Sign */
  public getGallerySignTexture(title: string, subtitle: string, accent = '#D4AF37'): THREE.CanvasTexture {
    const key = `sign_${title}_${subtitle}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#0D0F14';
    ctx.fillRect(0, 0, 1024, 256);

    // Subtle hairline gold architectural frame
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 988, 220);

    // Main title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '600 64px "Space Grotesk", sans-serif';
    ctx.fillText(title, 512, 106);

    // Subtle accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(452, 152, 120, 2);

    // Subtitle
    ctx.fillStyle = '#D4AF37';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText(subtitle.toUpperCase(), 512, 192);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.flatCache.set(key, tex);
    return tex;
  }

  /** Physical 3D Studio Creator Plaque Texture inside the Flagship Atrium */
  public getCreatorPlaqueTexture(studioName: string, roleTitle: string): THREE.CanvasTexture {
    const key = `plaque_${studioName}`;
    if (this.flatCache.has(key)) return this.flatCache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, '#0D1016');
    grad.addColorStop(1, '#151922');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 472, 600);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('WEBGL2 FLAGSHIP CONCEPT', 256, 92);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 40px "Space Grotesk", sans-serif';
    ctx.fillText('WANT A 3D', 256, 185);
    ctx.fillText('STORE LIKE', 256, 238);
    ctx.fillText('THIS?', 256, 291);

    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(196, 336, 120, 3);

    ctx.fillStyle = '#E5E7EB';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText(studioName.toUpperCase(), 256, 400);

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '400 18px Inter, sans-serif';
    ctx.fillText(roleTitle.slice(0, 34), 256, 442);

    // Call to action button visual
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(96, 505, 320, 62);
    ctx.fillStyle = '#090A0D';
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    ctx.fillText('TAP TO COMMISSION →', 256, 543);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.flatCache.set(key, tex);
    return tex;
  }
}

export const pbrTextures = new PBRTextureEngine();

