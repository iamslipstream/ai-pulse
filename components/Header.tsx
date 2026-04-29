'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { COMPARE_EVENT, SAVED_EVENT, getCompare, getSaved } from '@/lib/store';

export default function Header() {
  const [savedCount, setSavedCount] = useState(0);
  const [compareCount, setCompareCount] = useState(0);

  useEffect(() => {
    const refresh = () => {
      setSavedCount(getSaved().length);
      setCompareCount(getCompare().length);
    };
    refresh();
    window.addEventListener(SAVED_EVENT, refresh);
    window.addEventListener(COMPARE_EVENT, refresh);
    return () => {
      window.removeEventListener(SAVED_EVENT, refresh);
      window.removeEventListener(COMPARE_EVENT, refresh);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b bg-[var(--color-cream)]/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="relative inline-flex h-2.5 w-2.5">
            <span className="absolute inset-0 rounded-full bg-emerald-500 pulse-ring" />
            <span className="relative inline-block h-2.5 w-2.5 rounded-full bg-emerald-500 pulse-dot" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-stone-900">
            AI Pulse
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2 text-sm">
          <Link
            href="/companies"
            className="rounded-full border border-transparent px-3 py-1.5 text-stone-600 hover:border-stone-200 hover:bg-white"
          >
            Companies
          </Link>
          <Link
            href="/saved"
            className="rounded-full border border-transparent px-3 py-1.5 text-stone-600 hover:border-stone-200 hover:bg-white"
          >
            Saved{' '}
            {savedCount > 0 && (
              <span className="ml-1 rounded-full bg-stone-900 px-1.5 py-0.5 text-[11px] font-medium text-white">
                {savedCount}
              </span>
            )}
          </Link>
          <Link
            href="/compare"
            className="rounded-full border border-transparent px-3 py-1.5 text-stone-600 hover:border-stone-200 hover:bg-white"
          >
            Compare{' '}
            {compareCount > 0 && (
              <span className="ml-1 rounded-full bg-stone-900 px-1.5 py-0.5 text-[11px] font-medium text-white">
                {compareCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
