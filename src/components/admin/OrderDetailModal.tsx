import React, { useEffect } from 'react';
import { Mail, MapPin, Phone, User, X } from 'lucide-react';
import { Order, OrderStatus } from '../../types/store';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { ProductImage } from '../ProductImage';

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const getOrderStatusStyles = (status: OrderStatus): string => {
  switch (status) {
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Shipped':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Confirmed':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Cancelled':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'Pending':
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200';
  }
};

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  onClose,
  onUpdateStatus,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (order) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Order ${order.orderNumber} details`}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-mono text-base font-bold text-zinc-950">
                {order.orderNumber}
              </h2>
              <span
                className={`rounded border px-2 py-0.5 text-xs font-semibold ${getOrderStatusStyles(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              Placed {formatDateTime(order.createdAt)} · {order.paymentMethod}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Status Control */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Update Order Fulfillment Status
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {ORDER_STATUSES.map((status) => {
                const active = order.status === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onUpdateStatus(order.id, status)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customer & Shipping */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Customer Info
              </p>
              <div className="mt-3 space-y-2 text-sm text-zinc-800">
                <div className="flex items-center gap-2 font-semibold text-zinc-950">
                  <User className="h-4 w-4 text-zinc-400" />
                  <span>{order.customer.name}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Mail className="h-3.5 w-3.5 text-zinc-400" />
                  <span>{order.customer.email}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Phone className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="font-mono">{order.customer.phone}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Shipping Destination
              </p>
              <div className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-zinc-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                <div>
                  <p className="font-medium text-zinc-950">
                    {order.customer.address}
                  </p>
                  <p>
                    {order.customer.city}, {order.customer.postalCode}
                  </p>
                  <p>{order.customer.country}</p>
                </div>
              </div>
              {order.notes && (
                <p className="mt-3 border-t border-zinc-100 pt-2 text-xs text-zinc-500">
                  Note: {order.notes}
                </p>
              )}
            </div>
          </div>

          {/* Ordered Items */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Ordered Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
            </p>
            <ul className="mt-2.5 divide-y divide-zinc-200 rounded-xl border border-zinc-200">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.productId}-${idx}`}
                  className="flex items-center gap-4 px-4 py-3"
                >
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-12 w-14 shrink-0 rounded-md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Option: {item.variant} · Qty {item.quantity} ×{' '}
                      <span className="font-mono tabular-nums">
                        {formatCurrency(item.unitPrice)}
                      </span>
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-zinc-950 tabular-nums">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Payment Summary */}
          <div className="space-y-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono font-medium text-zinc-950 tabular-nums">
                {formatCurrency(order.subtotal)}
              </span>
            </div>
            {order.promoDiscount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Promo ({order.promoCode})</span>
                <span className="font-mono font-medium tabular-nums">
                  -{formatCurrency(order.promoDiscount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span className="font-mono font-medium text-zinc-950 tabular-nums">
                {order.shippingCost === 0 ? 'Free' : formatCurrency(order.shippingCost)}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-zinc-200 pt-2.5 text-sm font-bold text-zinc-950">
              <span>Order Total</span>
              <span className="font-mono text-lg tabular-nums">
                {formatCurrency(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
