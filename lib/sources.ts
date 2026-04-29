export type Source = {
  name: string;
  url: string;
  defaultCompany?: string;
  enabled?: boolean;
};

// Major-lab official RSS feeds + a couple of strong news sources.
// If a feed URL stops working, the runner logs and continues — replace here.
export const SOURCES: Source[] = [
  { name: 'OpenAI', url: 'https://openai.com/news/rss.xml', defaultCompany: 'OpenAI' },
  { name: 'Anthropic', url: 'https://www.anthropic.com/news/rss.xml', defaultCompany: 'Anthropic' },
  { name: 'Google AI Blog', url: 'https://blog.google/technology/ai/rss/', defaultCompany: 'Google' },
  { name: 'Google DeepMind', url: 'https://deepmind.google/blog/feed/basic/', defaultCompany: 'Google' },
  { name: 'Meta AI', url: 'https://ai.meta.com/blog/rss/', defaultCompany: 'Meta' },
  { name: 'Microsoft AI', url: 'https://blogs.microsoft.com/ai/feed/', defaultCompany: 'Microsoft' },
  { name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml' },
  { name: 'Mistral', url: 'https://mistral.ai/news/rss.xml', defaultCompany: 'Mistral' },
  { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { name: 'The Verge AI', url: 'https://www.theverge.com/ai-artificial-intelligence/rss/index.xml' },
];

export const MAX_AGE_DAYS = 60;
