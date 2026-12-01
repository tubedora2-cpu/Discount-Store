import React, { useEffect, useRef, useState } from 'react';
import { Search, ShoppingBag, X } from 'lucide-react';
import { Product } from '../types/store';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatters';
import { ProductImage } from './ProductImage';

interface StoreHeaderProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  products: Product[];
  onQuickView: (product: Product) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  products,
  onQuickView,
  cartCount,
  onOpenCart,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const visibleProducts = products.filter((p) => p.visible);
  const instantResults =
    searchQuery.trim().length > 0
      ? visibleProducts
          .filter((p) => {
            const q = searchQuery.toLowerCase();
            return (
              p.title.toLowerCase().includes(q) ||
              p.category.toLowerCase().includes(q) ||
              p.tags.some((t) => t.toLowerCase().includes(q))
            );
          })
          .slice(0, 5)
      : [];

  const navCategories = ['All', ...categories.slice(0, 4)];

  const handleCategoryClick = (cat: string) => {
    onSelectCategory(cat);
    const catalog = document.getElementById('catalog-section');
    if (catalog) {
      catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Clean Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onSelectCategory('All');
            onSearchChange('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight text-zinc-950 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-zinc-950"
        >
          Discount Store
        </button>

        {/* Zone 2: Category Navigation */}
        <nav
          aria-label="Product categories"
          className="hidden items-center gap-7 lg:flex"
        >
          {navCategories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-zinc-950 ${
                  isActive
                    ? 'text-zinc-950 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                {cat === 'All' ? 'All Drops' : cat}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Live Search + Shopping Bag */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {/* Desktop Live Search with Instant Dropdown */}
          <div ref={searchContainerRef} className="relative hidden md:block">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search archive drops..."
                aria-label="Search discounted products"
                className="h-9 w-56 rounded-lg border border-zinc-200 bg-zinc-50/80 pl-9 pr-8 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-150 focus:w-72 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2 rounded p-0.5 text-zinc-400 hover:text-zinc-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Instant Search Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-zinc-100 px-3.5 py-2 text-xs font-medium text-zinc-500">
                  <span>Matching Products</span>
                  <span className="font-mono tabular-nums">{instantResults.length}</span>
                </div>
                {instantResults.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-zinc-500">
                    No matching products for &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <ul className="divide-y divide-zinc-100">
                    {instantResults.map((item) => {
                      const pct = calculateDiscountPercent(
                        item.regularPrice,
                        item.salePrice
                      );
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              onQuickView(item);
                            }}
                            className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-zinc-50"
                          >
                            <ProductImage
                              src={item.imageUrl}
                              alt={item.title}
                              category={item.category}
                              className="h-11 w-14 shrink-0 rounded-md"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-zinc-900">
                                {item.title}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-zinc-500">
                                <span>{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono font-medium text-zinc-900 tabular-nums">
                                  {formatCurrency(item.salePrice)}
                                </span>
                                {pct > 0 && (
                                  <span className="font-mono text-red-600 tabular-nums">
                                    -{pct}%
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Mobile Search Trigger */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 md:hidden"
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Primary Action: Cart Trigger */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-zinc-950 px-4 text-xs font-semibold text-white transition-all duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded bg-white/15 px-1.5 font-mono text-[11px] font-semibold tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Expandable Search Drawer */}
      {mobileSearchOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products, categories, tags..."
              className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-4 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
            />
          </div>
          {searchQuery.trim().length > 0 && instantResults.length > 0 && (
            <ul className="mt-2 divide-y divide-zinc-100 rounded-lg border border-zinc-200 bg-white">
              {instantResults.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSearchOpen(false);
                      onQuickView(item);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm"
                  >
                    <span className="truncate font-medium text-zinc-900">
                      {item.title}
                    </span>
                    <span className="ml-2 shrink-0 font-mono text-xs font-semibold text-zinc-900 tabular-nums">
                      {formatCurrency(item.salePrice)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </header>
  );
};
