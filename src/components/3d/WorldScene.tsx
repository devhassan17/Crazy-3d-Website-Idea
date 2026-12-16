import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { FlagshipPavilion } from './FlagshipPavilion';
import { ProductDisplays } from './ProductDisplays';
import { CameraRig } from './CameraRig';
import { FpsMonitor, PostEffects } from './PostEffects';

export const WorldScene: React.FC = () => {
  const lightingMood = useStore((s) => s.lightingMood);
  const graphicsQuality = useStore((s) => s.graphicsQuality);

  const isNight = lightingMood === 'night';
  const isStudio = lightingMood === 'studio';

  const dpr: [number, number] =
    graphicsQuality === 'ultra' ? [1, 1.75] : graphicsQuality === 'balanced' ? [1, 1.25] : [0.85, 1];

  const shadowMapSize = graphicsQuality === 'ultra' ? 2048 : graphicsQuality === 'balanced' ? 1024 : 512;

  return (
    <div className="w-full h-full relative" style={{ touchAction: 'none' }}>
      <Canvas
        shadows
        dpr={dpr}
        camera={{ fov: 50, near: 0.1, far: 140, position: [0, 2.15, 13.0] }}
        gl={{
          antialias: graphicsQuality === 'performance', // MSAA handled inside WebGL2 HalfFloat RT when postprocessing active
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isNight ? 1.08 : isStudio ? 1.05 : 1.02
        }}
        className="w-full h-full"
      >
        <Suspense fallback={null}>
          {/* Subtle Architectural Depth Atmosphere */}
          <color attach="background" args={[isNight ? '#060810' : isStudio ? '#D6DCE5' : '#141720']} />
          <fog attach="fog" args={[isNight ? '#070A13' : isStudio ? '#E2E7EE' : '#1B1E28', 22, 72]} />

          {/* Baked Single-Frame Multi-Softbox HDRI Environment for Hyper-Realistic Metal, Glass & Stone Speculars */}
          <Environment frames={1} resolution={256}>
            <color attach="background" args={[isNight ? '#080C18' : isStudio ? '#E2E8F0' : '#1D2432']} />
            {/* Overhead Glass Skylight Softbox */}
            <Lightformer
              form="rect"
              intensity={isNight ? 2.0 : isStudio ? 4.2 : 3.8}
              color={isNight ? '#93C5FD' : isStudio ? '#FFFFFF' : '#FFF4DC'}
              position={[0, 11, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[16, 16, 1]}
            />
            {/* Warm Golden Rim Reflection Strip (West) */}
            <Lightformer
              form="rect"
              intensity={isNight ? 2.6 : 3.4}
              color={isNight ? '#F5C36B' : '#FDE6B0'}
              position={[-16, 4, 2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[22, 5, 1]}
            />
            {/* Cool Architectural Fill Strip (East) */}
            <Lightformer
              form="rect"
              intensity={isNight ? 2.4 : 2.8}
              color={isNight ? '#7DD3FC' : '#E0F2FE'}
              position={[16, 4, 2]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[22, 5, 1]}
            />
            {/* North Vault Accent Bar */}
            <Lightformer
              form="ring"
              intensity={2.8}
              color="#F5D78E"
              position={[0, 6, -14]}
              scale={6}
            />
          </Environment>

          {/* ======================================================== */}
          {/* ARCHITECTURAL PBR LIGHTING RIG                           */}
          {/* ======================================================== */}
          <hemisphereLight
            color={isNight ? '#4F6FA8' : isStudio ? '#FFFFFF' : '#FFF4DF'}
            groundColor={isNight ? '#0C101A' : isStudio ? '#64748B' : '#2C2620'}
            intensity={isNight ? 0.55 : isStudio ? 1.15 : 0.85}
          />

          {/* Primary Skylight Key Sun / Moon Directional Light with Soft Shadows */}
          <directionalLight
            position={isNight ? [-10, 18, 12] : [9, 19, 10]}
            color={isNight ? '#93C5FD' : isStudio ? '#FFFFFF' : '#FFE8C2'}
            intensity={isNight ? 1.2 : isStudio ? 2.1 : 2.6}
            castShadow
            shadow-mapSize-width={shadowMapSize}
            shadow-mapSize-height={shadowMapSize}
            shadow-camera-near={1}
            shadow-camera-far={48}
            shadow-camera-left={-17}
            shadow-camera-right={17}
            shadow-camera-top={17}
            shadow-camera-bottom={-17}
            shadow-bias={-0.00025}
          />

          {/* Gallery Wing Architectural Accent Lights (Consolidated for 60 FPS) */}
          <pointLight
            position={[0, 4.8, -0.5]}
            color={isNight ? '#F8C56C' : '#FFF1D0'}
            intensity={isNight ? 18 : isStudio ? 12 : 16}
            distance={18}
            decay={1.8}
          />
          <pointLight
            position={[-9.5, 4.6, 0]}
            color="#FFE4B8"
            intensity={isNight ? 14 : 11}
            distance={16}
            decay={1.9}
          />
          <pointLight
            position={[9.5, 4.6, 0]}
            color={isNight ? '#BAE6FD' : '#F1F5F9'}
            intensity={isNight ? 14 : 11}
            distance={16}
            decay={1.9}
          />
          <pointLight
            position={[0, 4.6, -10.5]}
            color="#F5D78E"
            intensity={isNight ? 16 : 12}
            distance={16}
            decay={1.8}
          />

          {/* ======================================================== */}
          {/* 3D ARCHITECTURAL SHOWROOM & SCULPTED PRODUCTS            */}
          {/* ======================================================== */}
          <FlagshipPavilion />
          <ProductDisplays />
          <CameraRig />

          {/* Baked Single-Pass Ground Contact Shadows under Pedestals */}
          <ContactShadows
            position={[0, 0.012, 0]}
            frames={1}
            opacity={isStudio ? 0.38 : 0.62}
            scale={32}
            blur={2.0}
            far={6}
            resolution={512}
            color="#000000"
          />

          {/* Live FPS Telemetry & Custom WebGL2 HDR Post-Processing (unmounts cleanly in Performance mode) */}
          <FpsMonitor />
          {graphicsQuality !== 'performance' && <PostEffects />}
        </Suspense>
      </Canvas>
    </div>
  );
};
