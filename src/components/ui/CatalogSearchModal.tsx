import React, { useMemo, useState } from 'react';
import { X, Search, Compass, Eye, Heart, SlidersHorizontal } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[86vh] glass-panel-strong rounded-3xl border border-white/15 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Top Search Input */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center gap-3">
          <Search className="w-5 h-5 text-aether-gold flex-shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search footwear, titanium watches, headphones, fragrances, or SKU..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-white placeholder-gray-400 text-sm sm:text-base focus:outline-none font-sans"
          />
          <button
            onClick={closeModal}
            className="p-2 rounded-full bg-white/5 hover:bg-white hover:text-black text-gray-300 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs & Sort */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 bg-white/[0.02]">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {(
              [
                ['all', 'All Collection (12)'],
                ['footwear', 'Footwear'],
                ['tech', 'Audio & Tech'],
                ['horology', 'Horology & Optics'],
                ['fragrance', 'Fragrance']
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-3 py-1.5 rounded-full font-display text-[11px] uppercase tracking-wider whitespace-nowrap transition-all ${
                  tab === id
                    ? 'bg-white text-aether-obsidian font-semibold'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <SlidersHorizontal className="w-3.5 h-3.5 text-aether-gold" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
              className="bg-aether-surface border border-white/15 rounded-lg px-2.5 py-1 text-xs text-gray-200 focus:outline-none"
            >
              <option value="featured">Featured Order</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Results Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.length === 0 ? (
            <div className="col-span-full py-16 text-center text-gray-400 font-sans text-sm">
              No pieces match "{query}". Try searching for "Watch", "Carbon", "Audio", or "Oud".
            </div>
          ) : (
            filtered.map((prod) => {
              const activeCw =
                prod.colorways.find((c) => c.id === selectedColorways[prod.id]) || prod.colorways[0];
              const saved = wishlistIds.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-aether-gold/50 rounded-2xl p-4 flex flex-col justify-between transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40"
                          style={{ backgroundColor: activeCw.primary }}
                        />
                        <span className="font-mono text-[10px] uppercase tracking-widest text-aether-gold">
                          {prod.department}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleWishlist(prod.id)}
                        className="text-gray-400 hover:text-aether-gold transition-colors"
                      >
                        <Heart className={`w-4 h-4 ${saved ? 'fill-aether-gold text-aether-gold' : ''}`} />
                      </button>
                    </div>

                    <h3 className="font-display text-sm font-semibold tracking-wider text-white uppercase mt-2">
                      {prod.name}
                    </h3>
                    <p className="font-sans text-[11px] text-gray-400 mt-0.5 line-clamp-2">
                      {prod.subtitle}
                    </p>
                    <div className="font-display text-lg font-semibold text-white mt-2.5">
                      ${prod.price.toLocaleString()}
                    </div>
                  </div>

                  {/* Dual 3D Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/10">
                    <button
                      onClick={() => flyToProduct(prod, false)}
                      className="bg-white/5 hover:bg-white/15 border border-white/10 text-gray-200 font-display text-[10px] uppercase tracking-wider py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Compass className="w-3 h-3 text-aether-gold" />
                      <span>Fly in 3D</span>
                    </button>
                    <button
                      onClick={() => flyToProduct(prod, true)}
                      className="bg-white hover:bg-aether-travertine text-aether-obsidian font-display text-[10px] font-semibold uppercase tracking-wider py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all"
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

