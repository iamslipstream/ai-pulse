'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { CATEGORY_LABELS, MATURITY_LABELS, PRICING_LABELS } from '@/lib/types';
import { COMPARE_EVENT, clearCompare, getCompare, toggleCompare } from '@/lib/store';
import { formatRelative } from '@/lib/dates';

export default function CompareView({ products }: { products: Product[] }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setIds(getCompare());
    refresh();
    window.addEventListener(COMPARE_EVENT, refresh);
    return () => window.removeEventListener(COMPARE_EVENT, refresh);
  }, []);

  const selected = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="space-y-6 pt-2">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-stone-900 sm:text-[32px]">
            Compare side by side
          </h1>
          <p className="mt-1.5 text-[15px] text-stone-500">
            Pick up to three tools and see them on one screen.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selected.length > 0 && (
            <button
              onClick={clearCompare}
              className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 hover:border-stone-300"
            >
              Clear all
            </button>
          )}
          <Link
            href="/"
            className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 hover:border-stone-300"
          >
            ← Back
          </Link>
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="rounded-2xl border bg-white px-6 py-16 text-center">
          <p className="text-[15px] font-medium text-stone-800">No tools selected yet.</p>
          <p className="mt-1 text-[13.5px] text-stone-500">
            Tap <span className="font-medium">+ Compare</span> on any card to add it here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead>
              <tr className="border-b">
                <th className="w-40 px-5 py-4 text-[12px] font-medium uppercase tracking-wide text-stone-400"></th>
                {selected.map((p) => (
                  <th key={p.id} className="px-5 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border bg-stone-50 text-lg">
                        {p.logo}
                      </div>
                      <div>
                        <div className="text-[15px] font-semibold text-stone-900">{p.name}</div>
                        <div className="text-[12.5px] text-stone-500">{p.company}</div>
                      </div>
                      <button
                        onClick={() => toggleCompare(p.id)}
                        className="ml-auto rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                        title="Remove from compare"
                      >
                        <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 5l10 10M15 5L5 15" />
                        </svg>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-stone-700">
              <Row label="What it does">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top text-[13.5px] text-stone-700">
                    {p.tagline}
                  </td>
                ))}
              </Row>
              <Row label="Category">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top">
                    {CATEGORY_LABELS[p.category]}
                  </td>
                ))}
              </Row>
              <Row label="Pricing">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top">
                    {PRICING_LABELS[p.pricing]}
                  </td>
                ))}
              </Row>
              <Row label="Maturity">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top">
                    {MATURITY_LABELS[p.maturity]}
                  </td>
                ))}
              </Row>
              <Row label="Good for">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top">
                    <div className="flex flex-wrap gap-1">
                      {p.goodFor.map((g) => (
                        <span
                          key={g}
                          className="rounded-md bg-stone-50 px-1.5 py-0.5 text-[12px] text-stone-700"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </Row>
              <Row label="Replaces">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top text-stone-600">
                    {p.replaces || <span className="text-stone-400">—</span>}
                  </td>
                ))}
              </Row>
              <Row label="Worth a look?">
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top">
                    {p.shouldICare ? (
                      <span className="text-violet-700">Yes — new capability</span>
                    ) : (
                      <span className="text-stone-500">Incremental</span>
                    )}
                  </td>
                ))}
              </Row>
              <Row label="Released">
                {selected.map((p) => {
                  const d = p.status === 'launched' ? p.releaseDate : p.expectedDate;
                  const prefix = p.status === 'launched' ? '' : 'Expected ';
                  return (
                    <td key={p.id} className="px-5 py-4 align-top text-stone-600">
                      {d ? `${prefix}${formatRelative(d)}` : '—'}
                    </td>
                  );
                })}
              </Row>
              <Row label="Link" last>
                {selected.map((p) => (
                  <td key={p.id} className="px-5 py-4 align-top">
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-3 py-1 text-[12.5px] font-medium text-white hover:bg-stone-700"
                      >
                        Open ↗
                      </a>
                    ) : (
                      <span className="text-stone-400">—</span>
                    )}
                  </td>
                ))}
              </Row>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  children,
  last,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <tr className={last ? '' : 'border-b'}>
      <th
        scope="row"
        className="bg-stone-50/60 px-5 py-4 text-left align-top text-[12px] font-medium uppercase tracking-wide text-stone-500"
      >
        {label}
      </th>
      {children}
    </tr>
  );
}
