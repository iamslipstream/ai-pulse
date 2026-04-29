import type { Metadata } from 'next';
import './globals.css';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: "AI Pulse — What's new in AI, made simple",
  description:
    'Track AI products, services, and tools. Past releases, fresh launches, and what’s coming next — in plain English.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="mx-auto max-w-6xl px-5 pb-24 pt-6 sm:px-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-5 pb-10 pt-6 text-xs text-stone-500 sm:px-8">
          AI Pulse — a calm view of a noisy field. Sample data; edit{' '}
          <code className="rounded bg-stone-100 px-1 py-0.5 text-[11px]">app/data/products.json</code> to curate.
        </footer>
      </body>
    </html>
  );
}
