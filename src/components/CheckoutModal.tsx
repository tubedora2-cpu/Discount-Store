import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, X } from 'lucide-react';
import { CartItem, CustomerInfo, Order, PaymentMethod } from '../types/store';
import {
  evaluatePromoCode,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/formatters';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  promoCode: string;
  onCompleteOrder: (
    customer: CustomerInfo,
    paymentMethod: PaymentMethod,
    notes: string
  ) => Order;
}

const INITIAL_CUSTOMER: CustomerInfo = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'United States',
};

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  promoCode,
  onCompleteOrder,
}) => {
  const [customer, setCustomer] = useState<CustomerInfo>(INITIAL_CUSTOMER);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Credit Card');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmedOrder(null);
      setErrors({});
    }
  }, [isOpen]);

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
  const promoResult = evaluatePromoCode(promoCode, subtotal);
  const discountedSubtotal = Math.max(0, subtotal - promoResult.discountAmount);
  const shippingCost =
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = discountedSubtotal + shippingCost;

  const validate = (): boolean => {
    const next: Partial<Record<keyof CustomerInfo, string>> = {};
    if (!customer.name.trim()) next.name = 'Full name is required.';
    if (!customer.email.trim() || !customer.email.includes('@')) {
      next.email = 'Valid email address is required.';
    }
    if (!customer.phone.trim()) next.phone = 'Phone number is required.';
    if (!customer.address.trim()) next.address = 'Street address is required.';
    if (!customer.city.trim()) next.city = 'City is required.';
    if (!customer.postalCode.trim()) next.postalCode = 'Postal code is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const created = onCompleteOrder(customer, paymentMethod, notes);
    setConfirmedOrder(created);
    setCustomer(INITIAL_CUSTOMER);
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-zinc-700" />
            <h2 className="font-display text-base font-bold text-zinc-950">
              {confirmedOrder ? 'Order Confirmation' : 'Secure Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-10">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Order {confirmedOrder.orderNumber} Confirmed — Preparing Shipment
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-zinc-950">
                Thank you, {confirmedOrder.customer.name}
              </h3>
              <p className="mt-2 text-sm text-zinc-600">
                Your order has been recorded and confirmed. We will send tracking details
                to {confirmedOrder.customer.email} once dispatched.
              </p>
            </div>

            <div className="mx-auto mt-8 max-w-xl rounded-xl border border-zinc-200 bg-zinc-50 p-6">
              <div className="grid grid-cols-2 gap-4 border-b border-zinc-200 pb-4 text-xs">
                <div>
                  <p className="text-zinc-500">Order Reference</p>
                  <p className="mt-0.5 font-mono font-semibold text-zinc-950">
                    {confirmedOrder.orderNumber}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Payment Method</p>
                  <p className="mt-0.5 font-semibold text-zinc-950">
                    {confirmedOrder.paymentMethod}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-zinc-500">Shipping Destination</p>
                  <p className="mt-0.5 font-medium text-zinc-900">
                    {confirmedOrder.customer.address}, {confirmedOrder.customer.city}{' '}
                    {confirmedOrder.customer.postalCode} · {confirmedOrder.customer.phone}
                  </p>
                </div>
              </div>

              <ul className="divide-y divide-zinc-200 py-3 text-sm">
                {confirmedOrder.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${idx}`}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="font-medium text-zinc-950">{item.title}</p>
                      <p className="text-xs text-zinc-500">
                        {item.variant} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-baseline justify-between border-t border-zinc-200 pt-3.5 text-sm font-bold text-zinc-950">
                <span>Total Charged</span>
                <span className="font-mono text-lg tabular-nums">
                  {formatCurrency(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="mx-auto mt-6 flex max-w-xl items-center justify-center">
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-lg bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12"
          >
            {/* Customer & Shipping Form */}
            <div className="space-y-5 lg:col-span-7">
              <div>
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950">
                  1. Contact &amp; Shipping Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                    placeholder="Jordan Mercer"
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) =>
                      setCustomer({ ...customer, email: e.target.value })
                    }
                    placeholder="jordan@example.com"
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={customer.phone}
                    onChange={(e) =>
                      setCustomer({ ...customer, phone: e.target.value })
                    }
                    placeholder="+1 (555) 234-5678"
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-700">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={customer.address}
                    onChange={(e) =>
                      setCustomer({ ...customer, address: e.target.value })
                    }
                    placeholder="450 Mission St, Apt 12"
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={customer.city}
                    onChange={(e) =>
                      setCustomer({ ...customer, city: e.target.value })
                    }
                    placeholder="San Francisco"
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-600">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) =>
                      setCustomer({ ...customer, postalCode: e.target.value })
                    }
                    placeholder="94105"
                    className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-red-600">{errors.postalCode}</p>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950">
                  2. Payment Method
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    ['Credit Card', 'Express Pay', 'Cash on Delivery'] as PaymentMethod[]
                  ).map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Delivery Instructions (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code or leave at front desk"
                  className="mt-1.5 h-10 w-full rounded-lg border border-zinc-300 px-3 text-sm focus:border-zinc-950 focus:outline-none"
                />
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="flex flex-col rounded-xl border border-zinc-200 bg-zinc-50 p-5 lg:col-span-5">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950">
                Order Summary
              </h3>

              <ul className="mt-4 divide-y divide-zinc-200">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-950">
                        {item.title}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {item.variant} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono font-semibold text-zinc-950 tabular-nums">
                      {formatCurrency(item.salePrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto space-y-2 border-t border-zinc-200 pt-4 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium text-zinc-950 tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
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
                <div className="flex items-baseline justify-between border-t border-zinc-200 pt-3 text-sm font-bold text-zinc-950">
                  <span>Total Due</span>
                  <span className="font-mono text-xl tabular-nums">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 flex h-11 w-full items-center justify-center rounded-lg bg-zinc-950 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Place Order — {formatCurrency(totalAmount)}
              </button>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Instant order confirmation &amp; 30-day return protection</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
