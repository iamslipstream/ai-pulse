import type { Product } from './types';

export type CompanyMeta = {
  name: string;
  logo: string;
  blurb: string;
  url?: string;
};

export const COMPANY_META: Record<string, CompanyMeta> = {
  OpenAI: {
    name: 'OpenAI',
    logo: '🟢',
    blurb:
      'Maker of ChatGPT, DALL-E, and Sora. The company that brought conversational AI to a mainstream audience.',
    url: 'https://openai.com',
  },
  Anthropic: {
    name: 'Anthropic',
    logo: '🟧',
    blurb: 'Maker of Claude. Focused on AI safety, careful reasoning, and writing quality.',
    url: 'https://anthropic.com',
  },
  Google: {
    name: 'Google',
    logo: '🔷',
    blurb:
      'Gemini, NotebookLM, and DeepMind research, plus AI baked into Search, Gmail, Docs, and Android.',
    url: 'https://ai.google',
  },
  Meta: {
    name: 'Meta',
    logo: '🟦',
    blurb:
      'Open-source Llama models plus AI features inside Instagram, WhatsApp, and Facebook.',
    url: 'https://ai.meta.com',
  },
  Microsoft: {
    name: 'Microsoft',
    logo: '🟦',
    blurb:
      'AI built into Windows, Office, and Azure. Major partner and investor in OpenAI.',
    url: 'https://microsoft.com/ai',
  },
  xAI: {
    name: 'xAI',
    logo: '✖️',
    blurb: "Elon Musk's AI lab. Maker of Grok, integrated into X (formerly Twitter).",
    url: 'https://x.ai',
  },
  Mistral: {
    name: 'Mistral',
    logo: '🇪🇺',
    blurb: 'European AI lab known for fast, open-weight models and strong multilingual support.',
    url: 'https://mistral.ai',
  },
  Adobe: {
    name: 'Adobe',
    logo: '🅰️',
    blurb:
      'AI built into Photoshop, Illustrator, and Express — trained on licensed content.',
    url: 'https://adobe.com/ai',
  },
  Amazon: {
    name: 'Amazon',
    logo: '📦',
    blurb: 'AWS AI services and the Q assistant for cloud developers.',
    url: 'https://aws.amazon.com/ai',
  },
  Apple: {
    name: 'Apple',
    logo: '🍎',
    blurb: 'On-device AI for iPhone, iPad, and Mac. Privacy-first by design.',
    url: 'https://apple.com/apple-intelligence',
  },
  Perplexity: {
    name: 'Perplexity',
    logo: '🔎',
    blurb: 'An answer engine that shows its sources, plus an agentic browser called Comet.',
    url: 'https://perplexity.ai',
  },
};

export const FEATURED_COMPANIES = [
  'OpenAI',
  'Anthropic',
  'Google',
  'Meta',
  'Microsoft',
  'xAI',
  'Mistral',
  'Apple',
  'Adobe',
  'Amazon',
  'Perplexity',
];

export function companySlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getCompanyMeta(name: string): CompanyMeta {
  return (
    COMPANY_META[name] || {
      name,
      logo: name.charAt(0).toUpperCase(),
      blurb: '',
    }
  );
}

export function groupByCompany(products: Product[]): Map<string, Product[]> {
  const map = new Map<string, Product[]>();
  for (const p of products) {
    const list = map.get(p.company) || [];
    list.push(p);
    map.set(p.company, list);
  }
  return map;
}

export function latestReleaseFor(products: Product[]): Product | undefined {
  return [...products]
    .filter((p) => p.status === 'launched' && p.releaseDate)
    .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))[0];
}

export function sortedCompanies(products: Product[]): string[] {
  const all = Array.from(groupByCompany(products).keys());
  const featured = FEATURED_COMPANIES.filter((c) => all.includes(c));
  const rest = all.filter((c) => !FEATURED_COMPANIES.includes(c)).sort();
  return [...featured, ...rest];
}
