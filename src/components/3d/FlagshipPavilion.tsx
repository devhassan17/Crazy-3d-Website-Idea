import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { pbrTextures } from '../../utils/pbrTextures';
import {
  createFloorRippleMaterial,
  createSheerCurtainMaterial,
  createSkyDomeMaterial,
  createVolumetricBeamMaterial
} from './shaders';
import { useStore } from '../../store/useStore';
import { playerState } from '../../utils/playerState';
import { CREATOR_CONFIG } from '../../config/creator';
import { RealLifeDetails } from './RealLifeDetails';

const FLOOR_NORMAL_SCALE = new THREE.Vector2(0.14, 0.14);
const PLASTER_NORMAL_SCALE = new THREE.Vector2(0.45, 0.45);
const BOUCLE_NORMAL_SCALE = new THREE.Vector2(0.85, 0.85);

/**
 * 1. LIVING SCULPTURAL INDOOR MEDITERRANEAN OLIVE TREE
 * Multi-branch gnarled TubeGeometry limbs + 620 instanced glossy sage-olive leaves.
 */
const IndoorOliveTree: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const leafCount = 620;

  const { branchGeos, branchTips } = useMemo(() => {
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.75, -0.05),
      new THREE.Vector3(-0.06, 1.55, 0.06),
      new THREE.Vector3(0.04, 2.25, -0.02)
    ]);

    const mainLimbs: [THREE.Vector3[], number][] = [
      [
        [
          new THREE.Vector3(0.0, 1.75, 0.0),
          new THREE.Vector3(-0.65, 2.45, 0.35),
          new THREE.Vector3(-1.35, 3.05, 0.55)
        ],
        0.052
      ],
      [
        [
          new THREE.Vector3(0.02, 1.85, 0.0),
          new THREE.Vector3(0.7, 2.55, 0.25),
          new THREE.Vector3(1.42, 3.15, 0.38)
        ],
        0.05
      ],
      [
        [
          new THREE.Vector3(-0.02, 1.95, 0.0),
          new THREE.Vector3(-0.45, 2.7, -0.68),
          new THREE.Vector3(-0.98, 3.35, -1.18)
        ],
        0.048
      ],
      [
        [
          new THREE.Vector3(0.04, 2.0, 0.0),
          new THREE.Vector3(0.58, 2.72, -0.58),
          new THREE.Vector3(1.15, 3.4, -1.05)
        ],
        0.046
      ],
      [
        [
          new THREE.Vector3(0.02, 2.1, 0.0),
          new THREE.Vector3(0.12, 2.85, 0.75),
          new THREE.Vector3(0.22, 3.5, 1.25)
        ],
        0.044
      ],
      [
        [
          new THREE.Vector3(0.04, 2.2, 0.0),
          new THREE.Vector3(-0.15, 3.15, -0.1),
          new THREE.Vector3(0.08, 3.95, 0.12)
        ],
        0.04
      ],
      [
        [
          new THREE.Vector3(-0.55, 2.38, 0.28),
          new THREE.Vector3(-0.95, 3.1, -0.15),
          new THREE.Vector3(-1.38, 3.62, -0.35)
        ],
        0.032
      ],
      [
        [
          new THREE.Vector3(0.62, 2.48, 0.22),
          new THREE.Vector3(1.05, 3.25, -0.25),
          new THREE.Vector3(1.38, 3.72, -0.42)
        ],
        0.032
      ]
    ];

    const geos: THREE.TubeGeometry[] = [new THREE.TubeGeometry(trunkCurve, 22, 0.135, 12, false)];
    const tips: THREE.Vector3[] = [];

    for (const [pts, radius] of mainLimbs) {
      const c = new THREE.CatmullRomCurve3(pts);
      geos.push(new THREE.TubeGeometry(c, 16, radius, 8, false));
      tips.push(pts[pts.length - 1]);
      tips.push(c.getPoint(0.7));
    }

    return { branchGeos: geos, branchTips: tips };
  }, []);

  useEffect(() => {
    return () => {
      branchGeos.forEach((g) => g.dispose());
    };
  }, [branchGeos]);

  // Populate 620 realistic slender Mediterranean olive leaves around the crown clusters
  useEffect(() => {
    if (!leavesRef.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let seed = 419;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const leafPalette = ['#5E7153', '#6E8262', '#4C5E44', '#7C8E6F', '#566A4E'];

    for (let i = 0; i < leafCount; i++) {
      const center = branchTips[i % branchTips.length];
      const rad = 0.22 + rand() * 0.85;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      dummy.position.set(
        center.x + Math.sin(phi) * Math.cos(theta) * rad,
        center.y + Math.cos(phi) * rad * 0.58 + 0.1,
        center.z + Math.sin(phi) * Math.sin(theta) * rad
      );
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI * 2, rand() * Math.PI);
      const s = 0.75 + rand() * 0.85;
      dummy.scale.set(0.055 * s, 0.015 * s, 0.155 * s);
      dummy.updateMatrix();
      leavesRef.current.setMatrixAt(i, dummy.matrix);

      color.set(leafPalette[(rand() * leafPalette.length) | 0]);
      leavesRef.current.setColorAt(i, color);
    }
    leavesRef.current.instanceMatrix.needsUpdate = true;
    if (leavesRef.current.instanceColor) leavesRef.current.instanceColor.needsUpdate = true;
  }, [branchTips]);

  return (
    <group position={position}>
      {/* Organic Gnarled Olive Trunk & Limbs */}
      {branchGeos.map((g, i) => (
        <mesh key={`limb-${i}`} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial color="#594A3E" roughness={0.92} />
        </mesh>
      ))}
      {/* 620 Instanced Glossy Silvery-Sage Olive Leaves */}
      <instancedMesh ref={leavesRef} args={[undefined, undefined, leafCount]} castShadow>
        <sphereGeometry args={[1, 6, 5]} />
        <meshStandardMaterial roughness={0.55} metalness={0.05} />
      </instancedMesh>
    </group>
  );
};

/**
 * 2. CLASSICAL FLUTED TRAVERTINE ROTUNDA COLUMNS (LatheGeometry — Zero Boxes)
 */
const RotundaColonnade: React.FC<{
  travertine: ReturnType<typeof pbrTextures.getTravertinePBR>;
}> = ({ travertine }) => {
  const columnGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.56, 0.18),
      new THREE.Vector2(0.46, 0.34),
      new THREE.Vector2(0.41, 0.52),
      new THREE.Vector2(0.38, 6.75),
      new THREE.Vector2(0.45, 7.02),
      new THREE.Vector2(0.56, 7.22),
      new THREE.Vector2(0.56, 7.42),
      new THREE.Vector2(0.0, 7.42)
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  useEffect(() => () => columnGeo.dispose(), [columnGeo]);

  // 10 monumental columns framing the curved rotunda (leaving the South panoramic entry open)
  const angles = [
    0.26 * Math.PI,
    0.43 * Math.PI,
    0.61 * Math.PI,
    0.79 * Math.PI,
    0.93 * Math.PI,
    1.07 * Math.PI,
    1.21 * Math.PI,
    1.39 * Math.PI,
    1.57 * Math.PI,
    1.74 * Math.PI
  ];

  return (
    <group>
      {angles.map((theta, idx) => {
        const r = 13.8;
        const x = Math.sin(theta) * r;
        const z = Math.cos(theta) * r;
        return (
          <mesh key={`col-${idx}`} geometry={columnGeo} position={[x, 0, z]} castShadow receiveShadow>
            <meshStandardMaterial
              map={travertine.map}
              normalMap={travertine.normalMap}
              roughnessMap={travertine.roughnessMap}
              roughness={0.58}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * 3. SCULPTURAL ORGANIC BOUCLÉ LOUNGE SOFA & WALNUT COFFEE TABLE
 * Rounded pillow curves — completely organic, zero boxy furniture!
 */
const BoutiqueLounge: React.FC<{
  position: [number, number, number];
  rotationY: number;
  boucle: ReturnType<typeof pbrTextures.getBoucleFabricPBR>;
  walnut: ReturnType<typeof pbrTextures.getWarmWalnutPBR>;
}> = ({ position, rotationY, boucle, walnut }) => {
  const tableGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.28, 0.14),
      new THREE.Vector2(0.24, 0.34),
      new THREE.Vector2(0.76, 0.38),
      new THREE.Vector2(0.78, 0.43),
      new THREE.Vector2(0.74, 0.45),
      new THREE.Vector2(0.0, 0.45)
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  const ceramicVaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.08, 0.0),
      new THREE.Vector2(0.14, 0.12),
      new THREE.Vector2(0.11, 0.24),
      new THREE.Vector2(0.055, 0.32),
      new THREE.Vector2(0.065, 0.36)
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  useEffect(() => {
    return () => {
      tableGeo.dispose();
      ceramicVaseGeo.dispose();
    };
  }, [tableGeo, ceramicVaseGeo]);

  const boucleMatProps = {
    map: boucle.map,
    normalMap: boucle.normalMap,
    normalScale: BOUCLE_NORMAL_SCALE,
    roughnessMap: boucle.roughnessMap,
    roughness: 0.92
  };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Soft Circular Woven Wool Area Rug */}
      <mesh position={[0, 0.012, 0.4]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.5, 0.02, 48]} />
        <meshStandardMaterial color="#DFD6C7" roughness={0.96} />
      </mesh>

      {/* Curved Organic Mario-Bellini Style Bouclé Modular Sofa */}
      <group position={[0, 0, -0.75]}>
        {/* 3 Plump Rounded Seat Pillows arranged in a subtle welcoming curve */}
        {[-0.86, 0, 0.86].map((xOff, i) => {
          const zCurve = Math.abs(xOff) * 0.18;
          const yRot = -xOff * 0.22;
          return (
            <group key={`seat-${i}`} position={[xOff, 0, zCurve]} rotation={[0, yRot, 0]}>
              {/* Base Cushion */}
              <mesh position={[0, 0.28, 0]} scale={[1.1, 0.62, 1.05]} castShadow receiveShadow>
                <sphereGeometry args={[0.44, 24, 18]} />
                <meshStandardMaterial {...boucleMatProps} />
              </mesh>
              {/* Curved Sculpted Backrest Bolster */}
              <mesh position={[0, 0.62, -0.34]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
                <capsuleGeometry args={[0.24, 0.46, 12, 20]} />
                <meshStandardMaterial {...boucleMatProps} />
              </mesh>
            </group>
          );
        })}
        {/* Rounded Sculptural Armrest Bolsters */}
        {[-1.32, 1.32].map((xArm, idx) => (
          <mesh
            key={`arm-${idx}`}
            position={[xArm, 0.46, 0.12]}
            rotation={[Math.PI / 2, 0, idx === 0 ? 0.22 : -0.22]}
            castShadow
          >
            <capsuleGeometry args={[0.21, 0.56, 12, 20]} />
            <meshStandardMaterial {...boucleMatProps} />
          </mesh>
        ))}
      </group>

      {/* Lathe-Turned Solid Walnut Sculptural Coffee Table */}
      <group position={[0, 0, 0.72]}>
        <mesh geometry={tableGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={walnut.map}
            normalMap={walnut.normalMap}
            roughnessMap={walnut.roughnessMap}
            roughness={0.44}
          />
        </mesh>
        {/* Sculptural Ceramic Vase on Coffee Table */}
        <mesh geometry={ceramicVaseGeo} position={[-0.22, 0.45, -0.08]} castShadow>
          <meshStandardMaterial color="#EFEAE0" roughness={0.65} />
        </mesh>
        {/* Ceramic Espresso Cup & Saucer */}
        <mesh position={[0.24, 0.465, 0.14]}>
          <cylinderGeometry args={[0.08, 0.06, 0.015, 20]} />
          <meshStandardMaterial color="#F4EFE6" roughness={0.25} />
        </mesh>
        <mesh position={[0.24, 0.505, 0.14]} castShadow>
          <cylinderGeometry args={[0.048, 0.036, 0.065, 20]} />
          <meshStandardMaterial color="#F4EFE6" roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 4. CURVED TRAVERTINE CONCIERGE & RECEPTION COUNTER + LUXURY SHOPPING BAGS
 */
const ConciergeReception: React.FC<{
  position: [number, number, number];
  rotationY: number;
  travertine: ReturnType<typeof pbrTextures.getTravertinePBR>;
  walnut: ReturnType<typeof pbrTextures.getWarmWalnutPBR>;
  onOpenBag: () => void;
}> = ({ position, rotationY, travertine, walnut, onOpenBag }) => {
  const counterGeo = useMemo(() => {
    // Smooth stadium rounded reception desk (Zero sharp corners!)
    const shape = new THREE.Shape();
    shape.absarc(-0.78, 0, 0.42, Math.PI / 2, (3 * Math.PI) / 2, false);
    shape.absarc(0.78, 0, 0.42, -Math.PI / 2, Math.PI / 2, false);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.0,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 6,
      curveSegments: 24
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => () => counterGeo.dispose(), [counterGeo]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onOpenBag();
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      {/* Rounded Travertine Monolith Reception Counter */}
      <mesh geometry={counterGeo} position={[0, 0.04, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          roughnessMap={travertine.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      {/* Warm Walnut Rounded Inset Tabletop */}
      <mesh geometry={counterGeo} position={[0, 1.04, 0]} scale={[0.96, 0.05, 0.96]} castShadow>
        <meshPhysicalMaterial
          map={walnut.map}
          normalMap={walnut.normalMap}
          roughness={0.32}
          clearcoat={0.5}
        />
      </mesh>
      {/* Sleek Brass Table Lamp on Reception */}
      <group position={[-0.68, 1.08, 0]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.065, 0.28, 24]} />
          <meshStandardMaterial color="#C8A262" metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.29, 0]} castShadow>
          <sphereGeometry args={[0.14, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#C8A262" metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#FFFBEB" emissive="#FFE4B0" emissiveIntensity={2.0} toneMapped={false} />
        </mesh>
      </group>
      {/* Curved Luxury Matte Boutique Shopping Bag on Counter */}
      <group position={[0.58, 1.09, 0.04]} rotation={[0, -0.32, 0]}>
        <mesh position={[0, 0.17, 0]} castShadow>
          <boxGeometry args={[0.26, 0.34, 0.11]} />
          <meshStandardMaterial color="#F3EDE2" roughness={0.75} />
        </mesh>
        {/* Ribbon Handles */}
        {[-0.04, 0.04].map((zH, i) => (
          <mesh key={`handle-${i}`} position={[0, 0.35, zH]}>
            <torusGeometry args={[0.052, 0.007, 8, 18, Math.PI]} />
            <meshStandardMaterial color="#181614" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * 5. MAIN CURVED VAULTED ARCHITECTURAL ROTUNDA PAVILION
 */
export const FlagshipPavilion: React.FC = () => {
  const lightingMood = useStore((s) => s.lightingMood);
  const graphicsQuality = useStore((s) => s.graphicsQuality);
  const glideToFloorPoint = useStore((s) => s.glideToFloorPoint);
  const openModal = useStore((s) => s.openModal);
  const activeModal = useStore((s) => s.activeModal);

  const isNight = lightingMood === 'night';
  const isStudio = lightingMood === 'studio';

  // Paired Natural Real-Life PBR Texture Sets
  const limestoneFloor = useMemo(() => pbrTextures.getHonedLimestonePBR(6, 6), []);
  const plasterWalls = useMemo(() => pbrTextures.getLimewashPlasterPBR(8, 2), []);
  const travertine = useMemo(() => pbrTextures.getTravertinePBR(3, 2), []);
  const walnut = useMemo(() => pbrTextures.getWarmWalnutPBR(3, 2), []);
  const boucle = useMemo(() => pbrTextures.getBoucleFabricPBR(4, 4), []);

  // Embossed Gallery Signs & Creator Plaque
  const signAtrium = useMemo(
    () => pbrTextures.getGallerySignTexture('MANAGEMYWEB.CO', 'HOROLOGY  •  OPTICS  •  3D FLAGSHIP'),
    []
  );
  const signFootwear = useMemo(
    () => pbrTextures.getGallerySignTexture('FOOTWEAR', 'MILAN ARCHITECTURAL SILHOUETTES'),
    []
  );
  const signTech = useMemo(
    () => pbrTextures.getGallerySignTexture('ACOUSTICS & TECH', 'CNC-MACHINED INDUSTRIAL OBJECTS'),
    []
  );
  const creatorPlaque = useMemo(
    () => pbrTextures.getCreatorPlaqueTexture(CREATOR_CONFIG.studioName, CREATOR_CONFIG.roleTitle),
    []
  );

  // Sculpted Vaulted Rotunda Dome Ceiling + Central Curved Olive-Tree Island Counter (LatheGeometry)
  const { domeGeo, domeRibGeos, islandCounterGeo, studioStandGeo } = useMemo(() => {
    // Graceful parabolic dome curving from wall top (r=15.0, y=7.3) up to open circular Oculus Skylight (r=5.2, y=9.8)
    const domePts = [
      new THREE.Vector2(15.2, 7.25),
      new THREE.Vector2(13.2, 7.95),
      new THREE.Vector2(10.8, 8.75),
      new THREE.Vector2(8.0, 9.42),
      new THREE.Vector2(5.2, 9.75),
      new THREE.Vector2(5.2, 10.35)
    ];
    const dome = new THREE.LatheGeometry(domePts, 64);

    // 12 radial curved dome ribs converging on the oculus skylight
    const ribs: THREE.TubeGeometry[] = [];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.sin(ang) * 14.7, 7.28, Math.cos(ang) * 14.7),
        new THREE.Vector3(Math.sin(ang) * 10.6, 8.7, Math.cos(ang) * 10.6),
        new THREE.Vector3(Math.sin(ang) * 5.25, 9.72, Math.cos(ang) * 5.25)
      ]);
      ribs.push(new THREE.TubeGeometry(curve, 18, 0.085, 8, false));
    }

    // Central Sculpted Circular Travertine Fragrance Bar + Planter Basin (LatheGeometry!)
    const islandPts = [
      new THREE.Vector2(1.12, 0.88),
      new THREE.Vector2(1.12, 0.96),
      new THREE.Vector2(2.38, 0.96),
      new THREE.Vector2(2.44, 0.91),
      new THREE.Vector2(2.34, 0.52),
      new THREE.Vector2(2.14, 0.16),
      new THREE.Vector2(1.96, 0.14),
      new THREE.Vector2(1.96, 0.0)
    ];
    const island = new THREE.LatheGeometry(islandPts, 64);

    // Sculpted Curved Pedestal for Creator Showcase Plaque
    const standPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.32, 0.08),
      new THREE.Vector2(0.22, 0.55),
      new THREE.Vector2(0.30, 1.02),
      new THREE.Vector2(0.34, 1.06),
      new THREE.Vector2(0.0, 1.06)
    ];
    const stand = new THREE.LatheGeometry(standPts, 36);

    return { domeGeo: dome, domeRibGeos: ribs, islandCounterGeo: island, studioStandGeo: stand };
  }, []);

  // Custom GLSL Shaders
  const skyDomeMat = useMemo(() => createSkyDomeMaterial(), []);
  const beamMat = useMemo(() => createVolumetricBeamMaterial('#FFF4DC', 0.055), []);
  const rippleMat = useMemo(() => createFloorRippleMaterial(), []);
  const curtainMat = useMemo(() => createSheerCurtainMaterial('#F5EFE5'), []);

  const rippleMeshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (lightingMood === 'night') {
      skyDomeMat.uniforms.uTopColor.value.set('#081022');
      skyDomeMat.uniforms.uHorizonColor.value.set('#223354');
      skyDomeMat.uniforms.uBottomColor.value.set('#0B0E17');
      beamMat.uniforms.uColor.value.set('#93C5FD');
      beamMat.uniforms.uOpacity.value = 0.04;
      curtainMat.uniforms.uColor.value.set('#B4ABA0');
      curtainMat.uniforms.uLightTint.value.set('#D8C8B4');
    } else if (lightingMood === 'studio') {
      skyDomeMat.uniforms.uTopColor.value.set('#DCE3EC');
      skyDomeMat.uniforms.uHorizonColor.value.set('#F8FAFC');
      skyDomeMat.uniforms.uBottomColor.value.set('#CBD5E1');
      beamMat.uniforms.uColor.value.set('#FFFFFF');
      beamMat.uniforms.uOpacity.value = 0.032;
      curtainMat.uniforms.uColor.value.set('#FAF8F5');
      curtainMat.uniforms.uLightTint.value.set('#FFFFFF');
    } else {
      // Sun-drenched Milan / Mediterranean Golden Daylight
      skyDomeMat.uniforms.uTopColor.value.set('#5C87B8');
      skyDomeMat.uniforms.uHorizonColor.value.set('#F7DFC2');
      skyDomeMat.uniforms.uBottomColor.value.set('#D8C9B8');
      beamMat.uniforms.uColor.value.set('#FFF2D2');
      beamMat.uniforms.uOpacity.value = 0.06;
      curtainMat.uniforms.uColor.value.set('#F5EFE5');
      curtainMat.uniforms.uLightTint.value.set('#FFF6E3');
    }
  }, [lightingMood, skyDomeMat, beamMat, curtainMat]);

  useEffect(() => {
    return () => {
      domeGeo.dispose();
      domeRibGeos.forEach((g) => g.dispose());
      islandCounterGeo.dispose();
      studioStandGeo.dispose();
      skyDomeMat.dispose();
      beamMat.dispose();
      rippleMat.dispose();
      curtainMat.dispose();
    };
  }, [domeGeo, domeRibGeos, islandCounterGeo, studioStandGeo, skyDomeMat, beamMat, rippleMat, curtainMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    beamMat.uniforms.uTime.value = t;
    curtainMat.uniforms.uTime.value = t;

    const elapsed = performance.now() / 1000 - playerState.rippleTime;
    const progress = Math.min(1.0, Math.max(0.0, elapsed / 0.85));
    rippleMat.uniforms.uProgress.value = progress;
    if (rippleMeshRef.current && progress < 1.0) {
      rippleMeshRef.current.position.set(playerState.rippleX, 0.024, playerState.rippleZ);
    }
  });

  const handleFloorClick = (e: { point: THREE.Vector3; stopPropagation: () => void; delta?: number }) => {
    if (activeModal !== null) return;
    if (!e.delta || e.delta < 6) {
      glideToFloorPoint(e.point.x, e.point.z);
    }
  };

  const coveGlow = isNight ? 2.1 : isStudio ? 1.2 : 1.5;
  const coveTint = isNight ? '#F8CB7F' : '#FFF1D0';

  return (
    <group name="flagship-rotunda-pavilion">
      {/* ======================================================== */}
      {/* 1. ATMOSPHERIC SKY DOME & SUNLIT EXTERIOR COURTYARD      */}
      {/* ======================================================== */}
      <mesh material={skyDomeMat}>
        <sphereGeometry args={[85, 32, 24]} />
      </mesh>

      {/* Exterior Courtyard Stone Terrace & Mediterranean Cypress Trees visible through South Glass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 22]} receiveShadow>
        <circleGeometry args={[32, 48]} />
        <meshStandardMaterial color={isNight ? '#1E222B' : '#CFC3B2'} roughness={0.85} />
      </mesh>
      {[-11, -5.5, 5.5, 11].map((xTree, idx) => (
        <group key={`ext-cypress-${idx}`} position={[xTree, 0, 21.5 + (idx % 2) * 3.5]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.14, 0.2, 2.4, 10]} />
            <meshStandardMaterial color="#59473A" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.6, 0]} scale={[1, 2.8, 1]}>
            <sphereGeometry args={[1.05, 16, 14]} />
            <meshStandardMaterial color={isNight ? '#1E3124' : '#4C6848'} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* ======================================================== */}
      {/* 2. CIRCULAR HONED ITALIAN LIMESTONE FLOOR (SATIN SHEEN)  */}
      {/* ======================================================== */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <circleGeometry args={[15.3, 64]} />
        {graphicsQuality !== 'performance' ? (
          <MeshReflectorMaterial
            key={`limestone-reflect-${graphicsQuality}-${lightingMood}`}
            blur={graphicsQuality === 'ultra' ? [420, 140] : [260, 90]}
            resolution={graphicsQuality === 'ultra' ? 1024 : 512}
            mixBlur={0.92}
            mixStrength={isNight ? 1.75 : isStudio ? 0.85 : 0.95}
            roughness={isNight ? 0.42 : 0.46}
            depthScale={0.5}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color={isNight ? '#6E6962' : isStudio ? '#E2DDD5' : '#D9D0C3'}
            metalness={0.08}
            map={limestoneFloor.map}
            normalMap={limestoneFloor.normalMap}
            normalScale={FLOOR_NORMAL_SCALE}
            roughnessMap={limestoneFloor.roughnessMap}
            mirror={isNight ? 0.38 : 0.32}
          />
        ) : (
          <meshStandardMaterial
            color={isNight ? '#6E6962' : '#D9D0C3'}
            map={limestoneFloor.map}
            normalMap={limestoneFloor.normalMap}
            normalScale={FLOOR_NORMAL_SCALE}
            roughnessMap={limestoneFloor.roughnessMap}
            roughness={0.34}
            metalness={0.14}
          />
        )}
      </mesh>

      {/* Subtle Brushed-Brass Concentric Floor Medallion Inlay Rings */}
      {[4.8, 12.2].map((rad, i) => (
        <mesh key={`floor-ring-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.5]}>
          <ringGeometry args={[rad - 0.03, rad, 64]} />
          <meshStandardMaterial color="#C8A262" metalness={0.92} roughness={0.22} />
        </mesh>
      ))}

      {/* Custom GLSL Interactive Ground Ripple */}
      <mesh
        ref={rippleMeshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.024, 0]}
        material={rippleMat}
      >
        <planeGeometry args={[2.0, 2.0]} />
      </mesh>

      {/* ======================================================== */}
      {/* 3. CURVED VENETIAN LIMEWASH ROTUNDA WALL & DOMED OCULUS  */}
      {/* ======================================================== */}
      {/* Main Sweeping Curved Plaster Wall (260° arc, leaving wide South Panoramic Glass Facade open) */}
      <mesh position={[0, 3.7, 0]} receiveShadow>
        <cylinderGeometry args={[15.0, 15.0, 7.5, 64, 1, true, 0.26 * Math.PI, 1.48 * Math.PI]} />
        <meshStandardMaterial
          color={isNight ? '#686158' : '#EFE7DB'}
          map={plasterWalls.map}
          normalMap={plasterWalls.normalMap}
          normalScale={PLASTER_NORMAL_SCALE}
          roughnessMap={plasterWalls.roughnessMap}
          roughness={0.82}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Curved Architectural Cornice Molding Ring at Wall Top */}
      <mesh position={[0, 7.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[14.88, 0.18, 12, 64]} />
        <meshStandardMaterial color={isNight ? '#6E675E' : '#E5DCCE'} roughness={0.7} />
      </mesh>

      {/* Subtle Warm Architectural Cove Grazing (Natural Daylight Feel — Zero Sci-Fi Neon) */}
      <mesh position={[0, 7.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[14.72, 0.025, 8, 64]} />
        <meshStandardMaterial color="#FFF" emissive={coveTint} emissiveIntensity={isNight ? 1.5 : 0.7} />
      </mesh>

      {/* 10 Classical Lathe-Turned Travertine Columns framing the Rotunda */}
      <RotundaColonnade travertine={travertine} />

      {/* Sweeping Curved Panoramic South Glass Facade + Slender Bronze Mullions */}
      <mesh position={[0, 3.7, 0]}>
        <cylinderGeometry args={[14.95, 14.95, 7.4, 32, 1, true, -0.26 * Math.PI, 0.52 * Math.PI]} />
        <meshPhysicalMaterial
          color="#EAF2FA"
          transparent
          opacity={0.14}
          roughness={0.04}
          metalness={0.1}
          clearcoat={1.0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[-0.22, -0.11, 0, 0.11, 0.22].map((frac, i) => {
        const ang = frac * Math.PI;
        return (
          <mesh key={`glass-mul-${i}`} position={[Math.sin(ang) * 14.88, 3.7, Math.cos(ang) * 14.88]}>
            <cylinderGeometry args={[0.045, 0.045, 7.4, 12]} />
            <meshStandardMaterial color="#3A332C" metalness={0.85} roughness={0.28} />
          </mesh>
        );
      })}

      {/* Softly Billowing Floor-to-Ceiling Sheer Linen Drapes flanking the South Window (GLSL Cloth Shader) */}
      <mesh position={[-9.5, 3.65, 10.6]} rotation={[0, 0.72, 0]} material={curtainMat}>
        <planeGeometry args={[3.4, 7.2, 28, 20]} />
      </mesh>
      <mesh position={[9.5, 3.65, 10.6]} rotation={[0, -0.72, 0]} material={curtainMat}>
        <planeGeometry args={[3.4, 7.2, 28, 20]} />
      </mesh>

      {/* Sculpted Parabolic Vaulted Dome Ceiling & Glowing Circular Oculus Skylight */}
      <mesh geometry={domeGeo} receiveShadow>
        <meshStandardMaterial
          color={isNight ? '#524D46' : '#EFE8DD'}
          map={plasterWalls.map}
          roughness={0.86}
          side={THREE.BackSide}
        />
      </mesh>
      {/* 12 Curved Architectural Dome Ribs */}
      {domeRibGeos.map((g, i) => (
        <mesh key={`rib-${i}`} geometry={g}>
          <meshStandardMaterial color={isNight ? '#5C564E' : '#DFD5C5'} roughness={0.72} />
        </mesh>
      ))}
      {/* Brushed Brass Oculus Skylight Rim & Soft Warm Halo */}
      <mesh position={[0, 9.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.25, 0.12, 16, 64]} />
        <meshStandardMaterial color="#C8A262" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, 9.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[5.12, 0.04, 10, 64]} />
        <meshStandardMaterial color="#FFF" emissive={coveTint} emissiveIntensity={coveGlow * 1.15} toneMapped={false} />
      </mesh>

      {/* Suspended Circular Satin-Brass Museum Track Light Ring + Cylindrical Spotlights */}
      <group position={[0, 5.85, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[9.4, 0.04, 12, 64]} />
          <meshStandardMaterial color="#B8925A" metalness={0.92} roughness={0.22} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => {
          const ang = (i / 12) * Math.PI * 2;
          return (
            <group
              key={`spot-${i}`}
              position={[Math.sin(ang) * 9.4, -0.14, Math.cos(ang) * 9.4]}
              rotation={[0.35, ang, 0]}
            >
              <mesh>
                <cylinderGeometry args={[0.055, 0.068, 0.22, 14]} />
                <meshStandardMaterial color="#1F1D1A" metalness={0.78} roughness={0.28} />
              </mesh>
              {/* Warm 2700K Architectural Museum Spotlight Bulb */}
              <mesh position={[0, -0.105, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.052, 16]} />
                <meshStandardMaterial
                  color="#FFF9EB"
                  emissive="#FFD591"
                  emissiveIntensity={isNight ? 2.4 : 0.55}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Soft Volumetric Oculus Sunbeam Cone (Clean Natural Air — Zero Floating Glitter Particles) */}
      <mesh position={[0.4, 4.9, -0.2]} rotation={[0.14, 0, -0.16]} material={beamMat}>
        <cylinderGeometry args={[4.4, 6.2, 9.6, 32, 1, true]} />
      </mesh>

      {/* ======================================================== */}
      {/* 4. EMBOSSED ARCHITECTURAL WING SIGNS (CURVED PLACEMENT)  */}
      {/* ======================================================== */}
      <mesh position={[0, 5.15, -14.6]}>
        <planeGeometry args={[6.4, 1.38]} />
        <meshBasicMaterial map={signAtrium} transparent />
      </mesh>
      <mesh position={[-14.6, 5.15, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.8, 1.25]} />
        <meshBasicMaterial map={signFootwear} transparent />
      </mesh>
      <mesh position={[14.6, 5.15, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5.8, 1.25]} />
        <meshBasicMaterial map={signTech} transparent />
      </mesh>

      {/* ======================================================== */}
      {/* 5. CENTRAL CURVED TRAVERTINE RING + LIVING OLIVE TREE    */}
      {/* ======================================================== */}
      <group position={[0, 0, -0.5]}>
        {/* Sculpted Lathe-Turned Circular Travertine Fragrance Counter */}
        <mesh geometry={islandCounterGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            roughnessMap={travertine.roughnessMap}
            roughness={0.44}
          />
        </mesh>
        {/* Subtle Recessed Architectural Under-Shadow Glow */}
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.0, 0.018, 10, 48]} />
          <meshStandardMaterial color="#FFF6E5" emissive="#F5CE87" emissiveIntensity={isNight ? 1.2 : 0.45} />
        </mesh>
        {/* Brushed Brass Counter Lip Trim */}
        <mesh position={[0, 0.945, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.41, 0.016, 10, 64]} />
          <meshStandardMaterial color="#C8A262" metalness={0.94} roughness={0.18} />
        </mesh>
        {/* Natural River-Pebble Soil Bed inside Central Planter Basin */}
        <mesh position={[0, 0.88, 0]} receiveShadow>
          <cylinderGeometry args={[1.13, 1.13, 0.05, 36]} />
          <meshStandardMaterial color="#584D42" roughness={0.95} />
        </mesh>

        {/* Living Sculptural Indoor Olive Tree rising toward the Oculus Skylight */}
        <IndoorOliveTree position={[0, 0.88, 0]} />

        {/* Architectural Warm Ground Uplights grazing the Olive Tree Canopy at Night */}
        {isNight && (
          <>
            <pointLight position={[0, 1.35, 0]} color="#FFC470" intensity={9} distance={7.5} decay={2} />
            {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
              <mesh
                key={`tree-uplight-${i}`}
                position={[Math.cos(ang) * 0.72, 0.91, Math.sin(ang) * 0.72]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[0.065, 16]} />
                <meshStandardMaterial
                  color="#FFF8E6"
                  emissive="#FFCC80"
                  emissiveIntensity={2.1}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </>
        )}
      </group>

      {/* ======================================================== */}
      {/* 6. ORGANIC BOUCLÉ LOUNGE, RECEPTION & STUDIO PLAQUE      */}
      {/* ======================================================== */}
      {/* Southwest Boutique Lounge Alcove */}
      <BoutiqueLounge position={[-5.8, 0, 7.2]} rotationY={0.62} boucle={boucle} walnut={walnut} />

      {/* Southeast Curved Travertine Concierge & Express Checkout Reception */}
      <ConciergeReception
        position={[5.8, 0, 6.8]}
        rotationY={-0.62}
        travertine={travertine}
        walnut={walnut}
        onOpenBag={() => openModal('cart_drawer')}
      />

      {/* Sculpted Curved Studio Showcase Easel ("Managemyweb.co Pricing & 3D Stores") */}
      <group
        position={[3.6, 0, 9.2]}
        rotation={[0, -0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          openModal('commission');
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <mesh geometry={studioStandGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            roughness={0.48}
          />
        </mesh>
        <group position={[0, 1.54, 0]} rotation={[-0.22, 0, 0]}>
          {/* Rounded Brass-Trimmed Gallery Plaque */}
          <mesh castShadow>
            <boxGeometry args={[0.82, 1.02, 0.04]} />
            <meshStandardMaterial color="#C8A262" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[0.76, 0.96]} />
            <meshBasicMaterial map={creatorPlaque} />
          </mesh>
        </group>
      </group>

      {/* Real-Life Arched Niches, Water Reflection Pool, Garment Rail, Mirror, Planters & Fine-Art Prints */}
      <RealLifeDetails />
    </group>
  );
};
