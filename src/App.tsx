import React from 'react';
import { WorldScene } from './components/3d/WorldScene';
import { LuxuryHUD } from './components/ui/LuxuryHUD';
import { TouchJoystick } from './components/ui/TouchJoystick';
import { ModalContainer } from './components/ui/ModalContainer';

export const App: React.FC = () => {
  return (
    <main className="w-screen h-screen relative overflow-hidden bg-aether-obsidian select-none">
      {/* WebGL2 3D Architectural Flagship Showroom */}
      <WorldScene />

      {/* Minimalist Luxury E-Commerce HUD */}
      <LuxuryHUD />

      {/* Optional Free-Walk Analog Joystick */}
      <TouchJoystick />

      {/* 360° Product Studio, Search, Cart, Checkout & Commission Modals */}
      <ModalContainer />
    </main>
  );
};

export default App;
