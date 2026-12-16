import React, { useState } from 'react';
import { X, Check, Copy, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CompletedOrder } from '../../types';
import { sounds } from '../../utils/audio';
import { CREATOR_CONFIG } from '../../config/creator';

export const CheckoutModal: React.FC = () => {
  const { cartItems, getCartTotals, closeModal, placeOrder, openModal } = useStore();
  const totals = getCartTotals();

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'shop_pay'>('card');
  const [shippingMethod, setShippingMethod] = useState('Express Courier (1–2 Business Days)');
  const [form, setForm] = useState({
    name: 'Alex Morgan',
    email: 'alex@company.com',
    address: '420 Mercer Street',
    city: 'New York, NY 10012'
  });

  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<CompletedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setProcessing(true);
    sounds.playClick();

    setTimeout(() => {
      const order = placeOrder({
        customerName: form.name,
        customerEmail: form.email,
        shippingAddress: `${form.address}, ${form.city}`,
        shippingMethod
      });
      setProcessing(false);
      setReceipt(order);
      window.open(CREATOR_CONFIG.pricingUrl, '_blank', 'noopener,noreferrer');
    }, 650);
  };

  const copyReceipt = () => {
    if (!receipt) return;
    const text = [
      `MANAGEMYWEB.CO — ORDER RECEIPT`,
      `Order ID: ${receipt.orderId}`,
      `Date: ${receipt.createdAt}`,
      `Customer: ${receipt.customerName} (${receipt.customerEmail})`,
      `Ship To: ${receipt.shippingAddress}`,
      ...receipt.items.map(
        (i) => ` - ${i.quantity}x ${i.name} (${i.colorway.name}, ${i.size}) — $${(i.unitPrice * i.quantity).toLocaleString()}`
      ),
      `Total: $${receipt.total.toLocaleString()}`
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#171614]/55 backdrop-blur-sm animate-fadeIn overflow-y-auto"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl editorial-sheet text-[#171614] rounded-sm p-6 sm:p-8 shadow-2xl my-auto"
      >
        <button
          onClick={closeModal}
          className="absolute top-5 right-5 p-2 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614]"
        >
          <X className="w-4 h-4" />
        </button>

        {receipt ? (
          <div className="py-6 text-center max-w-lg mx-auto space-y-5 animate-fadeIn">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6B645B]">
                Order #{receipt.orderId}
              </span>
              <h3 className="font-serif text-3xl text-[#171614] mt-1">
                Thank you, {receipt.customerName.split(' ')[0]}.
              </h3>
              <p className="text-xs text-[#6B645B] mt-1">
                We opened <span className="underline">{CREATOR_CONFIG.pricingUrl}</span> in a new tab so you can complete your inquiry or purchase directly.
              </p>
            </div>

            <div className="bg-white/80 border border-[#DED7CB] rounded-sm p-4 text-left space-y-2 text-xs">
              {receipt.items.map((item) => (
                <div key={item.cartItemId} className="flex justify-between text-[#171614]">
                  <span>
                    {item.quantity}x {item.name} ({item.size})
                  </span>
                  <span className="font-mono">${(item.unitPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between font-medium text-sm text-[#171614] pt-2 border-t border-[#DED7CB]">
                <span>Total</span>
                <span className="font-mono">${receipt.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={CREATOR_CONFIG.pricingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 rounded-sm bg-[#171614] text-[#F7F4EE] text-xs uppercase tracking-widest inline-flex items-center gap-1.5"
              >
                <span>Open Pricing Page</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={copyReceipt}
                className="px-4 py-2.5 rounded-sm border border-[#DED7CB] bg-white text-[#171614] text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Receipt'}</span>
              </button>
              <button
                onClick={() => openModal('orders')}
                className="px-4 py-2.5 rounded-sm border border-[#DED7CB] bg-white text-[#171614] text-xs uppercase tracking-wider"
              >
                Order Archive
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="border-b border-[#DED7CB] pb-4 mb-6">
              <h2 className="font-serif text-3xl font-normal text-[#171614]">Checkout</h2>
              <p className="font-mono text-[10px] text-[#6B645B] uppercase tracking-widest mt-1">
                Managemyweb.co Storefront Demo
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-4">
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B] mb-2">
                    01. Delivery Details
                  </h4>
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="bg-white border border-[#DED7CB] rounded-sm px-3.5 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="bg-white border border-[#DED7CB] rounded-sm px-3.5 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Street Address"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full bg-white border border-[#DED7CB] rounded-sm px-3.5 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City & Postal Code"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full bg-white border border-[#DED7CB] rounded-sm px-3.5 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                    />
                  </div>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B] mb-2">
                    02. Shipping Method
                  </h4>
                  <select
                    value={shippingMethod}
                    onChange={(e) => setShippingMethod(e.target.value)}
                    className="w-full bg-white border border-[#DED7CB] rounded-sm px-3.5 py-2.5 text-xs text-[#171614] focus:outline-none focus:border-[#171614]"
                  >
                    <option>Express Courier (1–2 Business Days)</option>
                    <option>Standard Tracked Delivery</option>
                    <option>Showroom Pickup</option>
                  </select>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B] mb-2">
                    03. Payment
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['card', 'Card'],
                        ['apple_pay', 'Apple Pay'],
                        ['shop_pay', 'Shop Pay']
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        type="button"
                        key={id}
                        onClick={() => setPaymentMethod(id)}
                        className={`py-2.5 px-3 rounded-sm border text-xs uppercase tracking-wider transition-colors ${
                          paymentMethod === id
                            ? 'bg-[#171614] text-[#F7F4EE] border-[#171614]'
                            : 'bg-white border-[#DED7CB] text-[#171614]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 bg-[#F2EDE4] border border-[#DED7CB] rounded-sm p-5 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B] border-b border-[#DED7CB] pb-2">
                    Summary ({totals.itemCount})
                  </h4>
                  <div className="divide-y divide-[#E4DDD1] max-h-44 overflow-y-auto my-2">
                    {cartItems.map((item) => (
                      <div key={item.cartItemId} className="py-2 flex justify-between text-xs">
                        <div className="pr-2 min-w-0">
                          <div className="text-[#171614] font-medium truncate">{item.name}</div>
                          <div className="font-mono text-[10px] text-[#6B645B]">
                            {item.quantity}x · {item.size}
                          </div>
                        </div>
                        <span className="font-mono text-[#171614]">
                          ${(item.unitPrice * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-[#DED7CB] text-xs text-[#4A453E]">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono">${totals.subtotal.toLocaleString()}</span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Discount</span>
                        <span className="font-mono">-${totals.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span className="font-mono">{totals.shipping === 0 ? 'Free' : `$${totals.shipping}`}</span>
                    </div>
                    <div className="flex justify-between font-serif text-xl text-[#171614] pt-2 border-t border-[#DED7CB]">
                      <span>Total</span>
                      <span>${totals.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={processing || cartItems.length === 0}
                    className="w-full bg-[#171614] hover:bg-[#2C2A27] disabled:opacity-40 text-[#F7F4EE] text-xs font-medium uppercase tracking-[0.16em] py-3.5 rounded-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>{processing ? 'Opening Pricing...' : `Buy Now ($${totals.total.toLocaleString()})`}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <a
                    href={CREATOR_CONFIG.pricingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center font-mono text-[10px] text-[#6B645B] hover:text-[#171614] underline underline-offset-2"
                  >
                    managemyweb.co/pricing ↗
                  </a>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
