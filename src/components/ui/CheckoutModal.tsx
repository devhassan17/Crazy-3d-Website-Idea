import React, { useState } from 'react';
import { X, Lock, CheckCircle2, CreditCard, Copy, Check, Package } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useStore } from '../../store/useStore';
import { CompletedOrder } from '../../types';
import { sounds } from '../../utils/audio';

export const CheckoutModal: React.FC = () => {
  const { cartItems, getCartTotals, closeModal, placeOrder, openModal } = useStore();
  const totals = getCartTotals();

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'shop_pay'>('card');
  const [shippingMethod, setShippingMethod] = useState('DHL Express Priority (1–2 Business Days)');
  const [form, setForm] = useState({
    name: 'Alex Morgan',
    email: 'alex@clientstudio.com',
    address: '420 Mercer Street, Suite 4B',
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
      sounds.playBeanFound();
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#F3D98B', '#FFFFFF', '#B87D4B']
      });
    }, 950);
  };

  const copyReceipt = () => {
    if (!receipt) return;
    const text = [
      `AETHER // FLAGSHIP — ORDER RECEIPT`,
      `Order ID: ${receipt.orderId}`,
      `Date: ${receipt.createdAt}`,
      `Customer: ${receipt.customerName} (${receipt.customerEmail})`,
      `Ship To: ${receipt.shippingAddress}`,
      `Items:`,
      ...receipt.items.map(
        (i) => ` - ${i.quantity}x ${i.name} (${i.colorway.name}, ${i.size}) — $${(i.unitPrice * i.quantity).toLocaleString()}`
      ),
      `Total Paid: $${receipt.total.toLocaleString()}`
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl glass-panel-strong rounded-3xl p-6 sm:p-8 border border-white/15 shadow-2xl my-auto"
      >
        <button
          onClick={closeModal}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white hover:text-black text-gray-300 transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {receipt ? (
          <div className="py-6 text-center max-w-lg mx-auto space-y-5 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-aether-gold">
                Order Confirmed • #{receipt.orderId}
              </span>
              <h3 className="font-display text-3xl font-semibold text-white uppercase tracking-wider mt-1">
                Thank You, {receipt.customerName.split(' ')[0]}
              </h3>
              <p className="font-sans text-xs text-gray-400 mt-1">
                Confirmation & courier tracking dispatched to <span className="text-white">{receipt.customerEmail}</span>.
              </p>
            </div>

            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between font-mono text-gray-400 border-b border-white/10 pb-2">
                <span>Ship To</span>
                <span className="text-gray-200 text-right">{receipt.shippingAddress}</span>
              </div>
              {receipt.items.map((item) => (
                <div key={item.cartItemId} className="flex justify-between text-gray-200">
                  <span>
                    {item.quantity}x {item.name} ({item.size})
                  </span>
                  <span className="font-mono">${(item.unitPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between font-display text-base font-semibold text-white pt-2 border-t border-white/10">
                <span>Total Paid</span>
                <span className="text-aether-gold-light">${receipt.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={copyReceipt}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-display text-xs uppercase tracking-wider flex items-center gap-2 border border-white/15"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Receipt Copied' : 'Copy Receipt'}</span>
              </button>
              <button
                onClick={() => openModal('orders')}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-display text-xs uppercase tracking-wider flex items-center gap-2 border border-white/15"
              >
                <Package className="w-4 h-4 text-aether-gold" />
                <span>View Order History</span>
              </button>
              <button
                onClick={closeModal}
                className="px-6 py-2.5 rounded-xl bg-white hover:bg-aether-travertine text-aether-obsidian font-display text-xs font-semibold uppercase tracking-widest"
              >
                Return to 3D Store
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-aether-gold/15 border border-aether-gold/40 flex items-center justify-center text-aether-gold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold uppercase tracking-[0.16em] text-white">
                  Express Checkout
                </h2>
                <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest">
                  Simulated Headless Storefront Gateway • SSL Protected
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Shipping & Payment Inputs */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-aether-gold mb-2">
                    01. Client Delivery Details
                  </h4>
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Street Address"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City, State & Postal Code"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                    />
                  </div>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-aether-gold mb-2">
                    02. Courier Service
                  </h4>
                  <select
                    value={shippingMethod}
                    onChange={(e) => setShippingMethod(e.target.value)}
                    className="w-full bg-aether-surface border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-aether-gold"
                  >
                    <option>DHL Express Priority (1–2 Business Days)</option>
                    <option>White-Glove Same-Day Flagship Courier</option>
                    <option>In-Store Private Vault Pickup</option>
                  </select>
                </div>

                <div>
                  <h4 className="font-mono text-[10px] uppercase tracking-widest text-aether-gold mb-2">
                    03. Payment Method
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['card', 'Credit Card'],
                        ['apple_pay', 'Apple Pay'],
                        ['shop_pay', 'Shop Pay']
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        type="button"
                        key={id}
                        onClick={() => setPaymentMethod(id)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-display uppercase tracking-wider transition-all ${
                          paymentMethod === id
                            ? 'bg-white text-aether-obsidian border-white font-semibold'
                            : 'bg-white/5 border-white/15 text-gray-300 hover:border-white/30'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary Sidebar */}
              <div className="md:col-span-5 bg-white/[0.04] border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="font-display text-xs uppercase tracking-widest text-white border-b border-white/10 pb-2.5">
                    Summary ({totals.itemCount} {totals.itemCount === 1 ? 'Piece' : 'Pieces'})
                  </h4>
                  <div className="divide-y divide-white/10 max-h-44 overflow-y-auto my-2 pr-1">
                    {cartItems.map((item) => (
                      <div key={item.cartItemId} className="py-2 flex justify-between text-xs">
                        <div className="pr-2 min-w-0">
                          <div className="text-white font-medium truncate">{item.name}</div>
                          <div className="font-mono text-[10px] text-gray-400">
                            {item.quantity}x • {item.size}
                          </div>
                        </div>
                        <span className="font-mono text-aether-gold-light">
                          ${(item.unitPrice * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-white/10 text-xs text-gray-300">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-mono">${totals.subtotal.toLocaleString()}</span>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount</span>
                        <span className="font-mono">-${totals.discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Courier</span>
                      <span className="font-mono">{totals.shipping === 0 ? 'FREE' : `$${totals.shipping}`}</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Tax</span>
                      <span className="font-mono">${totals.tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-display text-lg font-semibold text-white pt-2 border-t border-white/10">
                      <span>Total</span>
                      <span className="text-aether-gold-light">${totals.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processing || cartItems.length === 0}
                  className="w-full bg-aether-gold hover:bg-aether-gold-light disabled:bg-gray-700 text-aether-obsidian font-display text-sm font-semibold uppercase tracking-[0.16em] py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  <Lock className="w-4 h-4" />
                  <span>{processing ? 'Authorizing...' : `Pay $${totals.total.toLocaleString()}`}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
