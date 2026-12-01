import React, { useState } from 'react';
import { Check, Eye, Plus, Star } from 'lucide-react';
import { Product } from '../types/store';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, variant: string, quantity?: number) => void;
}

function getSwatchColor(variantName: string): string {
  const lower = variantName.toLowerCase();
  if (lower.includes('obsidian') || lower.includes('black')) return '#18181B';
  if (lower.includes('charcoal') || lower.includes('slate')) return '#3F3F46';
  if (lower.includes('silver') || lower.includes('aluminum') || lower.includes('natural'))
    return '#D4D4D8';
  if (lower.includes('titanium') || lower.includes('gray')) return '#71717A';
  if (lower.includes('olive')) return '#4D5D42';
  if (lower.includes('stone') || lower.includes('white') || lower.includes('ivory'))
    return '#F5F5F4';
  if (lower.includes('walnut') || lower.includes('oak')) return '#78553A';
  return '#52525B';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickView,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants[0] || 'Standard'
  );
  const [justAdded, setJustAdded] = useState(false);

  const discountPct = calculateDiscountPercent(
    product.regularPrice,
    product.salePrice
  );
  const savingsAmount = Math.max(0, product.regularPrice - product.salePrice);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onAddToCart(product, selectedVariant, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg">
      {/* Studio Image Area */}
      <div
        onClick={() => onQuickView(product)}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F3F2EF]"
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.title}
          category={product.category}
          className="h-full w-full"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Single crisp discount tag (top-left) */}
        {discountPct > 0 && (
          <span className="absolute left-3.5 top-3.5 rounded-md bg-red-600 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-tight text-white shadow-xs tabular-nums">
            -{discountPct}% · Save {formatCurrency(savingsAmount)}
          </span>
        )}

        {/* Quick View hover button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
          className="absolute bottom-3.5 right-3.5 inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200/90 bg-white/95 px-3 text-xs font-semibold text-zinc-900 opacity-0 shadow-sm backdrop-blur transition-all duration-150 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Quick View</span>
        </button>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category & Rating unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
          <span className="font-semibold uppercase tracking-wider text-zinc-500">
            {product.category}
          </span>
          <div className="flex items-center gap-1 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-zinc-950 text-zinc-950" />
            <span className="font-semibold text-zinc-950">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-zinc-400">({product.reviewCount})</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-2 font-display text-base font-bold leading-snug text-zinc-950">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left transition-colors hover:text-zinc-600 focus-visible:outline-2 focus-visible:outline-zinc-950"
          >
            {product.title}
          </button>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
          {product.description}
        </p>

        {/* Tactile Swatch + Variant Selector */}
        {product.variants.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {product.variants.map((variant) => {
              const active = selectedVariant === variant;
              const swatch = getSwatchColor(variant);
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-zinc-950 bg-zinc-950 text-white'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: swatch }}
                    aria-hidden="true"
                  />
                  <span>{variant}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Aligned Pricing & CTA */}
        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2 border-t border-zinc-100 pt-3.5">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-zinc-950 tabular-nums">
                {formatCurrency(product.salePrice)}
              </span>
              {product.regularPrice > product.salePrice && (
                <span className="font-mono text-xs text-zinc-400 line-through tabular-nums">
                  {formatCurrency(product.regularPrice)}
                </span>
              )}
            </div>

            <span
              className={`text-xs font-medium tabular-nums ${
                isOutOfStock
                  ? 'text-zinc-400'
                  : isLowStock
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {isOutOfStock
                ? 'Sold Out'
                : isLowStock
                  ? `Only ${product.stock} left`
                  : `${product.stock} in stock`}
            </span>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className={`mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
              isOutOfStock
                ? 'cursor-not-allowed bg-zinc-100 text-zinc-400'
                : justAdded
                  ? 'bg-emerald-700 text-white'
                  : 'bg-zinc-950 text-white hover:bg-zinc-800'
            }`}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
