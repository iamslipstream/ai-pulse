'use client';

import type { Category, Pricing } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/types';

export type FilterState = {
  query: string;
  category: Category | 'all';
  pricing: Pricing | 'all';
  shouldICareOnly: boolean;
};

export const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: 'all',
  pricing: 'all',
  shouldICareOnly: false,
};

export default function Filters({
  state,
  onChange,
  showCategory = true,
}: {
  state: FilterState;
  onChange: (next: FilterState) => void;
  showCategory?: boolean;
}) {
  return (
    <div className="space-y-3">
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
          value={state.query}
          onChange={(e) => onChange({ ...state, query: e.target.value })}
          placeholder="Search by name, company, or what it does…"
          className="w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-[15px] outline-none transition placeholder:text-stone-400 focus:border-stone-400"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showCategory && (
          <select
            value={state.category}
            onChange={(e) => onChange({ ...state, category: e.target.value as Category | 'all' })}
            className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 outline-none focus:border-stone-400"
          >
            <option value="all">All categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        )}

        <select
          value={state.pricing}
          onChange={(e) => onChange({ ...state, pricing: e.target.value as Pricing | 'all' })}
          className="rounded-full border bg-white px-3.5 py-1.5 text-[13px] text-stone-700 outline-none focus:border-stone-400"
        >
          <option value="all">Any pricing</option>
          <option value="free">Free</option>
          <option value="freemium">Has free tier</option>
          <option value="paid">Paid</option>
        </select>

        <button
          onClick={() => onChange({ ...state, shouldICareOnly: !state.shouldICareOnly })}
          className={`group relative inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
            state.shouldICareOnly
              ? 'border-violet-300 bg-violet-50 text-violet-700'
              : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
          }`}
          title="Show only tools that bring genuinely new capability"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${state.shouldICareOnly ? 'bg-violet-500' : 'bg-stone-300'}`} />
          Should I care?
          <span className="hidden text-[11px] font-normal text-stone-500 sm:inline">
            (skip the wrappers)
          </span>
        </button>

        {(state.query ||
          state.category !== 'all' ||
          state.pricing !== 'all' ||
          state.shouldICareOnly) && (
          <button
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="ml-auto rounded-full px-3 py-1.5 text-[12px] text-stone-500 hover:text-stone-800"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
