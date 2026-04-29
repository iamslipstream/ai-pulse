// One-time backfill: pulls historical products from Wikidata for major AI companies.
// Run with `npm run backfill`. Safe to re-run — it dedupes against existing entries.

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

try {
  process.loadEnvFile(resolve(__dirname, '..', '.env.local'));
} catch {}

import type { Product } from '../lib/types';
import { fetchHuggingFace, fetchWikidata } from '../lib/structured-sources';

const ROOT = resolve(__dirname, '..');
const PRODUCTS_PATH = resolve(ROOT, 'app/data/products.json');

async function readJson<T>(path: string, fallback: T): Promise<T> {
  if (!existsSync(path)) return fallback;
  const raw = await readFile(path, 'utf8');
  if (!raw.trim()) return fallback;
  return JSON.parse(raw) as T;
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, JSON.stringify(value, null, 2) + '\n', 'utf8');
}

async function main() {
  console.log(`\n[backfill] starting one-time historical pull\n`);

  const products = await readJson<Product[]>(PRODUCTS_PATH, []);
  const productUrls = new Set(products.map((p) => p.url).filter(Boolean) as string[]);
  const productNames = new Set(products.map((p) => p.name.toLowerCase()));
  const productIds = new Set(products.map((p) => p.id));

  console.log(`[backfill] starting state: ${products.length} products\n`);

  console.log('[backfill] · Wikidata SPARQL (this can be slow)…');
  const wd = await fetchWikidata();
  console.log(`           ${wd.length} candidates from Wikidata\n`);

  console.log('[backfill] · Hugging Face (deeper history)…');
  const hf = await fetchHuggingFace(15); // 15 per author for history
  console.log(`           ${hf.length} candidates from Hugging Face\n`);

  const candidates = [...wd, ...hf];
  let added = 0;
  let dupes = 0;

  for (const p of candidates) {
    // Dedupe by URL or by lowercase name
    if (p.url && productUrls.has(p.url)) {
      dupes++;
      continue;
    }
    if (productNames.has(p.name.toLowerCase())) {
      dupes++;
      continue;
    }

    let id = p.id;
    let n = 1;
    while (productIds.has(id)) {
      n += 1;
      id = `${p.id}-${n}`;
    }
    productIds.add(id);

    const product = { ...p, id };
    products.push(product);
    productNames.add(product.name.toLowerCase());
    if (product.url) productUrls.add(product.url);
    added++;
  }

  await writeJson(PRODUCTS_PATH, products);

  console.log(`[backfill] done — added: ${added}, deduped: ${dupes}`);
  console.log(`[backfill] products total: ${products.length}\n`);
}

main().catch((e) => {
  console.error('[backfill] fatal:', e);
  process.exit(1);
});
