import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { CartItem } from '../types/store';
import {
  evaluatePromoCode,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  promoCode: string;
  onApplyPromo: (code: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  promoCode,
  onApplyPromo,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.salePrice * item.quantity,
    0
  );
  const regularTotal = items.reduce(
    (sum, item) => sum + item.regularPrice * item.quantity,
    0
  );
  const markdownSavings = Math.max(0, regularTotal - subtotal);

  const promoResult = evaluatePromoCode(promoCode, subtotal);
  const discountedSubtotal = Math.max(0, subtotal - promoResult.discountAmount);
  const shippingCost =
    items.length === 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
  const grandTotal = discountedSubtotal + shippingCost;

  const freeShippingRemaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - discountedSubtotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = promoInput.trim().toUpperCase();
    if (!trimmed) {
      onApplyPromo('');
      setPromoError('');
      return;
    }
    const res = evaluatePromoCode(trimmed, subtotal);
    if (!res.valid) {
      setPromoError('Invalid code. Try ARCHIVE15 or SAVE10.');
      return;
    }
    setPromoError('');
    onApplyPromo(res.code);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-zinc-950" />
            <h2 className="font-display text-base font-bold text-zinc-950">
              Your Bag
            </h2>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {items.length > 0 && (
          <div className="border-b border-zinc-200 bg-zinc-50 px-6 py-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-800">
              <Truck className="h-4 w-4 shrink-0 text-zinc-700" />
              {freeShippingRemaining === 0 ? (
                <span>
                  You unlocked <strong className="font-semibold">free express shipping</strong>.
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-mono font-semibold tabular-nums">
                    {formatCurrency(freeShippingRemaining)}
                  </strong>{' '}
                  more for free express shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
              <div
                className="h-full rounded-full bg-zinc-950 transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-zinc-950">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-zinc-500">
                Explore active archive markdowns and save up to 45% off retail prices.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-lg bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.title}
                    category={item.category}
                    className="h-20 w-24 shrink-0 rounded-lg"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-zinc-950">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-zinc-500">{item.variant}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      {/* Quantity Stepper */}
                      <div className="flex h-8 items-center rounded-md border border-zinc-200 bg-zinc-50">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity - 1)
                          }
                          aria-label="Decrease item quantity"
                          className="flex h-full w-7 items-center justify-center text-zinc-600 hover:text-zinc-950"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold text-zinc-950 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity + 1)
                          }
                          aria-label="Increase item quantity"
                          className="flex h-full w-7 items-center justify-center text-zinc-600 hover:text-zinc-950 disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-sm font-bold text-zinc-950 tabular-nums">
                          {formatCurrency(item.salePrice * item.quantity)}
                        </span>
                        {item.regularPrice > item.salePrice && (
                          <span className="ml-1.5 font-mono text-xs text-zinc-400 line-through tabular-nums">
                            {formatCurrency(item.regularPrice * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5">
            {/* Promo Code Form */}
            <form onSubmit={handlePromoSubmit} className="mb-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (ARCHIVE15)"
                    aria-label="Promo code"
                    className="h-9 w-full rounded-lg border border-zinc-300 bg-white pl-9 pr-3 font-mono text-xs uppercase text-zinc-950 placeholder:normal-case placeholder:font-sans placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
                  />
                </div>
                {promoResult.valid ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPromoInput('');
                      onApplyPromo('');
                      setPromoError('');
                    }}
                    className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="h-9 rounded-lg border border-zinc-900 bg-white px-3.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100"
                  >
                    Apply
                  </button>
                )}
              </div>
              {promoError && (
                <p className="mt-1.5 text-xs text-red-600">{promoError}</p>
              )}
              {promoResult.valid && (
                <p className="mt-1.5 text-xs font-medium text-emerald-700">
                  Applied {promoResult.code} ({promoResult.label})
                </p>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="space-y-2 border-t border-zinc-200 pt-3.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="font-mono font-medium text-zinc-950 tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              {markdownSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Archive Markdown Savings</span>
                  <span className="font-mono font-medium tabular-nums">
                    -{formatCurrency(markdownSavings)}
                  </span>
                </div>
              )}
              {promoResult.valid && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({promoResult.code})</span>
                  <span className="font-mono font-medium tabular-nums">
                    -{formatCurrency(promoResult.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Express Shipping</span>
                <span className="font-mono font-medium text-zinc-950 tabular-nums">
                  {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-zinc-200 pt-2.5 text-sm font-bold text-zinc-950">
                <span>Estimated Total</span>
                <span className="font-mono text-lg tabular-nums">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
