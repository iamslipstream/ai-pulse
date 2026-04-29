'use client';

import { useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import { isRecent } from '@/lib/dates';
import Tabs, { type TabKey } from './Tabs';
import Filters, { DEFAULT_FILTERS, type FilterState } from './Filters';
import ProductCard from './ProductCard';
import CompareBar from './CompareBar';
import CompaniesStrip from './CompaniesStrip';

const TAB_BLURBS: Record<TabKey, { title: string; subtitle: string }> = {
  launched: {
    title: 'Just launched',
    subtitle: 'AI products released in the last two weeks. The signal, not the noise.',
  },
  library: {
    title: 'The library',
    subtitle: 'Every AI tool worth knowing about. Search, filter, and find what fits.',
  },
  upcoming: {
    title: 'Coming soon',
    subtitle: 'Announced but not yet available. Know what to keep an eye on.',
  },
};

export default function MainView({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<TabKey>('launched');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const launched = useMemo(() => products.filter((p) => p.status === 'launched'), [products]);
  const upcoming = useMemo(() => products.filter((p) => p.status === 'coming_soon'), [products]);
  const recent = useMemo(
    () =>
      launched
        .filter((p) => p.releaseDate && isRecent(p.releaseDate, 14))
        .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || '')),
    [launched]
  );

  const counts: Record<TabKey, number> = {
    launched: recent.length,
    library: launched.length,
    upcoming: upcoming.length,
  };

  const base = tab === 'launched' ? recent : tab === 'library' ? launched : upcoming;

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return base.filter((p) => {
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.pricing !== 'all' && p.pricing !== filters.pricing) return false;
      if (filters.shouldICareOnly && !p.shouldICare) return false;
      if (q) {
        const hay = `${p.name} ${p.company} ${p.tagline} ${p.description} ${p.goodFor.join(' ')} ${p.replaces || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [base, filters]);

  const sorted = useMemo(() => {
    if (tab === 'upcoming') {
      return [...filtered].sort((a, b) => (a.expectedDate || '').localeCompare(b.expectedDate || ''));
    }
    return [...filtered].sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''));
  }, [filtered, tab]);

  const blurb = TAB_BLURBS[tab];

  return (
    <div className="space-y-6">
      <section className="pt-2">
        <h1 className="text-[28px] font-semibold tracking-tight text-stone-900 sm:text-[32px]">
          What&apos;s new in AI, made simple.
        </h1>
        <p className="mt-1.5 max-w-2xl text-[15px] text-stone-500">
          A calm view of a noisy field. Track what just shipped, search what already exists, and know what&apos;s coming next — in plain English.
        </p>
      </section>

      <CompaniesStrip products={products} />

      <Tabs active={tab} onChange={setTab} counts={counts} />

      <section>
        <h2 className="text-[15px] font-semibold tracking-tight text-stone-900">{blurb.title}</h2>
        <p className="mt-0.5 text-[13.5px] text-stone-500">{blurb.subtitle}</p>
      </section>

      <Filters state={filters} onChange={setFilters} showCategory={tab !== 'launched'} />

      {sorted.length === 0 ? (
        <div className="rounded-2xl border bg-white px-6 py-16 text-center">
          <p className="text-[15px] font-medium text-stone-800">Nothing matches your filters.</p>
          <p className="mt-1 text-[13.5px] text-stone-500">Try clearing some filters or another tab.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      <CompareBar products={products} />
    </div>
  );
}
