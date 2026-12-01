import React, { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { Product } from '../types/store';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface FlagshipSpotlightProps {
  product: Product | undefined;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, quantity?: number) => void;
}

export const FlagshipSpotlight: React.FC<FlagshipSpotlightProps> = ({
  product,
  onQuickView,
  onAddToCart,
}) => {
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const discountPct = calculateDiscountPercent(
    product.regularPrice,
    product.salePrice
  );
  const savings = Math.max(0, product.regularPrice - product.salePrice);
  const defaultVariant = product.variants[0] || 'Standard';

  const handleAdd = () => {
    if (product.stock <= 0) return;
    onAddToCart(product, defaultVariant, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <section className="bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Image Column */}
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 lg:col-span-6">
            <ProductImage
              src={product.imageUrl}
              alt={product.title}
              category={product.category}
              className="h-72 w-full sm:h-96 lg:h-full"
            />
          </div>

          {/* Editorial Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <span className="text-red-400">Deepest Archive Markdown</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
            </div>

            <h2 className="mt-3 font-display text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {product.title}
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
              {product.description}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-zinc-800 py-5">
              <span className="font-mono text-3xl font-bold text-white tabular-nums">
                {formatCurrency(product.salePrice)}
              </span>
              {product.regularPrice > product.salePrice && (
                <>
                  <span className="font-mono text-base text-zinc-500 line-through tabular-nums">
                    {formatCurrency(product.regularPrice)}
                  </span>
                  <span className="rounded bg-red-600/20 px-2.5 py-1 font-mono text-xs font-semibold text-red-400 tabular-nums">
                    Save {formatCurrency(savings)} ({discountPct}% off)
                  </span>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAdd}
                className={`inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition-colors ${
                  product.stock <= 0
                    ? 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                    : added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-zinc-950 hover:bg-zinc-200'
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>
                      {product.stock <= 0
                        ? 'Sold Out'
                        : `Add ${defaultVariant} — ${formatCurrency(product.salePrice)}`}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onQuickView(product)}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-700 bg-transparent px-5 text-sm font-semibold text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900"
              >
                <span>Inspect Specifications</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
