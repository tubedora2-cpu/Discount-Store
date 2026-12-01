import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  DollarSign,
  Edit3,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Star,
  Trash2,
} from 'lucide-react';
import { storeRepository } from '../../services/storageService';
import { AdminTab, Order, OrderStatus, Product } from '../../types/store';
import {
  calculateDiscountPercent,
  formatCurrency,
  formatDateTime,
  formatShortDate,
} from '../../utils/formatters';
import { ProductImage } from '../ProductImage';
import { getOrderStatusStyles, OrderDetailModal } from './OrderDetailModal';
import { ProductFormModal } from './ProductFormModal';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  selectedOrderId: string | null;
  onSelectOrderId: (orderId: string | null) => void;
  onBackToStorefront: () => void;
  onSaveProduct: (
    payload: Omit<
      Product,
      'id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewCount'
    >,
    existingId?: string
  ) => void;
  onDeleteProduct: (productId: string) => void;
  onToggleProductField: (
    productId: string,
    field: 'featured' | 'visible'
  ) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResetSeedData: () => void;
}

const DEMO_PASSCODE = 'admin123';
const ORDER_STATUSES: Array<'All' | OrderStatus> = [
  'All',
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  orders,
  activeTab,
  onTabChange,
  selectedOrderId,
  onSelectOrderId,
  onBackToStorefront,
  onSaveProduct,
  onDeleteProduct,
  onToggleProductField,
  onAdjustStock,
  onUpdateOrderStatus,
  onResetSeedData,
}) => {
  const [unlocked, setUnlocked] = useState<boolean>(() =>
    storeRepository.isAdminUnlocked()
  );
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  // Products state
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Orders state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>(
    'All'
  );

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === DEMO_PASSCODE) {
      storeRepository.setAdminUnlocked(true);
      setUnlocked(true);
      setAuthError('');
    } else {
      setAuthError('Invalid staff passcode.');
    }
  };

  const handleLockAdmin = () => {
    storeRepository.setAdminUnlocked(false);
    setUnlocked(false);
    setPasscode('');
  };

  // KPI Metrics
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 5),
    [products]
  );

  const grossRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending').length,
    [orders]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        productCategoryFilter === 'All' || p.category === productCategoryFilter;
      const q = productSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, productCategoryFilter, productSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        orderStatusFilter === 'All' || o.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const inspectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  // Admin Passcode Gate
  if (!unlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Storefront</span>
            </button>
            <span className="font-mono text-xs text-zinc-400">Staff Only</span>
          </div>

          <div className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-zinc-950">
            Store Operations Sign-In
          </h1>
          <p className="mt-1.5 text-sm text-zinc-600">
            Enter your administrator passcode to manage inventory and orders.
          </p>

          <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Passcode
              </label>
              <input
                type="password"
                autoFocus
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter staff passcode"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
              {authError && (
                <p className="mt-1.5 text-xs text-red-600">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="h-10 w-full rounded-lg bg-zinc-950 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              Unlock Control Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-white lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-6">
          <span className="font-display text-base font-extrabold tracking-tight text-zinc-950">
            Discount Store
          </span>
          <span className="font-mono text-[11px] font-medium text-zinc-400">
            Admin
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Admin sections">
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'overview'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('products')}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'products'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
            }`}
          >
            <span className="flex items-center gap-3">
              <Package className="h-4 w-4" />
              <span>Products</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeTab === 'products' ? 'text-zinc-300' : 'text-zinc-400'
              }`}
            >
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('orders')}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              activeTab === 'orders'
                ? 'bg-zinc-950 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
            }`}
          >
            <span className="flex items-center gap-3">
              <ShoppingCart className="h-4 w-4" />
              <span>Orders</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                activeTab === 'orders' ? 'text-zinc-300' : 'text-zinc-400'
              }`}
            >
              {orders.length}
            </span>
          </button>
        </nav>

        <div className="space-y-2 border-t border-zinc-200 p-4">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </button>
          <button
            type="button"
            onClick={handleLockAdmin}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Lock Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-zinc-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 lg:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Store</span>
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-zinc-500">Admin</span>
              <span className="text-zinc-300">/</span>
              <span className="font-display font-bold capitalize text-zinc-950">
                {activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="flex border-b border-zinc-200 bg-white px-4 lg:hidden">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'products', label: `Products (${products.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onTabChange(t.id)}
              className={`border-b-2 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === t.id
                  ? 'border-zinc-950 text-zinc-950'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 sm:p-8">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="mx-auto max-w-6xl space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950">
                    Store Overview
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500">
                    Live catalog inventory, low-stock alerts, and customer order telemetry.
                  </p>
                </div>
                {resetConfirmOpen ? (
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs">
                    <span className="font-medium text-zinc-700">
                      Restore initial demo data?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetSeedData();
                        setResetConfirmOpen(false);
                      }}
                      className="rounded bg-red-600 px-2.5 py-1 font-semibold text-white hover:bg-red-700"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetConfirmOpen(false)}
                      className="rounded px-2 py-1 font-medium text-zinc-600 hover:bg-zinc-100"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Demo Data</span>
                  </button>
                )}
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                    <span>Total Products</span>
                    <Package className="h-4 w-4 text-zinc-400" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-zinc-950 tabular-nums">
                    {products.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {products.filter((p) => p.visible).length} live on storefront
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                    <span>Low Stock Alerts</span>
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-zinc-950 tabular-nums">
                    {lowStockProducts.length}
                  </p>
                  <p className="mt-1 text-xs text-amber-700">
                    Items with 5 or fewer units left
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                    <span>Total Orders</span>
                    <ShoppingCart className="h-4 w-4 text-zinc-400" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-zinc-950 tabular-nums">
                    {orders.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {pendingOrdersCount} awaiting confirmation
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                    <span>Gross Revenue</span>
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-zinc-950 tabular-nums">
                    {formatCurrency(grossRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Excludes cancelled orders
                  </p>
                </div>
              </div>

              {/* Recent Orders + Low Stock */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-zinc-200 bg-white lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
                    <h2 className="font-display text-sm font-bold text-zinc-950">
                      Recent Customer Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => onTabChange('orders')}
                      className="text-xs font-semibold text-zinc-600 hover:text-zinc-950"
                    >
                      View All Orders
                    </button>
                  </div>
                  <div className="divide-y divide-zinc-100">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        onClick={() => onSelectOrderId(order.id)}
                        className="flex cursor-pointer items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-zinc-50"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-bold text-zinc-950">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${getOrderStatusStyles(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-xs text-zinc-500">
                            {order.customer.name} ·{' '}
                            {order.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                            {formatShortDate(order.createdAt)}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-bold text-zinc-950 tabular-nums">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
                    <h2 className="font-display text-sm font-bold text-zinc-950">
                      Low Stock Inventory
                    </h2>
                    <button
                      type="button"
                      onClick={() => onTabChange('products')}
                      className="text-xs font-semibold text-zinc-600 hover:text-zinc-950"
                    >
                      Manage Catalog
                    </button>
                  </div>
                  {lowStockProducts.length === 0 ? (
                    <div className="px-5 py-8 text-center text-xs text-zinc-500">
                      All products have healthy inventory levels.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-100">
                      {lowStockProducts.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 px-5 py-3.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <ProductImage
                              src={item.imageUrl}
                              alt={item.title}
                              category={item.category}
                              className="h-10 w-12 shrink-0 rounded-md"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-zinc-950">
                                {item.title}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] font-medium text-amber-700 tabular-nums">
                                {item.stock === 0
                                  ? 'Out of stock'
                                  : `Only ${item.stock} remaining`}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(item);
                              setProductModalOpen(true);
                            }}
                            className="shrink-0 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
                          >
                            Restock
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS MANAGEMENT TAB */}
          {activeTab === 'products' && (
            <div className="mx-auto max-w-6xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950">
                    Product Catalog
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500">
                    Add products with device photo uploads, edit pricing, or toggle
                    storefront visibility.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductModalOpen(true);
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Filter Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3.5">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search by title, SKU, or category..."
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm focus:border-zinc-950 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProductCategoryFilter(cat)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        productCategoryFilter === cat
                          ? 'bg-zinc-950 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Table */}
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3 text-right">Pricing</th>
                        <th className="px-4 py-3 text-center">Stock</th>
                        <th className="px-4 py-3 text-center">Flags</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {filteredProducts.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-12 text-center text-sm text-zinc-500"
                          >
                            No products match your filter.
                          </td>
                        </tr>
                      ) : (
                        filteredProducts.map((product) => {
                          const disc = calculateDiscountPercent(
                            product.regularPrice,
                            product.salePrice
                          );
                          const isDeleting = deleteConfirmId === product.id;

                          return (
                            <tr
                              key={product.id}
                              className="transition-colors hover:bg-zinc-50/70"
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <ProductImage
                                    src={product.imageUrl}
                                    alt={product.title}
                                    category={product.category}
                                    className="h-12 w-16 shrink-0 rounded-lg"
                                  />
                                  <div className="min-w-0 max-w-xs">
                                    <p className="truncate font-semibold text-zinc-950">
                                      {product.title}
                                    </p>
                                    <p className="mt-0.5 font-mono text-xs text-zinc-400">
                                      {product.sku}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3 text-xs font-medium text-zinc-700">
                                {product.category}
                              </td>

                              <td className="px-4 py-3 text-right">
                                <div className="font-mono text-sm font-bold text-zinc-950 tabular-nums">
                                  {formatCurrency(product.salePrice)}
                                </div>
                                <div className="flex items-center justify-end gap-1.5 font-mono text-xs tabular-nums">
                                  <span className="text-zinc-400 line-through">
                                    {formatCurrency(product.regularPrice)}
                                  </span>
                                  {disc > 0 && (
                                    <span className="text-red-600">-{disc}%</span>
                                  )}
                                </div>
                              </td>

                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => onAdjustStock(product.id, -1)}
                                    aria-label={`Decrease stock for ${product.title}`}
                                    className="flex h-7 w-7 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span
                                    className={`w-10 text-center font-mono text-xs font-bold tabular-nums ${
                                      product.stock === 0
                                        ? 'text-red-600'
                                        : product.stock <= 5
                                          ? 'text-amber-700'
                                          : 'text-zinc-950'
                                    }`}
                                  >
                                    {product.stock}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onAdjustStock(product.id, 1)}
                                    aria-label={`Increase stock for ${product.title}`}
                                    className="flex h-7 w-7 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                              </td>

                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleProductField(product.id, 'featured')
                                    }
                                    title={
                                      product.featured
                                        ? 'Featured product'
                                        : 'Not featured'
                                    }
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                                      product.featured
                                        ? 'border-zinc-950 bg-zinc-950 text-white'
                                        : 'border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900'
                                    }`}
                                  >
                                    <Star className="h-3 w-3" />
                                    <span>Featured</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleProductField(product.id, 'visible')
                                    }
                                    title={
                                      product.visible
                                        ? 'Visible on storefront'
                                        : 'Hidden from storefront'
                                    }
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                                      product.visible
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-zinc-200 bg-zinc-100 text-zinc-500'
                                    }`}
                                  >
                                    {product.visible ? (
                                      <Eye className="h-3 w-3" />
                                    ) : (
                                      <EyeOff className="h-3 w-3" />
                                    )}
                                    <span>{product.visible ? 'Live' : 'Hidden'}</span>
                                  </button>
                                </div>
                              </td>

                              <td className="px-4 py-3 text-right">
                                {isDeleting ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteProduct(product.id);
                                        setDeleteConfirmId(null);
                                      }}
                                      className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="rounded border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingProduct(product);
                                        setProductModalOpen(true);
                                      }}
                                      aria-label={`Edit ${product.title}`}
                                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(product.id)}
                                      aria-label={`Delete ${product.title}`}
                                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS MANAGEMENT TAB */}
          {activeTab === 'orders' && (
            <div className="mx-auto max-w-6xl space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950">
                  Customer Orders
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Review placed orders, inspect shipping &amp; contact details, and
                  update fulfillment status.
                </p>
              </div>

              {/* Search & Status Filters */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3.5">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID, customer name, email, or phone..."
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm focus:border-zinc-950 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ORDER_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        orderStatusFilter === status
                          ? 'bg-zinc-950 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Items</th>
                        <th className="px-4 py-3 text-right">Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-12 text-center text-sm text-zinc-500"
                          >
                            No orders match your search or status filter.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((order) => {
                          const totalUnits = order.items.reduce(
                            (sum, i) => sum + i.quantity,
                            0
                          );
                          return (
                            <tr
                              key={order.id}
                              className="transition-colors hover:bg-zinc-50/80"
                            >
                              <td className="px-4 py-3.5 align-top">
                                <p className="font-mono text-xs font-bold text-zinc-950">
                                  {order.orderNumber}
                                </p>
                                <p className="mt-0.5 text-[11px] text-zinc-500">
                                  {formatDateTime(order.createdAt)}
                                </p>
                              </td>

                              <td className="px-4 py-3.5 align-top">
                                <p className="text-xs font-semibold text-zinc-950">
                                  {order.customer.name}
                                </p>
                                <p className="mt-0.5 text-[11px] text-zinc-500">
                                  {order.customer.email}
                                </p>
                                <p className="font-mono text-[11px] text-zinc-500">
                                  {order.customer.phone}
                                </p>
                              </td>

                              <td className="px-4 py-3.5 align-top">
                                <p className="text-xs font-medium text-zinc-900">
                                  {totalUnits}{' '}
                                  {totalUnits === 1 ? 'item' : 'items'} ·{' '}
                                  {order.paymentMethod}
                                </p>
                                <p className="mt-0.5 max-w-xs truncate text-[11px] text-zinc-500">
                                  {order.items
                                    .map((i) => `${i.quantity}× ${i.title}`)
                                    .join(', ')}
                                </p>
                              </td>

                              <td className="px-4 py-3.5 text-right align-top">
                                <span className="font-mono text-sm font-bold text-zinc-950 tabular-nums">
                                  {formatCurrency(order.totalAmount)}
                                </span>
                              </td>

                              <td className="px-4 py-3.5 align-top">
                                <select
                                  value={order.status}
                                  onChange={(e) =>
                                    onUpdateOrderStatus(
                                      order.id,
                                      e.target.value as OrderStatus
                                    )
                                  }
                                  aria-label={`Change status for ${order.orderNumber}`}
                                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold focus:outline-none ${getOrderStatusStyles(
                                    order.status
                                  )}`}
                                >
                                  {(
                                    [
                                      'Pending',
                                      'Confirmed',
                                      'Shipped',
                                      'Delivered',
                                      'Cancelled',
                                    ] as OrderStatus[]
                                  ).map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </td>

                              <td className="px-4 py-3.5 text-right align-top">
                                <button
                                  type="button"
                                  onClick={() => onSelectOrderId(order.id)}
                                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100"
                                >
                                  Inspect
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Product Modal */}
      <ProductFormModal
        isOpen={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={onSaveProduct}
      />

      {/* Order Details Modal */}
      <OrderDetailModal
        order={inspectedOrder}
        onClose={() => onSelectOrderId(null)}
        onUpdateStatus={onUpdateOrderStatus}
      />
    </div>
  );
};
