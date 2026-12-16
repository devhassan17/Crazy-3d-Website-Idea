import React, { useEffect, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  Sparkles,
  Volume2,
  VolumeX,
  Compass,
  Footprints,
  SlidersHorizontal,
  Package,
  ArrowUpRight,
  Cpu
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { DEPARTMENT_ZONES } from '../../data/catalog';
import { CREATOR_CONFIG } from '../../config/creator';
import { GraphicsQuality, LightingMood } from '../../types';
import { playerState } from '../../utils/playerState';

export const LuxuryHUD: React.FC = () => {
  const {
    activeDepartment,
    flyToDepartment,
    navigationMode,
    setNavigationMode,
    lightingMood,
    setLightingMood,
    graphicsQuality,
    setGraphicsQuality,
    isAudioMuted,
    toggleAudio,
    openModal,
    cartItems,
    wishlistIds,
    orders,
    getCartTotals,
    toastMessage,
    activeModal
  } = useStore();

  const [fps, setFps] = useState(60);

  // Poll live FPS smoothly twice per second without touching Zustand
  useEffect(() => {
    const id = window.setInterval(() => {
      setFps(playerState.fps);
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  // Re-evaluate totals when cartItems changes
  void cartItems;
  const totals = getCartTotals();

  const cycleLighting = () => {
    const order: LightingMood[] = ['daylight', 'night', 'studio'];
    const next = order[(order.indexOf(lightingMood) + 1) % order.length];
    setLightingMood(next);
  };

  const cycleQuality = () => {
    const order: GraphicsQuality[] = ['ultra', 'balanced', 'performance'];
    const next = order[(order.indexOf(graphicsQuality) + 1) % order.length];
    setGraphicsQuality(next);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-3 sm:p-5 select-none">
      {/* ======================================================== */}
      {/* FLOATING LUXURY TOAST NOTIFICATION                       */}
      {/* ======================================================== */}
      {toastMessage && (
        <div className="fixed top-20 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="glass-panel-strong border-aether-gold/50 px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-2.5 animate-fadeIn">
            <span className="w-2 h-2 rounded-full bg-aether-gold animate-pulse" />
            <span className="font-display text-xs tracking-wider uppercase text-white">
              {toastMessage}
            </span>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TOP ARCHITECTURAL NAVIGATION BAR                         */}
      {/* ======================================================== */}
      <header className="flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Flagship Brand Wordmark */}
        <button
          onClick={() => flyToDepartment('atrium')}
          className="pointer-events-auto glass-panel px-4 py-2.5 rounded-full flex items-center gap-3 hover:border-aether-gold/50 transition-all shadow-xl group"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-aether-gold to-aether-bronze flex items-center justify-center font-display font-bold text-xs text-aether-obsidian shadow-inner">
            A
          </div>
          <div className="text-left">
            <div className="font-display text-xs sm:text-sm font-semibold tracking-[0.22em] text-white leading-none">
              {CREATOR_CONFIG.brandName}
              <span className="text-aether-gold font-normal ml-1.5 hidden sm:inline">// FLAGSHIP</span>
            </div>
            <div className="font-mono text-[9px] text-aether-muted tracking-widest uppercase mt-0.5 hidden sm:block">
              3D Spatial Retail • WebGL2
            </div>
          </div>
        </button>

        {/* Center: Department Quick-Fly Navigation Pills */}
        <nav className="pointer-events-auto hidden lg:flex items-center gap-1 glass-panel p-1 rounded-full shadow-xl">
          {DEPARTMENT_ZONES.map((zone) => {
            const active = activeDepartment === zone.id;
            return (
              <button
                key={zone.id}
                onClick={() => flyToDepartment(zone.id)}
                className={`px-4 py-1.5 rounded-full font-display text-[11px] uppercase tracking-[0.14em] transition-all ${
                  active
                    ? 'bg-white text-aether-obsidian font-semibold shadow-md'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {zone.shortName}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Lighting, Quality, Wishlist, Orders, Bag */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          {/* Command Search Button */}
          <button
            onClick={() => openModal('catalog_search')}
            className="glass-panel hover:border-aether-gold/60 px-3 py-2 rounded-full flex items-center gap-2 text-xs text-gray-200 hover:text-white transition-all shadow-lg"
            title="Search Catalog (⌘K or /)"
          >
            <Search className="w-3.5 h-3.5 text-aether-gold" />
            <span className="hidden md:inline font-sans text-xs">Search</span>
            <kbd className="hidden xl:inline font-mono text-[10px] text-gray-400 bg-white/10 px-1.5 py-0.5 rounded">
              ⌘K
            </kbd>
          </button>

          {/* Lighting Mood Switcher (Daylight / Night / Studio) */}
          <button
            onClick={cycleLighting}
            className="glass-panel hover:border-aether-gold/60 p-2 sm:px-3 sm:py-2 rounded-full flex items-center gap-1.5 text-gray-200 hover:text-white transition-all shadow-lg"
            title="Switch Architectural Lighting Mood"
          >
            {lightingMood === 'daylight' && <Sun className="w-3.5 h-3.5 text-aether-gold-light" />}
            {lightingMood === 'night' && <Moon className="w-3.5 h-3.5 text-sky-300" />}
            {lightingMood === 'studio' && <Sparkles className="w-3.5 h-3.5 text-white" />}
            <span className="hidden xl:inline font-mono text-[10px] uppercase tracking-wider">
              {lightingMood}
            </span>
          </button>

          {/* WebGL Graphics Quality Switcher */}
          <button
            onClick={cycleQuality}
            className="hidden sm:flex glass-panel hover:border-aether-gold/60 px-2.5 py-2 rounded-full items-center gap-1.5 text-gray-200 hover:text-white transition-all shadow-lg"
            title="Switch WebGL Graphics Quality (Ultra / Balanced / Performance)"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-aether-gold" />
            <span className="font-mono text-[10px] uppercase tracking-wider">{graphicsQuality}</span>
          </button>

          {/* Audio Toggle */}
          <button
            onClick={toggleAudio}
            className="hidden md:flex glass-panel hover:border-white/30 p-2 rounded-full text-gray-300 hover:text-white transition-all shadow-lg"
            title="Toggle Ambient Sound"
          >
            {isAudioMuted ? <VolumeX className="w-3.5 h-3.5 text-gray-500" /> : <Volume2 className="w-3.5 h-3.5 text-aether-gold" />}
          </button>

          {/* Orders History */}
          {orders.length > 0 && (
            <button
              onClick={() => openModal('orders')}
              className="hidden md:flex glass-panel hover:border-aether-gold/60 p-2 rounded-full text-gray-200 hover:text-white transition-all shadow-lg relative"
              title="Order History"
            >
              <Package className="w-3.5 h-3.5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-[9px] font-bold text-black flex items-center justify-center">
                {orders.length}
              </span>
            </button>
          )}

          {/* Wishlist Heart */}
          <button
            onClick={() => openModal('wishlist_drawer')}
            className="glass-panel hover:border-aether-gold/60 p-2 rounded-full text-gray-200 hover:text-white transition-all shadow-lg relative"
            title="Saved Wishlist"
          >
            <Heart className="w-3.5 h-3.5" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-aether-gold text-[9px] font-bold text-aether-obsidian flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </button>

          {/* Shopping Bag Primary Trigger */}
          <button
            onClick={() => openModal('cart_drawer')}
            className="bg-white hover:bg-aether-travertine text-aether-obsidian px-3.5 sm:px-4 py-2 rounded-full flex items-center gap-2 font-display text-xs font-semibold tracking-wider uppercase shadow-2xl transition-all active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag</span>
            <span className="bg-aether-obsidian text-white font-mono text-[10px] px-1.5 py-0.5 rounded-full">
              {totals.itemCount}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Department Horizontal Scroller */}
      {activeModal === null && (
        <div className="pointer-events-auto lg:hidden flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 -mx-1 px-1 mt-2 mb-auto">
          {DEPARTMENT_ZONES.map((zone) => {
            const active = activeDepartment === zone.id;
            return (
              <button
                key={zone.id}
                onClick={() => flyToDepartment(zone.id)}
                className={`px-3 py-1.5 rounded-full font-display text-[10px] uppercase tracking-widest whitespace-nowrap transition-all ${
                  active
                    ? 'bg-white text-aether-obsidian font-semibold shadow'
                    : 'glass-panel text-gray-300'
                }`}
              >
                {zone.shortName}
              </button>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* BOTTOM BAR: MODE TOGGLE, WEBGL TELEMETRY & CREATOR CTA   */}
      {/* ======================================================== */}
      <footer className="flex items-end justify-between gap-3">
        {/* Left: Guided vs Free-Walk Toggle + Live WebGL2 FPS Pill */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="glass-panel p-1 rounded-full flex items-center gap-1 shadow-xl">
            <button
              onClick={() => setNavigationMode('guided')}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-display text-[10px] uppercase tracking-wider transition-all ${
                navigationMode === 'guided'
                  ? 'bg-aether-gold text-aether-obsidian font-semibold'
                  : 'text-gray-300 hover:text-white'
              }`}
              title="Guided Boutique Mode (Click floor, departments, or products)"
            >
              <Compass className="w-3 h-3" />
              <span>Guided</span>
            </button>
            <button
              onClick={() => setNavigationMode('freewalk')}
              className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-display text-[10px] uppercase tracking-wider transition-all ${
                navigationMode === 'freewalk'
                  ? 'bg-aether-gold text-aether-obsidian font-semibold'
                  : 'text-gray-300 hover:text-white'
              }`}
              title="Free-Walk Explorer Mode (WASD + Mouse Drag)"
            >
              <Footprints className="w-3 h-3" />
              <span>Walk</span>
            </button>
          </div>

          <div className="hidden md:flex glass-panel px-3 py-1.5 rounded-full items-center gap-1.5 font-mono text-[10px] text-gray-300">
            <Cpu className="w-3 h-3 text-emerald-400" />
            <span>WEBGL2</span>
            <span className="text-white/30">•</span>
            <span className={fps >= 45 ? 'text-emerald-400' : 'text-amber-400'}>{fps} FPS</span>
          </div>
        </div>

        {/* Center: Subtle Spatial Interaction Hint */}
        <div className="hidden xl:flex glass-panel px-4 py-1.5 rounded-full font-mono text-[10px] tracking-wider text-gray-300 uppercase">
          {navigationMode === 'guided'
            ? 'Click any product to inspect 360°  •  Click floor to glide  •  Drag to look'
            : 'WASD to walk  •  Shift to sprint  •  Drag mouse to look  •  Click any product'}
        </div>

        {/* Right: High-Converting "Commission Your 3D Store / Contact Me" Showcase Badge */}
        <button
          onClick={() => openModal('commission')}
          className="pointer-events-auto glass-panel-strong border-aether-gold/50 hover:border-aether-gold px-4 py-2 rounded-full flex items-center gap-2.5 shadow-2xl transition-all hover:scale-[1.03] active:scale-95 group"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-aether-gold opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-aether-gold" />
          </span>
          <div className="text-left">
            <div className="font-display text-[11px] font-semibold tracking-wider text-white uppercase leading-none">
              Want a 3D Store Like This?
            </div>
            <div className="font-mono text-[9px] text-aether-gold-light tracking-wider mt-0.5">
              Built by {CREATOR_CONFIG.creatorName} • Contact Me
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-aether-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      </footer>
    </div>
  );
};

