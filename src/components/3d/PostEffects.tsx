import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { useStore } from '../../store/useStore';
import { CinematicGradeShader } from './shaders';
import { playerState } from '../../utils/playerState';

/**
 * Lightweight zero-re-render FPS telemetry monitor (always active at priority 0).
 */
export const FpsMonitor: React.FC = () => {
  const frames = useRef(0);
  const last = useRef(performance.now());

  useFrame(() => {
    frames.current++;
    const now = performance.now();
    if (now - last.current >= 450) {
      playerState.fps = Math.round((frames.current * 1000) / (now - last.current));
      frames.current = 0;
      last.current = now;
    }
  });

  return null;
};

/**
 * Custom WebGL2 Multi-Pass Post-Processing Pipeline (mounted only in Ultra & Balanced modes):
 * 1. Linear HalfFloat MSAA RenderPass
 * 2. Selective HDR UnrealBloomPass (high threshold so only architectural LEDs & accents glow)
 * 3. ACESFilmic OutputPass (HDR -> sRGB tone mapping)
 * 4. Custom GLSL CinematicGradeShader (photographic vignette + anti-banding micro-dither)
 */
export const PostEffects: React.FC = () => {
  const { gl, scene, camera, size } = useThree();
  const graphicsQuality = useStore((s) => s.graphicsQuality);
  const lightingMood = useStore((s) => s.lightingMood);

  const pipeline = useMemo(() => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, graphicsQuality === 'ultra' ? 1.75 : 1.25);

    // Base logical size; EffectComposer.setSize applies pixelRatio cleanly without double-scaling
    const renderTarget = new THREE.WebGLRenderTarget(
      Math.max(1, size.width),
      Math.max(1, size.height),
      {
        type: THREE.HalfFloatType,
        samples: graphicsQuality === 'ultra' ? 4 : 0
      }
    );

    const composer = new EffectComposer(gl, renderTarget);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.36,
      0.54,
      0.9
    );
    const outputPass = new OutputPass();
    const gradePass = new ShaderPass(CinematicGradeShader);

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.addPass(gradePass);

    return { composer, renderTarget, renderPass, bloomPass, outputPass, gradePass };
  }, [gl, scene, camera, graphicsQuality]);

  // Synchronize lighting mood grading & refined real-life photographic bloom
  useEffect(() => {
    const { bloomPass, gradePass } = pipeline;
    if (lightingMood === 'night') {
      bloomPass.strength = 0.42;
      bloomPass.threshold = 0.92;
      bloomPass.radius = 0.55;
      gradePass.uniforms.uVignetteStrength.value = 0.24;
      gradePass.uniforms.uContrast.value = 1.05;
      gradePass.uniforms.uSaturation.value = 1.05;
    } else if (lightingMood === 'studio') {
      bloomPass.strength = 0.16;
      bloomPass.threshold = 1.08;
      bloomPass.radius = 0.35;
      gradePass.uniforms.uVignetteStrength.value = 0.1;
      gradePass.uniforms.uContrast.value = 1.02;
      gradePass.uniforms.uSaturation.value = 1.01;
    } else {
      // Natural Milan Daylight — crisp architectural stone with whisper-soft highlight glow
      bloomPass.strength = 0.2;
      bloomPass.threshold = 1.04;
      bloomPass.radius = 0.42;
      gradePass.uniforms.uVignetteStrength.value = 0.14;
      gradePass.uniforms.uContrast.value = 1.03;
      gradePass.uniforms.uSaturation.value = 1.04;
    }
  }, [pipeline, lightingMood]);

  // Resize composer & bloom buffers on window resize
  useEffect(() => {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, graphicsQuality === 'ultra' ? 1.75 : 1.25);
    pipeline.composer.setPixelRatio(pixelRatio);
    pipeline.composer.setSize(size.width, size.height);
    pipeline.bloomPass.setSize(size.width, size.height);
  }, [pipeline, size.width, size.height, graphicsQuality]);

  // Full GPU VRAM cleanup on unmount or quality tier switch
  useEffect(() => {
    return () => {
      pipeline.bloomPass.dispose();
      pipeline.outputPass.dispose();
      pipeline.gradePass.dispose();
      pipeline.composer.dispose();
      pipeline.renderTarget.dispose();
    };
  }, [pipeline]);

  // Fixed priority 1 cleanly takes over rendering while mounted and hands control back to R3F when unmounted
  useFrame((state) => {
    pipeline.gradePass.uniforms.uTime.value = state.clock.getElapsedTime();
    pipeline.composer.render();
  }, 1);

  return null;
};
