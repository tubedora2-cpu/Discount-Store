import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const ANNOUNCEMENTS = [
  'Seasonal Archive Drop — Save up to 45% on studio hardware',
  'Free express shipping on orders over PKR 15,000 · Use code ARCHIVE15 for extra 15% off',
  '30-day returns & 2-year hardware warranty included on every order',
];

export const AnnouncementBar: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60 + 42);

  useEffect(() => {
    const msgTimer = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5200);
    return () => window.clearInterval(msgTimer);
  }, []);

  useEffect(() => {
    const countdown = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 18 * 60 + 42));
    }, 1000);
    return () => window.clearInterval(countdown);
  }, []);

  if (dismissed) return null;

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="relative z-40 flex h-9 items-center justify-between bg-zinc-950 px-4 text-xs text-zinc-100 sm:px-6">
      <div className="hidden w-16 sm:block" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 items-center justify-center gap-3 overflow-hidden">
        <p className="truncate font-medium tracking-tight text-zinc-100">
          {ANNOUNCEMENTS[msgIndex]}
        </p>
        <span className="hidden text-zinc-500 sm:inline" aria-hidden="true">
          ·
        </span>
        <span className="hidden shrink-0 font-mono text-[11px] font-medium text-red-400 tabular-nums sm:inline">
          Ends in {hrs}:{mins}:{secs}
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
