import React from 'react';
import { ArrowRight, Search, Sparkles, Layers, Eye, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CREATOR_CONFIG } from '../../config/creator';

export const WelcomeOverlay: React.FC = () => {
  const { enterFlagship, openModal } = useStore();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl glass-panel-strong rounded-3xl p-7 sm:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.85)] border border-white/15 overflow-hidden">
        {/* Subtle Gold Ambient Glow */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-80 h-48 bg-aether-gold/15 rounded-full blur-3xl pointer-events-none" />

        {/* Eyebrow Tag */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-aether-gold/40 font-mono text-[10px] tracking-[0.22em] text-aether-gold-light uppercase">
            <Sparkles className="w-3 h-3 text-aether-gold" />
            <span>WebGL2 Spatial Flagship • Real-Time Reflections & GLSL</span>
          </div>
        </div>

        {/* Hero Title */}
        <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-[0.14em] text-center text-white mt-5 leading-none">
          {CREATOR_CONFIG.brandName}
          <span className="block text-base sm:text-lg font-mono font-normal tracking-[0.32em] text-aether-gold mt-2">
            ARCHITECTURAL FLAGSHIP STORE
          </span>
        </h1>

        <p className="font-sans text-sm sm:text-base text-gray-300 text-center max-w-lg mx-auto mt-4 leading-relaxed">
          Step inside an interactive 3D retail pavilion. Explore sculpted footwear, machined acoustics, mechanical horology, and rare fragrances—spin every product in 360°, swap live finishes, and shop seamlessly.
        </p>

        {/* Feature Highlights */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 my-7">
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3.5 text-center">
            <Layers className="w-4 h-4 text-aether-gold mx-auto mb-1.5" />
            <div className="font-display text-xs font-semibold uppercase tracking-wider text-white">
              4 Galleries
            </div>
            <div className="font-sans text-[11px] text-gray-400 mt-0.5">12 Sculpted 3D SKUs</div>
          </div>
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3.5 text-center">
            <Eye className="w-4 h-4 text-aether-gold mx-auto mb-1.5" />
            <div className="font-display text-xs font-semibold uppercase tracking-wider text-white">
              360° Studio
            </div>
            <div className="font-sans text-[11px] text-gray-400 mt-0.5">Live Material Swap</div>
          </div>
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3.5 text-center">
            <ShieldCheck className="w-4 h-4 text-aether-gold mx-auto mb-1.5" />
            <div className="font-display text-xs font-semibold uppercase tracking-wider text-white">
              WebGL2 HDR
            </div>
            <div className="font-sans text-[11px] text-gray-400 mt-0.5">60 FPS Reflections</div>
          </div>
        </div>

        {/* Primary CTA */}
        <button
          onClick={enterFlagship}
          className="w-full bg-white hover:bg-aether-travertine text-aether-obsidian font-display text-sm sm:text-base font-semibold uppercase tracking-[0.2em] py-4 rounded-2xl shadow-2xl flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-[0.99] group"
        >
          <span>Enter 3D Flagship Showroom</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Secondary Links */}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <button
            onClick={() => openModal('catalog_search')}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-display text-xs uppercase tracking-widest py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Search className="w-3.5 h-3.5 text-aether-gold" />
            <span>Browse All Products</span>
          </button>
          <button
            onClick={() => openModal('commission')}
            className="bg-aether-gold/10 hover:bg-aether-gold/20 border border-aether-gold/40 text-aether-gold-light font-display text-xs uppercase tracking-widest py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-aether-gold" />
            <span>Commission a 3D Store</span>
          </button>
        </div>

        <p className="text-center font-mono text-[10px] text-gray-400 tracking-wider mt-5 uppercase">
          Concept & WebGL Engineering by {CREATOR_CONFIG.studioName}
        </p>
      </div>
    </div>
  );
};

