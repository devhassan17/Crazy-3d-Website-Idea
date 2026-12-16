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
 * Custom WebGL2 Multi-Pass Post-Processing Pipeline:
 * 1. Half-Float MSAA RenderPass
 * 2. Selective HDR UnrealBloomPass (blooms architectural LED coves & accents only)
 * 3. ACESFilmic OutputPass (sRGB conversion)
 * 4. Custom GLSL CinematicGradeShader (subtle photographic vignette & anti-banding clarity)
 *
 * Automatically bypassed in 'performance' quality mode for low-power GPUs.
 */
export const PostEffects: React.FC = () => {
  const { gl, scene, camera, size } = useThree();
  const graphicsQuality = useStore((s) => s.graphicsQuality);
  const lightingMood = useStore((s) => s.lightingMood);

  const fpsFrames = useRef(0);
  const fpsLastTime = useRef(performance.now());

  const enabled = graphicsQuality !== 'performance';

  const pipeline = useMemo(() => {
    if (!enabled) return null;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, graphicsQuality === 'ultra' ? 1.75 : 1.25);
    const width = Math.max(1, Math.floor(size.width * pixelRatio));
    const height = Math.max(1, Math.floor(size.height * pixelRatio));

    const renderTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: graphicsQuality === 'ultra' ? 4 : 0
    });

    const composer = new EffectComposer(gl, renderTarget);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(size.width, size.height);

    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.34, // strength (tuned dynamically below)
      0.52, // radius
      0.92  // high luminance threshold so only LEDs & bright highlights bloom
    );
    const outputPass = new OutputPass();
    const gradePass = new ShaderPass(CinematicGradeShader);

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.addPass(gradePass);

    return { composer, renderTarget, bloomPass, gradePass };
  }, [gl, scene, camera, enabled, graphicsQuality]);

  // Update bloom & grading parameters cleanly when lighting mood changes
  useEffect(() => {
    if (!pipeline) return;
    const { bloomPass, gradePass } = pipeline;
    if (lightingMood === 'night') {
      bloomPass.strength = 0.58;
      bloomPass.threshold = 0.82;
      bloomPass.radius = 0.62;
      gradePass.uniforms.uVignetteStrength.value = 0.3;
      gradePass.uniforms.uContrast.value = 1.06;
      gradePass.uniforms.uSaturation.value = 1.08;
    } else if (lightingMood === 'studio') {
      bloomPass.strength = 0.24;
      bloomPass.threshold = 0.96;
      bloomPass.radius = 0.42;
      gradePass.uniforms.uVignetteStrength.value = 0.16;
      gradePass.uniforms.uContrast.value = 1.03;
      gradePass.uniforms.uSaturation.value = 1.02;
    } else {
      // Milan Golden Daylight
      bloomPass.strength = 0.36;
      bloomPass.threshold = 0.9;
      bloomPass.radius = 0.54;
      gradePass.uniforms.uVignetteStrength.value = 0.22;
      gradePass.uniforms.uContrast.value = 1.04;
      gradePass.uniforms.uSaturation.value = 1.06;
    }
  }, [pipeline, lightingMood]);

  // Resize composer cleanly on viewport resize
  useEffect(() => {
    if (!pipeline) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, graphicsQuality === 'ultra' ? 1.75 : 1.25);
    pipeline.composer.setPixelRatio(pixelRatio);
    pipeline.composer.setSize(size.width, size.height);
    pipeline.bloomPass.setSize(size.width, size.height);
  }, [pipeline, size.width, size.height, graphicsQuality]);

  // Dispose GPU buffers cleanly on unmount / mode switch
  useEffect(() => {
    return () => {
      if (pipeline) {
        pipeline.renderTarget.dispose();
        pipeline.composer.dispose();
      }
    };
  }, [pipeline]);

  // Priority 1 takes over rendering when post-processing is enabled;
  // in performance mode, priority 0 lets R3F render directly.
  useFrame((state) => {
    fpsFrames.current++;
    const now = performance.now();
    if (now - fpsLastTime.current >= 450) {
      playerState.fps = Math.round((fpsFrames.current * 1000) / (now - fpsLastTime.current));
      fpsFrames.current = 0;
      fpsLastTime.current = now;
    }

    if (pipeline) {
      pipeline.gradePass.uniforms.uTime.value = state.clock.getElapsedTime();
      pipeline.composer.render();
    }
  }, enabled ? 1 : 0);

  return null;
};

