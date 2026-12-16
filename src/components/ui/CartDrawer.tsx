import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, Tag, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const CartDrawer: React.FC = () => {
  const {
    cartItems,
    removeFromCart,
    updateCartQuantity,
    closeModal,
    openModal,
    getCartTotals,
    promoCode,
    discountPercent,
    applyPromoCode
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const totals = getCartTotals();
  const progressPct = Math.min(100, Math.round((totals.subtotal / 500) * 100));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyPromoCode(couponInput);
    setCouponMsg({ ok: res.success, text: res.message });
    if (res.success) setCouponInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md glass-panel-strong h-full flex flex-col justify-between border-l border-white/15 shadow-2xl animate-slideLeft"
      >
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-lg font-semibold uppercase tracking-[0.18em] text-white">
                Shopping Bag
              </h2>
              <span className="font-mono text-[11px] bg-aether-gold/20 text-aether-gold-light border border-aether-gold/40 px-2 py-0.5 rounded-full">
                {totals.itemCount}
              </span>
            </div>
            <button
              onClick={closeModal}
              className="p-2 rounded-full bg-white/5 hover:bg-white hover:text-black text-gray-300 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Dynamic Free Express Courier Bar */}
          <div className="mt-4 bg-white/[0.04] border border-white/10 rounded-xl p-3">
            <div className="flex items-center justify-between text-[11px] font-sans text-gray-300">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-aether-gold" />
                {totals.freeShippingRemaining === 0 && totals.itemCount > 0 ? (
                  <span className="text-emerald-400 font-medium">Complimentary Express Courier Unlocked</span>
                ) : (
                  <span>
                    Add <strong className="text-white">${totals.freeShippingRemaining.toLocaleString()}</strong> for Free Express Courier
                  </span>
                )}
              </span>
              <span className="font-mono text-[10px] text-gray-400">{progressPct}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-gradient-to-r from-aether-bronze to-aether-gold transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cart Items Scroll Area */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 divide-y divide-white/10">
          {cartItems.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-base uppercase tracking-widest text-gray-300">
                Your Bag is Empty
              </p>
              <p className="font-sans text-xs text-gray-400 mt-1.5">
                Click any sculpted product inside the 3D showroom to inspect and add it.
              </p>
              <button
                onClick={() => openModal('catalog_search')}
                className="mt-5 px-5 py-2.5 rounded-full bg-white text-aether-obsidian font-display text-xs font-semibold uppercase tracking-widest"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.cartItemId} className="py-4 flex items-start gap-3.5">
                {/* Colorway Material Swatch Box */}
                <div
                  className="w-12 h-14 rounded-xl border border-white/20 flex-shrink-0 shadow-inner relative overflow-hidden"
                  style={{
                    background: `linear-gradient(145deg, ${item.colorway.primary} 60%, ${item.colorway.secondary} 100%)`
                  }}
                >
                  <span
                    className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-black/30"
                    style={{ backgroundColor: item.colorway.accent }}
                  />
                </div>

                {/* Product Metadata */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-white truncate">
                      {item.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-gray-500 hover:text-red-400 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="font-mono text-[10px] text-gray-400 mt-0.5">
                    {item.colorway.name} • {item.size}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg p-1">
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="p-1 hover:bg-white/10 rounded text-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-xs text-white w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="p-1 hover:bg-white/10 rounded text-gray-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-display text-sm font-semibold text-white">
                      ${(item.unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Footer */}
        <div className="p-5 sm:p-6 border-t border-white/10 bg-black/30 space-y-4">
          {/* Promo Code Form */}
          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Promo code (try AETHER10 or VIP20)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-aether-gold uppercase font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-display text-xs uppercase tracking-wider border border-white/15 transition-all"
            >
              Apply
            </button>
          </form>

          {couponMsg && (
            <p className={`text-[11px] font-sans ${couponMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>
              {couponMsg.text}
            </p>
          )}

          {/* Totals */}
          <div className="space-y-1.5 text-xs font-sans text-gray-300">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono text-white">${totals.subtotal.toLocaleString()}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Privilege ({promoCode} • {discountPercent}%)</span>
                <span className="font-mono">-${totals.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Express Courier</span>
              <span className="font-mono text-white">
                {totals.shipping === 0 ? 'COMPLIMENTARY' : `$${totals.shipping}`}
              </span>
            </div>
            <div className="flex justify-between text-gray-400 text-[11px]">
              <span>Estimated Duties & Tax</span>
              <span className="font-mono">${totals.tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-display text-lg font-semibold text-white pt-2.5 border-t border-white/10">
              <span>Total</span>
              <span className="text-aether-gold-light">${totals.total.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={() => openModal('checkout')}
            disabled={cartItems.length === 0}
            className="w-full bg-white hover:bg-aether-travertine disabled:bg-white/10 disabled:text-gray-500 text-aether-obsidian font-display text-sm font-semibold uppercase tracking-[0.18em] py-3.5 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono text-gray-400 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>256-Bit Encrypted • Instant Receipt</span>
          </div>
        </div>
      </div>
    </div>
  );
};
