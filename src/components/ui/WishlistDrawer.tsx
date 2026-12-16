import React from 'react';
import { X, Heart, Compass, Eye } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { STORE_PRODUCTS } from '../../data/catalog';

export const WishlistDrawer: React.FC = () => {
  const { wishlistIds, toggleWishlist, closeModal, flyToProduct, selectedColorways } = useStore();
  const savedProducts = STORE_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md glass-panel-strong h-full flex flex-col border-l border-white/15 shadow-2xl animate-slideLeft"
      >
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-aether-gold fill-aether-gold" />
            <h2 className="font-display text-lg font-semibold uppercase tracking-[0.18em] text-white">
              Saved Wishlist
            </h2>
            <span className="font-mono text-[11px] bg-white/10 text-gray-200 px-2 py-0.5 rounded-full">
              {savedProducts.length}
            </span>
          </div>
          <button
            onClick={closeModal}
            className="p-2 rounded-full bg-white/5 hover:bg-white hover:text-black text-gray-300 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="py-20 text-center text-gray-400 font-sans text-sm">
              Your wishlist is empty. Tap the heart icon on any piece to save it here.
            </div>
          ) : (
            savedProducts.map((prod) => {
              const cw =
                prod.colorways.find((c) => c.id === selectedColorways[prod.id]) || prod.colorways[0];
              return (
                <div
                  key={prod.id}
                  className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-9 h-9 rounded-xl border border-white/25 flex-shrink-0"
                        style={{ backgroundColor: cw.primary }}
                      />
                      <div>
                        <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                          {prod.name}
                        </h4>
                        <p className="font-mono text-xs text-aether-gold-light">
                          ${prod.price.toLocaleString()} • {cw.name}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleWishlist(prod.id)}
                      className="text-aether-gold hover:text-gray-400 transition-colors"
                      title="Remove from wishlist"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => flyToProduct(prod, false)}
                      className="bg-white/5 hover:bg-white/15 border border-white/10 text-gray-200 font-display text-[10px] uppercase tracking-wider py-2 rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Compass className="w-3 h-3 text-aether-gold" />
                      <span>Locate in 3D</span>
                    </button>
                    <button
                      onClick={() => flyToProduct(prod, true)}
                      className="bg-white hover:bg-aether-travertine text-aether-obsidian font-display text-[10px] font-semibold uppercase tracking-wider py-2 rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Inspect 360°</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

