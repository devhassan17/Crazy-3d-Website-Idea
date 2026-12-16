import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store/useStore';
import { playerState } from '../../utils/playerState';

/**
 * Minimalist Architectural Analog Joystick — visible ONLY when Free-Walk Mode
 * is active and no modal is open. Writes directly to mutable playerState (zero re-renders).
 */
export const TouchJoystick: React.FC = () => {
  const navigationMode = useStore((s) => s.navigationMode);
  const activeModal = useStore((s) => s.activeModal);

  const baseRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef({ x: 0, y: 0 });
  const touchIdRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const maxRadius = 38;

  const updateStick = (clientX: number, clientY: number) => {
    const dx = clientX - centerRef.current.x;
    const dy = clientY - centerRef.current.y;
    const dist = Math.hypot(dx, dy);
    const cx = dist > maxRadius ? (dx / dist) * maxRadius : dx;
    const cy = dist > maxRadius ? (dy / dist) * maxRadius : dy;
    setKnob({ x: cx, y: cy });
    playerState.joyX = cx / maxRadius;
    playerState.joyY = cy / maxRadius;
  };

  const resetStick = () => {
    setDragging(false);
    setKnob({ x: 0, y: 0 });
    touchIdRef.current = null;
    playerState.joyX = 0;
    playerState.joyY = 0;
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (dragging && touchIdRef.current === null) updateStick(e.clientX, e.clientY);
    };
    const onUp = () => {
      if (dragging && touchIdRef.current === null) resetStick();
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging]);

  if (navigationMode !== 'freewalk' || activeModal !== null) return null;

  return (
    <div className="fixed bottom-20 left-5 z-30 select-none">
      <div
        ref={baseRef}
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          touchIdRef.current = t.identifier;
          const rect = baseRef.current!.getBoundingClientRect();
          centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          setDragging(true);
          updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === touchIdRef.current) {
              updateStick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
              break;
            }
          }
        }}
        onTouchEnd={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === touchIdRef.current) {
              resetStick();
              break;
            }
          }
        }}
        onMouseDown={(e) => {
          const rect = baseRef.current!.getBoundingClientRect();
          centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          setDragging(true);
          updateStick(e.clientX, e.clientY);
        }}
        className="w-24 h-24 rounded-full glass-panel border-aether-gold/40 flex items-center justify-center relative cursor-grab active:cursor-grabbing shadow-2xl"
        style={{ touchAction: 'none' }}
      >
        <div className="w-7 h-7 rounded-full border border-white/15 pointer-events-none" />
        <div
          className="absolute w-10 h-10 rounded-full bg-gradient-to-br from-aether-gold to-aether-bronze shadow-xl pointer-events-none"
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
            transition: dragging ? 'none' : 'transform 0.16s ease-out'
          }}
        />
      </div>
    </div>
  );
};

