import React, { useState } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';
import { FlavorId, KOMBUCHA_PRODUCTS, getProductById } from '../data/products';
import { StudioAssets } from '../three/studioRenderers';

export interface CartItem {
  flavorId: FlavorId;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  portraits: StudioAssets['portraits'] | null;
  onClose: () => void;
  onUpdateQty: (flavorId: FlavorId, delta: number) => void;
  onAddTastingPack: () => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  portraits,
  onClose,
  onUpdateQty,
  onAddTastingPack,
  onClearCart,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const product = getProductById(item.flavorId);
    return sum + product.price * item.quantity;
  }, 0);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClearCart();
    }, 350);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="relative w-full max-w-md h-full bg-[#FAF8F1] text-[#1C1917] shadow-2xl flex flex-col justify-between border-l border-[#1C1917]/10">
        {/* Header */}
        <div className="px-7 py-6 border-b border-[#1C1917]/10 flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-2xl text-[#C84A1E] tracking-tight">
              Your Sunbrew Bag
            </h3>
            <p className="font-ui text-xs text-[#1C1917]/60 mt-0.5">
              Chilled delivery across Lisbon & Europe
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedOut(false);
              onClose();
            }}
            aria-label="Close bag"
            className="p-2 rounded-full hover:bg-[#1C1917]/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
          {checkedOut ? (
            <div className="py-16 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-[#F7CF43] flex items-center justify-center text-[#1C1917] mb-4">
                <Check className="w-6 h-6" />
              </div>
              <h4 className="font-editorial text-2xl text-[#C84A1E]">
                Order Confirmed
              </h4>
              <p className="font-ui text-sm text-[#1C1917]/75 mt-2 max-w-xs leading-relaxed">
                Your cold-packed Lisbon ferment is queued for dispatch. Thank you for brewing wild with us.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCheckedOut(false);
                  onClose();
                }}
                className="mt-6 px-6 py-2.5 bg-[#1C1917] text-[#FAF8F1] rounded-full font-ui text-xs uppercase tracking-[0.16em] cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-editorial text-xl text-[#1C1917]/80">
                Your bag is currently empty.
              </p>
              <p className="font-ui text-xs text-[#1C1917]/55 mt-2">
                Start with our signature 4-bottle Lisbon Tasting Flight.
              </p>
              <button
                type="button"
                onClick={onAddTastingPack}
                className="mt-6 px-6 py-3 bg-[#C84A1E] text-[#FAF8F1] rounded-full font-ui text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#A83B14] transition-colors cursor-pointer"
              >
                Add 4-Bottle Discovery Flight
              </button>
            </div>
          ) : (
            items.map((item) => {
              const product = getProductById(item.flavorId);
              const thumb = portraits?.[item.flavorId];
              return (
                <div
                  key={item.flavorId}
                  className="flex items-center gap-4 pb-5 border-b border-[#1C1917]/10"
                >
                  <div
                    className="w-16 h-20 rounded-lg flex items-center justify-center shrink-0 p-1.5"
                    style={{ backgroundColor: product.cardBg }}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={product.shortName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-editorial text-lg text-[#1C1917] leading-tight">
                      {product.titleLines.join(' ')}
                    </p>
                    <p className="font-ui text-xs text-[#1C1917]/55 mt-0.5">
                      {product.volume} · {product.fermentDays}
                    </p>

                    <div className="mt-2.5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.flavorId, -1)}
                        aria-label={`Decrease ${product.shortName} quantity`}
                        className="w-7 h-7 rounded-full border border-[#1C1917]/20 flex items-center justify-center hover:border-[#C84A1E] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-ui text-sm font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.flavorId, 1)}
                        aria-label={`Increase ${product.shortName} quantity`}
                        className="w-7 h-7 rounded-full border border-[#1C1917]/20 flex items-center justify-center hover:border-[#C84A1E] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="font-ui text-sm font-semibold tabular-nums">
                    €{(product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              );
            })
          )}

          {!checkedOut && items.length > 0 && items.length < KOMBUCHA_PRODUCTS.length && (
            <button
              type="button"
              onClick={onAddTastingPack}
              className="w-full py-2.5 border border-[#1C1917]/20 rounded-full font-ui text-xs uppercase tracking-[0.14em] text-[#1C1917]/80 hover:border-[#C84A1E] hover:text-[#C84A1E] transition-colors cursor-pointer"
            >
              + Complete 4-Flavor Tasting Set
            </button>
          )}
        </div>

        {/* Footer */}
        {!checkedOut && items.length > 0 && (
          <div className="px-7 py-6 border-t border-[#1C1917]/10 bg-[#FAF8F1]">
            <div className="flex items-center justify-between mb-4">
              <span className="font-ui text-xs uppercase tracking-[0.16em] text-[#1C1917]/65">
                Subtotal
              </span>
              <span className="font-editorial text-2xl text-[#1C1917] tabular-nums">
                €{subtotal.toFixed(2)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 bg-[#C84A1E] text-[#FAF8F1] rounded-full font-ui text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#A83B14] transition-colors cursor-pointer"
            >
              Place Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
