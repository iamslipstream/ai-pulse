// Structured sources return ready-to-use Product entries — no LLM classification needed.
// Each adapter is best-effort: errors per-source are logged and skipped, never fatal.

import type { Category, Pricing, Product } from './types';

// ────────────────────────────────────────────────────────────────────────────
// Hugging Face — open-weight model releases from major labs
// ────────────────────────────────────────────────────────────────────────────

type HFAuthor = { id: string; company: string; logo: string };

const HF_AUTHORS: HFAuthor[] = [
  { id: 'meta-llama', company: 'Meta', logo: '🦙' },
  { id: 'mistralai', company: 'Mistral', logo: '🇪🇺' },
  { id: 'google', company: 'Google', logo: '🔷' },
  { id: 'microsoft', company: 'Microsoft', logo: '🟦' },
  { id: 'stabilityai', company: 'Stability AI', logo: '🌊' },
  { id: 'nvidia', company: 'NVIDIA', logo: '💚' },
  { id: 'deepseek-ai', company: 'DeepSeek', logo: '🐋' },
  { id: 'Qwen', company: 'Alibaba (Qwen)', logo: '🌐' },
  { id: 'openai-community', company: 'OpenAI', logo: '🟢' },
  { id: 'ibm-granite', company: 'IBM', logo: '🔷' },
  { id: '01-ai', company: '01.AI (Yi)', logo: '0️⃣' },
  { id: 'tiiuae', company: 'TII (Falcon)', logo: '🦅' },
];

const PIPELINE_TO_CATEGORY: Record<string, Category> = {
  'text-generation': 'chatbot',
  'text2text-generation': 'chatbot',
  conversational: 'chatbot',
  'text-to-image': 'image',
  'image-to-image': 'image',
  'text-to-video': 'video',
  'image-to-video': 'video',
  'text-to-speech': 'audio',
  'automatic-speech-recognition': 'audio',
  'image-classification': 'image',
  'object-detection': 'image',
  'image-segmentation': 'image',
};

const PIPELINE_TO_AUDIENCE: Record<string, string[]> = {
  'text-generation': ['Developers', 'Researchers'],
  'text-to-image': ['Designers', 'Content Creators', 'Developers'],
  'text-to-video': ['Filmmakers', 'Content Creators'],
  'text-to-speech': ['Content Creators', 'Developers'],
  'automatic-speech-recognition': ['Developers'],
};

type HFModel = {
  id: string;
  modelId?: string;
  lastModified?: string;
  createdAt?: string;
  downloads?: number;
  likes?: number;
  pipeline_tag?: string;
  tags?: string[];
};

export async function fetchHuggingFace(perAuthorLimit = 5): Promise<Product[]> {
  const products: Product[] = [];

  for (const author of HF_AUTHORS) {
    try {
      const url = `https://huggingface.co/api/models?author=${encodeURIComponent(
        author.id
      )}&sort=lastModified&direction=-1&limit=${perAuthorLimit * 4}`;
      const resp = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!resp.ok) {
        console.log(`  ! HF ${author.id}: HTTP ${resp.status}`);
        continue;
      }
      const models = (await resp.json()) as HFModel[];

      // Filter to popular-enough models, skip experimental forks/quants.
      const filtered = models
        .filter((m) => (m.downloads || 0) > 1000 || (m.likes || 0) > 50)
        .filter((m) => !/-(GGUF|GPTQ|AWQ|exl2|FP8)/i.test(m.id))
        .slice(0, perAuthorLimit);

      for (const m of filtered) {
        const modelName = m.id.split('/')[1] || m.id;
        const category = PIPELINE_TO_CATEGORY[m.pipeline_tag || ''] || 'other';
        const goodFor = PIPELINE_TO_AUDIENCE[m.pipeline_tag || ''] || ['Developers', 'Researchers'];
        const date = (m.createdAt || m.lastModified || '').slice(0, 10);

        products.push({
          id: `hf-${m.id.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`,
          name: modelName,
          company: author.company,
          logo: author.logo,
          tagline: `Open-weight ${m.pipeline_tag?.replace(/-/g, ' ') || 'AI'} model from ${author.company}`,
          description: `${author.company}'s open model on Hugging Face. ${(
            m.downloads || 0
          ).toLocaleString()} downloads, ${(m.likes || 0).toLocaleString()} likes.`,
          category,
          goodFor,
          pricing: 'free',
          status: 'launched',
          releaseDate: date || new Date().toISOString().slice(0, 10),
          maturity: 'stable',
          shouldICare: (m.downloads || 0) > 100_000 || (m.likes || 0) > 500,
          url: `https://huggingface.co/${m.id}`,
        });
      }
    } catch (e) {
      console.log(`  ! HF ${author.id}: ${e instanceof Error ? e.message : e}`);
    }
  }

  return products;
}

// ────────────────────────────────────────────────────────────────────────────
// GitHub Releases — open-source AI tools
// ────────────────────────────────────────────────────────────────────────────

type GHRepo = {
  repo: string;
  company: string;
  logo: string;
  category: Category;
  goodFor: string[];
  blurb: string;
};

const GH_REPOS: GHRepo[] = [
  { repo: 'ollama/ollama', company: 'Ollama', logo: '🦙', category: 'productivity', goodFor: ['Developers', 'Researchers'], blurb: 'Run open-source LLMs locally on your machine.' },
  { repo: 'comfyanonymous/ComfyUI', company: 'ComfyUI', logo: '🎨', category: 'image', goodFor: ['Designers', 'Content Creators'], blurb: 'Node-based UI for Stable Diffusion image generation.' },
  { repo: 'All-Hands-AI/OpenHands', company: 'All Hands AI', logo: '✋', category: 'agents', goodFor: ['Developers'], blurb: 'Open-source autonomous coding agent.' },
  { repo: 'huggingface/transformers', company: 'Hugging Face', logo: '🤗', category: 'coding', goodFor: ['Developers', 'Researchers'], blurb: 'The standard library for working with transformer models.' },
  { repo: 'langchain-ai/langchain', company: 'LangChain', logo: '🦜', category: 'coding', goodFor: ['Developers'], blurb: 'Framework for building apps with large language models.' },
  { repo: 'microsoft/autogen', company: 'Microsoft', logo: '🟦', category: 'agents', goodFor: ['Developers'], blurb: 'Build multi-agent AI systems with conversation between agents.' },
  { repo: 'BerriAI/litellm', company: 'LiteLLM', logo: '🔌', category: 'coding', goodFor: ['Developers'], blurb: 'Call 100+ LLMs through one OpenAI-compatible API.' },
  { repo: 'continuedev/continue', company: 'Continue', logo: '➡️', category: 'coding', goodFor: ['Developers'], blurb: 'Open-source AI code assistant for VS Code and JetBrains.' },
  { repo: 'vllm-project/vllm', company: 'vLLM', logo: '⚡', category: 'coding', goodFor: ['Developers'], blurb: 'High-throughput inference engine for serving LLMs.' },
  { repo: 'ggml-org/llama.cpp', company: 'ggml', logo: '🐑', category: 'coding', goodFor: ['Developers'], blurb: 'Run Llama-family models in pure C/C++ on consumer hardware.' },
  { repo: 'Mintplex-Labs/anything-llm', company: 'AnythingLLM', logo: '📦', category: 'productivity', goodFor: ['Anyone', 'Small Business'], blurb: 'All-in-one AI app to chat with your documents.' },
  { repo: 'AUTOMATIC1111/stable-diffusion-webui', company: 'AUTOMATIC1111', logo: '🖼️', category: 'image', goodFor: ['Designers', 'Content Creators'], blurb: 'Browser-based UI for Stable Diffusion. The classic SD frontend.' },
  { repo: 'open-webui/open-webui', company: 'Open WebUI', logo: '🌐', category: 'productivity', goodFor: ['Anyone', 'Developers'], blurb: 'Self-hosted ChatGPT-style UI for local and remote LLMs.' },
  { repo: 'lobehub/lobe-chat', company: 'LobeChat', logo: '🍃', category: 'productivity', goodFor: ['Anyone'], blurb: 'Open-source chat UI with plugins, vision, voice.' },
  { repo: 'danny-avila/LibreChat', company: 'LibreChat', logo: '💬', category: 'productivity', goodFor: ['Anyone'], blurb: 'Open-source ChatGPT clone supporting multiple AI providers.' },
];

type GHRelease = {
  tag_name?: string;
  name?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
};

export async function fetchGitHubReleases(): Promise<Product[]> {
  const products: Product[] = [];
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  for (const r of GH_REPOS) {
    try {
      const resp = await fetch(`https://api.github.com/repos/${r.repo}/releases?per_page=5`, {
        headers,
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) {
        console.log(`  ! GH ${r.repo}: HTTP ${resp.status}`);
        continue;
      }
      const releases = (await resp.json()) as GHRelease[];
      const latest = releases.find((rel) => !rel.draft && !rel.prerelease);
      if (!latest) continue;

      const repoName = r.repo.split('/')[1];
      const releaseLabel = latest.name || latest.tag_name || repoName;

      products.push({
        id: `gh-${r.repo.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`,
        name: repoName,
        company: r.company,
        logo: r.logo,
        tagline: r.blurb,
        description: `${r.blurb} Latest release: ${releaseLabel}.`,
        category: r.category,
        goodFor: r.goodFor,
        pricing: 'free',
        status: 'launched',
        releaseDate: (latest.published_at || new Date().toISOString()).slice(0, 10),
        maturity: 'stable',
        shouldICare: true,
        url: `https://github.com/${r.repo}`,
      });
    } catch (e) {
      console.log(`  ! GH ${r.repo}: ${e instanceof Error ? e.message : e}`);
    }
  }

  return products;
}

// ────────────────────────────────────────────────────────────────────────────
// Wikidata — historical product backfill via SPARQL
// ────────────────────────────────────────────────────────────────────────────

type WDCompany = { qid: string; company: string; logo: string };

const WD_COMPANIES: WDCompany[] = [
  { qid: 'Q21708200', company: 'OpenAI', logo: '🟢' },
  { qid: 'Q108131384', company: 'Anthropic', logo: '🟧' },
  { qid: 'Q15733006', company: 'Google', logo: '🔷' }, // DeepMind, mapped to Google
  { qid: 'Q9366', company: 'Google', logo: '🔷' }, // Google itself
  { qid: 'Q380', company: 'Meta', logo: '🟦' },
  { qid: 'Q2283', company: 'Microsoft', logo: '🟦' },
  { qid: 'Q117284403', company: 'Mistral', logo: '🇪🇺' },
  { qid: 'Q124190018', company: 'xAI', logo: '✖️' },
  { qid: 'Q108455103', company: 'Hugging Face', logo: '🤗' },
  { qid: 'Q117284553', company: 'Stability AI', logo: '🌊' },
  { qid: 'Q108127770', company: 'Cohere', logo: '🟣' },
  { qid: 'Q312', company: 'Apple', logo: '🍎' },
  { qid: 'Q183373', company: 'Adobe', logo: '🅰️' },
  { qid: 'Q3884', company: 'Amazon', logo: '📦' },
  { qid: 'Q23681', company: 'NVIDIA', logo: '💚' },
  { qid: 'Q60296', company: 'IBM', logo: '🔷' },
];

type WDBinding = {
  item: { value: string };
  itemLabel?: { value: string };
  inception?: { value: string };
  website?: { value: string };
  description?: { value: string };
};

export async function fetchWikidata(): Promise<Product[]> {
  const products: Product[] = [];
  const seenLabels = new Set<string>();

  for (const c of WD_COMPANIES) {
    const sparql = `
      SELECT DISTINCT ?item ?itemLabel ?inception ?website ?description WHERE {
        { ?item wdt:P178 wd:${c.qid} } UNION { ?item wdt:P176 wd:${c.qid} }
        OPTIONAL { ?item wdt:P571 ?inception. }
        OPTIONAL { ?item wdt:P856 ?website. }
        OPTIONAL { ?item schema:description ?description. FILTER (lang(?description) = "en") }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      }
      LIMIT 60
    `;
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`;

    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent': 'AI-Pulse/0.1 (https://github.com/iamslipstream/ai-pulse)',
          Accept: 'application/sparql-results+json',
        },
        signal: AbortSignal.timeout(30000),
      });
      if (!resp.ok) {
        console.log(`  ! WD ${c.company}: HTTP ${resp.status}`);
        continue;
      }
      const data = (await resp.json()) as { results: { bindings: WDBinding[] } };

      for (const row of data.results.bindings) {
        const name = row.itemLabel?.value;
        if (!name || /^Q\d+$/.test(name)) continue; // skip rows with no English label
        if (name.length > 80) continue; // skip awkwardly long ones

        // Dedupe across companies (DeepMind + Google overlap, etc.)
        const key = name.toLowerCase();
        if (seenLabels.has(key)) continue;
        seenLabels.add(key);

        const date = row.inception?.value?.slice(0, 10);
        if (date && date < '2018-01-01') continue;

        const desc = row.description?.value || `${name}, a product from ${c.company}.`;
        const tagline = desc.slice(0, 80);

        products.push({
          id: `wd-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
          name,
          company: c.company,
          logo: c.logo,
          tagline,
          description: desc,
          category: inferCategoryFromText(`${name} ${desc}`),
          goodFor: ['Anyone'],
          pricing: 'freemium',
          status: 'launched',
          releaseDate: date || '2020-01-01',
          maturity: 'established',
          shouldICare: false,
          url: row.website?.value || row.item.value,
        });
      }
    } catch (e) {
      console.log(`  ! WD ${c.company}: ${e instanceof Error ? e.message : e}`);
    }
  }

  return products;
}

// ────────────────────────────────────────────────────────────────────────────
// Product Hunt — long-tail launches (requires PRODUCTHUNT_TOKEN)
// ────────────────────────────────────────────────────────────────────────────

type PHEdge = {
  node: {
    id: string;
    name: string;
    tagline: string;
    description: string;
    url: string;
    createdAt: string;
    topics?: { edges: { node: { name: string } }[] };
  };
};

export async function fetchProductHunt(): Promise<Product[]> {
  const token = process.env.PRODUCTHUNT_TOKEN;
  if (!token) {
    console.log('  · Product Hunt: skipped (no PRODUCTHUNT_TOKEN)');
    return [];
  }

  const query = `
    query {
      posts(first: 30, topic: "artificial-intelligence", order: NEWEST) {
        edges {
          node {
            id name tagline description url createdAt
            topics(first: 5) { edges { node { name } } }
          }
        }
      }
    }
  `;

  try {
    const resp = await fetch('https://api.producthunt.com/v2/api/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(20000),
    });
    if (!resp.ok) {
      console.log(`  ! Product Hunt: HTTP ${resp.status}`);
      return [];
    }
    const data = (await resp.json()) as { data?: { posts?: { edges?: PHEdge[] } } };
    const edges = data.data?.posts?.edges || [];

    return edges.map(({ node: n }) => {
      const text = `${n.name} ${n.tagline} ${n.description}`;
      return {
        id: `ph-${n.id}`,
        name: n.name,
        company: n.name, // PH doesn't expose maker company cleanly via this query
        logo: '🚀',
        tagline: n.tagline.slice(0, 80),
        description: n.description?.slice(0, 280) || n.tagline,
        category: inferCategoryFromText(text),
        goodFor: ['Anyone'],
        pricing: 'freemium' as Pricing,
        status: 'launched' as const,
        releaseDate: n.createdAt.slice(0, 10),
        maturity: 'beta' as const,
        shouldICare: false,
        url: n.url,
      };
    });
  } catch (e) {
    console.log(`  ! Product Hunt: ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

export function inferCategoryFromText(text: string): Category {
  const t = text.toLowerCase();
  if (/(image|picture|photo|illustration|art generat|stable diffusion|sdxl|flux)/.test(t)) return 'image';
  if (/(video|film|movie|veo|sora|runway)/.test(t)) return 'video';
  if (/(voice|speech|audio|sound|music|song|tts|whisper)/.test(t)) return 'audio';
  if (/(code|coding|developer|programming|ide|editor|debug)/.test(t)) return 'coding';
  if (/(write|writing|essay|blog|content gen|copywriting)/.test(t)) return 'writing';
  if (/(design|figma|ui\b|ux\b|prototype)/.test(t)) return 'design';
  if (/(research|search|knowledge|study|paper)/.test(t)) return 'research';
  if (/(agent|autonomous|task|automation)/.test(t)) return 'agents';
  if (/(chat|assistant|conversational|gpt|claude|gemini|llm|language model)/.test(t)) return 'chatbot';
  if (/(productiv|workflow|workspace|notion|office|email|calendar)/.test(t)) return 'productivity';
  return 'other';
}

export async function fetchAllStructured(): Promise<Product[]> {
  console.log('  · Fetching Hugging Face models…');
  const hf = await fetchHuggingFace();
  console.log(`    ${hf.length} from Hugging Face`);

  console.log('  · Fetching GitHub releases…');
  const gh = await fetchGitHubReleases();
  console.log(`    ${gh.length} from GitHub`);

  console.log('  · Fetching Product Hunt…');
  const ph = await fetchProductHunt();
  console.log(`    ${ph.length} from Product Hunt`);

  return [...hf, ...gh, ...ph];
}
