'use client';

import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/types';
import {
  COMPARE_EVENT,
  SAVED_EVENT,
  getCompare,
  getSaved,
  toggleCompare,
  toggleSaved,
} from '@/lib/store';
import { formatRelative } from '@/lib/dates';
import { CarePill, CategoryBadge, MaturityBadge, PricingBadge } from './Badges';

export default function ProductCard({ product }: { product: Product }) {
  const [saved, setSaved] = useState(false);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setSaved(getSaved().includes(product.id));
      setComparing(getCompare().includes(product.id));
    };
    refresh();
    window.addEventListener(SAVED_EVENT, refresh);
    window.addEventListener(COMPARE_EVENT, refresh);
    return () => {
      window.removeEventListener(SAVED_EVENT, refresh);
      window.removeEventListener(COMPARE_EVENT, refresh);
    };
  }, [product.id]);

  const date = product.status === 'launched' ? product.releaseDate : product.expectedDate;
  const datePrefix = product.status === 'launched' ? 'Released' : 'Expected';

  return (
    <article className="group flex h-full flex-col rounded-2xl border bg-white p-5 transition-all hover:border-stone-300 hover:shadow-[0_2px_24px_-12px_rgba(0,0,0,0.18)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-stone-50 text-xl">
            <span aria-hidden>{product.logo}</span>
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold tracking-tight text-stone-900">
              {product.name}
            </h3>
            <p className="truncate text-[12.5px] text-stone-500">{product.company}</p>
          </div>
        </div>
        <button
          onClick={() => toggleSaved(product.id)}
          aria-label={saved ? 'Remove from saved' : 'Save for later'}
          className={`shrink-0 rounded-full border p-1.5 transition ${
            saved
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-stone-200 bg-white text-stone-400 hover:border-stone-300 hover:text-stone-600'
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6">
            <path d="M10 17s-6-3.5-6-8.5A3.5 3.5 0 0 1 10 5a3.5 3.5 0 0 1 6 3.5C16 13.5 10 17 10 17z" />
          </svg>
        </button>
      </div>

      <p className="mt-3 text-[14px] leading-relaxed text-stone-700">{product.tagline}</p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-stone-500 line-clamp-3">{product.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <PricingBadge pricing={product.pricing} />
        <MaturityBadge maturity={product.maturity} />
        <CategoryBadge label={CATEGORY_LABELS[product.category]} />
        {product.shouldICare && <CarePill />}
      </div>

      {product.replaces && (
        <div className="mt-3 rounded-lg bg-stone-50 px-3 py-2 text-[12.5px] text-stone-600">
          <span className="font-medium text-stone-700">Replaces: </span>
          {product.replaces}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1">
        {product.goodFor.map((g) => (
          <span key={g} className="rounded-md bg-stone-50 px-1.5 py-0.5 text-[11px] text-stone-600">
            {g}
          </span>
        ))}
      </div>

      <div className="mt-auto" />

      <div className="mt-5 flex items-center justify-between gap-2 border-t pt-3">
        <span className="text-[12px] text-stone-500">
          {datePrefix} {date ? formatRelative(date) : '—'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => toggleCompare(product.id)}
            className={`rounded-full border px-2.5 py-1 text-[12px] font-medium transition ${
              comparing
                ? 'border-violet-200 bg-violet-50 text-violet-700'
                : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
            }`}
          >
            {comparing ? '✓ Comparing' : '+ Compare'}
          </button>
          {product.url && (
            <a
              href={product.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-stone-900 px-3 py-1 text-[12px] font-medium text-white hover:bg-stone-700"
            >
              Open ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
