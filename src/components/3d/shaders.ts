import * as THREE from 'three';

/**
 * 1. VOLUMETRIC SKYLIGHT GOD-RAY SHADER
 * Additive Fresnel-attenuated volumetric light shaft pouring down from the
 * flagship glass skylight atrium with gentle drifting light-ray modulation.
 */
export function createVolumetricBeamMaterial(colorHex = '#FFF2D6', opacity = 0.085): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalDir = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      void main() {
        // Soft vertical fade near skylight ceiling & floor
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.2, vUv.y);
        // Edge-softening Fresnel so cylinder edges never look sharp
        float edge = pow(abs(dot(normalize(vNormalDir), normalize(vViewDir))), 1.65);
        // Subtle animated atmospheric sunbeam striations
        float rays = 0.78 + 0.22 * sin(vUv.x * 24.0 + uTime * 0.35) * cos(vUv.y * 5.0 - uTime * 0.2);

        float alpha = verticalFade * edge * rays * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });
}

/**
 * 2. FLOATING ATRIUM LIGHT-MOTE SHADER
 * GPU-animated golden dust motes gently drifting inside the skylight beams.
 */
export function createAtriumDustMaterial(colorHex = '#F6DFA4'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uSize: { value: 26.0 }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSize;
      attribute float aScale;
      attribute float aPhase;
      varying float vAlpha;

      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.35 + aPhase) * 0.35;
        pos.x += cos(uTime * 0.25 + aPhase * 1.3) * 0.22;
        pos.z += sin(uTime * 0.28 + aPhase * 0.7) * 0.22;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = uSize * aScale * (1.0 / max(1.5, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;

        vAlpha = 0.35 + 0.45 * sin(uTime * 0.9 + aPhase * 2.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;

      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float glow = pow(1.0 - dist * 2.0, 2.2);
        gl_FragColor = vec4(uColor, glow * vAlpha * 0.75);
      }
    `
  });
}

/**
 * 3. INTERACTIVE FLOOR RIPPLE WAYPOINT SHADER
 * Expanding architectural gold pulse wave rendered on the gallery floor on click.
 */
export function createFloorRippleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uProgress: { value: 1.0 },
      uColor: { value: new THREE.Color('#E5C158') }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uProgress;
      uniform vec3 uColor;
      varying vec2 vUv;

      void main() {
        if (uProgress >= 1.0) discard;
        float d = length(vUv - 0.5) * 2.0;
        float ring1 = smoothstep(0.06, 0.0, abs(d - uProgress * 0.92));
        float ring2 = smoothstep(0.05, 0.0, abs(d - max(0.0, uProgress - 0.18) * 0.85)) * 0.55;
        float fade = (1.0 - uProgress) * (1.0 - uProgress);
        float alpha = (ring1 + ring2) * fade * 0.95;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });
}

/**
 * 4. PRODUCT PLINTH INTERACTIVE HOVER / FOCUS HALO SHADER
 * Animated rotating energy ring seated cleanly on top of each display monolith.
 */
export function createPlinthHaloMaterial(colorHex = '#D4AF37'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uActive: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uActive;
      uniform vec3 uColor;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p) * 2.0;
        float angle = atan(p.y, p.x);

        float outerRing = smoothstep(0.035, 0.0, abs(r - 0.88));
        float innerRing = smoothstep(0.02, 0.0, abs(r - 0.72));
        float sweep = 0.55 + 0.45 * sin(angle * 2.0 - uTime * 2.4);

        float baseAlpha = outerRing * (0.28 + 0.72 * uActive) * sweep + innerRing * uActive * 0.45;
        if (baseAlpha < 0.01) discard;
        gl_FragColor = vec4(uColor * (1.0 + uActive * 0.65), baseAlpha);
      }
    `
  });
}

/**
 * 5. MUSEUM GLASS VITRINE FRESNEL RIM SHADER
 * Gives architectural glass display cases a crisp sapphire-white optical edge reflection.
 */
export function createVitrineGlassMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uRimColor: { value: new THREE.Color('#E2ECFF') },
      uBaseColor: { value: new THREE.Color('#B8CEE8') },
      uOpacity: { value: 0.22 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uRimColor;
      uniform vec3 uBaseColor;
      uniform float uOpacity;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;

      void main() {
        float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalWorld), normalize(vViewDir))), 2.6);
        vec3 col = mix(uBaseColor, uRimColor, fresnel);
        float alpha = clamp(uOpacity * 0.35 + fresnel * 0.55, 0.05, 0.68);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
}

/**
 * 6. ATMOSPHERIC PANORAMIC SKY DOME SHADER
 * Visible through the grand front curtain wall & overhead glass skylight atrium.
 */
export function createSkyDomeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#1B2A4A') },
      uHorizonColor: { value: new THREE.Color('#F1C89E') },
      uBottomColor: { value: new THREE.Color('#121620') }
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldPos;

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(uHorizonColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(uHorizonColor, uBottomColor, pow(clamp(-h, 0.0, 1.0), 0.5));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
}

/**
 * 7. SOFT BILLOWING SHEER LINEN CURTAIN SHADER
 * Real-time GPU cloth breeze displacement with warm translucent sunlight glow.
 */
export function createSheerCurtainMaterial(colorHex = '#F6F1E7'): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uLightTint: { value: new THREE.Color('#FFF3D9') }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vFold;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Vertical pleated drapery folds + gentle air breeze stronger near bottom hem
        float hang = 1.0 - uv.y;
        float pleat = sin(uv.x * 34.0) * 0.085;
        float breeze = sin(uTime * 0.9 + uv.x * 5.0 + uv.y * 2.5) * 0.11 * hang * hang;
        pos.z += pleat + breeze;

        vFold = 0.5 + 0.5 * sin(uv.x * 34.0 + 0.6);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uLightTint;
      varying vec2 vUv;
      varying float vFold;

      void main() {
        // Warm backlit translucency through sheer woven linen folds
        vec3 col = mix(uColor * 0.84, uLightTint, vFold * 0.65);
        // Subtle weave linen texture
        float weave = 0.96 + 0.04 * sin(vUv.y * 240.0) * cos(vUv.x * 160.0);
        float alpha = mix(0.42, 0.72, 1.0 - vFold);
        gl_FragColor = vec4(col * weave, alpha);
      }
    `
  });
}

/**
 * 8. ZEN ARCHITECTURAL REFLECTION POOL — GLSL ANIMATED WATER & CAUSTICS SHADER
 * Gentle sunlit micro-ripples, moving caustic light networks, and optical Fresnel sheen.
 */
export function createWaterCausticsMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uShallowColor: { value: new THREE.Color('#7C9699') },
      uDeepColor: { value: new THREE.Color('#2B3F46') },
      uCausticColor: { value: new THREE.Color('#FFF3D4') },
      uIntensity: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uDeepColor;
      uniform vec3 uCausticColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float causticPattern(vec2 p, float t) {
        vec2 i = p;
        float c = 0.0;
        for (int n = 0; n < 3; n++) {
          float fn = float(n + 1);
          i = p + vec2(
            cos(t * 0.45 * fn - i.x * 1.4) + sin(t * 0.35 + i.y * 1.6),
            sin(t * 0.4 * fn - i.y * 1.5) + cos(t * 0.38 + i.x * 1.3)
          );
          c += 1.0 / max(0.2, length(vec2(p.x / (sin(i.x + t * 0.4) + 1.8), p.y / (cos(i.y + t * 0.4) + 1.8))));
        }
        return clamp(pow(c * 0.16, 2.2), 0.0, 1.0);
      }

      void main() {
        vec2 p = vWorldPos.xz * 1.45;
        float r = length(vWorldPos.xz - vec2(0.0, -0.5));
        float ripples = 0.5 + 0.5 * sin(r * 16.0 - uTime * 1.4 + sin(p.x * 2.5) * 0.7);
        float caustics = causticPattern(p, uTime);

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(0.0, viewDir.y), 2.4);

        vec3 waterCol = mix(uDeepColor, uShallowColor, 0.45 + ripples * 0.25);
        waterCol += uCausticColor * caustics * 0.55 * uIntensity;
        waterCol = mix(waterCol, uCausticColor * 0.95, fresnel * 0.45);

        gl_FragColor = vec4(waterCol, 0.78);
      }
    `
  });
}

/**
 * 9. DAPPLED SUNLIGHT & SWAYING OLIVE-LEAF SHADOW PROJECTION SHADER
 * Soft warm golden sunlight pool projected onto the limestone floor under the skylight.
 */
export function createDappledSunMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSunColor: { value: new THREE.Color('#FFE8B8') },
      uStrength: { value: 0.22 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunColor;
      uniform float uStrength;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float dist = length(p);
        float radial = smoothstep(1.0, 0.18, dist);

        // Gently swaying dappled foliage light holes
        float dapple =
          sin(p.x * 11.0 + uTime * 0.45) * cos(p.y * 10.0 - uTime * 0.35) * 0.5 + 0.5;
        float dapple2 =
          sin((p.x + p.y) * 14.0 - uTime * 0.3) * 0.5 + 0.5;
        float mask = smoothstep(0.28, 0.78, dapple * 0.65 + dapple2 * 0.35);

        float alpha = radial * (0.35 + 0.65 * mask) * uStrength;
        gl_FragColor = vec4(uSunColor, alpha);
      }
    `
  });
}

/**
 * 10. CUSTOM WEBGL2 POST-PROCESSING CINEMATIC GRADE SHADER
 * Applies subtle photographic vignette, micro-dithered grain (prevents dark banding),
 * and gentle filmic contrast polish on top of selective HDR bloom.
 */
export const CinematicGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignetteStrength: { value: 0.24 },
    uContrast: { value: 1.04 },
    uSaturation: { value: 1.06 },
    uTime: { value: 0 }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignetteStrength;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uTime;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 color = texel.rgb;

      // Subtle architectural contrast
      color = (color - 0.5) * uContrast + 0.5;

      // Gentle saturation boost for rich brass & warm travertine
      float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(luma), color, uSaturation);

      // Soft cinema vignette
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignetteStrength * 2.2;
      color *= clamp(vig, 0.65, 1.0);

      // Ultra-subtle film dither to eliminate 8-bit gradient banding
      float grain = (hash(vUv * 512.0 + fract(uTime)) - 0.5) * 0.012;
      color += grain;

      gl_FragColor = vec4(clamp(color, 0.0, 1.0), texel.a);
    }
  `
};

