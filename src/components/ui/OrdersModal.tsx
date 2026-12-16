import React from 'react';
import { X, Package, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const OrdersModal: React.FC = () => {
  const { orders, closeModal } = useStore();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[82vh] glass-panel-strong rounded-3xl border border-white/15 shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-aether-gold" />
            <h2 className="font-display text-lg font-semibold uppercase tracking-[0.18em] text-white">
              Order Archive ({orders.length})
            </h2>
          </div>
          <button
            onClick={closeModal}
            className="p-2 rounded-full bg-white/5 hover:bg-white hover:text-black text-gray-300 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {orders.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              No completed orders yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.orderId}
                className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div>
                    <div className="font-mono text-xs text-aether-gold font-semibold">
                      #{ord.orderId}
                    </div>
                    <div className="font-sans text-[11px] text-gray-400">{ord.createdAt}</div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    Confirmed
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {ord.items.map((item) => (
                    <div key={item.cartItemId} className="flex justify-between text-gray-200">
                      <span>
                        {item.quantity}x {item.name} ({item.colorway.name}, {item.size})
                      </span>
                      <span className="font-mono">${(item.unitPrice * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                  <span className="text-gray-400">{ord.shippingMethod}</span>
                  <span className="font-display text-sm font-semibold text-white">
                    Total: <span className="text-aether-gold-light">${ord.total.toLocaleString()}</span>
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

