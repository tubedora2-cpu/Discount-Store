import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, SlidersHorizontal, X } from 'lucide-react';
import { AnnouncementBar } from './components/AnnouncementBar';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { FlagshipSpotlight } from './components/FlagshipSpotlight';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { StoreFooter } from './components/StoreFooter';
import { StoreHeader } from './components/StoreHeader';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { storeRepository } from './services/storageService';
import {
  AdminTab,
  AppView,
  CartItem,
  CustomerInfo,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SortOption,
} from './types/store';
import {
  calculateDiscountPercent,
  evaluatePromoCode,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from './utils/formatters';

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'storefront';
  const path = window.location.pathname;
  const hash = window.location.hash;
  const params = new URLSearchParams(window.location.search);
  if (
    path.endsWith('/admin') ||
    hash.startsWith('#/admin') ||
    params.get('admin') === '1'
  ) {
    return 'admin';
  }
  return 'storefront';
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Core persisted data
  const [products, setProducts] = useState<Product[]>(() =>
    storeRepository.getProducts()
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    storeRepository.getOrders()
  );
  const [cart, setCart] = useState<CartItem[]>(() => storeRepository.getCart());
  const [promoCode, setPromoCode] = useState<string>(() =>
    storeRepository.getPromoCode()
  );

  // Storefront UI state
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyFeatured, setOnlyFeatured] = useState<boolean>(false);

  // Overlays
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);

  const navigateToAdmin = useCallback((tab: AdminTab = 'overview', orderId?: string) => {
    setAdminTab(tab);
    if (orderId) {
      setSelectedOrderId(orderId);
    }
    setView('admin');
    window.location.hash = '#/admin';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToStorefront = useCallback(() => {
    setView('storefront');
    if (window.location.hash.startsWith('#/admin')) {
      window.location.hash = '#/';
    }
    if (window.location.search.includes('admin=1')) {
      const cleanPath = window.location.pathname.replace(/\/admin\/?$/, '/') || '/';
      window.history.replaceState({}, '', cleanPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Sync URL hash and secret keyboard shortcut (Ctrl+Shift+A / Cmd+Shift+A)
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.startsWith('#/admin')) {
        setView('admin');
      } else if (window.location.hash === '' || window.location.hash === '#/') {
        setView('storefront');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigateToAdmin('overview');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navigateToAdmin]);

  // Derived storefront categories & visible catalog
  const categories = useMemo(() => {
    const visible = products.filter((p) => p.visible);
    return Array.from(new Set(visible.map((p) => p.category)));
  }, [products]);

  const spotlightProduct = useMemo(() => {
    const visibleInStock = products.filter((p) => p.visible && p.stock > 0);
    if (visibleInStock.length === 0) return products.find((p) => p.visible);
    return [...visibleInStock].sort(
      (a, b) =>
        calculateDiscountPercent(b.regularPrice, b.salePrice) -
        calculateDiscountPercent(a.regularPrice, a.salePrice)
    )[0];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const visible = products.filter((p) => p.visible);
    const q = searchQuery.trim().toLowerCase();

    const matched = visible.filter((p) => {
      const matchesCat =
        activeCategory === 'All' || p.category === activeCategory;
      const matchesFeat = !onlyFeatured || p.featured;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesFeat && matchesQuery;
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case 'biggest-discount': {
          const da = calculateDiscountPercent(a.regularPrice, a.salePrice);
          const db = calculateDiscountPercent(b.regularPrice, b.salePrice);
          return db - da;
        }
        case 'price-asc':
          return a.salePrice - b.salePrice;
        case 'price-desc':
          return b.salePrice - a.salePrice;
        case 'newest':
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case 'featured':
        default:
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return (
            calculateDiscountPercent(b.regularPrice, b.salePrice) -
            calculateDiscountPercent(a.regularPrice, a.salePrice)
          );
      }
    });
  }, [products, activeCategory, onlyFeatured, searchQuery, sortBy]);

  // Cart Handlers
  const handleAddToCart = (
    product: Product,
    variant: string,
    quantity = 1
  ) => {
    if (product.stock <= 0) return;
    const itemId = `${product.id}::${variant}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      let next: CartItem[];
      if (existing) {
        next = prev.map((i) =>
          i.id === itemId
            ? {
                ...i,
                quantity: Math.min(product.stock, i.quantity + quantity),
                salePrice: product.salePrice,
                regularPrice: product.regularPrice,
                maxStock: product.stock,
              }
            : i
        );
      } else {
        next = [
          ...prev,
          {
            id: itemId,
            productId: product.id,
            title: product.title,
            category: product.category,
            imageUrl: product.imageUrl,
            regularPrice: product.regularPrice,
            salePrice: product.salePrice,
            variant,
            quantity: Math.min(product.stock, quantity),
            maxStock: product.stock,
          },
        ];
      }
      storeRepository.saveCart(next);
      return next;
    });
  };

  const handleUpdateCartQuantity = (itemId: string, quantity: number) => {
    setCart((prev) => {
      const next =
        quantity <= 0
          ? prev.filter((i) => i.id !== itemId)
          : prev.map((i) =>
              i.id === itemId
                ? { ...i, quantity: Math.min(i.maxStock, quantity) }
                : i
            );
      storeRepository.saveCart(next);
      return next;
    });
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prev) => {
      const next = prev.filter((i) => i.id !== itemId);
      storeRepository.saveCart(next);
      return next;
    });
  };

  const handleApplyPromo = (code: string) => {
    setPromoCode(code);
    storeRepository.savePromoCode(code);
  };

  // Checkout -> Creates a real Order & updates inventory
  const handleCompleteOrder = (
    customer: CustomerInfo,
    paymentMethod: PaymentMethod,
    notes: string
  ): Order => {
    const subtotal = cart.reduce(
      (sum, item) => sum + item.salePrice * item.quantity,
      0
    );
    const promoRes = evaluatePromoCode(promoCode, subtotal);
    const discountedSubtotal = Math.max(0, subtotal - promoRes.discountAmount);
    const shippingCost =
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const totalAmount =
      Math.round((discountedSubtotal + shippingCost) * 100) / 100;

    const nextNumber = 1001 + orders.length;
    const now = new Date().toISOString();
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-${nextNumber}`,
      customer,
      items: cart.map((item) => ({
        productId: item.productId,
        title: item.title,
        variant: item.variant,
        quantity: item.quantity,
        unitPrice: item.salePrice,
        regularPrice: item.regularPrice,
        imageUrl: item.imageUrl,
      })),
      subtotal,
      promoCode: promoRes.valid ? promoRes.code : undefined,
      promoDiscount: promoRes.discountAmount,
      shippingCost,
      totalAmount,
      paymentMethod,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
      notes: notes.trim() || undefined,
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    storeRepository.saveOrders(nextOrders);

    // Decrement purchased stock in catalog
    const nextProducts = products.map((prod) => {
      const purchasedQty = cart
        .filter((c) => c.productId === prod.id)
        .reduce((sum, c) => sum + c.quantity, 0);
      if (purchasedQty <= 0) return prod;
      return {
        ...prod,
        stock: Math.max(0, prod.stock - purchasedQty),
        updatedAt: now,
      };
    });
    setProducts(nextProducts);
    storeRepository.saveProducts(nextProducts);

    // Clear cart & promo
    setCart([]);
    storeRepository.saveCart([]);
    setPromoCode('');
    storeRepository.savePromoCode('');

    return newOrder;
  };

  // Admin Product CRUD
  const handleSaveProduct = (
    payload: Omit<
      Product,
      'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'
    >,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      const next = products.map((p) =>
        p.id === existingId ? { ...p, ...payload, updatedAt: now } : p
      );
      setProducts(next);
      storeRepository.saveProducts(next);
    } else {
      const created: Product = {
        ...payload,
        id: `prod-${Date.now()}`,
        rating: 4.9,
        reviewCount: 1,
        createdAt: now,
        updatedAt: now,
      };
      const next = [created, ...products];
      setProducts(next);
      storeRepository.saveProducts(next);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    const next = products.filter((p) => p.id !== productId);
    setProducts(next);
    storeRepository.saveProducts(next);
  };

  const handleToggleProductField = (
    productId: string,
    field: 'featured' | 'visible'
  ) => {
    const next = products.map((p) =>
      p.id === productId
        ? { ...p, [field]: !p[field], updatedAt: new Date().toISOString() }
        : p
    );
    setProducts(next);
    storeRepository.saveProducts(next);
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    const next = products.map((p) =>
      p.id === productId
        ? {
            ...p,
            stock: Math.max(0, p.stock + delta),
            updatedAt: new Date().toISOString(),
          }
        : p
    );
    setProducts(next);
    storeRepository.saveProducts(next);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const next = storeRepository.updateOrderStatus(orders, orderId, status);
    setOrders(next);
  };

  const handleResetSeedData = () => {
    const { products: seededProducts, orders: seededOrders } =
      storeRepository.resetToSeed();
    setProducts(seededProducts);
    setOrders(seededOrders);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (view === 'admin') {
    return (
      <AdminDashboard
        products={products}
        orders={orders}
        activeTab={adminTab}
        onTabChange={setAdminTab}
        selectedOrderId={selectedOrderId}
        onSelectOrderId={setSelectedOrderId}
        onBackToStorefront={navigateToStorefront}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onToggleProductField={handleToggleProductField}
        onAdjustStock={handleAdjustStock}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onResetSeedData={handleResetSeedData}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-zinc-950">
      <AnnouncementBar />

      <StoreHeader
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        products={products}
        onQuickView={(prod) => setQuickViewProduct(prod)}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          onShopNow={() => {
            document
              .getElementById('catalog-section')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
          onFilterBiggestDiscount={() => {
            setSortBy('biggest-discount');
            document
              .getElementById('catalog-section')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Featured Categories & Discounted Catalog Grid */}
        <section
          id="catalog-section"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          {/* Section Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Current Warehouse Allocation
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                {activeCategory === 'All'
                  ? 'All Discounted Drops'
                  : `${activeCategory} Markdowns`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Featured Toggle Button */}
              <button
                type="button"
                onClick={() => setOnlyFeatured((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  onlyFeatured
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Featured Only</span>
              </button>

              {/* Sort Dropdown */}
              <div className="relative flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-9 rounded-lg border border-zinc-200 bg-white pl-8 pr-8 text-xs font-semibold text-zinc-800 focus:border-zinc-950 focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="biggest-discount">Sort: Biggest Discount</option>
                  <option value="price-asc">Sort: Price Low to High</option>
                  <option value="price-desc">Sort: Price High to Low</option>
                  <option value="newest">Sort: Newest Added</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive Category Filter Strip */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {['All', ...categories].map((cat) => {
                const active = activeCategory === cat;
                const count =
                  cat === 'All'
                    ? products.filter((p) => p.visible).length
                    : products.filter((p) => p.visible && p.category === cat)
                        .length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-zinc-950 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950'
                    }`}
                  >
                    <span>{cat === 'All' ? 'All Categories' : cat}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-zinc-300' : 'text-zinc-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {searchQuery.trim() && (
              <div className="flex items-center gap-2 text-xs text-zinc-600">
                <span>
                  Filtering by &ldquo;
                  <strong className="text-zinc-950">{searchQuery}</strong>&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  <X className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              </div>
            )}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center">
              <h3 className="font-display text-lg font-bold text-zinc-950">
                No matching products found
              </h3>
              <p className="mt-1.5 text-sm text-zinc-500">
                Try clearing your active search query or switching categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  setOnlyFeatured(false);
                }}
                className="mt-5 h-10 rounded-lg bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(prod) => setQuickViewProduct(prod)}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </section>

        {/* High-Contrast Dark Obsidian Deal Spotlight */}
        <FlagshipSpotlight
          product={spotlightProduct}
          onQuickView={(prod) => setQuickViewProduct(prod)}
          onAddToCart={handleAddToCart}
        />
      </main>

      <StoreFooter
        categories={categories}
        onSelectCategory={setActiveCategory}
        onSecretAdminTrigger={() => navigateToAdmin('overview')}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        promoCode={promoCode}
        onApplyPromo={handleApplyPromo}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Checkout Flow Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cart}
        promoCode={promoCode}
        onCompleteOrder={handleCompleteOrder}
      />
    </div>
  );
}
