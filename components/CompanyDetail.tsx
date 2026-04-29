'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import type { Product } from '@/lib/types';
import { getCompanyMeta, groupByCompany } from '@/lib/companies';
import ProductCard from './ProductCard';
import CompareBar from './CompareBar';

export default function CompanyDetail({
  companyName,
  products,
}: {
  companyName: string;
  products: Product[];
}) {
  const items = useMemo(
    () => groupByCompany(products).get(companyName) || [],
    [products, companyName]
  );
  const meta = getCompanyMeta(companyName);

  const launched = useMemo(
    () =>
      items
        .filter((p) => p.status === 'launched')
        .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || '')),
    [items]
  );
  const upcoming = useMemo(
    () =>
      items
        .filter((p) => p.status === 'coming_soon')
        .sort((a, b) => (a.expectedDate || '').localeCompare(b.expectedDate || '')),
    [items]
  );

  return (
    <div className="space-y-7 pt-2">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/companies"
          className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 hover:border-stone-300"
        >
          ← All companies
        </Link>
        {meta.url && (
          <a
            href={meta.url}
            target="_blank"
            rel="noreferrer"
            className="text-[13px] text-stone-600 hover:text-stone-900"
          >
            Official site ↗
          </a>
        )}
      </div>

      <header className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border bg-stone-50 text-3xl">
          {meta.logo}
        </div>
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-stone-900 sm:text-[32px]">
            {meta.name}
          </h1>
          {meta.blurb && (
            <p className="mt-1.5 max-w-2xl text-[15px] text-stone-500">{meta.blurb}</p>
          )}
          <p className="mt-2 text-[12.5px] text-stone-500">
            {launched.length} launched · {upcoming.length} coming soon
          </p>
        </div>
      </header>

      {launched.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[15px] font-semibold tracking-tight text-stone-900">Launched</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {launched.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[15px] font-semibold tracking-tight text-stone-900">Coming soon</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {launched.length === 0 && upcoming.length === 0 && (
        <div className="rounded-2xl border bg-white px-6 py-16 text-center text-[14px] text-stone-500">
          Nothing tracked for {meta.name} yet.
        </div>
      )}

      <CompareBar products={products} />
    </div>
  );
}
