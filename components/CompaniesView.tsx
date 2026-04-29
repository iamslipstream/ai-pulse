'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import {
  companySlug,
  getCompanyMeta,
  groupByCompany,
  latestReleaseFor,
  sortedCompanies,
} from '@/lib/companies';
import { formatRelative } from '@/lib/dates';

export default function CompaniesView({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');

  const groups = useMemo(() => groupByCompany(products), [products]);
  const all = useMemo(() => sortedCompanies(products), [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((name) => {
      const meta = getCompanyMeta(name);
      return (
        name.toLowerCase().includes(q) || (meta.blurb && meta.blurb.toLowerCase().includes(q))
      );
    });
  }, [all, query]);

  return (
    <div className="space-y-6 pt-2">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-stone-900 sm:text-[32px]">
            Companies
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-stone-500">
            Browse by who&apos;s building it. Every major lab and the things they&apos;ve shipped — past, present, and pipeline.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 hover:border-stone-300"
        >
          ← Back
        </Link>
      </div>

      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="m17 17-3.5-3.5" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search companies…"
          className="w-full rounded-2xl border bg-white py-3 pl-11 pr-4 text-[14.5px] outline-none placeholder:text-stone-400 focus:border-stone-400"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border bg-white px-6 py-16 text-center text-[14px] text-stone-500">
          No companies match.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((name) => {
            const items = groups.get(name) || [];
            const meta = getCompanyMeta(name);
            const latest = latestReleaseFor(items);
            const upcoming = items.filter((p) => p.status === 'coming_soon').length;

            return (
              <Link
                key={name}
                href={`/company/${companySlug(name)}`}
                className="group flex h-full flex-col gap-3 rounded-2xl border bg-white p-5 transition hover:border-stone-300 hover:shadow-[0_2px_24px_-12px_rgba(0,0,0,0.18)]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border bg-stone-50 text-xl">
                    {meta.logo}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold tracking-tight text-stone-900">
                      {meta.name}
                    </div>
                    <div className="text-[12px] text-stone-500">
                      {items.length} {items.length === 1 ? 'product' : 'products'}
                      {upcoming > 0 && ` · ${upcoming} coming`}
                    </div>
                  </div>
                </div>

                {meta.blurb && (
                  <p className="text-[13px] leading-relaxed text-stone-600 line-clamp-3">
                    {meta.blurb}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap gap-1">
                  {items.slice(0, 4).map((p) => (
                    <span
                      key={p.id}
                      className="rounded-md bg-stone-50 px-1.5 py-0.5 text-[11px] text-stone-600"
                    >
                      {p.name}
                    </span>
                  ))}
                  {items.length > 4 && (
                    <span className="px-1.5 py-0.5 text-[11px] text-stone-500">
                      +{items.length - 4}
                    </span>
                  )}
                </div>

                {latest && (
                  <div className="rounded-lg bg-stone-50 px-3 py-2 text-[12px]">
                    <div className="text-[10px] font-medium uppercase tracking-wide text-stone-400">
                      Latest
                    </div>
                    <div className="truncate font-medium text-stone-800">{latest.name}</div>
                    <div className="text-[11px] text-stone-500">
                      {formatRelative(latest.releaseDate!)}
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
