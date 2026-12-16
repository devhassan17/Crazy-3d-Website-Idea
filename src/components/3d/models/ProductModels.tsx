import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ProductColorway, ProductModelType } from '../../../types';

interface SculptedProductProps {
  modelType: ProductModelType;
  colorway: ProductColorway;
  scale?: number;
}

// ============================================================================
// SHARED PROCEDURAL CAD GEOMETRY BUILDERS (Organic Bezier, Lathe & Spline Tubes)
// Zero sharp Lego-box primitives! Cached once in module memory for 60fps performance.
// ============================================================================

function buildSneakerGeometries(variant: 'runner' | 'high' | 'minimal') {
  const collarH = variant === 'high' ? 0.42 : variant === 'minimal' ? 0.25 : 0.29;
  const tongueH = variant === 'high' ? 0.45 : 0.31;

  // 1. Sculpted Aerodynamic Midsole (Curved Bezier Side Profile with Bevels)
  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.37, 0.03);
  soleShape.bezierCurveTo(-0.39, 0.09, -0.35, 0.145, -0.24, 0.145);
  soleShape.bezierCurveTo(-0.08, 0.14, 0.14, 0.115, 0.36, 0.125);
  soleShape.bezierCurveTo(0.41, 0.125, 0.43, 0.09, 0.40, 0.055);
  soleShape.bezierCurveTo(0.32, 0.018, 0.16, 0.008, 0.02, 0.025);
  soleShape.bezierCurveTo(-0.12, 0.035, -0.26, 0.005, -0.37, 0.03);

  const midsoleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.035,
    bevelSegments: 8,
    curveSegments: 24
  });
  midsoleGeo.translate(0, 0, -0.075);

  // 2. Ergonomic Sculpted Sneaker Upper (Continuous Bezier Silhouette)
  const upperShape = new THREE.Shape();
  upperShape.moveTo(-0.31, 0.11);
  // Swept Achilles heel counter up to ankle collar
  upperShape.bezierCurveTo(-0.35, 0.19, -0.32, collarH * 0.82, -0.26, collarH);
  // Concave U-shaped ankle collar opening
  upperShape.bezierCurveTo(-0.18, collarH - 0.055, -0.10, collarH - 0.045, -0.04, tongueH);
  // Sloping instep down toward sculpted curved toe box
  upperShape.bezierCurveTo(0.05, tongueH - 0.03, 0.14, 0.22, 0.25, 0.19);
  upperShape.bezierCurveTo(0.35, 0.175, 0.39, 0.135, 0.37, 0.095);
  // Bottom feather edge tucked cleanly into midsole
  upperShape.bezierCurveTo(0.15, 0.09, -0.12, 0.10, -0.31, 0.11);

  const upperGeo = new THREE.ExtrudeGeometry(upperShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.052,
    bevelSize: 0.036,
    bevelSegments: 10,
    curveSegments: 28
  });
  upperGeo.translate(0, 0, -0.055);

  // 3. Sculpted Side Architectural Wave Overlay
  const waveShape = new THREE.Shape();
  waveShape.moveTo(-0.22, 0.14);
  waveShape.bezierCurveTo(-0.08, 0.13, 0.08, 0.19, 0.23, 0.155);
  waveShape.bezierCurveTo(0.14, 0.215, -0.05, 0.235, -0.20, 0.205);
  waveShape.closePath();

  const waveGeo = new THREE.ExtrudeGeometry(waveShape, {
    depth: 0.206,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 18
  });
  waveGeo.translate(0, 0, -0.103);

  // 4. Curved Tubular Lace Arcs spanning the instep
  const laceGeos = [0, 1, 2, 3].map((i) => {
    const x = 0.18 - i * 0.052;
    const y = 0.215 + i * 0.025;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x + 0.01, y - 0.02, -0.075),
      new THREE.Vector3(x, y + 0.022, 0),
      new THREE.Vector3(x + 0.01, y - 0.02, 0.075)
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.0085, 8, false);
  });

  // 5. Rear Sculpted Pull Loop
  const heelLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.29, collarH - 0.03, 0),
    new THREE.Vector3(-0.34, collarH + 0.035, 0),
    new THREE.Vector3(-0.27, collarH + 0.02, 0)
  ]);
  const heelLoopGeo = new THREE.TubeGeometry(heelLoopCurve, 12, 0.011, 8, false);

  return { midsoleGeo, upperGeo, waveGeo, laceGeos, heelLoopGeo, collarH };
}

function buildHeadphoneGeometries() {
  // Organic parabolic headband arch
  const bandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.205, -0.02, 0),
    new THREE.Vector3(-0.195, 0.14, 0),
    new THREE.Vector3(-0.11, 0.245, 0),
    new THREE.Vector3(0, 0.275, 0),
    new THREE.Vector3(0.11, 0.245, 0),
    new THREE.Vector3(0.195, 0.14, 0),
    new THREE.Vector3(0.205, -0.02, 0)
  ]);
  const headbandGeo = new THREE.TubeGeometry(bandCurve, 44, 0.024, 14, false);

  // Smooth Lathe-turned egg/dome acoustic earcup shell
  const cupPts = [
    new THREE.Vector2(0.0, 0.048),
    new THREE.Vector2(0.045, 0.046),
    new THREE.Vector2(0.082, 0.032),
    new THREE.Vector2(0.104, 0.008),
    new THREE.Vector2(0.106, -0.018),
    new THREE.Vector2(0.092, -0.025)
  ];
  const earcupGeo = new THREE.LatheGeometry(cupPts, 32);

  // Sculpted S-curve stand neck
  const standNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.03, -0.02),
    new THREE.Vector3(0, 0.22, -0.07),
    new THREE.Vector3(0, 0.45, -0.05),
    new THREE.Vector3(0, 0.65, 0.0)
  ]);
  const standNeckGeo = new THREE.TubeGeometry(standNeckCurve, 28, 0.014, 12, false);

  // Turned weighted stand base
  const basePts = [
    new THREE.Vector2(0.0, 0.032),
    new THREE.Vector2(0.11, 0.03),
    new THREE.Vector2(0.16, 0.018),
    new THREE.Vector2(0.185, 0.0),
    new THREE.Vector2(0.0, 0.0)
  ];
  const standBaseGeo = new THREE.LatheGeometry(basePts, 36);

  return { headbandGeo, earcupGeo, standNeckGeo, standBaseGeo };
}

function buildSpeakerGeometries() {
  // Bang & Olufsen-inspired continuous curved hyperbolic acoustic vase
  const bodyPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.25, 0.045),
    new THREE.Vector2(0.215, 0.14),
    new THREE.Vector2(0.178, 0.34),
    new THREE.Vector2(0.168, 0.52),
    new THREE.Vector2(0.192, 0.61),
    new THREE.Vector2(0.15, 0.625),
    new THREE.Vector2(0.0, 0.62)
  ];
  const bodyGeo = new THREE.LatheGeometry(bodyPts, 48);

  // Sculpted suspended conical acoustic brass lens
  const lensPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.035, 0.025),
    new THREE.Vector2(0.10, 0.08),
    new THREE.Vector2(0.16, 0.125),
    new THREE.Vector2(0.175, 0.14),
    new THREE.Vector2(0.14, 0.155),
    new THREE.Vector2(0.0, 0.16)
  ];
  const lensGeo = new THREE.LatheGeometry(lensPts, 40);

  return { bodyGeo, lensGeo };
}

function buildCameraGeometries() {
  // True Leica M-Series Stadium Rounded-End Chassis (ZERO sharp rectangular bricks!)
  const w = 0.24;
  const r = 0.085;
  const bodyShape = new THREE.Shape();
  bodyShape.absarc(-w, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false);
  bodyShape.absarc(w, 0, r, -Math.PI / 2, Math.PI / 2, false);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.27,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 6,
    curveSegments: 24
  });
  bodyGeo.rotateX(Math.PI / 2);
  bodyGeo.translate(0, 0.135, 0);

  const topPlateGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 5,
    curveSegments: 24
  });
  topPlateGeo.rotateX(Math.PI / 2);
  topPlateGeo.translate(0, 0.19, 0);

  // Stepped CNC Lathe Lens Barrel
  const barrelPts = [
    new THREE.Vector2(0.122, 0.0),
    new THREE.Vector2(0.126, 0.025),
    new THREE.Vector2(0.118, 0.035),
    new THREE.Vector2(0.118, 0.11),
    new THREE.Vector2(0.124, 0.125),
    new THREE.Vector2(0.124, 0.155),
    new THREE.Vector2(0.112, 0.168),
    new THREE.Vector2(0.116, 0.21),
    new THREE.Vector2(0.095, 0.21),
    new THREE.Vector2(0.088, 0.165)
  ];
  const lensBarrelGeo = new THREE.LatheGeometry(barrelPts, 40);

  return { bodyGeo, topPlateGeo, lensBarrelGeo };
}

function buildSunglassesGeometries() {
  // Smooth Sculpted Navigator/Aviator Lens Contour (Bezier Shape -> Beveled Extrude)
  const lensShape = new THREE.Shape();
  lensShape.moveTo(-0.095, 0.052);
  lensShape.bezierCurveTo(-0.03, 0.072, 0.05, 0.072, 0.102, 0.045);
  lensShape.bezierCurveTo(0.118, -0.01, 0.092, -0.078, 0.025, -0.082);
  lensShape.bezierCurveTo(-0.045, -0.084, -0.098, -0.048, -0.106, 0.008);
  lensShape.bezierCurveTo(-0.108, 0.032, -0.104, 0.045, -0.095, 0.052);

  const lensGeo = new THREE.ExtrudeGeometry(lensShape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 4,
    curveSegments: 24
  });

  // Curved arched double nose bridge
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.055, 0.042, 0.005),
    new THREE.Vector3(0, 0.062, 0.018),
    new THREE.Vector3(0.055, 0.042, 0.005)
  ]);
  const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 18, 0.007, 8, false);

  // Ergonomic curved earpiece temples bending organically behind the ear
  const makeTemple = (side: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.245, 0.035, 0.0),
      new THREE.Vector3(side * 0.255, 0.035, -0.15),
      new THREE.Vector3(side * 0.248, 0.032, -0.29),
      new THREE.Vector3(side * 0.235, -0.015, -0.37),
      new THREE.Vector3(side * 0.228, -0.065, -0.40)
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.0075, 10, false);
  };

  return {
    lensGeo,
    bridgeGeo,
    leftTempleGeo: makeTemple(-1),
    rightTempleGeo: makeTemple(1)
  };
}

function buildFragranceGeometries() {
  // 1. Couturier Sculpted Tear/Oval Crystal Flacon (LatheGeometry)
  const facetedPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.115, 0.0),
    new THREE.Vector2(0.145, 0.05),
    new THREE.Vector2(0.155, 0.22),
    new THREE.Vector2(0.142, 0.36),
    new THREE.Vector2(0.095, 0.425),
    new THREE.Vector2(0.046, 0.445),
    new THREE.Vector2(0.046, 0.475)
  ];
  const glassBottleGeo = new THREE.LatheGeometry(facetedPts, 40);

  const liquidPts = [
    new THREE.Vector2(0.0, 0.035),
    new THREE.Vector2(0.11, 0.04),
    new THREE.Vector2(0.128, 0.2),
    new THREE.Vector2(0.118, 0.34),
    new THREE.Vector2(0.0, 0.34)
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidPts, 32);

  // 2. Sculptural Amphora / Bell Flacon
  const bellPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.152, 0.08),
    new THREE.Vector2(0.132, 0.24),
    new THREE.Vector2(0.105, 0.37),
    new THREE.Vector2(0.05, 0.43),
    new THREE.Vector2(0.048, 0.465)
  ];
  const bellBottleGeo = new THREE.LatheGeometry(bellPts, 40);

  // 3. Organic Hand-Turned Ceramic Stoneware Diffuser Amphora
  const vasePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.13, 0.0),
    new THREE.Vector2(0.185, 0.14),
    new THREE.Vector2(0.19, 0.28),
    new THREE.Vector2(0.155, 0.40),
    new THREE.Vector2(0.082, 0.48),
    new THREE.Vector2(0.072, 0.54),
    new THREE.Vector2(0.056, 0.54),
    new THREE.Vector2(0.052, 0.45)
  ];
  const vaseGeo = new THREE.LatheGeometry(vasePts, 44);

  // Natural gently arching fragrance reeds
  const reedGeos = [
    [-0.08, 0.86, 0.06],
    [0.09, 0.90, -0.04],
    [0.01, 0.84, -0.09],
    [-0.04, 0.88, -0.05]
  ].map(([tx, ty, tz]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(tx * 0.4, 0.64, tz * 0.4),
      new THREE.Vector3(tx, ty, tz)
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.0055, 6, false);
  });

  return { glassBottleGeo, liquidGeo, bellBottleGeo, vaseGeo, reedGeos };
}

function buildWatchStandGeo() {
  // Smooth sculptural rounded pedestal pillow
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.12, 0.03),
    new THREE.Vector2(0.035, 0.05),
    new THREE.Vector2(0.025, 0.17),
    new THREE.Vector2(0.06, 0.20)
  ];
  return new THREE.LatheGeometry(pts, 32);
}

// ============================================================================
// SCULPTED 3D PRODUCT COMPONENTS
// ============================================================================

const SneakerSculpture: React.FC<{
  variant: 'runner' | 'high' | 'minimal';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const geo = useMemo(() => buildSneakerGeometries(variant), [variant]);
  const isMinimal = variant === 'minimal';

  return (
    <group position={[0, 0.05, 0]}>
      {/* Sculpted Curved Beveled Midsole */}
      <mesh geometry={geo.midsoleGeo} castShadow receiveShadow>
        <meshPhysicalMaterial color={colorway.secondary} roughness={0.42} clearcoat={0.22} />
      </mesh>

      {/* Smooth Organic Sculpted Upper Body */}
      <mesh geometry={geo.upperGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={colorway.primary}
          roughness={isMinimal ? 0.82 : 0.42}
          clearcoat={isMinimal ? 0.05 : 0.25}
        />
      </mesh>

      {/* Curved Architectural Side Wave Overlay */}
      <mesh geometry={geo.waveGeo} castShadow>
        <meshPhysicalMaterial
          color={colorway.accent}
          metalness={0.78}
          roughness={0.22}
          clearcoat={0.5}
        />
      </mesh>

      {/* Smooth Tubular Curved Laces */}
      {!isMinimal &&
        geo.laceGeos.map((lGeo, idx) => (
          <mesh key={`lace-${idx}`} geometry={lGeo} castShadow>
            <meshStandardMaterial color={colorway.secondary} roughness={0.65} />
          </mesh>
        ))}

      {/* Sculpted Rear Pull Loop */}
      <mesh geometry={geo.heelLoopGeo}>
        <meshStandardMaterial color={colorway.accent} metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
};

const HeadphonesSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildHeadphoneGeometries(), []);
  const metal = colorway.metalness ?? 0.9;
  const rough = colorway.roughness ?? 0.18;

  return (
    <group>
      {/* Sculpted Organic Turned Stand */}
      <mesh geometry={geo.standBaseGeo} castShadow receiveShadow>
        <meshPhysicalMaterial color="#181A20" metalness={0.75} roughness={0.24} clearcoat={0.5} />
      </mesh>
      <mesh geometry={geo.standNeckGeo} castShadow>
        <meshStandardMaterial color="#C8A262" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Organic Parabolic Headphone Assembly */}
      <group position={[0, 0.37, 0.02]}>
        {/* Sculpted Arched Headband */}
        <mesh geometry={geo.headbandGeo} castShadow>
          <meshPhysicalMaterial color={colorway.primary} metalness={metal} roughness={rough} clearcoat={0.6} />
        </mesh>

        {/* Left & Right Sculpted Lathe Dome Earcups */}
        {[-1, 1].map((side) => (
          <group key={`cup-${side}`} position={[side * 0.205, -0.05, 0]} rotation={[0, 0, side * 0.14]}>
            {/* Lathe-Turned Parabolic Aluminum Earcup */}
            <mesh
              geometry={geo.earcupGeo}
              rotation={[0, 0, -side * (Math.PI / 2)]}
              scale={[1.22, 1.0, 0.96]}
              castShadow
            >
              <meshPhysicalMaterial color={colorway.primary} metalness={metal} roughness={rough} clearcoat={0.75} />
            </mesh>
            {/* Brushed Metallic Accent Ring */}
            <mesh position={[side * 0.036, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.96, 1.2, 1]}>
              <torusGeometry args={[0.072, 0.006, 12, 36]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.96} roughness={0.14} />
            </mesh>
            {/* Plump Memory-Foam Lambskin Ear Cushion */}
            <mesh position={[-side * 0.022, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.96, 1.22, 1]}>
              <torusGeometry args={[0.088, 0.03, 18, 36]} />
              <meshStandardMaterial color={colorway.secondary} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

const SpeakerSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildSpeakerGeometries(), []);
  return (
    <group>
      {/* Continuous Hyperbolic Acoustic Body */}
      <mesh geometry={geo.bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color={colorway.primary} roughness={0.72} metalness={0.12} />
      </mesh>
      {/* Warm Indirect Floating Status Ring */}
      <mesh position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.242, 0.007, 12, 48]} />
        <meshStandardMaterial
          color="#FFFBEB"
          emissive={colorway.accent}
          emissiveIntensity={1.8}
          toneMapped={false}
        />
      </mesh>
      {/* Suspended Turned Brass Acoustic Tweeter Lens */}
      <mesh geometry={geo.lensGeo} position={[0, 0.56, 0]} castShadow>
        <meshPhysicalMaterial color={colorway.secondary} metalness={0.96} roughness={0.12} clearcoat={0.85} />
      </mesh>
      {/* Delicate Brass Support Struts */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
        <mesh key={`strut-${i}`} position={[Math.cos(ang) * 0.145, 0.65, Math.sin(ang) * 0.145]}>
          <cylinderGeometry args={[0.006, 0.006, 0.15, 8]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.96} roughness={0.14} />
        </mesh>
      ))}
    </group>
  );
};

const CameraSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const geo = useMemo(() => buildCameraGeometries(), []);
  return (
    <group position={[0, 0.14, 0]}>
      {/* Smooth Rounded Stadium Magnesium Body */}
      <mesh geometry={geo.bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color={colorway.secondary} roughness={0.76} metalness={0.18} />
      </mesh>
      {/* Machined Brass/Chrome Rounded Top Plate */}
      <mesh geometry={geo.topPlateGeo} castShadow>
        <meshPhysicalMaterial
          color={colorway.primary}
          metalness={colorway.metalness ?? 0.92}
          roughness={colorway.roughness ?? 0.18}
          clearcoat={0.6}
        />
      </mesh>

      {/* Stepped Lathe-Turned 35mm f/1.4 Cinema Lens */}
      <group position={[-0.02, 0.0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh geometry={geo.lensBarrelGeo} castShadow>
          <meshPhysicalMaterial color="#15171D" metalness={0.78} roughness={0.26} clearcoat={0.4} />
        </mesh>
        {/* Brass Focus Collar */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.1255, 0.1255, 0.024, 36]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.16} />
        </mesh>
        {/* Multi-Coated Curved Optical Front Glass Element */}
        <mesh position={[0, 0.175, 0]}>
          <sphereGeometry args={[0.092, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <meshPhysicalMaterial
            color="#1E3A8A"
            metalness={0.15}
            roughness={0.03}
            clearcoat={1.0}
            reflectivity={1.0}
          />
        </mesh>
      </group>

      {/* Signature Subtle Red/Gold Dot & Shutter Dials */}
      <mesh position={[0.17, 0.05, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.008, 20]} />
        <meshStandardMaterial color={colorway.accent} roughness={0.25} metalness={0.3} />
      </mesh>
      <mesh position={[-0.16, 0.215, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.04, 24]} />
        <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.16} />
      </mesh>
      <mesh position={[-0.07, 0.21, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.035, 20]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
};

const WatchSculpture: React.FC<{
  variant: 'sport' | 'dress';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const standGeo = useMemo(() => buildWatchStandGeo(), []);
  const secondHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (secondHandRef.current) secondHandRef.current.rotation.z = -t * 0.9;
    if (minuteHandRef.current) minuteHandRef.current.rotation.z = -t * 0.025 - 0.6;
  });

  const isSport = variant === 'sport';
  const bezelSegs = isSport ? 8 : 48;

  return (
    <group>
      {/* Sculpted Lathe Pedestal Stand */}
      <mesh geometry={standGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#181A20" metalness={0.65} roughness={0.28} />
      </mesh>

      {/* Angled Leather Cushion & Timepiece */}
      <group position={[0, 0.34, 0.02]} rotation={[-0.45, 0, 0]}>
        {/* Plump Rounded Leather Watch Cushion */}
        <mesh rotation={[0, Math.PI / 2, 0]} scale={[1.0, 0.86, 1.0]}>
          <sphereGeometry args={[0.175, 28, 24]} />
          <meshStandardMaterial color="#211D1A" roughness={0.85} />
        </mesh>

        {/* Draped Strap Wrapping the Cushion */}
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.165, 0.024, 14, 36]} />
          <meshPhysicalMaterial
            color={isSport ? colorway.primary : '#2A1D15'}
            metalness={isSport ? 0.92 : 0.12}
            roughness={isSport ? 0.18 : 0.55}
            clearcoat={isSport ? 0.5 : 0.2}
          />
        </mesh>

        {/* Contoured Watch Case Head */}
        <group position={[0, 0, 0.168]}>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 8]} castShadow>
            <cylinderGeometry args={[0.162, 0.152, 0.056, bezelSegs]} />
            <meshPhysicalMaterial
              color={colorway.primary}
              metalness={colorway.metalness ?? 0.96}
              roughness={colorway.roughness ?? 0.13}
              clearcoat={0.9}
            />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <torusGeometry args={[0.142, 0.02, 16, bezelSegs]} />
            <meshPhysicalMaterial color={colorway.primary} metalness={0.98} roughness={0.1} clearcoat={1.0} />
          </mesh>

          {/* Sunburst Enamel Dial */}
          <mesh position={[0, 0, 0.024]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.132, 0.132, 0.01, 40]} />
            <meshStandardMaterial color={colorway.secondary} metalness={0.58} roughness={0.22} />
          </mesh>

          {/* 12 Raised Metallic Hour Indices */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            const major = i % 3 === 0;
            return (
              <mesh
                key={`idx-${i}`}
                position={[Math.sin(ang) * 0.106, Math.cos(ang) * 0.106, 0.032]}
                rotation={[0, 0, -ang]}
              >
                <capsuleGeometry args={[major ? 0.0055 : 0.0035, major ? 0.02 : 0.012, 4, 8]} />
                <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.12} />
              </mesh>
            );
          })}

          {/* Sculpted Watch Hands */}
          <group position={[0, 0, 0.036]} rotation={[0, 0, 0.52]}>
            <mesh position={[0, 0.034, 0]}>
              <capsuleGeometry args={[0.005, 0.06, 4, 8]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.12} />
            </mesh>
          </group>
          <group ref={minuteHandRef} position={[0, 0, 0.039]}>
            <mesh position={[0, 0.048, 0]}>
              <capsuleGeometry args={[0.0038, 0.09, 4, 8]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.12} />
            </mesh>
          </group>
          <group ref={secondHandRef} position={[0, 0, 0.042]}>
            <mesh position={[0, 0.052, 0]}>
              <cylinderGeometry args={[0.0018, 0.0025, 0.11, 8]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>

          {/* Winding Crown */}
          <mesh position={[0.172, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.021, 0.021, 0.03, 18]} />
            <meshStandardMaterial color={colorway.primary} metalness={0.96} roughness={0.14} />
          </mesh>

          {/* Double-Domed Sapphire Crystal */}
          <mesh position={[0, 0, 0.032]} scale={[1, 1, 0.28]}>
            <sphereGeometry args={[0.136, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.18}
              roughness={0.02}
              clearcoat={1.0}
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
      {/* Smooth Sculpted Cylindrical Stone Riser */}
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.09, 36]} />
        <meshStandardMaterial color="#E2D9CB" roughness={0.45} />
      </mesh>

      <group position={[0, 0.21, 0.08]} rotation={[-0.12, 0, 0]}>
        {/* Left & Right Curved Navigator Lenses */}
        {[-0.14, 0.14].map((xOff, i) => (
          <group key={`lens-${i}`} position={[xOff, 0, 0]} scale={[i === 0 ? -1 : 1, 1, 1]}>
            <mesh geometry={geo.lensGeo} castShadow>
              <meshPhysicalMaterial
                color={colorway.secondary}
                transparent
                opacity={0.86}
                metalness={0.38}
                roughness={0.04}
                clearcoat={1.0}
              />
            </mesh>
          </group>
        ))}
        {/* Curved Titanium Arch Bridge */}
        <mesh geometry={geo.bridgeGeo}>
          <meshStandardMaterial color={colorway.primary} metalness={0.96} roughness={0.14} />
        </mesh>
        {/* Curved Organic Ear Temples */}
        <mesh geometry={geo.leftTempleGeo} castShadow>
          <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh geometry={geo.rightTempleGeo} castShadow>
          <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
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

  if (variant === 'diffuser') {
    return (
      <group>
        {/* Smooth Hand-Turned Stoneware Ceramic Amphora */}
        <mesh geometry={geo.vaseGeo} castShadow receiveShadow>
          <meshPhysicalMaterial color={colorway.primary} roughness={0.58} clearcoat={0.12} />
        </mesh>
        {/* Brushed Brass Collar Lip */}
        <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.064, 0.012, 12, 32]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.95} roughness={0.15} />
        </mesh>
        {/* Curved Organic Natural Rattan Reeds */}
        {geo.reedGeos.map((rGeo, i) => (
          <mesh key={`reed-${i}`} geometry={rGeo} castShadow>
            <meshStandardMaterial color="#5C4028" roughness={0.85} />
          </mesh>
        ))}
      </group>
    );
  }

  const isOval = variant === 'faceted';
  return (
    <group scale={isOval ? [1.0, 1.0, 0.68] : [1.0, 1.0, 1.0]}>
      {/* Blown Crystal Outer Vessel */}
      <mesh geometry={isOval ? geo.glassBottleGeo : geo.bellBottleGeo} castShadow>
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.32}
          roughness={0.03}
          metalness={0.08}
          clearcoat={1.0}
        />
      </mesh>
      {/* Glowing Tinted Parfum Liquid Core */}
      <mesh geometry={geo.liquidGeo}>
        <meshPhysicalMaterial
          color={colorway.primary}
          roughness={0.08}
          emissive={colorway.primary}
          emissiveIntensity={0.22}
          clearcoat={0.9}
        />
      </mesh>
      {/* Turned Brass Collar */}
      <mesh position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.048, 0.052, 0.055, 28]} />
        <meshStandardMaterial color={colorway.secondary} metalness={0.96} roughness={0.14} />
      </mesh>
      {/* Sculpted Organic Pebble / Sphere Magnetic Brass Cap */}
      <mesh position={[0, 0.56, 0]} scale={[1, 0.88, 1]} castShadow>
        <sphereGeometry args={[0.082, 28, 24]} />
        <meshPhysicalMaterial color={colorway.secondary} metalness={0.96} roughness={0.12} clearcoat={0.85} />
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
