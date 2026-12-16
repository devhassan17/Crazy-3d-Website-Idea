// Zero-re-render mutable camera, movement, and WebGL performance telemetry.
// Read and mutated directly inside requestAnimationFrame / useFrame.

export const playerState = {
  // Active camera position & smooth spring target (used in Guided + Freewalk modes)
  camX: 0,
  camY: 2.05,
  camZ: 11.4,
  targetCamX: 0,
  targetCamY: 2.05,
  targetCamZ: 11.4,

  // Smooth look-at focus point
  lookX: 0,
  lookY: 1.85,
  lookZ: -1.2,
  targetLookX: 0,
  targetLookY: 1.85,
  targetLookZ: -1.2,

  // Freewalk orientation
  yaw: 0,
  targetYaw: 0,
  pitch: -0.04,
  targetPitch: -0.04,

  // Mobile analog joystick
  joyX: 0,
  joyY: 0,

  // Interactive ground click ripple coordinate & timestamp
  rippleX: 0,
  rippleZ: 0,
  rippleTime: -10,

  // Live FPS telemetry (updated smoothly every ~400ms)
  fps: 60
};
