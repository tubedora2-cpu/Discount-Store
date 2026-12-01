import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, Star, Truck, X } from 'lucide-react';
import { Product } from '../types/store';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
      setAdded(false);
    }
  }, [product]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const discountPct = calculateDiscountPercent(
    product.regularPrice,
    product.salePrice
  );
  const savings = Math.max(0, product.regularPrice - product.salePrice);
  const isOutOfStock = product.stock <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart(product, selectedVariant, quantity);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl md:grid-cols-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white/95 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Product Media */}
        <div className="bg-stone-100 md:col-span-6">
          <ProductImage
            src={product.imageUrl}
            alt={product.title}
            category={product.category}
            className="h-72 w-full md:h-full md:min-h-[420px]"
          />
        </div>

        {/* Right Purchase Module */}
        <div className="flex flex-col p-6 sm:p-8 md:col-span-6">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="font-semibold uppercase tracking-wider text-zinc-500">
              {product.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-zinc-400">{product.sku}</span>
          </div>

          <h2
            id="quick-view-title"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950"
          >
            {product.title}
          </h2>

          <div className="mt-2.5 flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1 tabular-nums">
              <Star className="h-4 w-4 fill-zinc-900 text-zinc-900" />
              <span className="font-semibold text-zinc-950">
                {product.rating.toFixed(1)}
              </span>
              <span className="text-zinc-500">
                ({product.reviewCount} verified reviews)
              </span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-zinc-200 py-4">
            <span className="font-mono text-3xl font-bold text-zinc-950 tabular-nums">
              {formatCurrency(product.salePrice)}
            </span>
            {product.regularPrice > product.salePrice && (
              <>
                <span className="font-mono text-base text-zinc-400 line-through tabular-nums">
                  {formatCurrency(product.regularPrice)}
                </span>
                <span className="rounded bg-red-50 px-2 py-0.5 font-mono text-xs font-semibold text-red-700 tabular-nums">
                  Save {formatCurrency(savings)} ({discountPct}%)
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-600">
            {product.description}
          </p>

          {/* Tags inline text */}
          {product.tags.length > 0 && (
            <p className="mt-3 text-xs text-zinc-500">
              Highlights: {product.tags.join(' · ')}
            </p>
          )}

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Option: <span className="text-zinc-950">{selectedVariant}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-11 items-center rounded-lg border border-zinc-200 bg-zinc-50">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || isOutOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-full w-10 items-center justify-center text-zinc-600 hover:text-zinc-950 disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-9 text-center font-mono text-sm font-semibold text-zinc-950 tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= product.stock || isOutOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="flex h-full w-10 items-center justify-center text-zinc-600 hover:text-zinc-950 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors ${
                isOutOfStock
                  ? 'cursor-not-allowed bg-zinc-100 text-zinc-400'
                  : added
                    ? 'bg-emerald-700 text-white'
                    : 'bg-zinc-950 text-white hover:bg-zinc-800'
              }`}
            >
              {isOutOfStock ? (
                <span>Currently Sold Out</span>
              ) : added ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <span>
                  Add to Bag — {formatCurrency(product.salePrice * quantity)}
                </span>
              )}
            </button>
          </div>

          {/* Stock & Guarantee */}
          <div className="mt-5 space-y-2 border-t border-zinc-100 pt-4 text-xs text-zinc-600">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-zinc-500" />
              <span>
                {isOutOfStock
                  ? 'Restocking soon'
                  : `${product.stock} units available · Ships within 24 hours`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-zinc-500" />
              <span>2-year warranty &amp; 30-day return guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
