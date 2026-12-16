import React, { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { pbrTextures } from '../../utils/pbrTextures';
import { createDappledSunMaterial, createWaterCausticsMaterial } from './shaders';
import { useStore } from '../../store/useStore';

/**
 * 1. DEEP SCULPTED ROMAN ARCHITECTURAL ARCHES BEHIND GALLERY DISPLAYS
 */
const ArchedGalleryBay: React.FC<{
  position: [number, number, number];
  rotationY: number;
  width?: number;
  height?: number;
  travertine: ReturnType<typeof pbrTextures.getTravertinePBR>;
  isNight: boolean;
}> = ({ position, rotationY, width = 3.2, height = 4.9, travertine, isNight }) => {
  const { frameGeo, innerRimGeo } = useMemo(() => {
    const hw = width / 2;
    const archR = hw - 0.34;
    const archCenterY = height - hw;

    const outer = new THREE.Shape();
    outer.moveTo(-hw, 0);
    outer.lineTo(hw, 0);
    outer.lineTo(hw, height);
    outer.lineTo(-hw, height);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-archR, 0.05);
    hole.lineTo(-archR, archCenterY);
    hole.absarc(0, archCenterY, archR, Math.PI, 0, true);
    hole.lineTo(archR, 0.05);
    hole.closePath();
    outer.holes.push(hole);

    const frame = new THREE.ExtrudeGeometry(outer, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 5,
      curveSegments: 28
    });

    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI - (i / 20) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * (archR + 0.01), archCenterY + Math.sin(a) * (archR + 0.01), 0.43));
    }
    const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.014, 8, false);

    return { frameGeo: frame, innerRimGeo: rim };
  }, [width, height]);

  useEffect(() => {
    return () => {
      frameGeo.dispose();
      innerRimGeo.dispose();
    };
  }, [frameGeo, innerRimGeo]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={frameGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={isNight ? '#847C72' : '#E7DFD2'}
          map={travertine.map}
          normalMap={travertine.normalMap}
          roughness={0.65}
        />
      </mesh>
      <mesh geometry={innerRimGeo}>
        <meshStandardMaterial color="#B89660" metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  );
};

/**
 * 2. FULL-LENGTH ARCHED BRASS BOUTIQUE DRESSING MIRROR
 */
const ArchedBoutiqueMirror: React.FC<{
  position: [number, number, number];
  rotationY: number;
}> = ({ position, rotationY }) => {
  const { frameGeo, glassGeo } = useMemo(() => {
    const hw = 0.56;
    const h = 2.18;
    const archY = h - hw;

    const glassShape = new THREE.Shape();
    glassShape.moveTo(-hw, 0);
    glassShape.lineTo(hw, 0);
    glassShape.lineTo(hw, archY);
    glassShape.absarc(0, archY, hw, 0, Math.PI, false);
    glassShape.closePath();
    const glass = new THREE.ShapeGeometry(glassShape, 28);

    const frameShape = new THREE.Shape();
    const fw = hw + 0.055;
    frameShape.moveTo(-fw, -0.04);
    frameShape.lineTo(fw, -0.04);
    frameShape.lineTo(fw, archY);
    frameShape.absarc(0, archY, fw, 0, Math.PI, false);
    frameShape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-hw, 0);
    hole.lineTo(hw, 0);
    hole.lineTo(hw, archY);
    hole.absarc(0, archY, hw, 0, Math.PI, false);
    hole.closePath();
    frameShape.holes.push(hole);

    const frame = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 4,
      curveSegments: 28
    });

    return { frameGeo: frame, glassGeo: glass };
  }, []);

  useEffect(() => {
    return () => {
      frameGeo.dispose();
      glassGeo.dispose();
    };
  }, [frameGeo, glassGeo]);

  return (
    <group position={position} rotation={[-0.08, rotationY, 0]}>
      <mesh geometry={frameGeo} castShadow>
        <meshStandardMaterial color="#B89660" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh geometry={glassGeo} position={[0, 0, 0.04]}>
        <meshPhysicalMaterial
          color="#EAEFF5"
          metalness={0.96}
          roughness={0.03}
          clearcoat={1.0}
          reflectivity={1.0}
        />
      </mesh>
      <mesh geometry={glassGeo} position={[0, 0, 0.01]} rotation={[0, Math.PI, 0]}>
        <meshStandardMaterial color="#2A241E" roughness={0.7} />
      </mesh>
    </group>
  );
};

/**
 * 3. CURVED BRASS COUTURE GARMENT RAIL WITH DRAPED WOOL OVERCOATS
 */
const GarmentBoutiqueRail: React.FC<{
  position: [number, number, number];
  rotationY: number;
}> = ({ position, rotationY }) => {
  const { railGeo, coatGeo } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.15, 0, 0),
      new THREE.Vector3(-1.15, 1.55, 0),
      new THREE.Vector3(-0.98, 1.78, 0),
      new THREE.Vector3(0, 1.82, -0.14),
      new THREE.Vector3(0.98, 1.78, 0),
      new THREE.Vector3(1.15, 1.55, 0),
      new THREE.Vector3(1.15, 0, 0)
    ]);
    const rail = new THREE.TubeGeometry(curve, 40, 0.017, 10, false);

    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.21, 0.55),
      new THREE.Vector2(0.18, 0.88),
      new THREE.Vector2(0.22, 1.02),
      new THREE.Vector2(0.06, 1.08),
      new THREE.Vector2(0.0, 1.08)
    ];
    const coat = new THREE.LatheGeometry(pts, 24);
    return { railGeo: rail, coatGeo: coat };
  }, []);

  useEffect(() => {
    return () => {
      railGeo.dispose();
      coatGeo.dispose();
    };
  }, [railGeo, coatGeo]);

  const coats = [
    { x: -0.58, color: '#C9B59B' },
    { x: 0.0, color: '#27292E' },
    { x: 0.58, color: '#6E503C' }
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-1.15, 1.15].map((xBase, i) => (
        <mesh key={`base-${i}`} position={[xBase, 0.04, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.19, 0.08, 24]} />
          <meshStandardMaterial color="#DDD3C3" roughness={0.55} />
        </mesh>
      ))}
      <mesh geometry={railGeo} castShadow>
        <meshStandardMaterial color="#B89660" metalness={0.92} roughness={0.2} />
      </mesh>
      {coats.map((c, idx) => (
        <group key={`coat-${idx}`} position={[c.x, 0.56, -0.08]} rotation={[0, 0.14 * (idx - 1), 0]}>
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.0055, 0.0055, 0.16, 8]} />
            <meshStandardMaterial color="#B89660" metalness={0.92} />
          </mesh>
          <mesh geometry={coatGeo} scale={[1.05, 1.0, 0.36]} castShadow>
            <meshStandardMaterial color={c.color} roughness={0.88} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * 4. SCULPTURAL CERAMIC FLOOR PLANTER WITH ARCHING BOTANICALS
 */
const CeramicBotanicalPlanter: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { potGeo, stems } = useMemo(() => {
    const potPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.42, 0.24),
      new THREE.Vector2(0.44, 0.52),
      new THREE.Vector2(0.36, 0.72),
      new THREE.Vector2(0.32, 0.74),
      new THREE.Vector2(0.28, 0.65)
    ];
    const pot = new THREE.LatheGeometry(potPts, 32);

    const stemSpecs: [number, number, number, number][] = [
      [-0.45, 1.75, 0.22, 0.28],
      [0.48, 1.92, -0.18, 0.32],
      [0.12, 2.08, 0.42, 0.3],
      [-0.25, 1.55, -0.45, 0.26],
      [0.35, 1.48, 0.32, 0.25],
      [-0.08, 2.15, -0.12, 0.34]
    ];

    const built = stemSpecs.map(([tx, ty, tz, leafSize]) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.62, 0),
        new THREE.Vector3(tx * 0.45, ty * 0.68, tz * 0.45),
        new THREE.Vector3(tx, ty, tz)
      ]);
      return {
        tube: new THREE.TubeGeometry(curve, 14, 0.013, 8, false),
        tip: new THREE.Vector3(tx, ty, tz),
        dir: new THREE.Vector3(tx, 0.3, tz).normalize(),
        leafSize
      };
    });

    return { potGeo: pot, stems: built };
  }, []);

  useEffect(() => {
    return () => {
      potGeo.dispose();
      stems.forEach((s) => s.tube.dispose());
    };
  }, [potGeo, stems]);

  return (
    <group position={position}>
      <mesh geometry={potGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#E2D7C7" roughness={0.64} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.04, 24]} />
        <meshStandardMaterial color="#4A3E35" roughness={0.95} />
      </mesh>
      {stems.map((s, idx) => (
        <group key={`stem-${idx}`}>
          <mesh geometry={s.tube} castShadow>
            <meshStandardMaterial color="#3E5438" roughness={0.78} />
          </mesh>
          <mesh
            position={[s.tip.x, s.tip.y, s.tip.z]}
            rotation={[0.45, Math.atan2(s.dir.x, s.dir.z), 0.2]}
            scale={[s.leafSize * 0.72, 0.025, s.leafSize * 1.25]}
            castShadow
          >
            <sphereGeometry args={[1, 12, 10]} />
            <meshPhysicalMaterial color="#3B5B3A" roughness={0.34} clearcoat={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * 5. WALNUT-FRAMED MONOCHROME ARCHITECTURAL GALLERY PRINT
 */
const FramedGalleryPrint: React.FC<{
  position: [number, number, number];
  rotationY: number;
  variant: 'arch' | 'horizon';
}> = ({ position, rotationY, variant }) => {
  const artTex = useMemo(() => pbrTextures.getFramedArtTexture(variant), [variant]);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Slim Smoked Walnut Gallery Frame */}
      <mesh castShadow>
        <boxGeometry args={[1.56, 2.04, 0.06]} />
        <meshStandardMaterial color="#3E2A1E" roughness={0.55} />
      </mesh>
      {/* Cotton Mat & Fine-Art Print */}
      <mesh position={[0, 0, 0.034]}>
        <planeGeometry args={[1.44, 1.92]} />
        <meshStandardMaterial map={artTex} roughness={0.78} />
      </mesh>
    </group>
  );
};

/**
 * REAL-LIFE ARCHITECTURAL FINISHING LAYER
 * Serene, tactile ArchViz realism — zero cartoon mannequins or neon sci-fi effects.
 */
export const RealLifeDetails: React.FC = () => {
  const lightingMood = useStore((s) => s.lightingMood);
  const isNight = lightingMood === 'night';
  const isStudio = lightingMood === 'studio';

  const travertine = useMemo(() => pbrTextures.getTravertinePBR(3, 2), []);
  const waterMat = useMemo(() => createWaterCausticsMaterial(), []);
  const dappleMat = useMemo(() => createDappledSunMaterial(), []);

  useEffect(() => {
    waterMat.uniforms.uIntensity.value = isNight ? 0.72 : isStudio ? 0.7 : 1.05;
    waterMat.uniforms.uShallowColor.value.set(isNight ? '#3C546B' : '#8AA3A3');
    waterMat.uniforms.uDeepColor.value.set(isNight ? '#0E1724' : '#3E5459');

    dappleMat.uniforms.uStrength.value = isNight ? 0.03 : isStudio ? 0.07 : 0.19;
    dappleMat.uniforms.uSunColor.value.set(isNight ? '#93C5FD' : '#FFE8B6');
  }, [isNight, isStudio, waterMat, dappleMat]);

  useEffect(() => {
    return () => {
      waterMat.dispose();
      dappleMat.dispose();
    };
  }, [waterMat, dappleMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    waterMat.uniforms.uTime.value = t;
    dappleMat.uniforms.uTime.value = t;
  });

  return (
    <group name="real-life-enhancements">
      {/* Deep Recessed Roman Arched Gallery Bays */}
      <ArchedGalleryBay position={[0, 0, -14.35]} rotationY={0} width={5.8} height={5.2} travertine={travertine} isNight={isNight} />
      <ArchedGalleryBay position={[-14.35, 0, 0]} rotationY={Math.PI / 2} width={5.4} height={5.2} travertine={travertine} isNight={isNight} />
      <ArchedGalleryBay position={[14.35, 0, 0]} rotationY={-Math.PI / 2} width={5.4} height={5.2} travertine={travertine} isNight={isNight} />

      {/* Zen Reflection Water Basin around Central Olive Tree */}
      <group position={[0, 0, -0.5]}>
        <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <torusGeometry args={[2.96, 0.095, 14, 64]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            roughness={0.48}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[1.95, 2.94, 64]} />
          <meshStandardMaterial color="#252C2F" roughness={0.78} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.085, 0]} material={waterMat}>
          <ringGeometry args={[2.0, 2.93, 64]} />
        </mesh>
      </group>

      {/* Soft Dappled Sunlight Projection on Honed Limestone Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.016, 1.4]} material={dappleMat}>
        <planeGeometry args={[11.5, 11.5]} />
      </mesh>

      {/* Curved Brass Garment Rail, Full-Length Mirror & Floor Botanicals */}
      <GarmentBoutiqueRail position={[-7.8, 0, -7.8]} rotationY={Math.PI / 4} />
      <ArchedBoutiqueMirror position={[-9.8, 0, 6.8]} rotationY={2.15} />
      <CeramicBotanicalPlanter position={[-6.8, 0, 11.4]} />
      <CeramicBotanicalPlanter position={[6.8, 0, 11.4]} />

      {/* Walnut-Framed Fine-Art Architectural Prints on Curved Plaster Bays */}
      <FramedGalleryPrint position={[9.8, 2.55, -9.8]} rotationY={-Math.PI / 4} variant="arch" />
      <FramedGalleryPrint position={[10.4, 2.55, 8.8]} rotationY={-Math.PI * 0.68} variant="horizon" />
    </group>
  );
};
