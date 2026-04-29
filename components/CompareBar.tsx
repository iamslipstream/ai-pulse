'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { COMPARE_EVENT, clearCompare, getCompare } from '@/lib/store';

export default function CompareBar({ products }: { products: Product[] }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setIds(getCompare());
    refresh();
    window.addEventListener(COMPARE_EVENT, refresh);
    return () => window.removeEventListener(COMPARE_EVENT, refresh);
  }, []);

  if (ids.length === 0) return null;

  const selected = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="flex w-full max-w-2xl items-center gap-3 rounded-2xl border bg-white px-4 py-3 shadow-[0_10px_40px_-16px_rgba(0,0,0,0.25)]">
        <span className="text-[13px] font-medium text-stone-700">Comparing</span>
        <div className="flex flex-1 items-center gap-1.5 overflow-x-auto">
          {selected.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-stone-50 px-2.5 py-1 text-[12px] text-stone-700"
            >
              <span aria-hidden>{p.logo}</span>
              {p.name}
            </span>
          ))}
        </div>
        <button onClick={clearCompare} className="text-[12px] text-stone-500 hover:text-stone-800">
          Clear
        </button>
        <Link
          href="/compare"
          className="rounded-full bg-stone-900 px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-stone-700"
        >
          Compare {selected.length} →
        </Link>
      </div>
    </div>
  );
}
