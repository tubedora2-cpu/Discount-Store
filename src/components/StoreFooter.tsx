import React, { useRef, useState } from 'react';
import { Check, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { storeRepository } from '../services/storageService';

interface StoreFooterProps {
  categories: string[];
  onSelectCategory: (cat: string) => void;
  onSecretAdminTrigger: () => void;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({
  categories,
  onSelectCategory,
  onSecretAdminTrigger,
}) => {
  const [email, setEmail] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() =>
    storeRepository.getNewsletterEmail()
  );
  const [error, setError] = useState('');
  const tapCountRef = useRef(0);
  const tapResetTimerRef = useRef<number | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    storeRepository.saveNewsletterEmail(trimmed);
    setSubscribedEmail(trimmed);
    setEmail('');
  };

  // Discreet 5-tap trigger on static copyright line for store owner access
  const handleCopyrightTap = () => {
    tapCountRef.current += 1;
    if (tapResetTimerRef.current) {
      window.clearTimeout(tapResetTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretAdminTrigger();
      return;
    }
    tapResetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  return (
    <footer className="border-t border-zinc-200 bg-white">
      {/* Trust & Guarantee Bar */}
      <div className="border-b border-zinc-200 bg-[#F7F6F3]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-zinc-200 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3.5 py-7 sm:pr-6">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-zinc-900" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-950">
                Free Express Shipping Over PKR 15,000
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Tracked courier dispatch within 24 business hours from our regional hubs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 py-7 sm:px-6">
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-zinc-900" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-950">
                30-Day Hassle-Free Returns
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Test any markdown at home. Return unused or defective items for a full refund.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 py-7 sm:pl-6">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-zinc-900" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-950">
                Verified Authentic &amp; 2-Year Warranty
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Direct manufacturer overstock and seasonal archive drops—never refurbished.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer + Newsletter */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Newsletter Block */}
          <div className="lg:col-span-5">
            <p className="font-display text-lg font-extrabold tracking-tight text-zinc-950">
              Discount Store
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-600">
              Get early access to private warehouse markdowns, restock alerts, and extra
              subscriber promo codes.
            </p>

            {subscribedEmail ? (
              <div className="mt-5 flex max-w-sm items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                <Check className="h-4 w-4 shrink-0" />
                <span>
                  Subscribed with <strong className="font-semibold">{subscribedEmail}</strong>.
                  Use code <span className="font-mono font-bold">ARCHIVE15</span> at checkout.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-5 max-w-sm">
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Email address for drop alerts"
                    className="h-10 flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 shrink-0 rounded-lg bg-zinc-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800"
                  >
                    Join Drops
                  </button>
                </div>
                {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
              </form>
            )}
          </div>

          {/* Multi-Column Customer Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-950">
                Categories
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('All');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-zinc-950"
                  >
                    All Drops
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat);
                        document
                          .getElementById('catalog-section')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="hover:text-zinc-950"
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-950">
                Customer Care
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
                <li>
                  <a href="#catalog-section" className="hover:text-zinc-950">
                    Shipping &amp; Delivery
                  </a>
                </li>
                <li>
                  <a href="#catalog-section" className="hover:text-zinc-950">
                    Returns &amp; Exchanges
                  </a>
                </li>
                <li>
                  <a href="#catalog-section" className="hover:text-zinc-950">
                    2-Year Hardware Warranty
                  </a>
                </li>
                <li>
                  <a href="#catalog-section" className="hover:text-zinc-950">
                    Promo Code: ARCHIVE15
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-950">
                Authenticity
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
                <li>100% Factory Sealed</li>
                <li>Direct Manufacturer Surplus</li>
                <li>24h Courier Dispatch</li>
                <li className="text-xs text-zinc-500">support@discountstore.co</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p
            onClick={handleCopyrightTap}
            className="cursor-default select-none"
          >
            &copy; {new Date().getFullYear()} Discount Store. All rights reserved.
          </p>
          <p>Curated Archive &amp; Direct Surplus Hardware</p>
        </div>
      </div>
    </footer>
  );
};
