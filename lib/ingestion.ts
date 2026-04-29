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

// Rule-based classifier: zero-cost alternative to the LLM path. Uses keyword
// signals from the title + summary to decide if an RSS item is a product launch
// and to fill in plausible category/audience/maturity fields.
import { inferCategoryFromText } from './structured-sources';
import type { Category } from './types';

const LAUNCH_KEYWORDS = [
  'introducing',
  'launching',
  'launches',
  'launched',
  'now available',
  'general availability',
  'now in beta',
  'now in preview',
  'public beta',
  'public preview',
  'announcing',
  'available today',
  'released',
  'release',
  'unveils',
  'unveiled',
  'meet ',
  ' debut',
  ' debuts',
  'rolling out',
  'rolls out',
];

const SKIP_KEYWORDS = [
  'research paper',
  'we raised',
  'we are hiring',
  'careers at',
  'op-ed',
  'opinion:',
  'reflections',
  'lessons from',
  'how we built',
  'partnership with',
  'safety blueprint',
  'system card',
  'fellowship',
  'bug bounty',
  'community safety',
  'principles',
  'fundraising',
  'series a',
  'series b',
  'series c',
  'tco',
  'foundation update',
  'department of war',
  'fedramp',
  'acquires',
  'acquisition',
];

const STRONG_LAUNCH_PATTERNS: RegExp[] = [
  /^introducing\s+/i,
  /^announcing\s+/i,
  /^meet\s+/i,
  /^now available\b/i,
  /\b(v|version)\s*\d+(\.\d+)?\b/i, // v3.5, version 2
];

const AUDIENCE_FROM_CATEGORY: Record<Category, string[]> = {
  chatbot: ['Anyone', 'Researchers'],
  image: ['Designers', 'Content Creators', 'Marketers'],
  video: ['Filmmakers', 'Content Creators'],
  audio: ['Content Creators', 'Musicians'],
  coding: ['Developers'],
  writing: ['Writers', 'Students'],
  productivity: ['Small Business', 'Anyone'],
  design: ['Designers'],
  research: ['Researchers', 'Students'],
  agents: ['Developers', 'Small Business'],
  other: ['Anyone'],
};

const CATEGORY_LOGOS: Record<Category, string> = {
  chatbot: '💬',
  image: '🖼️',
  video: '🎬',
  audio: '🎙️',
  coding: '⌨️',
  writing: '✍️',
  productivity: '📋',
  design: '🎨',
  research: '🔎',
  agents: '🤖',
  other: '✨',
};

function pickName(title: string): string {
  // Strip leading verbs, take everything before a colon if short, else trim.
  let n = title.replace(/^(introducing|announcing|launching|meet|presenting):?\s+/i, '').trim();
  if (n.length > 60 && n.includes(':')) n = n.split(':')[0].trim();
  if (n.length > 60 && n.includes('—')) n = n.split('—')[0].trim();
  if (n.length > 60 && n.includes('-')) n = n.split('-')[0].trim();
  return n.slice(0, 60);
}

function inferPricing(text: string): 'free' | 'freemium' | 'paid' {
  const t = text.toLowerCase();
  if (/\b(open[- ]source|open[- ]weight|free to use|mit license|apache 2)\b/.test(t)) return 'free';
  if (/\b(enterprise|paid plan|subscription required|pricing starts at)\b/.test(t)) return 'paid';
  return 'freemium';
}

function inferMaturity(text: string): 'beta' | 'stable' | 'established' {
  const t = text.toLowerCase();
  if (/\b(beta|preview|early access|alpha)\b/.test(t)) return 'beta';
  if (/\b(v\d|version \d|stable release|2\.0|3\.0|4\.0|5\.0)\b/.test(t)) return 'established';
  return 'stable';
}

export function classifyMock(item: FeedItem):
  | { isLaunch: true; product: Product }
  | { isLaunch: false; reason: string } {
  const title = item.title.toLowerCase();
  const summary = (item.contentSnippet || '').toLowerCase();
  const combined = `${title} ${summary}`;

  if (SKIP_KEYWORDS.some((k) => combined.includes(k))) {
    return { isLaunch: false, reason: 'skip-keyword' };
  }

  const hasStrongPattern = STRONG_LAUNCH_PATTERNS.some((re) => re.test(item.title));
  const hasLaunchKeyword = LAUNCH_KEYWORDS.some((k) => combined.includes(k));
  if (!hasStrongPattern && !hasLaunchKeyword) {
    return { isLaunch: false, reason: 'no-launch-signal' };
  }

  const name = pickName(item.title);
  const text = `${item.title} ${item.contentSnippet || ''}`;
  const category = inferCategoryFromText(text);
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

  return {
    isLaunch: true,
    product: {
      id: slug || `rule-${Date.now()}`,
      name,
      company: item.defaultCompany || item.feedName,
      logo: CATEGORY_LOGOS[category],
      tagline: (item.contentSnippet || item.title).slice(0, 80),
      description: (item.contentSnippet || item.title).slice(0, 280),
      category,
      goodFor: AUDIENCE_FROM_CATEGORY[category],
      pricing: inferPricing(text),
      status: 'launched',
      releaseDate: item.isoDate ? item.isoDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
      maturity: inferMaturity(text),
      shouldICare: hasStrongPattern,
      url: item.link,
    },
  };
}

