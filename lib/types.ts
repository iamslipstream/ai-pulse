export type Pricing = 'free' | 'freemium' | 'paid';
export type Maturity = 'beta' | 'stable' | 'established';
export type Status = 'launched' | 'coming_soon';
export type Category =
  | 'chatbot'
  | 'image'
  | 'video'
  | 'coding'
  | 'audio'
  | 'writing'
  | 'productivity'
  | 'design'
  | 'research'
  | 'agents'
  | 'other';

export type Product = {
  id: string;
  name: string;
  company: string;
  logo: string;
  tagline: string;
  description: string;
  category: Category;
  goodFor: string[];
  pricing: Pricing;
  status: Status;
  releaseDate?: string;
  expectedDate?: string;
  maturity: Maturity;
  replaces?: string;
  shouldICare: boolean;
  url?: string;
};

export const CATEGORY_LABELS: Record<Category, string> = {
  chatbot: 'Chatbots',
  image: 'Image',
  video: 'Video',
  coding: 'Coding',
  audio: 'Audio & Voice',
  writing: 'Writing',
  productivity: 'Productivity',
  design: 'Design',
  research: 'Research',
  agents: 'AI Agents',
  other: 'Other',
};

export const PRICING_LABELS: Record<Pricing, string> = {
  free: 'Free',
  freemium: 'Free tier',
  paid: 'Paid',
};

export const MATURITY_LABELS: Record<Maturity, string> = {
  beta: 'Beta',
  stable: 'Stable',
  established: 'Established',
};
