import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ProductColorway, ProductModelType } from '../../../types';
import { productMaterials } from '../../../utils/productMaterials';

interface SculptedProductProps {
  modelType: ProductModelType;
  colorway: ProductColorway;
  scale?: number;
}

// Module-level reusable normalScale vectors (zero per-render allocations)
const NS_LEATHER = new THREE.Vector2(0.55, 0.55);
const NS_SUEDE = new THREE.Vector2(0.75, 0.75);
const NS_KNIT = new THREE.Vector2(0.9, 0.9);
const NS_WOOL = new THREE.Vector2(0.95, 0.95);
const NS_KNURL = new THREE.Vector2(1.15, 1.15);
const NS_CERAMIC = new THREE.Vector2(0.72, 0.72);
const NS_RUBBER = new THREE.Vector2(0.32, 0.32);

// ============================================================================
// ANATOMICAL 3D SHOE-LAST VERTEX SCULPTING (Eliminates boxy cookie-cutter extrusions)
// ============================================================================
function deformShoeLast(geo: THREE.BufferGeometry, isUpper: boolean, collarH: number) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Normalized heel (0) -> toe tip (1)
    const tX = THREE.MathUtils.clamp((x + 0.38) / 0.80, 0, 1);

    // Natural anatomical foot-last plan-view width envelope
    let widthScale = 0.92;
    if (tX < 0.22) {
      // Snug rounded heel cup
      const u = tX / 0.22;
      widthScale = 0.74 + 0.18 * Math.sin(u * Math.PI * 0.5);
    } else if (tX < 0.54) {
      // Subtle sculpted arch waist pinch
      const u = (tX - 0.22) / 0.32;
      widthScale = 0.92 - 0.09 * Math.sin(u * Math.PI);
    } else if (tX < 0.74) {
      // Athletic ball-of-foot flare
      const u = (tX - 0.54) / 0.20;
      widthScale = 0.92 + 0.08 * Math.sin(u * Math.PI * 0.5);
    } else {
      // Organic almond-shaped toe-box taper
      const u = (tX - 0.74) / 0.26;
      widthScale = 1.0 - 0.62 * Math.pow(u, 1.65);
    }

    // Slight medial/lateral asymmetry (real right-foot last curve)
    const medialPinch = z < 0 && tX > 0.26 && tX < 0.58 ? 0.91 : 1.0;

    if (isUpper) {
      // Taper upper inward as height rises toward instep & ankle collar
      const tY = THREE.MathUtils.clamp((y - 0.09) / Math.max(0.22, collarH - 0.06), 0, 1);
      const verticalTaper = 1.0 - 0.30 * Math.pow(tY, 1.25);

      // Smooth curved vamp dome across forefoot top
      const absZ = Math.abs(z);
      const vampSlope = tX > 0.52 ? Math.max(0, 1 - (absZ / 0.11) * 0.14) : 1.0;
      z = z * widthScale * medialPinch * verticalTaper;
      y = y * (0.96 + 0.04 * vampSlope);
    } else {
      // Midsole/outsole slight outward athletic flare near bottom edge
      const bottomFlare = y < 0.08 ? 1.04 : 0.98;
      z = z * widthScale * medialPinch * bottomFlare;
    }

    // Subtle anatomical heel curve & forefoot toe-spring rocker
    if (tX > 0.82) {
      const u = (tX - 0.82) / 0.18;
      y += 0.015 * u * u;
    }

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function buildSneakerGeometries(variant: 'runner' | 'high' | 'minimal') {
  const collarH = variant === 'high' ? 0.41 : variant === 'minimal' ? 0.25 : 0.285;
  const tongueH = variant === 'high' ? 0.44 : variant === 'minimal' ? 0.275 : 0.315;

  // 1. Dark Rubber Lugged Outsole (bottom tread + toe bumper lip)
  const outsoleShape = new THREE.Shape();
  outsoleShape.moveTo(-0.36, 0.008);
  outsoleShape.bezierCurveTo(-0.37, 0.032, -0.32, 0.046, -0.18, 0.042);
  outsoleShape.bezierCurveTo(0.02, 0.036, 0.22, 0.034, 0.39, 0.064);
  outsoleShape.bezierCurveTo(0.415, 0.068, 0.422, 0.042, 0.395, 0.026);
  outsoleShape.bezierCurveTo(0.28, 0.004, 0.12, 0.002, -0.02, 0.012);
  outsoleShape.bezierCurveTo(-0.16, 0.018, -0.28, -0.002, -0.36, 0.008);

  const outsoleGeo = deformShoeLast(
    new THREE.ExtrudeGeometry(outsoleShape, {
      depth: 0.165,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.018,
      bevelSegments: 5,
      curveSegments: 24
    }).translate(0, 0, -0.0825),
    false,
    collarH
  );

  // 2. Sculpted Dual-Density EVA / Cupsole Midsole
  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.365, 0.036);
  soleShape.bezierCurveTo(-0.38, 0.09, -0.34, 0.14, -0.23, 0.138);
  soleShape.bezierCurveTo(-0.06, 0.134, 0.15, 0.112, 0.365, 0.118);
  soleShape.bezierCurveTo(0.405, 0.118, 0.418, 0.088, 0.392, 0.056);
  soleShape.bezierCurveTo(0.30, 0.028, 0.14, 0.026, -0.02, 0.034);
  soleShape.bezierCurveTo(-0.16, 0.04, -0.28, 0.024, -0.365, 0.036);

  const midsoleGeo = deformShoeLast(
    new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.155,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.024,
      bevelSegments: 8,
      curveSegments: 28
    }).translate(0, 0, -0.0775),
    false,
    collarH
  );

  // 3. Anatomically Lasted Main Upper
  const upperShape = new THREE.Shape();
  upperShape.moveTo(-0.315, 0.112);
  upperShape.bezierCurveTo(-0.345, 0.19, -0.315, collarH * 0.84, -0.262, collarH);
  // Concave ergonomic ankle scoop
  upperShape.bezierCurveTo(-0.19, collarH - 0.062, -0.11, collarH - 0.052, -0.045, tongueH - 0.02);
  // Instep slope down to refined low-profile toe box
  upperShape.bezierCurveTo(0.05, tongueH - 0.065, 0.15, 0.215, 0.265, 0.184);
  upperShape.bezierCurveTo(0.355, 0.162, 0.388, 0.128, 0.368, 0.098);
  upperShape.bezierCurveTo(0.16, 0.095, -0.12, 0.102, -0.315, 0.112);

  const upperGeo = deformShoeLast(
    new THREE.ExtrudeGeometry(upperShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.044,
      bevelSize: 0.03,
      bevelSegments: 10,
      curveSegments: 30
    }).translate(0, 0, -0.06),
    true,
    collarH
  );

  // 4. Layered Suede Heel Counter & Quarter Panel Overlay (replaces flat metallic stripe)
  const heelShape = new THREE.Shape();
  heelShape.moveTo(-0.325, 0.108);
  heelShape.bezierCurveTo(-0.348, 0.17, -0.328, 0.235, -0.265, 0.242);
  heelShape.bezierCurveTo(-0.185, 0.235, -0.145, 0.175, -0.11, 0.108);
  heelShape.closePath();

  const heelCounterGeo = deformShoeLast(
    new THREE.ExtrudeGeometry(heelShape, {
      depth: 0.132,
      bevelEnabled: true,
      bevelThickness: 0.042,
      bevelSize: 0.012,
      bevelSegments: 5,
      curveSegments: 20
    }).translate(0, 0, -0.066),
    true,
    collarH
  );

  // 5. Forefoot Suede Mudguard / Toe Cap Overlay
  const mudguardShape = new THREE.Shape();
  mudguardShape.moveTo(0.145, 0.10);
  mudguardShape.bezierCurveTo(0.20, 0.155, 0.30, 0.158, 0.372, 0.126);
  mudguardShape.bezierCurveTo(0.385, 0.112, 0.376, 0.096, 0.355, 0.095);
  mudguardShape.bezierCurveTo(0.28, 0.094, 0.20, 0.096, 0.145, 0.10);

  const mudguardGeo = deformShoeLast(
    new THREE.ExtrudeGeometry(mudguardShape, {
      depth: 0.128,
      bevelEnabled: true,
      bevelThickness: 0.042,
      bevelSize: 0.01,
      bevelSegments: 5,
      curveSegments: 20
    }).translate(0, 0, -0.064),
    true,
    collarH
  );

  // 6. Sculpted Padded Tongue rising softly above the eyestay
  const tongueCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.19, 0.195, 0),
    new THREE.Vector3(0.08, 0.248, 0),
    new THREE.Vector3(-0.02, tongueH - 0.015, 0),
    new THREE.Vector3(-0.055, tongueH + 0.018, 0)
  ]);
  const tongueGeo = new THREE.TubeGeometry(tongueCurve, 20, 0.036, 12, false);
  tongueGeo.scale(1.0, 0.72, 1.48);

  // 7. Crisscross Waxed Tubular Laces + Eyelet Positions
  const eyeletPairs: Array<{ x: number; y: number; z: number }> = [];
  const laceGeos: THREE.BufferGeometry[] = [];
  const numRows = variant === 'high' ? 6 : 5;
  for (let i = 0; i < numRows; i++) {
    const t = i / (numRows - 1);
    const x = THREE.MathUtils.lerp(0.175, variant === 'high' ? -0.07 : -0.01, t);
    const y = THREE.MathUtils.lerp(0.206, variant === 'high' ? 0.375 : 0.295, t);
    const zSpan = THREE.MathUtils.lerp(0.064, 0.052, t);
    eyeletPairs.push({ x, y, z: zSpan });

    // Cross lace A (left -> right-up)
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x + 0.012, y - 0.008, -zSpan),
      new THREE.Vector3(x, y + 0.018, 0),
      new THREE.Vector3(x - 0.012, y + 0.004, zSpan)
    ]);
    laceGeos.push(new THREE.TubeGeometry(c1, 14, 0.0068, 8, false));

    // Cross lace B (right -> left-up)
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x + 0.012, y - 0.008, zSpan),
      new THREE.Vector3(x - 0.002, y + 0.021, 0),
      new THREE.Vector3(x - 0.012, y + 0.004, -zSpan)
    ]);
    laceGeos.push(new THREE.TubeGeometry(c2, 14, 0.0068, 8, false));
  }

  // 8. Rear Grosgrain Ribbon Heel Pull Loop
  const heelLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.275, collarH - 0.032, 0),
    new THREE.Vector3(-0.325, collarH + 0.028, 0),
    new THREE.Vector3(-0.26, collarH + 0.012, 0)
  ]);
  const heelLoopGeo = new THREE.TubeGeometry(heelLoopCurve, 12, 0.0085, 8, false);

  return {
    outsoleGeo,
    midsoleGeo,
    upperGeo,
    heelCounterGeo,
    mudguardGeo,
    tongueGeo,
    laceGeos,
    eyeletPairs,
    heelLoopGeo,
    collarH,
    tongueH
  };
}

function buildHeadphoneGeometries() {
  // Spring-steel arched headband outer core
  const bandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.205, -0.015, 0),
    new THREE.Vector3(-0.198, 0.145, 0),
    new THREE.Vector3(-0.115, 0.248, 0),
    new THREE.Vector3(0, 0.278, 0),
    new THREE.Vector3(0.115, 0.248, 0),
    new THREE.Vector3(0.198, 0.145, 0),
    new THREE.Vector3(0.205, -0.015, 0)
  ]);
  const headbandGeo = new THREE.TubeGeometry(bandCurve, 48, 0.021, 16, false);

  // Soft stitched lambskin inner headband cushion pad
  const padCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.145, 0.192, 0),
    new THREE.Vector3(-0.08, 0.242, 0),
    new THREE.Vector3(0, 0.258, 0),
    new THREE.Vector3(0.08, 0.242, 0),
    new THREE.Vector3(0.145, 0.192, 0)
  ]);
  const headPadGeo = new THREE.TubeGeometry(padCurve, 32, 0.023, 14, false);

  // Machined aluminum CNC earcup shell with subtle stepped bevel
  const cupPts = [
    new THREE.Vector2(0.0, 0.048),
    new THREE.Vector2(0.058, 0.046),
    new THREE.Vector2(0.074, 0.042),
    new THREE.Vector2(0.095, 0.022),
    new THREE.Vector2(0.105, 0.004),
    new THREE.Vector2(0.106, -0.02),
    new THREE.Vector2(0.092, -0.026)
  ];
  const earcupGeo = new THREE.LatheGeometry(cupPts, 40);

  // Curved gimbal yoke arm connecting headband slider to earcup pivot
  const makeYoke = (side: number) => {
    const yokeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.204, 0.01, 0),
      new THREE.Vector3(side * 0.228, -0.02, 0.05),
      new THREE.Vector3(side * 0.215, -0.055, 0.088)
    ]);
    return new THREE.TubeGeometry(yokeCurve, 16, 0.0075, 10, false);
  };

  // Sculpted brushed-brass S-curve studio stand
  const standNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.032, -0.02),
    new THREE.Vector3(0, 0.22, -0.075),
    new THREE.Vector3(0, 0.46, -0.052),
    new THREE.Vector3(0, 0.655, 0.0)
  ]);
  const standNeckGeo = new THREE.TubeGeometry(standNeckCurve, 28, 0.013, 12, false);

  const basePts = [
    new THREE.Vector2(0.0, 0.032),
    new THREE.Vector2(0.115, 0.03),
    new THREE.Vector2(0.165, 0.018),
    new THREE.Vector2(0.19, 0.0),
    new THREE.Vector2(0.0, 0.0)
  ];
  const standBaseGeo = new THREE.LatheGeometry(basePts, 40);

  return {
    headbandGeo,
    headPadGeo,
    earcupGeo,
    yokeFrontL: makeYoke(-1),
    yokeFrontR: makeYoke(1),
    standNeckGeo,
    standBaseGeo
  };
}

function buildSpeakerGeometries() {
  // Continuous Bang & Olufsen-inspired hyperbolic wool-wrapped acoustic column
  const bodyPts = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(0.242, 0.042),
    new THREE.Vector2(0.246, 0.075),
    new THREE.Vector2(0.212, 0.16),
    new THREE.Vector2(0.178, 0.35),
    new THREE.Vector2(0.168, 0.515),
    new THREE.Vector2(0.188, 0.605),
    new THREE.Vector2(0.145, 0.618),
    new THREE.Vector2(0.0, 0.612)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 56);

  // Machined knurled metal pedestal plinth
  const plinthPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.248, 0.0),
    new THREE.Vector2(0.252, 0.012),
    new THREE.Vector2(0.246, 0.046),
    new THREE.Vector2(0.22, 0.048),
    new THREE.Vector2(0.0, 0.048)
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPts, 48);

  // Solid-brass suspended omnidirectional acoustic waveguide reflector
  const lensPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.022),
    new THREE.Vector2(0.095, 0.075),
    new THREE.Vector2(0.158, 0.122),
    new THREE.Vector2(0.174, 0.138),
    new THREE.Vector2(0.145, 0.155),
    new THREE.Vector2(0.0, 0.162)
  ];
  const lensGeo = new THREE.LatheGeometry(lensPts, 48);

  return { bodyGeo, plinthGeo, lensGeo };
}

function buildCameraGeometries() {
  // Leica M11 rounded stadium silhouette (zero rectangular bricks)
  const w = 0.24;
  const r = 0.086;
  const bodyShape = new THREE.Shape();
  bodyShape.absarc(-w, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  bodyShape.absarc(w, 0, r, -Math.PI / 2, Math.PI / 2, false);
  bodyShape.closePath();

  // Vulcanite leatherette center chassis
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.215,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 28
  });
  bodyGeo.rotateX(Math.PI / 2);
  bodyGeo.translate(0, 0.115, 0);

  // Machined solid-brass top deck plate
  const topPlateGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.062,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.009,
    bevelSegments: 5,
    curveSegments: 28
  });
  topPlateGeo.rotateX(Math.PI / 2);
  topPlateGeo.translate(0, 0.185, 0);

  // Machined bottom baseplate
  const bottomPlateGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 4,
    curveSegments: 28
  });
  bottomPlateGeo.rotateX(Math.PI / 2);
  bottomPlateGeo.translate(0, -0.102, 0);

  // Precision stepped APO-35mm f/1.4 cinema lens barrel
  const barrelPts = [
    new THREE.Vector2(0.128, 0.0),
    new THREE.Vector2(0.13, 0.022),
    new THREE.Vector2(0.12, 0.032),
    new THREE.Vector2(0.12, 0.095),
    new THREE.Vector2(0.126, 0.108),
    new THREE.Vector2(0.126, 0.148),
    new THREE.Vector2(0.114, 0.16),
    new THREE.Vector2(0.118, 0.212),
    new THREE.Vector2(0.106, 0.216),
    new THREE.Vector2(0.104, 0.186)
  ];
  const lensBarrelGeo = new THREE.LatheGeometry(barrelPts, 48);

  return { bodyGeo, topPlateGeo, bottomPlateGeo, lensBarrelGeo };
}

function buildSunglassesGeometries() {
  // Sculpted Sabae navigator lens contour
  const lensShape = new THREE.Shape();
  lensShape.moveTo(-0.096, 0.052);
  lensShape.bezierCurveTo(-0.03, 0.074, 0.052, 0.074, 0.104, 0.045);
  lensShape.bezierCurveTo(0.12, -0.01, 0.092, -0.078, 0.024, -0.084);
  lensShape.bezierCurveTo(-0.046, -0.086, -0.10, -0.048, -0.108, 0.008);
  lensShape.bezierCurveTo(-0.11, 0.032, -0.105, 0.045, -0.096, 0.052);

  const lensGeo = new THREE.ExtrudeGeometry(lensShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 3,
    curveSegments: 28
  });

  // Delicate outer titanium eyewire rim tracing the exact lens perimeter
  const rimPoints2D = lensShape.getSpacedPoints(44);
  const rimCurve3D = new THREE.CatmullRomCurve3(
    rimPoints2D.map((p) => new THREE.Vector3(p.x, p.y, 0.003)),
    true
  );
  const eyewireGeo = new THREE.TubeGeometry(rimCurve3D, 56, 0.0052, 10, true);

  // Sculpted double brow bar & arched nose bridge
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.045, 0.032, 0.004),
    new THREE.Vector3(0, 0.048, 0.014),
    new THREE.Vector3(0.045, 0.032, 0.004)
  ]);
  const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 18, 0.0052, 8, false);

  const browCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.078, 0.068, 0.005),
    new THREE.Vector3(0, 0.076, 0.014),
    new THREE.Vector3(0.078, 0.068, 0.005)
  ]);
  const browGeo = new THREE.TubeGeometry(browCurve, 20, 0.0045, 8, false);

  // Curved titanium temples + contoured tortoiseshell/matte ear tips
  const makeTemple = (side: number) => {
    const metalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.246, 0.036, 0.004),
      new THREE.Vector3(side * 0.256, 0.036, -0.14),
      new THREE.Vector3(side * 0.25, 0.033, -0.265)
    ]);
    const tipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.25, 0.033, -0.26),
      new THREE.Vector3(side * 0.242, 0.012, -0.335),
      new THREE.Vector3(side * 0.232, -0.052, -0.395)
    ]);
    return {
      metal: new THREE.TubeGeometry(metalCurve, 18, 0.0052, 8, false),
      tip: new THREE.TubeGeometry(tipCurve, 16, 0.0082, 10, false)
    };
  };

  const left = makeTemple(-1);
  const right = makeTemple(1);

  return {
    lensGeo,
    eyewireGeo,
    bridgeGeo,
    browGeo,
    leftMetalGeo: left.metal,
    leftTipGeo: left.tip,
    rightMetalGeo: right.metal,
    rightTipGeo: right.tip
  };
}

function buildFragranceGeometries() {
  // 1. Heavy French Crystal Apothecary Flacon (thick glass punt base + refined shoulder)
  const facetedPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.125, 0.0),
    new THREE.Vector2(0.148, 0.025),
    new THREE.Vector2(0.156, 0.075),
    new THREE.Vector2(0.156, 0.345),
    new THREE.Vector2(0.138, 0.392),
    new THREE.Vector2(0.082, 0.422),
    new THREE.Vector2(0.044, 0.438),
    new THREE.Vector2(0.044, 0.468)
  ];
  const glassBottleGeo = new THREE.LatheGeometry(facetedPts, 44);

  // Inner perfume oil meniscus sitting ABOVE the thick 5.5cm solid glass punt base
  const liquidPts = [
    new THREE.Vector2(0.0, 0.058),
    new THREE.Vector2(0.126, 0.062),
    new THREE.Vector2(0.134, 0.088),
    new THREE.Vector2(0.134, 0.342),
    new THREE.Vector2(0.122, 0.352),
    new THREE.Vector2(0.0, 0.35)
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidPts, 36);

  // Curved clear glass atomizer dip-tube inside the liquid
  const dipTubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.46, 0),
    new THREE.Vector3(0.008, 0.28, 0.005),
    new THREE.Vector3(0.045, 0.14, 0.015),
    new THREE.Vector3(0.095, 0.068, 0.02)
  ]);
  const dipTubeGeo = new THREE.TubeGeometry(dipTubeCurve, 22, 0.0042, 8, false);

  // 2. Sculpted Bell / Cylindrical Flacon
  const bellPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.138, 0.0),
    new THREE.Vector2(0.148, 0.03),
    new THREE.Vector2(0.148, 0.32),
    new THREE.Vector2(0.125, 0.382),
    new THREE.Vector2(0.052, 0.425),
    new THREE.Vector2(0.046, 0.462)
  ];
  const bellBottleGeo = new THREE.LatheGeometry(bellPts, 44);

  // 3. Hand-Thrown Ceramic Stoneware Diffuser Amphora
  const vasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.128, 0.0),
    new THREE.Vector2(0.184, 0.14),
    new THREE.Vector2(0.19, 0.28),
    new THREE.Vector2(0.155, 0.405),
    new THREE.Vector2(0.082, 0.482),
    new THREE.Vector2(0.072, 0.542),
    new THREE.Vector2(0.056, 0.542),
    new THREE.Vector2(0.052, 0.45)
  ];
  const vaseGeo = new THREE.LatheGeometry(vasePts, 48);

  // Organic arching untreated rattan reeds (6 reeds with gentle organic bend)
  const reedGeos = [
    [-0.085, 0.87, 0.06],
    [0.092, 0.91, -0.04],
    [0.015, 0.85, -0.095],
    [-0.048, 0.89, -0.052],
    [0.065, 0.83, 0.078],
    [-0.012, 0.93, 0.025]
  ].map(([tx, ty, tz]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(tx * 0.38, 0.65, tz * 0.38),
      new THREE.Vector3(tx, ty, tz)
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.0048, 6, false);
  });

  // Curved front cotton label arc (wraps cleanly around the front +Z face of bottle)
  const labelArcFaceted = new THREE.CylinderGeometry(
    0.1585,
    0.1585,
    0.185,
    24,
    1,
    true,
    -0.62,
    1.24
  );
  const labelArcBell = new THREE.CylinderGeometry(
    0.1505,
    0.1505,
    0.18,
    24,
    1,
    true,
    -0.64,
    1.28
  );

  return {
    glassBottleGeo,
    liquidGeo,
    dipTubeGeo,
    bellBottleGeo,
    vaseGeo,
    reedGeos,
    labelArcFaceted,
    labelArcBell
  };
}

function buildWatchStandGeo() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.125, 0.028),
    new THREE.Vector2(0.036, 0.048),
    new THREE.Vector2(0.024, 0.175),
    new THREE.Vector2(0.062, 0.205)
  ];
  return new THREE.LatheGeometry(pts, 36);
}

// ============================================================================
// PHOTOREALISTIC 3D PRODUCT COMPONENTS
// ============================================================================

const SneakerSculpture: React.FC<{
  variant: 'runner' | 'high' | 'minimal';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const geo = useMemo(() => buildSneakerGeometries(variant), [variant]);
  const knitPBR = useMemo(() => productMaterials.getKnitMeshPBR(7, 4), []);
  const suedePBR = useMemo(() => productMaterials.getLeatherGrainPBR(5, 4, false), []);
  const calfPBR = useMemo(() => productMaterials.getLeatherGrainPBR(6, 5, true), []);
  const rubberPBR = useMemo(() => productMaterials.getLeatherGrainPBR(8, 3, true), []);

  const isMinimal = variant === 'minimal';
  const isHigh = variant === 'high';
  const upperTex = isHigh ? calfPBR : knitPBR;

  return (
    <group position={[0, 0.02, 0]}>
      {/* Dark High-Traction Rubber Waffle Outsole */}
      <mesh geometry={geo.outsoleGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1D1B1A"
          map={rubberPBR.map}
          normalMap={rubberPBR.normalMap}
          normalScale={NS_RUBBER}
          roughnessMap={rubberPBR.roughnessMap}
          roughness={0.88}
        />
      </mesh>

      {/* Molded Dual-Density Matte EVA Midsole */}
      <mesh geometry={geo.midsoleGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={colorway.secondary}
          map={rubberPBR.map}
          normalMap={rubberPBR.normalMap}
          normalScale={NS_RUBBER}
          roughness={0.72}
          metalness={0.02}
        />
      </mesh>

      {/* Anatomically Lasted Knit / Full-Grain Calfskin Upper */}
      <mesh geometry={geo.upperGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={colorway.primary}
          map={upperTex.map}
          normalMap={upperTex.normalMap}
          normalScale={isHigh ? NS_LEATHER : NS_KNIT}
          roughnessMap={upperTex.roughnessMap}
          roughness={isHigh ? 0.56 : 0.88}
          metalness={0.02}
          clearcoat={isHigh ? 0.14 : 0.0}
          sheen={isHigh ? 0.12 : 0.45}
          sheenRoughness={0.75}
        />
      </mesh>

      {/* Layered Italian Suede Heel Counter Stabilizer */}
      <mesh geometry={geo.heelCounterGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={isHigh ? colorway.primary : colorway.secondary}
          map={suedePBR.map}
          normalMap={suedePBR.normalMap}
          normalScale={NS_SUEDE}
          roughnessMap={suedePBR.roughnessMap}
          roughness={0.92}
          sheen={0.55}
          sheenRoughness={0.82}
        />
      </mesh>

      {/* Forefoot Suede Mudguard / Toe Cap Overlay */}
      {!isMinimal && (
        <mesh geometry={geo.mudguardGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={colorway.primary}
            map={suedePBR.map}
            normalMap={suedePBR.normalMap}
            normalScale={NS_SUEDE}
            roughnessMap={suedePBR.roughnessMap}
            roughness={0.9}
            sheen={0.45}
            sheenRoughness={0.8}
          />
        </mesh>
      )}

      {/* Hollow Dark Interior Sock-Liner Collar Cavity (Realistic open ankle interior) */}
      <group position={[-0.155, geo.collarH - 0.028, 0]} rotation={[0, 0, -0.12]}>
        {/* Dark shadow interior cavity */}
        <mesh scale={[1.45, 0.55, 0.82]}>
          <cylinderGeometry args={[0.068, 0.058, 0.08, 24]} />
          <meshStandardMaterial color="#141312" roughness={0.96} />
        </mesh>
        {/* Padded rolled leather/knit collar piping */}
        <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.46, 0.86, 0.85]}>
          <torusGeometry args={[0.068, 0.015, 14, 28]} />
          <meshStandardMaterial
            color={colorway.primary}
            map={suedePBR.map}
            normalMap={suedePBR.normalMap}
            normalScale={NS_LEATHER}
            roughness={0.78}
          />
        </mesh>
      </group>

      {/* Padded Sculpted Tongue */}
      <mesh geometry={geo.tongueGeo} castShadow>
        <meshStandardMaterial
          color={colorway.primary}
          map={upperTex.map}
          normalMap={upperTex.normalMap}
          normalScale={NS_LEATHER}
          roughness={0.84}
        />
      </mesh>

      {/* Subtle Stitched Brass / Leather Tongue Emblem */}
      <mesh position={[-0.048, geo.tongueH + 0.014, 0]} rotation={[0, 0, 0.45]}>
        <boxGeometry args={[0.026, 0.008, 0.042]} />
        <meshStandardMaterial color={colorway.accent} metalness={0.68} roughness={0.34} />
      </mesh>

      {/* Crisscross Waxed Cotton Laces & Machined Metallic Lace Eyelets */}
      {!isMinimal && (
        <>
          {geo.laceGeos.map((lGeo, idx) => (
            <mesh key={`lace-${idx}`} geometry={lGeo} castShadow>
              <meshStandardMaterial
                color={isHigh ? colorway.secondary : '#EDE8DF'}
                roughness={0.82}
              />
            </mesh>
          ))}
          {geo.eyeletPairs.map((ep, idx) => (
            <React.Fragment key={`eyelet-${idx}`}>
              {[-1, 1].map((side) => (
                <mesh
                  key={`eye-${idx}-${side}`}
                  position={[ep.x, ep.y, side * ep.z]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <torusGeometry args={[0.0075, 0.0022, 8, 16]} />
                  <meshStandardMaterial color={colorway.accent} metalness={0.88} roughness={0.24} />
                </mesh>
              ))}
            </React.Fragment>
          ))}
        </>
      )}

      {/* Subtle Side Brass Heel Rivet & Rear Grosgrain Pull Tab */}
      {[-1, 1].map((side) => (
        <mesh
          key={`rivet-${side}`}
          position={[-0.22, 0.165, side * 0.084]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.008, 0.008, 0.005, 16]} />
          <meshStandardMaterial color={colorway.accent} metalness={0.9} roughness={0.22} />
        </mesh>
      ))}
      <mesh geometry={geo.heelLoopGeo}>
        <meshStandardMaterial color={colorway.accent} roughness={0.74} />
      </mesh>
    </group>
  );
};

const HeadphonesSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildHeadphoneGeometries(), []);
  const lambskinPBR = useMemo(() => productMaterials.getLeatherGrainPBR(5, 3, true), []);
  const knurlPBR = useMemo(() => productMaterials.getKnurledMetalPBR(14, 2), []);
  const metal = colorway.metalness ?? 0.9;
  const rough = colorway.roughness ?? 0.22;

  return (
    <group>
      {/* Weighted Anodized Aluminum & Brushed Brass Studio Stand */}
      <mesh geometry={geo.standBaseGeo} castShadow receiveShadow>
        <meshPhysicalMaterial color="#18191D" metalness={0.78} roughness={0.28} clearcoat={0.25} />
      </mesh>
      <mesh geometry={geo.standNeckGeo} castShadow>
        <meshStandardMaterial color="#B8965A" metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Studio Reference Over-Ear Headphone Assembly */}
      <group position={[0, 0.37, 0.02]}>
        {/* Bead-Blasted Anodized Outer Headband */}
        <mesh geometry={geo.headbandGeo} castShadow>
          <meshPhysicalMaterial
            color={colorway.primary}
            metalness={metal}
            roughness={rough}
            clearcoat={0.35}
          />
        </mesh>

        {/* Hand-Stitched Padded Lambskin Inner Headband Cushion */}
        <mesh geometry={geo.headPadGeo} castShadow>
          <meshStandardMaterial
            color={colorway.secondary}
            map={lambskinPBR.map}
            normalMap={lambskinPBR.normalMap}
            normalScale={NS_LEATHER}
            roughnessMap={lambskinPBR.roughnessMap}
            roughness={0.68}
          />
        </mesh>

        {/* Machined Extension Sliders & Gimbal Yokes */}
        {[-1, 1].map((side) => (
          <group key={`slider-${side}`}>
            <mesh position={[side * 0.203, 0.02, 0]} rotation={[0, 0, -side * 0.06]}>
              <cylinderGeometry args={[0.015, 0.015, 0.055, 20]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh geometry={side < 0 ? geo.yokeFrontL : geo.yokeFrontR} castShadow>
              <meshStandardMaterial color={colorway.primary} metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh
              geometry={side < 0 ? geo.yokeFrontL : geo.yokeFrontR}
              scale={[1, 1, -1]}
              castShadow
            >
              <meshStandardMaterial color={colorway.primary} metalness={0.92} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Left & Right CNC Machined Earcups + Memory-Foam Lambskin Pads */}
        {[-1, 1].map((side) => (
          <group
            key={`cup-${side}`}
            position={[side * 0.205, -0.055, 0]}
            rotation={[0, 0, side * 0.14]}
          >
            {/* CNC Aluminum Earcup Shell */}
            <mesh
              geometry={geo.earcupGeo}
              rotation={[0, 0, -side * (Math.PI / 2)]}
              scale={[1.22, 1.0, 0.96]}
              castShadow
            >
              <meshPhysicalMaterial
                color={colorway.primary}
                metalness={metal}
                roughness={rough}
                clearcoat={0.4}
              />
            </mesh>
            {/* Diamond-Knurled Precision Acoustic Bezel Ring */}
            <mesh
              position={[side * 0.038, 0, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[0.96, 1.2, 1]}
            >
              <torusGeometry args={[0.074, 0.0065, 14, 40]} />
              <meshStandardMaterial
                color={colorway.accent}
                normalMap={knurlPBR.normalMap}
                normalScale={NS_KNURL}
                metalness={0.94}
                roughness={0.2}
              />
            </mesh>
            {/* Knurled Rotary Volume Crown on Right Cup */}
            {side === 1 && (
              <mesh position={[0.015, -0.088, -0.055]} rotation={[0.45, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.014, 0.014, 0.014, 24]} />
                <meshStandardMaterial
                  color={colorway.accent}
                  normalMap={knurlPBR.normalMap}
                  normalScale={NS_KNURL}
                  metalness={0.95}
                  roughness={0.18}
                />
              </mesh>
            )}
            {/* Inner Dark Acoustic Driver Cloth Grille */}
            <mesh position={[-side * 0.014, 0, 0]} rotation={[0, side * (Math.PI / 2), 0]} scale={[0.92, 1.16, 1]}>
              <circleGeometry args={[0.082, 32]} />
              <meshStandardMaterial color="#151414" roughness={0.95} />
            </mesh>
            {/* Plump Lambskin Memory-Foam Ear Cushion */}
            <mesh
              position={[-side * 0.025, 0, 0]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[0.96, 1.22, 1]}
              castShadow
            >
              <torusGeometry args={[0.086, 0.031, 20, 40]} />
              <meshStandardMaterial
                color={colorway.secondary}
                map={lambskinPBR.map}
                normalMap={lambskinPBR.normalMap}
                normalScale={NS_LEATHER}
                roughnessMap={lambskinPBR.roughnessMap}
                roughness={0.62}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

const SpeakerSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildSpeakerGeometries(), []);
  const woolPBR = useMemo(() => productMaterials.getAcousticWoolPBR(10, 6), []);
  const knurlPBR = useMemo(() => productMaterials.getKnurledMetalPBR(16, 2), []);

  return (
    <group>
      {/* Heavy Machined Knurled Brass / Aluminum Base Plinth */}
      <mesh geometry={geo.plinthGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={colorway.secondary}
          normalMap={knurlPBR.normalMap}
          normalScale={NS_KNURL}
          metalness={0.9}
          roughness={0.24}
        />
      </mesh>

      {/* Kvadrat Woven Acoustic Wool Hyperbolic Body */}
      <mesh geometry={geo.bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={colorway.primary}
          map={woolPBR.map}
          normalMap={woolPBR.normalMap}
          normalScale={NS_WOOL}
          roughnessMap={woolPBR.roughnessMap}
          roughness={0.92}
          metalness={0.04}
          sheen={0.55}
          sheenRoughness={0.85}
        />
      </mesh>

      {/* Recessed Subtle Warm Indirect Status Filament (Architectural, non-neon) */}
      <mesh position={[0, 0.046, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.243, 0.0035, 10, 48]} />
        <meshStandardMaterial
          color="#FFF7E0"
          emissive={colorway.accent}
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Recessed Dark Woofer Chamber Throat at Crown */}
      <mesh position={[0, 0.614, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.146, 36]} />
        <meshStandardMaterial color="#101113" roughness={0.9} />
      </mesh>

      {/* Suspended Turned Solid-Brass Acoustic Tweeter Cone */}
      <mesh geometry={geo.lensGeo} position={[0, 0.56, 0]} castShadow>
        <meshPhysicalMaterial
          color={colorway.secondary}
          metalness={0.95}
          roughness={0.16}
          clearcoat={0.45}
        />
      </mesh>

      {/* Three Precision Turned Brass Support Struts */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
        <mesh key={`strut-${i}`} position={[Math.cos(ang) * 0.145, 0.65, Math.sin(ang) * 0.145]}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.145, 10]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.95} roughness={0.16} />
        </mesh>
      ))}
    </group>
  );
};

const CameraSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildCameraGeometries(), []);
  const gripPBR = useMemo(() => productMaterials.getLeatherGrainPBR(7, 4, true), []);
  const knurlPBR = useMemo(() => productMaterials.getKnurledMetalPBR(16, 2), []);
  const lensRingTex = useMemo(() => productMaterials.getLensRingTexture(), []);

  return (
    <group position={[0, 0.135, 0]}>
      {/* Pebble Vulcanite Leatherette-Wrapped Magnesium Chassis */}
      <mesh geometry={geo.bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={colorway.secondary}
          map={gripPBR.map}
          normalMap={gripPBR.normalMap}
          normalScale={NS_LEATHER}
          roughnessMap={gripPBR.roughnessMap}
          roughness={0.68}
          metalness={0.08}
        />
      </mesh>

      {/* Solid Machined Brass Top Plate & Bottom Baseplate */}
      <mesh geometry={geo.topPlateGeo} castShadow>
        <meshPhysicalMaterial
          color={colorway.primary}
          metalness={colorway.metalness ?? 0.92}
          roughness={colorway.roughness ?? 0.2}
          clearcoat={0.35}
        />
      </mesh>
      <mesh geometry={geo.bottomPlateGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={colorway.primary}
          metalness={colorway.metalness ?? 0.92}
          roughness={colorway.roughness ?? 0.22}
        />
      </mesh>

      {/* Rectangular Optical Rangefinder Viewfinder & Frameline Illumination Windows */}
      <group position={[0.135, 0.15, 0.095]}>
        <mesh>
          <boxGeometry args={[0.072, 0.044, 0.012]} />
          <meshStandardMaterial color="#101216" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.007]}>
          <planeGeometry args={[0.062, 0.034]} />
          <meshPhysicalMaterial
            color="#263B59"
            metalness={0.25}
            roughness={0.04}
            clearcoat={1.0}
          />
        </mesh>
      </group>
      <group position={[0.042, 0.15, 0.095]}>
        <mesh>
          <boxGeometry args={[0.042, 0.036, 0.01]} />
          <meshStandardMaterial color="#101216" metalness={0.8} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.006]}>
          <planeGeometry args={[0.034, 0.028]} />
          <meshPhysicalMaterial color="#8A96A8" roughness={0.18} clearcoat={0.8} />
        </mesh>
      </group>

      {/* Stepped APO-35mm f/1.4 Aspherical Cinema Lens Assembly */}
      <group position={[-0.025, 0.005, 0.088]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh geometry={geo.lensBarrelGeo} castShadow>
          <meshPhysicalMaterial color="#16181D" metalness={0.82} roughness={0.26} clearcoat={0.28} />
        </mesh>

        {/* Knurled Metallic Focus Ring */}
        <mesh position={[0, 0.068, 0]}>
          <cylinderGeometry args={[0.123, 0.123, 0.048, 44]} />
          <meshStandardMaterial
            color="#1C1E24"
            normalMap={knurlPBR.normalMap}
            normalScale={NS_KNURL}
            metalness={0.86}
            roughness={0.28}
          />
        </mesh>

        {/* Knurled Brass Aperture Ring */}
        <mesh position={[0, 0.132, 0]}>
          <cylinderGeometry args={[0.1275, 0.1275, 0.028, 44]} />
          <meshStandardMaterial
            color="#C9A258"
            normalMap={knurlPBR.normalMap}
            normalScale={NS_KNURL}
            metalness={0.94}
            roughness={0.18}
          />
        </mesh>

        {/* Engraved Front Lens Bezel Ring ('APO-M 1:1.4 / 35 ASPH. • E46 • GERMANY') with Hollow Optical Aperture */}
        <mesh position={[0, 0.196, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.064, 0.105, 48]} />
          <meshStandardMaterial map={lensRingTex} roughness={0.42} metalness={0.35} />
        </mesh>

        {/* Deep Dark Aperture Chamber + Multi-Coated Emerald/Violet Aspherical Glass Elements */}
        <mesh position={[0, 0.152, 0]}>
          <cylinderGeometry args={[0.065, 0.048, 0.08, 32]} />
          <meshStandardMaterial color="#050608" roughness={0.92} />
        </mesh>
        {/* Inner optical element (deep emerald coating glint) */}
        <mesh position={[0, 0.136, 0]}>
          <sphereGeometry args={[0.056, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <meshPhysicalMaterial
            color="#0F3D3E"
            metalness={0.22}
            roughness={0.02}
            clearcoat={1.0}
            reflectivity={1.0}
          />
        </mesh>
        {/* Front curved sapphire/fluorite coated glass element */}
        <mesh position={[0, 0.145, 0]}>
          <sphereGeometry args={[0.071, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
          <meshPhysicalMaterial
            color="#1E2F5C"
            transparent
            opacity={0.48}
            roughness={0.015}
            metalness={0.12}
            clearcoat={1.0}
            ior={1.62}
            reflectivity={1.0}
          />
        </mesh>
      </group>

      {/* Red / Brass Brand Medallion & Knurled Top Control Dials + Hot Shoe */}
      <mesh position={[0.185, 0.052, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.008, 24]} />
        <meshStandardMaterial color={colorway.accent} roughness={0.22} metalness={0.35} />
      </mesh>
      {/* Knurled Shutter Speed Dial */}
      <mesh position={[-0.145, 0.212, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.036, 32]} />
        <meshStandardMaterial
          color={colorway.primary}
          normalMap={knurlPBR.normalMap}
          normalScale={NS_KNURL}
          metalness={0.94}
          roughness={0.2}
        />
      </mesh>
      {/* Threaded Brass Shutter Release Button */}
      <mesh position={[-0.225, 0.214, 0.015]}>
        <cylinderGeometry args={[0.022, 0.025, 0.036, 24]} />
        <meshStandardMaterial color="#C8A258" metalness={0.96} roughness={0.16} />
      </mesh>
      {/* Machined Stainless Accessory Hot Shoe */}
      <mesh position={[0.0, 0.198, -0.005]}>
        <boxGeometry args={[0.074, 0.014, 0.068]} />
        <meshStandardMaterial color="#B8BDC5" metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Side Chrome Camera Strap Eyelets */}
      {[-1, 1].map((side) => (
        <mesh key={`strap-lug-${side}`} position={[side * 0.338, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.015, 0.004, 8, 16]} />
          <meshStandardMaterial color="#D4D8DF" metalness={0.96} roughness={0.14} />
        </mesh>
      ))}
    </group>
  );
};

const WatchSculpture: React.FC<{
  variant: 'sport' | 'dress';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const standGeo = useMemo(() => buildWatchStandGeo(), []);
  const isSport = variant === 'sport';

  const dialTex = useMemo(
    () => productMaterials.getWatchDialTexture(colorway.secondary, colorway.accent, !isSport),
    [colorway.secondary, colorway.accent, isSport]
  );
  const leatherPBR = useMemo(() => productMaterials.getLeatherGrainPBR(5, 4, true), []);
  const knurlPBR = useMemo(() => productMaterials.getKnurledMetalPBR(14, 2), []);

  const secondHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (secondHandRef.current) secondHandRef.current.rotation.z = -t * 0.9;
    if (minuteHandRef.current) minuteHandRef.current.rotation.z = -t * 0.025 - 0.65;
  });

  const bezelSegs = isSport ? 8 : 56;

  return (
    <group>
      {/* Turned Matte Obsidian Watch Pedestal Stand */}
      <mesh geometry={standGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#18191D" metalness={0.62} roughness={0.32} />
      </mesh>

      {/* Angled Pebble-Leather Watch Cushion & Mechanical Timepiece */}
      <group position={[0, 0.345, 0.02]} rotation={[-0.46, 0, 0]}>
        {/* Sculpted Tumbled Leather Watch Pillow */}
        <mesh rotation={[0, Math.PI / 2, 0]} scale={[1.0, 0.85, 0.98]} castShadow>
          <sphereGeometry args={[0.172, 32, 24]} />
          <meshStandardMaterial
            color="#241F1B"
            map={leatherPBR.map}
            normalMap={leatherPBR.normalMap}
            normalScale={NS_LEATHER}
            roughnessMap={leatherPBR.roughnessMap}
            roughness={0.78}
          />
        </mesh>

        {/* Articulated Multi-Link Titanium Bracelet OR Hand-Stitched Calfskin Strap */}
        {isSport ? (
          <group>
            {Array.from({ length: 18 }).map((_, i) => {
              const ang = (i / 18) * Math.PI * 2;
              // Leave gap where watch head sits near +Z
              if (Math.cos(ang) > 0.72) return null;
              const y = Math.sin(ang) * 0.168;
              const z = Math.cos(ang) * 0.168;
              return (
                <group key={`link-${i}`} position={[0, y, z]} rotation={[ang, 0, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.125, 0.046, 0.022]} />
                    <meshPhysicalMaterial
                      color={colorway.primary}
                      metalness={0.94}
                      roughness={0.22}
                      clearcoat={0.3}
                    />
                  </mesh>
                  {/* Polished Center Inter-Link */}
                  <mesh position={[0, 0, 0.002]}>
                    <boxGeometry args={[0.044, 0.048, 0.023]} />
                    <meshPhysicalMaterial
                      color={colorway.primary}
                      metalness={0.98}
                      roughness={0.09}
                      clearcoat={0.6}
                    />
                  </mesh>
                </group>
              );
            })}
          </group>
        ) : (
          <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.167, 0.024, 16, 40]} />
            <meshStandardMaterial
              color="#2A1C14"
              map={leatherPBR.map}
              normalMap={leatherPBR.normalMap}
              normalScale={NS_LEATHER}
              roughnessMap={leatherPBR.roughnessMap}
              roughness={0.62}
            />
          </mesh>
        )}

        {/* Contoured Mechanical Watch Case Head */}
        <group position={[0, 0, 0.168]}>
          {/* 4 Tapered Sculpted Watch Lugs integrating strap to case */}
          {[
            [-0.068, 0.155],
            [0.068, 0.155],
            [-0.068, -0.155],
            [0.068, -0.155]
          ].map(([lx, ly], idx) => (
            <mesh
              key={`lug-${idx}`}
              position={[lx, ly, -0.015]}
              rotation={[ly > 0 ? 0.32 : -0.32, 0, lx > 0 ? -0.14 : 0.14]}
              castShadow
            >
              <boxGeometry args={[0.028, 0.068, 0.036]} />
              <meshPhysicalMaterial
                color={colorway.primary}
                metalness={colorway.metalness ?? 0.96}
                roughness={0.16}
                clearcoat={0.5}
              />
            </mesh>
          ))}

          {/* Main Case Body */}
          <mesh rotation={[Math.PI / 2, 0, isSport ? Math.PI / 8 : 0]} castShadow>
            <cylinderGeometry args={[0.162, 0.152, 0.054, bezelSegs]} />
            <meshPhysicalMaterial
              color={colorway.primary}
              metalness={colorway.metalness ?? 0.96}
              roughness={colorway.roughness ?? 0.15}
              clearcoat={0.7}
            />
          </mesh>

          {/* Chamfered Bezel Ring + 8 Sport Bezel Screws */}
          <mesh position={[0, 0, 0.024]} rotation={[0, 0, isSport ? Math.PI / 8 : 0]}>
            <torusGeometry args={[0.142, 0.02, 16, bezelSegs]} />
            <meshPhysicalMaterial
              color={colorway.primary}
              metalness={0.98}
              roughness={0.11}
              clearcoat={0.85}
            />
          </mesh>
          {isSport &&
            Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
              return (
                <mesh
                  key={`screw-${i}`}
                  position={[Math.cos(a) * 0.144, Math.sin(a) * 0.144, 0.043]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.0055, 0.0055, 0.004, 6]} />
                  <meshStandardMaterial color="#E2E8F0" metalness={0.98} roughness={0.1} />
                </mesh>
              );
            })}

          {/* High-Resolution Sunburst Mechanical Dial Texture (60-sec Track, Subdial, Date 16, Swiss Typography) */}
          <mesh position={[0, 0, 0.029]}>
            <circleGeometry args={[0.131, 48]} />
            <meshStandardMaterial
              map={dialTex}
              metalness={0.42}
              roughness={0.28}
            />
          </mesh>

          {/* 12 Applied Faceted Baton Hour Indices */}
          {Array.from({ length: 12 }).map((_, i) => {
            // Skip 3 o'clock so date window '16' stays completely unobstructed!
            if (i === 3) return null;
            const ang = (i / 12) * Math.PI * 2;
            const major = i % 3 === 0;
            return (
              <mesh
                key={`idx-${i}`}
                position={[Math.sin(ang) * 0.104, Math.cos(ang) * 0.104, 0.032]}
                rotation={[0, 0, -ang]}
              >
                <boxGeometry args={[major ? 0.009 : 0.0055, major ? 0.024 : 0.015, 0.004]} />
                <meshStandardMaterial color={colorway.accent} metalness={0.96} roughness={0.12} />
              </mesh>
            );
          })}

          {/* Faceted Dauphine Hour, Minute & Sweeping Central Second Hands */}
          <group position={[0, 0, 0.035]} rotation={[0, 0, 0.56]}>
            <mesh position={[0, 0.032, 0]} scale={[1, 1, 0.28]}>
              <coneGeometry args={[0.0068, 0.072, 4]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.96} roughness={0.1} />
            </mesh>
          </group>
          <group ref={minuteHandRef} position={[0, 0, 0.038]}>
            <mesh position={[0, 0.048, 0]} scale={[1, 1, 0.28]}>
              <coneGeometry args={[0.0052, 0.104, 4]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.96} roughness={0.1} />
            </mesh>
          </group>
          <group ref={secondHandRef} position={[0, 0, 0.041]}>
            <mesh position={[0, 0.046, 0]}>
              <cylinderGeometry args={[0.0014, 0.0022, 0.122, 8]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.96} roughness={0.14} />
            </mesh>
          </group>
          {/* Center Pinion Cap */}
          <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0085, 0.0085, 0.005, 16]} />
            <meshStandardMaterial color={colorway.accent} metalness={0.98} roughness={0.1} />
          </mesh>

          {/* Diamond-Knurled Winding Crown + Subtle Crown Shoulder Guards */}
          <mesh position={[0.172, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.03, 24]} />
            <meshStandardMaterial
              color={colorway.primary}
              normalMap={knurlPBR.normalMap}
              normalScale={NS_KNURL}
              metalness={0.96}
              roughness={0.18}
            />
          </mesh>
          {isSport && (
            <>
              <mesh position={[0.155, 0.03, 0]}>
                <boxGeometry args={[0.032, 0.018, 0.034]} />
                <meshStandardMaterial color={colorway.primary} metalness={0.94} roughness={0.18} />
              </mesh>
              <mesh position={[0.155, -0.03, 0]}>
                <boxGeometry args={[0.032, 0.018, 0.034]} />
                <meshStandardMaterial color={colorway.primary} metalness={0.94} roughness={0.18} />
              </mesh>
            </>
          )}

          {/* Anti-Reflective Double-Domed Sapphire Crystal */}
          <mesh position={[0, 0, 0.032]} scale={[1, 1, 0.25]}>
            <sphereGeometry args={[0.136, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshPhysicalMaterial
              color="#EBF3FF"
              transparent
              opacity={0.14}
              roughness={0.015}
              clearcoat={1.0}
              reflectivity={1.0}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

const SunglassesSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildSunglassesGeometries(), []);

  return (
    <group>
      {/* Honed Travertine Cylindrical Display Riser */}
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.258, 0.09, 40]} />
        <meshStandardMaterial color="#D8CFC0" roughness={0.58} />
      </mesh>

      <group position={[0, 0.205, 0.085]} rotation={[-0.12, 0, 0]}>
        {/* Left & Right Mineral Glass Lenses Wrapped in Beta-Titanium Eyewire Rims */}
        {[-0.14, 0.14].map((xOff, i) => (
          <group key={`lens-${i}`} position={[xOff, 0, 0]} scale={[i === 0 ? -1 : 1, 1, 1]}>
            <mesh geometry={geo.lensGeo} castShadow>
              <meshPhysicalMaterial
                color={colorway.secondary}
                transparent
                opacity={0.82}
                metalness={0.28}
                roughness={0.03}
                clearcoat={1.0}
                ior={1.52}
                reflectivity={1.0}
              />
            </mesh>
            <mesh geometry={geo.eyewireGeo} castShadow>
              <meshStandardMaterial
                color={colorway.primary}
                metalness={0.95}
                roughness={0.15}
              />
            </mesh>
            {/* Delicate Wire Nose-Pad Arm + Translucent Silicone Nose Pad */}
            <mesh position={[-0.088, 0.008, -0.016]} rotation={[0.4, 0.3, 0]}>
              <cylinderGeometry args={[0.0022, 0.0022, 0.032, 8]} />
              <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[-0.082, 0.002, -0.028]} scale={[0.7, 1.35, 0.5]} rotation={[0, 0.45, 0]}>
              <sphereGeometry args={[0.013, 14, 12]} />
              <meshPhysicalMaterial
                color="#F2EFE8"
                transparent
                opacity={0.68}
                roughness={0.25}
              />
            </mesh>
            {/* Precision Machined Barrel Hinge Block */}
            <mesh position={[0.104, 0.036, -0.004]}>
              <boxGeometry args={[0.018, 0.014, 0.016]} />
              <meshStandardMaterial color={colorway.primary} metalness={0.96} roughness={0.14} />
            </mesh>
          </group>
        ))}

        {/* Arched Nose Bridge & Sculpted Upper Brow Bar */}
        <mesh geometry={geo.bridgeGeo}>
          <meshStandardMaterial color={colorway.primary} metalness={0.96} roughness={0.14} />
        </mesh>
        <mesh geometry={geo.browGeo}>
          <meshStandardMaterial color={colorway.primary} metalness={0.96} roughness={0.14} />
        </mesh>

        {/* Beta-Titanium Temples with Contoured Matte Acetate Ear Tips */}
        <mesh geometry={geo.leftMetalGeo} castShadow>
          <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh geometry={geo.rightMetalGeo} castShadow>
          <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh geometry={geo.leftTipGeo} castShadow>
          <meshPhysicalMaterial color="#231D19" roughness={0.34} clearcoat={0.4} />
        </mesh>
        <mesh geometry={geo.rightTipGeo} castShadow>
          <meshPhysicalMaterial color="#231D19" roughness={0.34} clearcoat={0.4} />
        </mesh>
      </group>
    </group>
  );
};

const FragranceSculpture: React.FC<{
  variant: 'faceted' | 'cylinder' | 'diffuser';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const geo = useMemo(() => buildFragranceGeometries(), []);
  const ceramicPBR = useMemo(() => productMaterials.getSpeckledCeramicPBR(3, 2), []);
  const knurlPBR = useMemo(() => productMaterials.getKnurledMetalPBR(14, 2), []);

  const labelTex = useMemo(() => {
    if (variant === 'faceted') {
      return productMaterials.getPerfumeLabelTexture('CEDAR 01', 'BERGAMOT · CARDAMOM · VETIVER');
    }
    return productMaterials.getPerfumeLabelTexture('SAFFRON 02', 'FRANKINCENSE · OUD · SANDALWOOD');
  }, [variant]);

  if (variant === 'diffuser') {
    return (
      <group>
        {/* Hand-Thrown Unfired Speckled Stoneware Amphora */}
        <mesh geometry={geo.vaseGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color={colorway.primary}
            map={ceramicPBR.map}
            normalMap={ceramicPBR.normalMap}
            normalScale={NS_CERAMIC}
            roughnessMap={ceramicPBR.roughnessMap}
            roughness={0.86}
            metalness={0.02}
          />
        </mesh>
        {/* Brushed Solid Brass Collar Lip */}
        <mesh position={[0, 0.542, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.064, 0.011, 14, 36]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.94} roughness={0.18} />
        </mesh>
        {/* Natural Organic Arching Rattan Reeds */}
        {geo.reedGeos.map((rGeo, i) => (
          <mesh key={`reed-${i}`} geometry={rGeo} castShadow>
            <meshStandardMaterial color="#6A4E34" roughness={0.88} />
          </mesh>
        ))}
      </group>
    );
  }

  const isOval = variant === 'faceted';

  return (
    <group scale={isOval ? [1.0, 1.0, 0.72] : [1.0, 1.0, 1.0]}>
      {/* Natural Tinted Parfum Oil Core (Deep amber/vetiver liquid, zero cartoonish neon glow) */}
      <mesh geometry={geo.liquidGeo}>
        <meshPhysicalMaterial
          color={colorway.primary}
          roughness={0.08}
          metalness={0.02}
          transparent
          opacity={0.78}
          clearcoat={0.9}
        />
      </mesh>

      {/* Visible Internal Clear Glass Atomizer Dip-Tube */}
      <mesh geometry={geo.dipTubeGeo}>
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.42}
          roughness={0.05}
          clearcoat={1.0}
        />
      </mesh>

      {/* Heavy Refractive Mouth-Blown Crystal Outer Vessel with Thick Solid Glass Punt */}
      <mesh geometry={isOval ? geo.glassBottleGeo : geo.bellBottleGeo} castShadow>
        <meshPhysicalMaterial
          color="#FAFBFD"
          transparent
          opacity={0.28}
          roughness={0.025}
          metalness={0.05}
          ior={1.54}
          reflectivity={1.0}
          clearcoat={1.0}
          depthWrite={false}
        />
      </mesh>

      {/* Textured Cream Cotton Paper Front Label (Curved smoothly around outer glass) */}
      <mesh
        geometry={isOval ? geo.labelArcFaceted : geo.labelArcBell}
        position={[0, 0.21, 0]}
      >
        <meshStandardMaterial
          map={labelTex}
          roughness={0.88}
          metalness={0.0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Machined Knurled Brass Atomizer Collar */}
      <mesh position={[0, 0.468, 0]}>
        <cylinderGeometry args={[0.048, 0.052, 0.052, 32]} />
        <meshStandardMaterial
          color={colorway.secondary}
          normalMap={knurlPBR.normalMap}
          normalScale={NS_KNURL}
          metalness={0.95}
          roughness={0.18}
        />
      </mesh>

      {/* Weighted Magnetic Sculpted Cap */}
      <mesh position={[0, 0.558, 0]} scale={[1, 0.88, 1]} castShadow>
        <sphereGeometry args={[0.078, 32, 24]} />
        <meshPhysicalMaterial
          color={colorway.secondary}
          metalness={0.95}
          roughness={0.14}
          clearcoat={0.55}
        />
      </mesh>
    </group>
  );
};

export const SculptedProductModel: React.FC<SculptedProductProps> = ({
  modelType,
  colorway,
  scale = 1
}) => {
  return (
    <group scale={[scale, scale, scale]}>
      {modelType === 'sneaker_runner' && <SneakerSculpture variant="runner" colorway={colorway} />}
      {modelType === 'sneaker_high' && <SneakerSculpture variant="high" colorway={colorway} />}
      {modelType === 'sneaker_minimal' && <SneakerSculpture variant="minimal" colorway={colorway} />}
      {modelType === 'headphones' && <HeadphonesSculpture colorway={colorway} />}
      {modelType === 'speaker' && <SpeakerSculpture colorway={colorway} />}
      {modelType === 'camera' && <CameraSculpture colorway={colorway} />}
      {modelType === 'watch_sport' && <WatchSculpture variant="sport" colorway={colorway} />}
      {modelType === 'watch_dress' && <WatchSculpture variant="dress" colorway={colorway} />}
      {modelType === 'sunglasses' && <SunglassesSculpture colorway={colorway} />}
      {modelType === 'fragrance_faceted' && <FragranceSculpture variant="faceted" colorway={colorway} />}
      {modelType === 'fragrance_cylinder' && <FragranceSculpture variant="cylinder" colorway={colorway} />}
      {modelType === 'diffuser' && <FragranceSculpture variant="diffuser" colorway={colorway} />}
    </group>
  );
};
