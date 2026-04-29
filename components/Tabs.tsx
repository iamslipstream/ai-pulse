'use client';

export type TabKey = 'launched' | 'library' | 'upcoming';

const TABS: { key: TabKey; label: string; sublabel: string }[] = [
  { key: 'launched', label: 'Just Launched', sublabel: 'Fresh this week' },
  { key: 'library', label: 'Library', sublabel: 'Everything ever shipped' },
  { key: 'upcoming', label: 'Coming Soon', sublabel: 'In the pipeline' },
];

export default function Tabs({
  active,
  onChange,
  counts,
}: {
  active: TabKey;
  onChange: (key: TabKey) => void;
  counts: Record<TabKey, number>;
}) {
  return (
    <div role="tablist" className="grid grid-cols-3 gap-2 rounded-2xl border bg-white p-1.5">
      {TABS.map((t) => {
        const isActive = active === t.key;
        return (
          <button
            key={t.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.key)}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-2.5 text-center transition ${
              isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            <span className="text-[13.5px] font-semibold tracking-tight">
              {t.label}
              <span
                className={`ml-1.5 inline-block rounded-full px-1.5 py-0 text-[10.5px] font-medium ${
                  isActive ? 'bg-white/15 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                {counts[t.key]}
              </span>
            </span>
            <span className={`text-[11.5px] ${isActive ? 'text-white/65' : 'text-stone-500'}`}>
              {t.sublabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
