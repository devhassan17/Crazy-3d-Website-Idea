import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { pbrTextures } from '../../utils/pbrTextures';
import {
  createAtriumDustMaterial,
  createFloorRippleMaterial,
  createSkyDomeMaterial,
  createVolumetricBeamMaterial
} from './shaders';
import { useStore } from '../../store/useStore';
import { playerState } from '../../utils/playerState';
import { CREATOR_CONFIG } from '../../config/creator';

const FLOOR_NORMAL_SCALE = new THREE.Vector2(0.18, 0.18);
const WALNUT_NORMAL_SCALE = new THREE.Vector2(1.1, 1.1);

/**
 * Instanced Architectural Walnut Ceiling Louvers (1 WebGL draw call for 32 beams)
 */
const CeilingLouvers: React.FC = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 28;

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    // West wing ceiling slats (X: -14.8 to -7.8)
    for (let i = 0; i < 14; i++) {
      const z = -13 + i * 2.0;
      dummy.position.set(-11.4, 7.35, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(7.6, 0.34, 0.14);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx++, dummy.matrix);
    }

    // East wing ceiling slats (X: +7.8 to +14.8)
    for (let i = 0; i < 14; i++) {
      const z = -13 + i * 2.0;
      dummy.position.set(11.4, 7.35, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(7.6, 0.34, 0.14);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx++, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#3B261A" roughness={0.55} metalness={0.08} />
    </instancedMesh>
  );
};

/**
 * GPU-Animated Volumetric Atrium Dust Motes
 */
const AtriumDustMotes: React.FC<{ visible: boolean }> = ({ visible }) => {
  const material = useMemo(() => createAtriumDustMaterial('#F6DF9F'), []);

  const geometry = useMemo(() => {
    const count = 110;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 1] = 0.8 + Math.random() * 6.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 11;
      scales[i] = 0.6 + Math.random() * 1.4;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  if (!visible) return null;
  return <points geometry={geometry} material={material} />;
};

/**
 * Main Architectural Flagship Pavilion:
 * - Real-time planar mirror reflections on honed Nero Marquina floor
 * - Paired Sobel Normal & Roughness PBR surfaces (Travertine, Walnut, Brushed Titanium)
 * - Custom GLSL Volumetric Skylight God-Rays & Ground Click Ripple
 * - Physical 3D Creator Studio Plaque & Concierge Checkout Counter
 */
export const FlagshipPavilion: React.FC = () => {
  const lightingMood = useStore((s) => s.lightingMood);
  const graphicsQuality = useStore((s) => s.graphicsQuality);
  const glideToFloorPoint = useStore((s) => s.glideToFloorPoint);
  const openModal = useStore((s) => s.openModal);
  const activeModal = useStore((s) => s.activeModal);

  const isNight = lightingMood === 'night';
  const isStudio = lightingMood === 'studio';

  // Paired PBR Texture Sets (Albedo + Sobel Normal + Roughness)
  const darkMarble = useMemo(() => pbrTextures.getDarkMarblePBR(7, 7), []);
  const travertineWall = useMemo(() => pbrTextures.getTravertinePBR(5, 2), []);
  const travertinePlinth = useMemo(() => pbrTextures.getTravertinePBR(2, 1), []);
  const walnutSlats = useMemo(() => pbrTextures.getWalnutSlatsPBR(6, 2), []);
  const brushedMetal = useMemo(() => pbrTextures.getBrushedMetalPBR(4, 2), []);

  // Architectural Signs & Creator Plaque
  const signAtrium = useMemo(
    () => pbrTextures.getGallerySignTexture('AETHER // ATELIER', 'HOROLOGY  •  OPTICS  •  PRIVATE VAULT'),
    []
  );
  const signFootwear = useMemo(
    () => pbrTextures.getGallerySignTexture('FOOTWEAR GALLERY', 'TECHNICAL SILHOUETTES  •  MILAN EDITION'),
    []
  );
  const signTech = useMemo(
    () => pbrTextures.getGallerySignTexture('ACOUSTICS & OPTICS', 'CNC-MACHINED INDUSTRIAL HARDWARE'),
    []
  );
  const creatorPlaque = useMemo(
    () => pbrTextures.getCreatorPlaqueTexture(CREATOR_CONFIG.studioName, CREATOR_CONFIG.roleTitle),
    []
  );

  // Custom GLSL Shaders
  const skyDomeMat = useMemo(() => createSkyDomeMaterial(), []);
  const beamMat = useMemo(() => createVolumetricBeamMaterial('#FFF0CE', 0.075), []);
  const rippleMat = useMemo(() => createFloorRippleMaterial(), []);
  const rippleMeshRef = useRef<THREE.Mesh>(null);
  const haloRingRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (lightingMood === 'night') {
      skyDomeMat.uniforms.uTopColor.value.set('#050814');
      skyDomeMat.uniforms.uHorizonColor.value.set('#182442');
      skyDomeMat.uniforms.uBottomColor.value.set('#04060A');
      beamMat.uniforms.uColor.value.set('#7DD3FC');
      beamMat.uniforms.uOpacity.value = 0.055;
    } else if (lightingMood === 'studio') {
      skyDomeMat.uniforms.uTopColor.value.set('#CBD5E1');
      skyDomeMat.uniforms.uHorizonColor.value.set('#F8FAFC');
      skyDomeMat.uniforms.uBottomColor.value.set('#94A3B8');
      beamMat.uniforms.uColor.value.set('#FFFFFF');
      beamMat.uniforms.uOpacity.value = 0.04;
    } else {
      skyDomeMat.uniforms.uTopColor.value.set('#1F3A5F');
      skyDomeMat.uniforms.uHorizonColor.value.set('#F2C79B');
      skyDomeMat.uniforms.uBottomColor.value.set('#1A1D24');
      beamMat.uniforms.uColor.value.set('#FFE8BD');
      beamMat.uniforms.uOpacity.value = 0.085;
    }
  }, [lightingMood, skyDomeMat, beamMat]);

  useEffect(() => {
    return () => {
      skyDomeMat.dispose();
      beamMat.dispose();
      rippleMat.dispose();
    };
  }, [skyDomeMat, beamMat, rippleMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    beamMat.uniforms.uTime.value = t;

    if (haloRingRef.current) {
      haloRingRef.current.rotation.z = t * 0.08;
    }

    // Update interactive ground ripple wave
    const elapsed = performance.now() / 1000 - playerState.rippleTime;
    const progress = Math.min(1.0, Math.max(0.0, elapsed / 0.85));
    rippleMat.uniforms.uProgress.value = progress;
    if (rippleMeshRef.current && progress < 1.0) {
      rippleMeshRef.current.position.set(playerState.rippleX, 0.025, playerState.rippleZ);
    }
  });

  const handleFloorClick = (e: { point: THREE.Vector3; stopPropagation: () => void; delta?: number }) => {
    if (activeModal !== null) return;
    if (!e.delta || e.delta < 6) {
      glideToFloorPoint(e.point.x, e.point.z);
    }
  };

  // Emissive LED intensity scales with mood for crisp HDR bloom
  const coveIntensity = isNight ? 2.8 : isStudio ? 1.5 : 2.0;
  const coveColor = isNight ? '#F8C56C' : isStudio ? '#FFFFFF' : '#FFE4B5';

  return (
    <group name="flagship-pavilion">
      {/* ======================================================== */}
      {/* 1. PANORAMIC GLSL SKY DOME & EXTERIOR ARCHITECTURAL VIEW */}
      {/* ======================================================== */}
      <mesh material={skyDomeMat}>
        <sphereGeometry args={[75, 32, 24]} />
      </mesh>

      {/* Exterior Minimalist Skyline Silhouettes visible through South Curtain Wall */}
      {[
        [-16, 10, 34, 9, 22, 6],
        [-4, 14, 38, 11, 28, 6],
        [10, 11, 35, 10, 24, 6],
        [22, 8, 32, 8, 18, 6]
      ].map(([x, y, z, w, h, d], idx) => (
        <mesh key={`tower-${idx}`} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            color={isNight ? '#0B101C' : isStudio ? '#CBD5E1' : '#1E2532'}
            roughness={0.5}
            metalness={0.4}
          />
        </mesh>
      ))}

      {/* ======================================================== */}
      {/* 2. REAL-TIME PLANAR REFLECTIVE HONED BASALT FLOOR        */}
      {/* ======================================================== */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <planeGeometry args={[32, 32]} />
        {graphicsQuality !== 'performance' ? (
          <MeshReflectorMaterial
            key={`reflector-${graphicsQuality}`}
            blur={graphicsQuality === 'ultra' ? [260, 90] : [180, 60]}
            resolution={graphicsQuality === 'ultra' ? 1024 : 512}
            mixBlur={0.85}
            mixStrength={isNight ? 2.4 : isStudio ? 1.4 : 1.85}
            roughness={0.34}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.35}
            color={isStudio ? '#CBD2DC' : '#1E222A'}
            metalness={0.35}
            map={darkMarble.map}
            normalMap={darkMarble.normalMap}
            normalScale={FLOOR_NORMAL_SCALE}
            roughnessMap={darkMarble.roughnessMap}
            mirror={0.55}
          />
        ) : (
          <meshStandardMaterial
            color={isStudio ? '#CBD2DC' : '#1E222A'}
            map={darkMarble.map}
            normalMap={darkMarble.normalMap}
            roughnessMap={darkMarble.roughnessMap}
            roughness={0.28}
            metalness={0.25}
          />
        )}
      </mesh>

      {/* Recessed Brushed Brass Floor Inlay Frame delineating the Grand Atrium */}
      {[
        [0, 0.008, -7.2, 14.4, 0.06],
        [0, 0.008, 6.2, 14.4, 0.06],
        [-7.2, 0.008, -0.5, 0.06, 13.4],
        [7.2, 0.008, -0.5, 0.06, 13.4]
      ].map(([x, y, z, w, d], i) => (
        <mesh key={`inlay-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}

      {/* Custom GLSL Interactive Ground Ripple Waypoint */}
      <mesh
        ref={rippleMeshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.025, 0]}
        material={rippleMat}
      >
        <planeGeometry args={[2.1, 2.1]} />
      </mesh>

      {/* ======================================================== */}
      {/* 3. ARCHITECTURAL WALLS (TRAVERTINE, WALNUT & TITANIUM)   */}
      {/* ======================================================== */}
      {/* NORTH FEATURE WALL (Z = -15.6) — Honed Roman Travertine */}
      <mesh position={[0, 3.9, -15.6]} receiveShadow>
        <boxGeometry args={[32, 7.8, 0.45]} />
        <meshStandardMaterial
          map={travertineWall.map}
          normalMap={travertineWall.normalMap}
          roughnessMap={travertineWall.roughnessMap}
          roughness={0.62}
          metalness={0.05}
        />
      </mesh>

      {/* North Wall Recessed Dark Alcove & Illuminated Arch Framing Horology Vault */}
      <mesh position={[0, 3.3, -15.25]}>
        <boxGeometry args={[14.8, 5.8, 0.25]} />
        <meshStandardMaterial
          map={darkMarble.map}
          normalMap={darkMarble.normalMap}
          roughness={0.35}
          metalness={0.25}
        />
      </mesh>
      {/* North Alcove HDR Glowing Perimeter LED Strips */}
      <mesh position={[0, 6.22, -15.1]}>
        <boxGeometry args={[14.8, 0.07, 0.07]} />
        <meshStandardMaterial color="#FFFFFF" emissive={coveColor} emissiveIntensity={coveIntensity} toneMapped={false} />
      </mesh>
      <mesh position={[-7.4, 3.3, -15.1]}>
        <boxGeometry args={[0.06, 5.8, 0.07]} />
        <meshStandardMaterial color="#FFFFFF" emissive={coveColor} emissiveIntensity={coveIntensity * 0.85} toneMapped={false} />
      </mesh>
      <mesh position={[7.4, 3.3, -15.1]}>
        <boxGeometry args={[0.06, 5.8, 0.07]} />
        <meshStandardMaterial color="#FFFFFF" emissive={coveColor} emissiveIntensity={coveIntensity * 0.85} toneMapped={false} />
      </mesh>

      {/* North Header Signboard: AETHER // ATELIER */}
      <mesh position={[0, 5.35, -15.05]}>
        <planeGeometry args={[7.4, 1.85]} />
        <meshBasicMaterial map={signAtrium} />
      </mesh>

      {/* WEST WING WALL (X = -15.6) — Fluted Walnut Timber Paneling */}
      <mesh position={[-15.6, 3.9, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[32, 7.8, 0.45]} />
        <meshStandardMaterial
          map={walnutSlats.map}
          normalMap={walnutSlats.normalMap}
          normalScale={WALNUT_NORMAL_SCALE}
          roughnessMap={walnutSlats.roughnessMap}
          roughness={0.65}
        />
      </mesh>
      {/* West Wall Architectural Travertine Pilasters & Vertical LED Light Blades */}
      {[-8.4, -2.2, 2.2, 8.4].map((zPos, i) => (
        <group key={`west-pier-${i}`} position={[-15.2, 3.9, zPos]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.55, 7.8, 0.72]} />
            <meshStandardMaterial map={travertinePlinth.map} normalMap={travertinePlinth.normalMap} roughness={0.55} />
          </mesh>
          <mesh position={[0.29, 0, 0]}>
            <boxGeometry args={[0.04, 6.8, 0.06]} />
            <meshStandardMaterial color="#FFF" emissive={coveColor} emissiveIntensity={coveIntensity * 0.9} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[-15.25, 5.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshBasicMaterial map={signFootwear} />
      </mesh>

      {/* EAST WING WALL (X = +15.6) — Brushed Dark Titanium Architectural Panels */}
      <mesh position={[15.6, 3.9, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[32, 7.8, 0.45]} />
        <meshStandardMaterial
          map={brushedMetal.map}
          normalMap={brushedMetal.normalMap}
          roughnessMap={brushedMetal.roughnessMap}
          metalness={0.78}
          roughness={0.34}
        />
      </mesh>
      {/* East Wall Architectural Titanium Pilasters & Vertical Light Blades */}
      {[-8.4, -2.2, 2.2, 8.4].map((zPos, i) => (
        <group key={`east-pier-${i}`} position={[15.2, 3.9, zPos]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.55, 7.8, 0.72]} />
            <meshStandardMaterial color="#181B22" metalness={0.82} roughness={0.26} />
          </mesh>
          <mesh position={[-0.29, 0, 0]}>
            <boxGeometry args={[0.04, 6.8, 0.06]} />
            <meshStandardMaterial
              color="#FFF"
              emissive={isNight ? '#93C5FD' : coveColor}
              emissiveIntensity={coveIntensity * 0.9}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[15.25, 5.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshBasicMaterial map={signTech} />
      </mesh>

      {/* SOUTH ENTRANCE CURTAIN WALL (Z = +15.8) — Panoramic Floor-to-Ceiling Glass */}
      <mesh position={[0, 3.9, 15.8]}>
        <planeGeometry args={[31.6, 7.8]} />
        <meshPhysicalMaterial
          color="#DBEAFE"
          transparent
          opacity={0.14}
          roughness={0.05}
          metalness={0.15}
          clearcoat={1.0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Slender Bronze Curtain-Wall Mullions */}
      {[-12, -8, -4, 0, 4, 8, 12].map((xMul, i) => (
        <mesh key={`south-mul-${i}`} position={[xMul, 3.9, 15.72]}>
          <boxGeometry args={[0.14, 7.8, 0.24]} />
          <meshStandardMaterial color="#1C1917" metalness={0.85} roughness={0.24} />
        </mesh>
      ))}

      {/* ======================================================== */}
      {/* 4. RECESSED SKYLIGHT ATRIUM, CEILING LOUVERS & GOD-RAYS  */}
      {/* ======================================================== */}
      {/* Perimeter Ceiling Soffits Framing the Central 14m x 14m Glass Skylight */}
      <mesh position={[-11.5, 7.6, 0]}>
        <boxGeometry args={[9, 0.35, 32]} />
        <meshStandardMaterial color="#14161C" roughness={0.75} />
      </mesh>
      <mesh position={[11.5, 7.6, 0]}>
        <boxGeometry args={[9, 0.35, 32]} />
        <meshStandardMaterial color="#14161C" roughness={0.75} />
      </mesh>
      <mesh position={[0, 7.6, -11.5]}>
        <boxGeometry args={[14, 0.35, 9]} />
        <meshStandardMaterial color="#14161C" roughness={0.75} />
      </mesh>
      <mesh position={[0, 7.6, 11.5]}>
        <boxGeometry args={[14, 0.35, 9]} />
        <meshStandardMaterial color="#14161C" roughness={0.75} />
      </mesh>

      {/* Instanced Walnut Acoustic Ceiling Louvers */}
      <CeilingLouvers />

      {/* Skylight Perimeter HDR Luminous Cove Strips */}
      {[
        [0, 7.42, -7.0, 14.0, 0.08],
        [0, 7.42, 7.0, 14.0, 0.08],
        [-7.0, 7.42, 0, 0.08, 14.0],
        [7.0, 7.42, 0, 0.08, 14.0]
      ].map(([x, y, z, w, d], i) => (
        <mesh key={`sky-cove-${i}`} position={[x, y, z]}>
          <boxGeometry args={[w, 0.08, d]} />
          <meshStandardMaterial color="#FFFFFF" emissive={coveColor} emissiveIntensity={coveIntensity * 1.15} toneMapped={false} />
        </mesh>
      ))}

      {/* Overhead Skylight Brushed Titanium Lattice Grid */}
      {[-3.5, 0, 3.5].map((pos, idx) => (
        <React.Fragment key={`sky-beam-${idx}`}>
          <mesh position={[pos, 7.75, 0]}>
            <boxGeometry args={[0.14, 0.25, 14.2]} />
            <meshStandardMaterial color="#272A32" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 7.75, pos]}>
            <boxGeometry args={[14.2, 0.25, 0.14]} />
            <meshStandardMaterial color="#272A32" metalness={0.85} roughness={0.25} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Suspended Sculptural Brushed-Brass Halo Chandelier above Central Island */}
      <group position={[0, 5.4, -0.5]}>
        <mesh ref={haloRingRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.5, 0.055, 16, 64]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.14} />
        </mesh>
        {/* Glowing inner diffuser ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <torusGeometry args={[2.46, 0.025, 10, 64]} />
          <meshStandardMaterial color="#FFF" emissive="#FFE3A8" emissiveIntensity={coveIntensity * 1.3} toneMapped={false} />
        </mesh>
        {/* Ultra-thin suspension cables */}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
          <mesh key={`cable-${i}`} position={[Math.cos(ang) * 2.5, 1.2, Math.sin(ang) * 2.5]}>
            <cylinderGeometry args={[0.008, 0.008, 2.4, 6]} />
            <meshStandardMaterial color="#4B5563" metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* CUSTOM GLSL VOLUMETRIC SKYLIGHT GOD-RAY SUNBEAMS */}
      <mesh position={[-0.6, 4.1, -0.4]} rotation={[0.16, 0, -0.18]} material={beamMat}>
        <cylinderGeometry args={[2.4, 4.6, 7.8, 28, 1, true]} />
      </mesh>
      <mesh position={[1.4, 4.1, 0.6]} rotation={[0.14, 0, -0.18]} material={beamMat}>
        <cylinderGeometry args={[1.6, 3.2, 7.8, 24, 1, true]} />
      </mesh>

      {/* Floating GPU Dust Motes inside Skylight Shafts */}
      <AtriumDustMotes visible={graphicsQuality !== 'performance'} />

      {/* ======================================================== */}
      {/* 5. CENTRAL ATRIUM ISLAND TABLE (FRAGRANCE & OBJECTS)     */}
      {/* ======================================================== */}
      <group position={[0, 0, -0.5]}>
        {/* Recessed Shadow Plinth Base with Floating Warm LED Under-Glow */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.16, 1.75]} />
          <meshStandardMaterial color="#111318" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[4.66, 0.025, 1.8]} />
          <meshStandardMaterial color="#FFF" emissive="#F5C36B" emissiveIntensity={coveIntensity} toneMapped={false} />
        </mesh>
        {/* Honed Roman Travertine Monolith Body */}
        <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.1, 0.72, 2.15]} />
          <meshStandardMaterial
            map={travertinePlinth.map}
            normalMap={travertinePlinth.normalMap}
            roughnessMap={travertinePlinth.roughnessMap}
            roughness={0.45}
          />
        </mesh>
        {/* Polished Chamfered Tabletop Slab & Brass Inlay Trim */}
        <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.25, 0.055, 2.28]} />
          <meshPhysicalMaterial
            map={travertinePlinth.map}
            roughness={0.18}
            clearcoat={0.75}
            clearcoatRoughness={0.12}
          />
        </mesh>
        <mesh position={[0, 0.90, 0]}>
          <boxGeometry args={[5.28, 0.02, 2.31]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.16} />
        </mesh>
      </group>

      {/* ======================================================== */}
      {/* 6. FRONT ATRIUM CONCIERGE & PHYSICAL CREATOR PLAQUE      */}
      {/* ======================================================== */}
      {/* Front-Right: Interactive 3D "Commission Your 3D Store" Creator Plaque Pedestal */}
      <group
        position={[5.4, 0, 8.2]}
        rotation={[0, -0.52, 0]}
        onClick={(e) => {
          e.stopPropagation();
          openModal('commission');
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* Brushed Obsidian Pedestal */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 1.1, 0.58]} />
          <meshStandardMaterial color="#12141A" metalness={0.6} roughness={0.28} />
        </mesh>
        {/* Brass Accent Collar */}
        <mesh position={[0, 1.11, 0]}>
          <boxGeometry args={[0.96, 0.03, 0.62]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.14} />
        </mesh>
        {/* Angled Illuminated Architectural Glass Display Screen */}
        <group position={[0, 1.56, 0]} rotation={[-0.22, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 1.12, 0.05]} />
            <meshStandardMaterial color="#0D0F14" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.84, 1.04]} />
            <meshBasicMaterial map={creatorPlaque} />
          </mesh>
        </group>
      </group>

      {/* Front-Left: Minimalist Travertine Concierge & Express Checkout Desk */}
      <group
        position={[-5.4, 0, 8.2]}
        rotation={[0, 0.52, 0]}
        onClick={(e) => {
          e.stopPropagation();
          openModal('cart_drawer');
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 1.04, 0.85]} />
          <meshStandardMaterial
            map={travertinePlinth.map}
            normalMap={travertinePlinth.normalMap}
            roughness={0.48}
          />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <boxGeometry args={[2.18, 0.05, 0.92]} />
          <meshPhysicalMaterial color="#15181F" roughness={0.14} metalness={0.4} clearcoat={0.9} />
        </mesh>
        {/* Sleek Glass Checkout Terminal */}
        <mesh position={[0, 1.32, 0.05]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.62, 0.42, 0.03]} />
          <meshStandardMaterial color="#0A0C10" metalness={0.8} roughness={0.15} />
        </mesh>
        <mesh position={[0, 1.32, 0.07]} rotation={[-0.35, 0, 0]}>
          <planeGeometry args={[0.56, 0.36]} />
          <meshStandardMaterial color="#D4AF37" emissive="#D4AF37" emissiveIntensity={0.65} />
        </mesh>
      </group>
    </group>
  );
};

