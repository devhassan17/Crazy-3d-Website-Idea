import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { playerState } from '../../utils/playerState';

const UP = new THREE.Vector3(0, 1, 0);
const moveVec = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');

const damp = (lambda: number, dt: number) => 1 - Math.exp(-lambda * dt);

/**
 * Dual-Mode Cinematic E-Commerce Camera Rig:
 * 1. Guided Boutique Mode (Default): Smooth spring-damped glides between departments,
 *    clickable floor points, and product displays — plus effortless mouse/touch drag look!
 * 2. Free-Walk Explorer Mode: Smooth WASD / arrow / mobile thumbstick locomotion with
 *    accurate gallery perimeter & central-island collision bounds.
 */
export const CameraRig: React.FC = () => {
  const { camera, gl } = useThree();
  const activeModal = useStore((s) => s.activeModal);
  const navigationMode = useStore((s) => s.navigationMode);

  const keysRef = useRef<Record<string, boolean>>({});
  const dragPointerId = useRef<number | null>(null);
  const lastPointer = useRef({ x: 0, y: 0 });
  const guidedOffsetYaw = useRef(0);
  const guidedOffsetPitch = useRef(0);

  // Initialize camera to Grand Atrium landing view
  useEffect(() => {
    camera.position.set(playerState.camX, playerState.camY, playerState.camZ);
    camera.lookAt(playerState.lookX, playerState.lookY, playerState.lookZ);
  }, [camera]);

  // Reset subtle drag look offset whenever user clicks a new department/product
  const activeDepartment = useStore((s) => s.activeDepartment);
  const focusedProductId = useStore((s) => s.focusedProductId);
  useEffect(() => {
    guidedOffsetYaw.current = 0;
    guidedOffsetPitch.current = 0;
  }, [activeDepartment, focusedProductId]);

  // Global keyboard shortcuts & WASD input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore typing inside form inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      keysRef.current[key] = true;

      const state = useStore.getState();

      // Command Search shortcut: Cmd+K, Ctrl+K, or /
      if (((e.metaKey || e.ctrlKey) && key === 'k') || (key === '/' && state.activeModal === null)) {
        e.preventDefault();
        state.openModal('catalog_search');
        return;
      }

      if (key === 'escape' && state.activeModal !== null && state.activeModal !== 'welcome') {
        state.closeModal();
        return;
      }

      if (state.activeModal !== null) return;

      if (key === 'b') state.openModal('cart_drawer');
      else if (key === 'w' || key === 'a' || key === 's' || key === 'd') {
        // Automatically engage freewalk if shopper presses WASD
        if (state.navigationMode !== 'freewalk') {
          state.setNavigationMode('freewalk');
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Mouse / Touch drag-to-look (works cleanly in both Guided and Freewalk modes)
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (activeModal !== null || dragPointerId.current !== null) return;
      dragPointerId.current = e.pointerId;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeModal !== null || e.pointerId !== dragPointerId.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      const sens = e.pointerType === 'touch' ? 0.0048 : 0.0032;

      if (useStore.getState().navigationMode === 'freewalk') {
        playerState.targetYaw -= dx * sens;
        playerState.targetPitch = Math.max(-0.55, Math.min(0.55, playerState.targetPitch - dy * sens));
      } else {
        guidedOffsetYaw.current = Math.max(-0.85, Math.min(0.85, guidedOffsetYaw.current - dx * sens));
        guidedOffsetPitch.current = Math.max(-0.32, Math.min(0.35, guidedOffsetPitch.current - dy * sens));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId === dragPointerId.current) dragPointerId.current = null;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl, activeModal]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    if (navigationMode === 'freewalk' && activeModal === null) {
      const keys = keysRef.current;
      const isSprint = !!keys['shift'];
      const speed = isSprint ? 8.2 : 5.0;

      if (keys['arrowleft'] || keys['q']) playerState.targetYaw += 1.9 * dt;
      if (keys['arrowright'] || keys['e']) playerState.targetYaw -= 1.9 * dt;

      playerState.yaw += (playerState.targetYaw - playerState.yaw) * damp(16, dt);
      playerState.pitch += (playerState.targetPitch - playerState.pitch) * damp(16, dt);

      let mx = 0;
      let mz = 0;
      if (keys['w'] || keys['arrowup']) mz -= 1;
      if (keys['s'] || keys['arrowdown']) mz += 1;
      if (keys['a']) mx -= 1;
      if (keys['d']) mx += 1;

      if (Math.abs(playerState.joyX) > 0.08 || Math.abs(playerState.joyY) > 0.08) {
        mx += playerState.joyX;
        mz += playerState.joyY;
      }

      moveVec.set(mx, 0, mz);
      const len = Math.min(moveVec.length(), 1);
      if (len > 0.05) {
        moveVec.normalize().applyAxisAngle(UP, playerState.yaw).multiplyScalar(speed * len * dt);
        let nx = playerState.camX + moveVec.x;
        let nz = playerState.camZ + moveVec.z;

        // Room & pedestal collision limits
        nx = Math.max(-9.3, Math.min(9.3, nx));
        nz = Math.max(-9.6, Math.min(13.8, nz));

        // Central Atrium Island obstacle box (X: -3.0..3.0, Z: -2.0..1.0)
        if (nx > -3.1 && nx < 3.1 && nz > -2.1 && nz < 1.1) {
          const dLeft = Math.abs(nx + 3.1);
          const dRight = Math.abs(nx - 3.1);
          const dTop = Math.abs(nz + 2.1);
          const dBot = Math.abs(nz - 1.1);
          const m = Math.min(dLeft, dRight, dTop, dBot);
          if (m === dLeft) nx = -3.12;
          else if (m === dRight) nx = 3.12;
          else if (m === dTop) nz = -2.12;
          else nz = 1.12;
        }

        playerState.camX = nx;
        playerState.camZ = nz;
        playerState.targetCamX = nx;
        playerState.targetCamZ = nz;
      }

      playerState.camY += (1.85 - playerState.camY) * damp(10, dt);
      camera.position.set(playerState.camX, playerState.camY, playerState.camZ);

      euler.set(playerState.pitch, playerState.yaw, 0);
      camera.quaternion.setFromEuler(euler);

      // Keep look target synchronized if user switches back to Guided Mode
      const fwd = new THREE.Vector3(0, 0, -5).applyQuaternion(camera.quaternion);
      playerState.lookX = playerState.camX + fwd.x;
      playerState.lookY = playerState.camY + fwd.y;
      playerState.lookZ = playerState.camZ + fwd.z;
      playerState.targetLookX = playerState.lookX;
      playerState.targetLookY = playerState.lookY;
      playerState.targetLookZ = playerState.lookZ;
      return;
    }

    // GUIDED BOUTIQUE MODE: ultra-silky architectural camera spring glide
    const smooth = damp(4.6, dt);
    playerState.camX += (playerState.targetCamX - playerState.camX) * smooth;
    playerState.camY += (playerState.targetCamY - playerState.camY) * smooth;
    playerState.camZ += (playerState.targetCamZ - playerState.camZ) * smooth;

    playerState.lookX += (playerState.targetLookX - playerState.lookX) * smooth;
    playerState.lookY += (playerState.targetLookY - playerState.lookY) * smooth;
    playerState.lookZ += (playerState.targetLookZ - playerState.lookZ) * smooth;

    // Ultra-subtle cinematic breathing motion when idle on welcome screen
    const idleSwayX = activeModal === 'welcome' ? Math.sin(t * 0.35) * 0.45 : 0;
    const idleSwayY = activeModal === 'welcome' ? Math.cos(t * 0.45) * 0.08 : 0;

    camera.position.set(playerState.camX + idleSwayX, playerState.camY + idleSwayY, playerState.camZ);

    // Apply subtle user drag-look offset around target lookAt vector
    const baseDir = new THREE.Vector3(
      playerState.lookX - playerState.camX,
      playerState.lookY - playerState.camY,
      playerState.lookZ - playerState.camZ
    );
    const dist = Math.max(1, baseDir.length());
    baseDir.normalize();
    baseDir.applyAxisAngle(UP, guidedOffsetYaw.current);
    baseDir.y = Math.max(-0.5, Math.min(0.55, baseDir.y + guidedOffsetPitch.current));

    camera.lookAt(
      camera.position.x + baseDir.x * dist,
      camera.position.y + baseDir.y * dist,
      camera.position.z + baseDir.z * dist
    );
  });

  return null;
};

