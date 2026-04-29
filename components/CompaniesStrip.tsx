'use client';

import Link from 'next/link';
import type { Product } from '@/lib/types';
import {
  COMPANY_META,
  FEATURED_COMPANIES,
  companySlug,
  groupByCompany,
  latestReleaseFor,
} from '@/lib/companies';
import { formatRelative } from '@/lib/dates';

export default function CompaniesStrip({ products }: { products: Product[] }) {
  const groups = groupByCompany(products);
  const featured = FEATURED_COMPANIES.filter((c) => groups.has(c));

  if (featured.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-stone-900">
            From the major labs
          </h2>
          <p className="mt-0.5 text-[13.5px] text-stone-500">
            Latest from the companies shaping AI. Tap to see everything they&apos;ve shipped.
          </p>
        </div>
        <Link href="/companies" className="text-[13px] text-stone-600 hover:text-stone-900">
          View all →
        </Link>
      </div>
      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
        {featured.map((name) => {
          const meta = COMPANY_META[name]!;
          const items = groups.get(name) || [];
          const latest = latestReleaseFor(items);
          const upcoming = items.filter((p) => p.status === 'coming_soon').length;
          return (
            <Link
              key={name}
              href={`/company/${companySlug(name)}`}
              className="group flex w-[230px] shrink-0 flex-col gap-2.5 rounded-2xl border bg-white p-4 transition hover:border-stone-300 hover:shadow-[0_2px_24px_-12px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border bg-stone-50 text-lg">
                  {meta.logo}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-semibold tracking-tight text-stone-900">
                    {meta.name}
                  </div>
                  <div className="text-[11.5px] text-stone-500">
                    {items.length} {items.length === 1 ? 'product' : 'products'}
                    {upcoming > 0 && ` · ${upcoming} coming`}
                  </div>
                </div>
              </div>
              {latest ? (
                <div className="rounded-lg bg-stone-50 px-2.5 py-2">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-stone-400">
                    Latest
                  </div>
                  <div className="truncate text-[12.5px] font-medium text-stone-800">
                    {latest.name}
                  </div>
                  <div className="text-[11px] text-stone-500">
                    {formatRelative(latest.releaseDate!)}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg bg-stone-50 px-2.5 py-2 text-[11.5px] text-stone-500">
                  Nothing launched yet
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
