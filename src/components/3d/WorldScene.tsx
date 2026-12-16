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
        camera={{ fov: 48, near: 0.1, far: 140, position: [0, 2.05, 11.4] }}
        gl={{
          antialias: graphicsQuality === 'performance',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isNight ? 1.05 : isStudio ? 1.02 : 1.04
        }}
        className="w-full h-full"
      >
        <Suspense fallback={null}>
          {/* Natural Architectural Atmospheric Depth */}
          <color attach="background" args={[isNight ? '#0B0F1A' : isStudio ? '#E5E8EE' : '#E7DEC9']} />
          <fog attach="fog" args={[isNight ? '#0C111E' : isStudio ? '#ECEFF4' : '#EAE1D2', 26, 82]} />

          {/* Natural Architectural Studio & Daylight HDRI Reflections */}
          <Environment frames={1} resolution={256}>
            <color attach="background" args={[isNight ? '#10182A' : isStudio ? '#EEF2F6' : '#DDD2C2']} />
            {/* Overhead Circular Oculus Daylight Softbox */}
            <Lightformer
              form="ring"
              intensity={isNight ? 2.2 : isStudio ? 3.8 : 4.2}
              color={isNight ? '#93C5FD' : isStudio ? '#FFFFFF' : '#FFF7E6'}
              position={[0, 12, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={14}
            />
            {/* Panoramic South Window Daylight Bounce */}
            <Lightformer
              form="rect"
              intensity={isNight ? 1.6 : 4.6}
              color={isNight ? '#60A5FA' : '#FFF1D4'}
              position={[0, 4.5, 16]}
              rotation={[0, Math.PI, 0]}
              scale={[22, 8, 1]}
            />
            {/* Warm Interior Limestone Bounce Panels */}
            <Lightformer
              form="rect"
              intensity={isNight ? 1.8 : 2.2}
              color="#F4E3C8"
              position={[-15, 4, -2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[18, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={isNight ? 1.8 : 2.2}
              color="#EFE6D8"
              position={[15, 4, -2]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[18, 6, 1]}
            />
          </Environment>

          {/* ======================================================== */}
          {/* NATURAL REAL-LIFE ARCHITECTURAL LIGHTING RIG             */}
          {/* ======================================================== */}
          <hemisphereLight
            color={isNight ? '#5E7AA8' : isStudio ? '#FFFFFF' : '#FFF9EE'}
            groundColor={isNight ? '#1D1B18' : isStudio ? '#94A3B8' : '#8C7A66'}
            intensity={isNight ? 0.65 : isStudio ? 1.25 : 1.15}
          />

          {/* Warm Sunbeam Streaming Through Oculus & South Glass Facade */}
          <directionalLight
            position={isNight ? [-10, 18, 12] : [9, 18, 14]}
            color={isNight ? '#93C5FD' : isStudio ? '#FFFFFF' : '#FFF1D6'}
            intensity={isNight ? 1.1 : isStudio ? 1.85 : 2.35}
            castShadow
            shadow-mapSize-width={shadowMapSize}
            shadow-mapSize-height={shadowMapSize}
            shadow-camera-near={1}
            shadow-camera-far={48}
            shadow-camera-left={-16}
            shadow-camera-right={16}
            shadow-camera-top={16}
            shadow-camera-bottom={-16}
            shadow-bias={-0.00025}
            shadow-radius={4}
          />

          {/* Soft Warm Gallery Accent Lights (Museum Track Wash) */}
          <pointLight
            position={[0, 5.2, 0.5]}
            color={isNight ? '#F8CB7F' : '#FFF5E0'}
            intensity={isNight ? 18 : isStudio ? 8 : 11}
            distance={18}
            decay={1.9}
          />
          <pointLight
            position={[-8.8, 4.8, 0]}
            color="#FFF0D4"
            intensity={isNight ? 15 : 8}
            distance={15}
            decay={1.9}
          />
          <pointLight
            position={[8.8, 4.8, 0]}
            color={isNight ? '#E0F2FE' : '#FFF5E4'}
            intensity={isNight ? 15 : 8}
            distance={15}
            decay={1.9}
          />
          <pointLight
            position={[0, 4.8, -9.2]}
            color="#FDEBC8"
            intensity={isNight ? 17 : 9}
            distance={15}
            decay={1.9}
          />

          {/* ======================================================== */}
          {/* CURVED ROTUNDA PAVILION & ORGANIC SCULPTED PRODUCTS      */}
          {/* ======================================================== */}
          <FlagshipPavilion />
          <ProductDisplays />
          <CameraRig />

          {/* Soft Ground Contact Shadows under Fluted Pedestals & Lounge */}
          <ContactShadows
            position={[0, 0.011, 0]}
            frames={1}
            opacity={isNight ? 0.65 : 0.45}
            scale={30}
            blur={2.4}
            far={7}
            resolution={512}
            color="#261F18"
          />

          {/* Live FPS Telemetry & Refined Natural WebGL2 Post-Processing */}
          <FpsMonitor />
          {graphicsQuality !== 'performance' && <PostEffects />}
        </Suspense>
      </Canvas>
    </div>
  );
};
