import React, { useMemo, useState } from 'react';
import { X, Search, Heart } from 'lucide-react';
import { STORE_PRODUCTS } from '../../data/catalog';
import { useStore } from '../../store/useStore';
import { DepartmentId } from '../../types';

type FilterTab = 'all' | Exclude<DepartmentId, 'atrium'>;

export const CatalogSearchModal: React.FC = () => {
  const { closeModal, flyToProduct, wishlistIds, toggleWishlist, selectedColorways } = useStore();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = STORE_PRODUCTS.filter((p) => {
      if (tab !== 'all' && p.department !== tab) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [query, tab, sortBy]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#171614]/50 backdrop-blur-sm animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[85vh] editorial-sheet text-[#171614] rounded-sm shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-[#DED7CB] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#6B645B] flex-shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search footwear, watches, headphones, fragrance..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-[#171614] placeholder-[#8C8377] text-sm focus:outline-none"
          />
          <button
            onClick={closeModal}
            className="p-1.5 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 sm:px-5 py-3 border-b border-[#DED7CB] flex flex-wrap items-center justify-between gap-2 bg-[#F2EDE4]">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {(
              [
                ['all', 'All (12)'],
                ['footwear', 'Footwear'],
                ['tech', 'Audio & Cameras'],
                ['horology', 'Watches & Eyewear'],
                ['fragrance', 'Fragrance & Home']
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-3 py-1 rounded-sm text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors ${
                  tab === id
                    ? 'bg-[#171614] text-[#F7F4EE]'
                    : 'text-[#6B645B] hover:text-[#171614]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
            className="bg-white border border-[#DED7CB] rounded-sm px-2.5 py-1 text-xs text-[#171614] focus:outline-none"
          >
            <option value="featured">Curated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.length === 0 ? (
            <div className="col-span-full py-16 text-center text-[#6B645B] text-sm">
              Nothing found for "{query}".
            </div>
          ) : (
            filtered.map((prod) => {
              const activeCw =
                prod.colorways.find((c) => c.id === selectedColorways[prod.id]) || prod.colorways[0];
              const saved = wishlistIds.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  className="bg-white/75 border border-[#E2DCD1] hover:border-[#171614]/40 rounded-sm p-4 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full border border-black/15"
                          style={{ backgroundColor: activeCw.primary }}
                        />
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B645B]">
                          {prod.sku}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleWishlist(prod.id)}
                        className="text-[#8C8377] hover:text-[#171614]"
                      >
                        <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#171614] text-[#171614]' : ''}`} />
                      </button>
                    </div>

                    <h3 className="font-serif text-xl text-[#171614] mt-2 leading-tight">
                      {prod.name}
                    </h3>
                    <p className="text-[11px] text-[#6B645B] mt-1 line-clamp-2">{prod.subtitle}</p>
                    <div className="font-sans text-sm font-medium text-[#171614] mt-2.5">
                      ${prod.price.toLocaleString()}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-[#EAE4D9]">
                    <button
                      onClick={() => flyToProduct(prod, false)}
                      className="border border-[#DED7CB] hover:border-[#171614] text-[#171614] text-[10px] uppercase tracking-wider py-2 rounded-sm transition-colors"
                    >
                      Go to Piece
                    </button>
                    <button
                      onClick={() => flyToProduct(prod, true)}
                      className="bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] text-[10px] uppercase tracking-wider py-2 rounded-sm transition-colors"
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
