import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const OrdersModal: React.FC = () => {
  const { orders, closeModal } = useStore();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#171614]/50 backdrop-blur-sm animate-fadeIn"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[82vh] editorial-sheet text-[#171614] rounded-sm shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="p-6 border-b border-[#DED7CB] flex items-center justify-between">
          <h2 className="font-serif text-2xl font-normal">Order Archive ({orders.length})</h2>
          <button
            onClick={closeModal}
            className="p-2 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {orders.length === 0 ? (
            <div className="py-12 text-center text-[#6B645B] text-sm">No orders yet.</div>
          ) : (
            orders.map((ord) => (
              <div key={ord.orderId} className="bg-white/80 border border-[#DED7CB] rounded-sm p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#EAE4D9] pb-2">
                  <div>
                    <div className="font-mono text-xs font-medium text-[#171614]">#{ord.orderId}</div>
                    <div className="text-[11px] text-[#6B645B]">{ord.createdAt}</div>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-sm">
                    Recorded
                  </span>
                </div>
                <div className="space-y-1 text-xs">
                  {ord.items.map((item) => (
                    <div key={item.cartItemId} className="flex justify-between">
                      <span>
                        {item.quantity}x {item.name} ({item.size})
                      </span>
                      <span className="font-mono">${(item.unitPrice * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-2 border-t border-[#EAE4D9] text-xs font-medium">
                  <span className="text-[#6B645B]">{ord.shippingMethod}</span>
                  <span className="font-mono">${ord.total.toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
