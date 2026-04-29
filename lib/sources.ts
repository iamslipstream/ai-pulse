export type Source = {
  name: string;
  url: string;
  defaultCompany?: string;
  enabled?: boolean;
};

// Verified working RSS/Atom feeds (HTTP 200 + valid XML at time of last check).
// If a feed URL stops working, the runner logs and continues — replace here.
export const SOURCES: Source[] = [
  // First-party AI lab blogs
  { name: 'OpenAI', url: 'https://openai.com/news/rss.xml', defaultCompany: 'OpenAI' },
  { name: 'Anthropic', url: 'https://www.anthropic.com/news/rss.xml', defaultCompany: 'Anthropic' },
  { name: 'Google AI Blog', url: 'https://blog.google/technology/ai/rss/', defaultCompany: 'Google' },
  { name: 'Google DeepMind', url: 'https://deepmind.google/blog/feed/basic/', defaultCompany: 'Google' },
  { name: 'Google Research', url: 'https://research.google/blog/rss', defaultCompany: 'Google' },
  { name: 'Meta AI', url: 'https://ai.meta.com/blog/rss/', defaultCompany: 'Meta' },
  { name: 'Microsoft AI', url: 'https://blogs.microsoft.com/ai/feed/', defaultCompany: 'Microsoft' },
  { name: 'Apple Newsroom', url: 'https://www.apple.com/newsroom/rss-feed.rss', defaultCompany: 'Apple' },
  { name: 'Apple Machine Learning', url: 'https://machinelearning.apple.com/rss.xml', defaultCompany: 'Apple' },
  { name: 'Mistral', url: 'https://mistral.ai/news/rss.xml', defaultCompany: 'Mistral' },
  { name: 'NVIDIA', url: 'https://blogs.nvidia.com/feed/', defaultCompany: 'NVIDIA' },
  { name: 'AWS Machine Learning', url: 'https://aws.amazon.com/blogs/machine-learning/feed/', defaultCompany: 'Amazon' },

  // Open-source / model hubs
  { name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml' },
  { name: 'Replicate', url: 'https://replicate.com/blog/rss' },

  // Developer-tool platforms
  { name: 'GitHub Blog', url: 'https://github.blog/feed/', defaultCompany: 'GitHub' },
  { name: 'Vercel', url: 'https://vercel.com/atom', defaultCompany: 'Vercel' },

  // News aggregators (broad coverage net for launches no first-party RSS catches)
  { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { name: 'The Verge AI', url: 'https://www.theverge.com/ai-artificial-intelligence/rss/index.xml' },
  { name: 'MIT Tech Review AI', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed/' },
];

export const MAX_AGE_DAYS = 60;

// Companies in the app that have no public RSS feed (or RSS is blocked):
// Adobe, Replit, xAI, Perplexity, Cursor (Anysphere), Suno, Udio, Pika, Manus,
// Lovable, Cognition (Devin), Stability AI, Cohere, LangChain, IBM Research.
// These rely on TechCrunch / The Verge / MIT Tech Review for coverage.
