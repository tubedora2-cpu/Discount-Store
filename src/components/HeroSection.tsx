import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE_URL } from '../data/seedData';

interface HeroSectionProps {
  onShopNow: () => void;
  onFilterBiggestDiscount: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onShopNow,
  onFilterBiggestDiscount,
}) => {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200 bg-gradient-to-b from-[#F4F2EE] via-[#FAF9F7] to-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              <span className="text-red-600">Seasonal Archive Drop</span>
              <span className="text-zinc-300" aria-hidden="true">
                ·
              </span>
              <span>Save Up to 45% Off Retail</span>
            </div>

            <h1 className="font-display max-w-xl text-balance text-4xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.65rem] lg:leading-[1.04]">
              Flagship everyday gear, marked down without compromise.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 sm:text-lg">
              Factory-sealed seasonal studio hardware, workspace lighting, and precision
              carry objects—released directly at archive pricing while batch stock lasts.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-xl bg-zinc-950 px-6 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
              >
                <span>Shop Archive Drops</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onFilterBiggestDiscount}
                className="inline-flex h-12 items-center whitespace-nowrap rounded-xl border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-950 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-zinc-950"
              >
                View Biggest Markdowns
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="h-4 w-4 text-zinc-700" />
              <span>
                Brand-new in box · Use code{' '}
                <strong className="font-mono font-semibold text-zinc-900">
                  ARCHIVE15
                </strong>{' '}
                for an extra 15% off
              </span>
            </div>

            {/* Quantitative Value Strip */}
            <div className="mt-9 grid grid-cols-3 gap-6 border-t border-zinc-200/80 pt-6">
              <div>
                <p className="font-mono text-lg font-bold text-zinc-950 tabular-nums sm:text-xl">
                  Up to 45%
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">Verified markdowns</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-zinc-950 tabular-nums sm:text-xl">
                  PKR 15,000+
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">Free express shipping</p>
              </div>
              <div>
                <p className="font-mono text-lg font-bold text-zinc-950 tabular-nums sm:text-xl">
                  2-Year
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">Hardware warranty</p>
              </div>
            </div>
          </motion.div>

          {/* Right Media Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-2xl border border-zinc-200/70 bg-stone-200 shadow-lg lg:col-span-6"
          >
            <img
              src={HERO_IMAGE_URL}
              alt="Curated studio hardware collection on travertine stone plinth"
              referrerPolicy="no-referrer"
              className="h-80 w-full object-cover sm:h-[420px] lg:h-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
                    Extra 15% Off Checkout
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold tracking-wide text-white">
                    Code: ARCHIVE15
                  </p>
                </div>
                <p className="text-xs text-zinc-200">
                  Limited batch allocation · Ships within 24h
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
