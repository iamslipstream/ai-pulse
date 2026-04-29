import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

try {
  process.loadEnvFile(resolve(__dirname, '..', '.env.local'));
} catch {}

import {
  classifyMock,
  classifyWithLLM,
  dedupe,
  fetchAllFeeds,
} from '../lib/ingestion';
import type { Product } from '../lib/types';
import { activeProvider } from '../lib/llm';
import { fetchAllStructured } from '../lib/structured-sources';

const ROOT = resolve(__dirname, '..');
const PRODUCTS_PATH = resolve(ROOT, 'app/data/products.json');
const SEEN_PATH = resolve(ROOT, 'app/data/seen.json');

const args = new Set(process.argv.slice(2));
const FORCE_RULE = args.has('--rule') || args.has('--mock');
const SKIP_RSS = args.has('--no-rss');
const SKIP_STRUCTURED = args.has('--no-structured');

function hasLLMKey() {
  return !!(process.env.ANTHROPIC_API_KEY || process.env.XAI_API_KEY || process.env.OPENAI_API_KEY);
}

async function readJson<T>(path: string, fallback: T): Promise<T> {
  if (!existsSync(path)) return fallback;
  const raw = await readFile(path, 'utf8');
  if (!raw.trim()) return fallback;
  return JSON.parse(raw) as T;
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, JSON.stringify(value, null, 2) + '\n', 'utf8');
}

function makeIdResolver(existingIds: Set<string>) {
  return (desired: string): string => {
    let id = desired;
    let n = 1;
    while (existingIds.has(id)) {
      n += 1;
      id = `${desired}-${n}`;
    }
    existingIds.add(id);
    return id;
  };
}

async function main() {
  const useLLM = !FORCE_RULE && hasLLMKey();
  if (useLLM) {
    try {
      const { provider, model } = activeProvider();
      console.log(`\n[ingest] LLM mode · provider: ${provider} · model: ${model}\n`);
    } catch (e) {
      console.error('[ingest] LLM config error, falling back to rule-based:', e instanceof Error ? e.message : e);
    }
  } else {
    console.log(`\n[ingest] rule-based mode (no LLM, no cost)\n`);
  }

  const [products, seenList] = await Promise.all([
    readJson<Product[]>(PRODUCTS_PATH, []),
    readJson<string[]>(SEEN_PATH, []),
  ]);

  const seenUrls = new Set(seenList);
  const productUrls = new Set(products.map((p) => p.url).filter(Boolean) as string[]);
  const productIds = new Set(products.map((p) => p.id));
  const resolveId = makeIdResolver(productIds);

  console.log(`[ingest] state: ${products.length} products, ${seenUrls.size} seen URLs\n`);

  let addedCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  // ── Structured sources (HF, GitHub, Product Hunt) — no classifier needed ──
  if (!SKIP_STRUCTURED) {
    console.log('[ingest] structured sources:');
    const structured = await fetchAllStructured();
    console.log(`  total: ${structured.length}\n`);

    for (const p of structured) {
      if (productUrls.has(p.url || '')) continue;
      if (seenUrls.has(p.url || '')) continue;
      const id = resolveId(p.id);
      const product = { ...p, id };
      products.push(product);
      if (product.url) productUrls.add(product.url);
      addedCount++;
    }
  }

  // ── RSS sources — need a classifier ─────────────────────────────────────
  if (!SKIP_RSS) {
    console.log('\n[ingest] RSS feeds:');
    const { items, errors } = await fetchAllFeeds();
    console.log(`  fetched ${items.length} items`);
    if (errors.length) {
      console.log(`  feed errors:`);
      for (const e of errors) console.log(`    · ${e.source}: ${e.error}`);
    }

    const fresh = dedupe(items, seenUrls, new Set(), productUrls);
    console.log(`  ${fresh.length} candidates after dedupe\n`);

    for (const item of fresh) {
      try {
        const result = useLLM ? await classifyWithLLM(item) : classifyMock(item);
        if (result.isLaunch) {
          const id = resolveId(result.product.id);
          const product = { ...result.product, id };
          products.push(product);
          if (product.url) productUrls.add(product.url);
          addedCount++;
          console.log(`  + ${product.name} (${item.feedName})`);
        } else {
          skippedCount++;
        }
        seenUrls.add(item.link);
      } catch (e) {
        errorCount++;
        console.log(`  ! "${item.title.slice(0, 50)}": ${e instanceof Error ? e.message : e}`);
      }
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
