import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CREATOR_CONFIG } from '../../config/creator';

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

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyPromoCode(couponInput);
    setCouponMsg({ ok: res.success, text: res.message });
    if (res.success) setCouponInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#171614]/45 backdrop-blur-sm animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md editorial-sheet text-[#171614] h-full flex flex-col justify-between border-l border-[#DED7CB] shadow-2xl animate-slideLeft"
      >
        <div className="p-6 border-b border-[#DED7CB] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-normal text-[#171614]">Shopping Bag</h2>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B] mt-0.5">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            onClick={closeModal}
            className="p-2 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#E4DDD1]">
          {cartItems.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-serif text-xl text-[#171614]">Your bag is empty.</p>
              <p className="font-sans text-xs text-[#6B645B] mt-1.5">
                Walk up to any piece in the showroom and click to inspect it.
              </p>
              <button
                onClick={() => openModal('catalog_search')}
                className="mt-5 px-5 py-2.5 rounded-sm bg-[#171614] text-[#F7F4EE] text-xs uppercase tracking-[0.14em]"
              >
                Browse Index
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.cartItemId} className="py-4 flex items-start gap-3.5">
                <div
                  className="w-11 h-14 rounded-sm border border-black/15 flex-shrink-0"
                  style={{ backgroundColor: item.colorway.primary }}
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-sans text-xs font-medium text-[#171614] truncate">
                      {item.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-[#8C8377] hover:text-[#171614] transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="font-mono text-[10px] text-[#6B645B] mt-0.5">
                    {item.colorway.name} · {item.size}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-1 border border-[#DED7CB] bg-white/70 rounded-sm p-0.5">
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="p-1 hover:bg-black/5 text-[#171614]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono text-xs w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="p-1 hover:bg-black/5 text-[#171614]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-sans text-sm font-medium text-[#171614]">
                      ${(item.unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t border-[#DED7CB] bg-[#F2EDE4] space-y-4">
          <form onSubmit={handleApplyPromo} className="flex gap-2">
            <input
              type="text"
              placeholder="Promo code (MMW10)"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              className="flex-1 bg-white border border-[#DED7CB] rounded-sm px-3 py-2 text-xs text-[#171614] placeholder-[#8C8377] focus:outline-none focus:border-[#171614] font-mono uppercase"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-sm bg-white hover:bg-[#171614] hover:text-[#F7F4EE] text-[#171614] text-xs uppercase tracking-wider border border-[#DED7CB] transition-colors"
            >
              Apply
            </button>
          </form>

          {couponMsg && (
            <p className={`text-[11px] ${couponMsg.ok ? 'text-emerald-700' : 'text-red-700'}`}>
              {couponMsg.text}
            </p>
          )}

          <div className="space-y-1.5 text-xs text-[#4A453E]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono text-[#171614]">${totals.subtotal.toLocaleString()}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({promoCode})</span>
                <span className="font-mono">-${totals.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-mono text-[#171614]">
                {totals.shipping === 0 ? 'Complimentary' : `$${totals.shipping}`}
              </span>
            </div>
            <div className="flex justify-between text-[#6B645B] text-[11px]">
              <span>Estimated Tax</span>
              <span className="font-mono">${totals.tax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-serif text-xl text-[#171614] pt-2.5 border-t border-[#DED7CB]">
              <span>Total</span>
              <span>${totals.total.toLocaleString()}</span>
            </div>
          </div>

          <a
            href={CREATOR_CONFIG.pricingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] text-xs font-medium uppercase tracking-[0.16em] py-3.5 rounded-sm flex items-center justify-center gap-2 transition-colors ${
              cartItems.length === 0 ? 'pointer-events-none opacity-40' : ''
            }`}
          >
            <span>Buy on Managemyweb.co</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            onClick={() => openModal('checkout')}
            disabled={cartItems.length === 0}
            className="w-full text-[#6B645B] hover:text-[#171614] disabled:opacity-40 text-[11px] underline underline-offset-4 py-1 transition-colors"
          >
            Preview demo checkout flow
          </button>
        </div>
      </div>
    </div>
  );
};
