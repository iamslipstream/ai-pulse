import type { Maturity, Pricing } from '@/lib/types';
import { MATURITY_LABELS, PRICING_LABELS } from '@/lib/types';

const PRICING_STYLES: Record<Pricing, string> = {
  free: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  freemium: 'bg-sky-50 text-sky-700 border-sky-200',
  paid: 'bg-stone-100 text-stone-700 border-stone-200',
};

const MATURITY_DOT: Record<Maturity, string> = {
  beta: 'bg-amber-500',
  stable: 'bg-sky-500',
  established: 'bg-emerald-500',
};

export function PricingBadge({ pricing }: { pricing: Pricing }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${PRICING_STYLES[pricing]}`}
    >
      {PRICING_LABELS[pricing]}
    </span>
  );
}

export function MaturityBadge({ maturity }: { maturity: Maturity }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-stone-700"
      title={`Maturity: ${MATURITY_LABELS[maturity]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${MATURITY_DOT[maturity]}`} />
      {MATURITY_LABELS[maturity]}
    </span>
  );
}

export function CategoryBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
      {label}
    </span>
  );
}

export function CarePill() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700"
      title="Genuinely new capability — not just another wrapper"
    >
      <svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
        <path d="M10 2l2.39 4.84L18 7.27l-4 3.9.94 5.5L10 14.77 5.06 16.67 6 11.17l-4-3.9 5.61-.43L10 2z" />
      </svg>
      Worth a look
    </span>
  );
}
