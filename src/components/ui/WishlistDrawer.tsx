import React from 'react';
import { X, Heart } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { STORE_PRODUCTS } from '../../data/catalog';

export const WishlistDrawer: React.FC = () => {
  const { wishlistIds, toggleWishlist, closeModal, flyToProduct, selectedColorways } = useStore();
  const savedProducts = STORE_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/45 backdrop-blur-sm animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md editorial-sheet text-[#171614] h-full flex flex-col border-l border-[#DED7CB] shadow-2xl animate-slideLeft"
      >
        <div className="p-6 border-b border-[#DED7CB] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-normal">Saved Pieces</h2>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B] mt-0.5">
              {savedProducts.length} saved
            </p>
          </div>
          <button
            onClick={closeModal}
            className="p-2 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="py-20 text-center text-[#6B645B] text-sm">
              No saved items yet.
            </div>
          ) : (
            savedProducts.map((prod) => {
              const cw =
                prod.colorways.find((c) => c.id === selectedColorways[prod.id]) || prod.colorways[0];
              return (
                <div
                  key={prod.id}
                  className="bg-white/75 border border-[#DED7CB] rounded-sm p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-sm border border-black/15 flex-shrink-0"
                        style={{ backgroundColor: cw.primary }}
                      />
                      <div>
                        <h4 className="font-serif text-lg leading-tight text-[#171614]">{prod.name}</h4>
                        <p className="font-mono text-[11px] text-[#6B645B]">
                          ${prod.price.toLocaleString()} · {cw.name}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleWishlist(prod.id)}
                      className="text-[#171614] hover:opacity-60"
                      title="Remove"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => flyToProduct(prod, false)}
                      className="border border-[#DED7CB] hover:border-[#171614] text-[#171614] text-[10px] uppercase tracking-wider py-2 rounded-sm"
                    >
                      Go to Piece
                    </button>
                    <button
                      onClick={() => flyToProduct(prod, true)}
                      className="bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] text-[10px] uppercase tracking-wider py-2 rounded-sm"
                    >
                      Inspect 3D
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
