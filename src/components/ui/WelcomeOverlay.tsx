import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CREATOR_CONFIG } from '../../config/creator';

/**
 * Quiet, human, studio-grade editorial entrance veil.
 * Lets the live sunlit architectural rotunda breathe behind clean typography—
 * no dark AI blur boxes, no sparkles, no 3-card feature grids.
 */
export const WelcomeOverlay: React.FC = () => {
  const { enterFlagship } = useStore();

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-12 bg-gradient-to-t from-[#0B0D12]/82 via-[#0B0D12]/18 to-[#0B0D12]/30 animate-fadeIn">
      {/* Top Minimal Wordmark Bar */}
      <div className="flex items-center justify-between text-[#F7F4EE]">
        <a
          href={CREATOR_CONFIG.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase hover:opacity-75 transition-opacity"
        >
          {CREATOR_CONFIG.brandName}
        </a>
        <a
          href={CREATOR_CONFIG.pricingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs tracking-[0.14em] uppercase border-b border-[#F7F4EE]/50 pb-0.5 hover:border-[#F7F4EE] inline-flex items-center gap-1 transition-colors"
        >
          <span>Pricing</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Bottom-Left Editorial Title & Entry Action */}
      <div className="max-w-xl text-[#F7F4EE] pb-2 sm:pb-6">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#E5DCCD]/85 mb-3">
          Interactive Showroom — Built by {CREATOR_CONFIG.brandName}
        </p>

        <h1 className="font-serif text-5xl sm:text-7xl font-normal tracking-tight leading-[0.98] text-[#FAF8F4]">
          Walk through the collection.
        </h1>

        <p className="font-sans text-sm sm:text-base text-[#EAE3D7]/90 mt-4 max-w-md leading-relaxed font-light">
          Explore the gallery on foot with WASD or mouse drag, click any object to inspect finishes up close, or visit our pricing page if you want a storefront like this for your own brand.
        </p>

        <div className="flex flex-wrap items-center gap-4 mt-8">
          <button
            onClick={enterFlagship}
            className="bg-[#FAF8F4] hover:bg-[#EAE3D7] text-[#171614] text-xs font-medium uppercase tracking-[0.18em] px-7 py-4 rounded-sm inline-flex items-center gap-3 transition-colors group"
          >
            <span>Enter Showroom</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <a
            href={CREATOR_CONFIG.pricingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[#FAF8F4]/50 hover:bg-[#FAF8F4]/10 text-[#FAF8F4] text-xs font-medium uppercase tracking-[0.16em] px-6 py-4 rounded-sm inline-flex items-center gap-2 transition-colors"
          >
            <span>View Pricing</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
