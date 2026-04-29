import Parser from 'rss-parser';
import type { Product } from './types';
import { MAX_AGE_DAYS, SOURCES, type Source } from './sources';
import { callLLM } from './llm';

export type FeedItem = {
  feedName: string;
  defaultCompany?: string;
  title: string;
  link: string;
  isoDate?: string;
  contentSnippet?: string;
};

const parser = new Parser({ timeout: 15000 });

function dayDiff(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
}

export async function fetchAllFeeds(sources: Source[] = SOURCES): Promise<{
  items: FeedItem[];
  errors: { source: string; error: string }[];
}> {
  const errors: { source: string; error: string }[] = [];
  const items: FeedItem[] = [];

  await Promise.all(
    sources
      .filter((s) => s.enabled !== false)
      .map(async (s) => {
        try {
          const feed = await parser.parseURL(s.url);
          for (const it of feed.items) {
            if (!it.link || !it.title) continue;
            if (it.isoDate && dayDiff(it.isoDate) > MAX_AGE_DAYS) continue;
            items.push({
              feedName: s.name,
              defaultCompany: s.defaultCompany,
              title: it.title,
              link: it.link,
              isoDate: it.isoDate,
              contentSnippet: it.contentSnippet?.slice(0, 800),
            });
          }
        } catch (e) {
          errors.push({ source: s.name, error: e instanceof Error ? e.message : String(e) });
        }
      })
  );

  return { items, errors };
}

export function dedupe(
  items: FeedItem[],
  seenUrls: Set<string>,
  pendingUrls: Set<string>,
  productUrls: Set<string>
): FeedItem[] {
  return items.filter(
    (i) => !seenUrls.has(i.link) && !pendingUrls.has(i.link) && !productUrls.has(i.link)
  );
}

const SYSTEM_PROMPT = `You are an AI-product launch classifier for a website that tracks new AI tools.

For each RSS feed item I send you, decide one of:

A) PRODUCT LAUNCH — a new product, app, service, or major-version release that end users (or developers, as appropriate) can actually start using. This includes new models that have a UI/API a user can call.

B) NOT A LAUNCH — research papers, hiring posts, opinion pieces, executive moves, partnerships announcements, podcasts, fundraising, internal tooling, conference recaps, minor updates, blog explainers.

When in doubt, prefer NOT A LAUNCH. We'd rather miss a few than flood the queue.

When it IS a launch, output a JSON object matching this schema EXACTLY (and nothing else — no prose, no markdown fences):

{
  "isLaunch": true,
  "product": {
    "id": "kebab-case-slug",
    "name": "Product Name",
    "company": "Company Name",
    "logo": "🎨",
    "tagline": "<= 80 chars, plain English, no marketing speak, no jargon",
    "description": "1–2 sentences in plain English explaining what it is and what users can do with it",
    "category": "chatbot" | "image" | "video" | "coding" | "audio" | "writing" | "productivity" | "design" | "research" | "agents" | "other",
    "goodFor": ["Anyone" | "Students" | "Writers" | "Researchers" | "Designers" | "Developers" | "Marketers" | "Small Business" | "Educators" | "Content Creators" | "Musicians" | "Filmmakers"],
    "pricing": "free" | "freemium" | "paid",
    "status": "launched",
    "releaseDate": "YYYY-MM-DD (use the feed item's published date)",
    "maturity": "beta" | "stable" | "established",
    "replaces": "what existing tool/workflow this replaces, or null if not applicable",
    "shouldICare": true | false,
    "url": "primary product URL"
  }
}

Rules for the fields:
- "logo": single emoji that visually represents the product
- "tagline": describe what users do, not what the tech is. "Make slides from a prompt" not "GPT-powered presentation builder"
- "goodFor": pick 1–4 audiences from the list. "Anyone" is allowed but only if it's truly broadly useful
- "shouldICare": TRUE only if this brings genuinely new capability or comes from a major lab. FALSE for yet-another-chatbot-wrapper, marginal feature additions, or repackaging.
- "replaces": a concrete tool or workflow people already know. Use null if nothing fits cleanly.
- "maturity": "beta" if explicitly beta/preview/early access; "stable" if generally available but new; "established" only for v2+ of a widely-used product.

When it's NOT a launch, output:
{ "isLaunch": false, "reason": "<short reason>" }

Output ONLY valid JSON. No prose. No code fences. No commentary.`;

export async function classifyWithLLM(item: FeedItem): Promise<
  | { isLaunch: true; product: Product }
  | { isLaunch: false; reason: string }
> {
  const userMsg = [
    `Feed: ${item.feedName}`,
    item.defaultCompany ? `Default company: ${item.defaultCompany}` : '',
    `Title: ${item.title}`,
    `URL: ${item.link}`,
    item.isoDate ? `Published: ${item.isoDate}` : '',
    item.contentSnippet ? `Description:\n${item.contentSnippet}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const text = await callLLM(SYSTEM_PROMPT, userMsg);
  return parseLLMJson(text);
}

function parseLLMJson(text: string): { isLaunch: true; product: Product } | { isLaunch: false; reason: string } {
  let cleaned = text.trim();
  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) cleaned = fence[1].trim();

  const parsed = JSON.parse(cleaned);
  if (parsed.isLaunch === false) {
    return { isLaunch: false, reason: String(parsed.reason || 'unknown') };
  }
  if (parsed.isLaunch === true && parsed.product) {
    return { isLaunch: true, product: parsed.product as Product };
  }
  throw new Error(`LLM returned unexpected JSON: ${cleaned.slice(0, 200)}`);
}

// Heuristic fallback for --mock mode (no API key needed). Catches obvious launches
// based on title keywords; useful for end-to-end testing without spending tokens.
const LAUNCH_KEYWORDS = [
  'introducing',
  'launching',
  'launches',
  'launched',
  'now available',
  'general availability',
  'announcing',
  'available today',
  'released',
  'release',
  'unveils',
  'meet ',
  ' new ',
  ' debut',
];

const SKIP_KEYWORDS = [
  'research',
  'paper',
  'hiring',
  'careers',
  'partnership',
  'we raised',
  'series ',
  'funding',
  'op-ed',
  'opinion',
  'reflections',
  'lessons',
];

export function classifyMock(item: FeedItem):
  | { isLaunch: true; product: Product }
  | { isLaunch: false; reason: string } {
  const title = item.title.toLowerCase();
  if (SKIP_KEYWORDS.some((k) => title.includes(k))) {
    return { isLaunch: false, reason: 'skip-keyword' };
  }
  if (!LAUNCH_KEYWORDS.some((k) => title.includes(k))) {
    return { isLaunch: false, reason: 'no-launch-keyword' };
  }

  const slug = item.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  return {
    isLaunch: true,
    product: {
      id: slug || `mock-${Date.now()}`,
      name: item.title.replace(/^(introducing|launching|announcing)\s+/i, '').slice(0, 60),
      company: item.defaultCompany || item.feedName,
      logo: '✨',
      tagline: item.contentSnippet?.slice(0, 80) || item.title.slice(0, 80),
      description: item.contentSnippet?.slice(0, 240) || item.title,
      category: 'other',
      goodFor: ['Anyone'],
      pricing: 'freemium',
      status: 'launched',
      releaseDate: item.isoDate ? item.isoDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
      maturity: 'stable',
      shouldICare: false,
      url: item.link,
    },
  };
}

