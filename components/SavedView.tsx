'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { SAVED_EVENT, getSaved } from '@/lib/store';
import ProductCard from './ProductCard';
import CompareBar from './CompareBar';

export default function SavedView({ products }: { products: Product[] }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setIds(getSaved());
    refresh();
    window.addEventListener(SAVED_EVENT, refresh);
    return () => window.removeEventListener(SAVED_EVENT, refresh);
  }, []);

  const saved = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="space-y-6 pt-2">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-stone-900 sm:text-[32px]">
            Saved for later
          </h1>
          <p className="mt-1.5 text-[15px] text-stone-500">
            Tools you tucked away. Stored on this device only.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 hover:border-stone-300"
        >
          ← Back
        </Link>
      </div>

      {saved.length === 0 ? (
        <div className="rounded-2xl border bg-white px-6 py-16 text-center">
          <p className="text-[15px] font-medium text-stone-800">Nothing saved yet.</p>
          <p className="mt-1 text-[13.5px] text-stone-500">
            Tap the heart on any tool to keep it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      <CompareBar products={products} />
    </div>
  );
}
