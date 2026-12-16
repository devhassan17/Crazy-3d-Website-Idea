import React from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  Circle,
  Volume2,
  VolumeX,
  Package,
  ArrowUpRight
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { DEPARTMENT_ZONES } from '../../data/catalog';
import { CREATOR_CONFIG } from '../../config/creator';
import { GraphicsQuality, LightingMood } from '../../types';

/**
 * Editorial Frosted-Alabaster Retail HUD.
 * Calm, tactile, human-designed typography with zero AI glow/sparkles/debug clutter.
 */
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

  void cartItems;
  const totals = getCartTotals();
  const isNight = lightingMood === 'night';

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

  const surfaceCls = isNight
    ? 'editorial-dark text-[#F5F2EB]'
    : 'editorial-bar text-[#171614]';

  const mutedCls = isNight ? 'text-[#B4ACA0]' : 'text-[#6B645B]';

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between p-3 sm:p-6 select-none">
      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="bg-[#171614] text-[#F7F4EE] px-4 py-2 rounded-sm shadow-xl text-xs tracking-wide animate-fadeIn">
            {toastMessage}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TOP BAR: BRAND / DEPARTMENTS / COMMERCE                  */}
      {/* ======================================================== */}
      <header className="flex items-center justify-between gap-3">
        {/* Left: Managemyweb.co Quiet Editorial Wordmark */}
        <div className={`pointer-events-auto ${surfaceCls} px-4 py-2.5 rounded-sm flex items-center gap-3 shadow-sm`}>
          <button
            onClick={() => flyToDepartment('atrium')}
            className="text-xs sm:text-[13px] font-medium tracking-[0.2em] uppercase hover:opacity-70 transition-opacity"
          >
            {CREATOR_CONFIG.brandName}
          </button>
          <span className={`hidden sm:inline ${mutedCls}`}>/</span>
          <a
            href={CREATOR_CONFIG.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden sm:inline-flex items-center gap-0.5 text-[11px] ${mutedCls} hover:opacity-100 transition-opacity`}
            title="Visit managemyweb.co"
          >
            <span>Site</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        {/* Center: Clean Editorial Department Navigation */}
        <nav className={`pointer-events-auto hidden lg:flex items-center gap-1 ${surfaceCls} px-2 py-1.5 rounded-sm shadow-sm`}>
          {DEPARTMENT_ZONES.map((zone) => {
            const active = activeDepartment === zone.id;
            return (
              <button
                key={zone.id}
                onClick={() => flyToDepartment(zone.id)}
                className={`px-3.5 py-1 text-[11px] tracking-[0.12em] uppercase transition-colors border-b ${
                  active
                    ? isNight
                      ? 'border-[#F5F2EB] text-[#F5F2EB] font-medium'
                      : 'border-[#171614] text-[#171614] font-medium'
                    : `border-transparent ${mutedCls} hover:opacity-100`
                }`}
              >
                {zone.shortName}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Lighting, Wishlist, Orders, Bag */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => openModal('catalog_search')}
            className={`${surfaceCls} px-3 py-2.5 rounded-sm flex items-center gap-2 text-xs hover:opacity-80 transition-opacity shadow-sm`}
            title="Search collection (⌘K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden md:inline text-[11px] tracking-[0.1em] uppercase">Index</span>
          </button>

          <button
            onClick={cycleLighting}
            className={`${surfaceCls} p-2.5 rounded-sm flex items-center gap-1.5 hover:opacity-80 transition-opacity shadow-sm`}
            title={`Lighting: ${lightingMood} (click to switch)`}
          >
            {lightingMood === 'daylight' && <Sun className="w-3.5 h-3.5" />}
            {lightingMood === 'night' && <Moon className="w-3.5 h-3.5" />}
            {lightingMood === 'studio' && <Circle className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={toggleAudio}
            className={`hidden md:flex ${surfaceCls} p-2.5 rounded-sm hover:opacity-80 transition-opacity shadow-sm`}
            title={isAudioMuted ? 'Unmute ambiance' : 'Mute ambiance'}
          >
            {isAudioMuted ? <VolumeX className="w-3.5 h-3.5 opacity-50" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {orders.length > 0 && (
            <button
              onClick={() => openModal('orders')}
              className={`hidden md:flex ${surfaceCls} p-2.5 rounded-sm hover:opacity-80 transition-opacity shadow-sm relative`}
              title="Orders"
            >
              <Package className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => openModal('wishlist_drawer')}
            className={`${surfaceCls} px-2.5 py-2.5 rounded-sm flex items-center gap-1.5 hover:opacity-80 transition-opacity shadow-sm`}
            title="Saved items"
          >
            <Heart className="w-3.5 h-3.5" />
            {wishlistIds.length > 0 && (
              <span className="font-mono text-[10px]">{wishlistIds.length}</span>
            )}
          </button>

          <button
            onClick={() => openModal('cart_drawer')}
            className="bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] px-4 py-2.5 rounded-sm flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] uppercase shadow-sm transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag ({totals.itemCount})</span>
          </button>
        </div>
      </header>

      {/* Mobile Department Row */}
      {activeModal === null && (
        <div className="pointer-events-auto lg:hidden flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 mt-2 mb-auto">
          {DEPARTMENT_ZONES.map((zone) => {
            const active = activeDepartment === zone.id;
            return (
              <button
                key={zone.id}
                onClick={() => flyToDepartment(zone.id)}
                className={`px-3 py-1.5 rounded-sm text-[10px] uppercase tracking-[0.12em] whitespace-nowrap ${
                  active ? 'bg-[#171614] text-[#F7F4EE] font-medium' : surfaceCls
                }`}
              >
                {zone.shortName}
              </button>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* BOTTOM BAR: QUIET CONTROLS & MANAGEMYWEB.CO PRICING      */}
      {/* ======================================================== */}
      <footer className="flex items-end justify-between gap-3">
        {/* Left: Quiet Mode & Quality Selector */}
        <div className={`pointer-events-auto ${surfaceCls} px-2 py-1.5 rounded-sm flex items-center gap-2 shadow-sm text-[11px]`}>
          <button
            onClick={() => setNavigationMode('freewalk')}
            className={`px-2.5 py-1 rounded-sm uppercase tracking-[0.12em] transition-colors ${
              navigationMode === 'freewalk'
                ? 'bg-[#171614] text-[#F7F4EE] font-medium'
                : mutedCls
            }`}
          >
            Walk
          </button>
          <button
            onClick={() => setNavigationMode('guided')}
            className={`px-2.5 py-1 rounded-sm uppercase tracking-[0.12em] transition-colors ${
              navigationMode === 'guided'
                ? 'bg-[#171614] text-[#F7F4EE] font-medium'
                : mutedCls
            }`}
          >
            Guided
          </button>
          <span className={`hidden sm:inline ${mutedCls}`}>|</span>
          <button
            onClick={cycleQuality}
            className={`hidden sm:inline px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${mutedCls} hover:opacity-100`}
            title="Switch rendering quality (Ultra / Balanced / Performance)"
          >
            {graphicsQuality}
          </button>
        </div>

        {/* Center: Whisper-Quiet Hint */}
        <div className={`hidden xl:block ${surfaceCls} px-4 py-2 rounded-sm text-[11px] ${mutedCls} tracking-wide shadow-sm`}>
          {navigationMode === 'freewalk'
            ? 'WASD to walk  ·  Drag to look  ·  Click any piece to inspect'
            : 'Click any piece to inspect  ·  Click floor to move  ·  Drag to look'}
        </div>

        {/* Right: Clean Managemyweb.co Pricing & Inquiry Bar */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => openModal('commission')}
            className={`hidden sm:inline-flex ${surfaceCls} px-3.5 py-2.5 rounded-sm text-[11px] tracking-[0.1em] uppercase hover:opacity-80 transition-opacity shadow-sm`}
          >
            About Managemyweb.co
          </button>
          <a
            href={CREATOR_CONFIG.pricingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] px-4 py-2.5 rounded-sm inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase shadow-sm transition-colors"
          >
            <span>Pricing & Buy</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </footer>
    </div>
  );
};
