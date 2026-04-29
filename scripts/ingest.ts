import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  classifyMock,
  classifyWithLLM,
  dedupe,
  fetchAllFeeds,
} from '../lib/ingestion';
import type { Product } from '../lib/types';
import { activeProvider } from '../lib/llm';

const ROOT = resolve(__dirname, '..');
const PRODUCTS_PATH = resolve(ROOT, 'app/data/products.json');
const SEEN_PATH = resolve(ROOT, 'app/data/seen.json');

const args = new Set(process.argv.slice(2));
const MOCK = args.has('--mock');
const LIMIT = (() => {
  const a = process.argv.find((a) => a.startsWith('--limit='));
  return a ? Number(a.split('=')[1]) : Infinity;
})();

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
  if (MOCK) {
    console.log(`\n[ingest] starting in MOCK mode (no API calls)\n`);
  } else {
    try {
      const { provider, model } = activeProvider();
      console.log(`\n[ingest] starting in LLM mode · provider: ${provider} · model: ${model}\n`);
    } catch (e) {
      console.error('[ingest] config error:', e instanceof Error ? e.message : e);
      process.exit(1);
    }
  }

  const [products, seenList] = await Promise.all([
    readJson<Product[]>(PRODUCTS_PATH, []),
    readJson<string[]>(SEEN_PATH, []),
  ]);

  const seenUrls = new Set(seenList);
  const productUrls = new Set(products.map((p) => p.url).filter(Boolean) as string[]);
  const productIds = new Set(products.map((p) => p.id));

  console.log(`[ingest] state: ${products.length} products, ${seenUrls.size} seen URLs`);

  const { items, errors } = await fetchAllFeeds();
  console.log(`[ingest] fetched ${items.length} items`);
  if (errors.length) {
    console.log(`[ingest] feed errors:`);
    for (const e of errors) console.log(`  · ${e.source}: ${e.error}`);
  }

  const fresh = dedupe(items, seenUrls, new Set(), productUrls).slice(0, LIMIT);
  console.log(`[ingest] ${fresh.length} new candidates after dedupe\n`);

  let addedCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  for (const item of fresh) {
    try {
      const result = MOCK ? classifyMock(item) : await classifyWithLLM(item);
      if (result.isLaunch) {
        // Resolve id collisions in case the LLM picks a slug already in use.
        let id = result.product.id;
        let n = 1;
        while (productIds.has(id)) {
          n += 1;
          id = `${result.product.id}-${n}`;
        }
        const product = { ...result.product, id };
        products.push(product);
        productIds.add(id);
        if (product.url) productUrls.add(product.url);
        addedCount++;
        console.log(`  + added: ${product.name} (${item.feedName})`);
      } else {
        skippedCount++;
      }
      seenUrls.add(item.link);
    } catch (e) {
      errorCount++;
      console.log(`  ! error on "${item.title.slice(0, 60)}": ${e instanceof Error ? e.message : e}`);
    }
  }

  await Promise.all([writeJson(PRODUCTS_PATH, products), writeJson(SEEN_PATH, [...seenUrls])]);

  console.log(`\n[ingest] done — added: ${addedCount}, skipped: ${skippedCount}, errors: ${errorCount}`);
  console.log(`[ingest] products total: ${products.length}\n`);
}

main().catch((e) => {
  console.error('[ingest] fatal:', e);
  process.exit(1);
});
