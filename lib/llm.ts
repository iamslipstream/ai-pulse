import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

export type Provider = 'anthropic' | 'grok' | 'openai';

type ProviderConfig = {
  envKey: string;
  defaultModel: string;
  baseURL?: string;
};

const PROVIDERS: Record<Provider, ProviderConfig> = {
  anthropic: {
    envKey: 'ANTHROPIC_API_KEY',
    defaultModel: 'claude-haiku-4-5-20251001',
  },
  grok: {
    envKey: 'XAI_API_KEY',
    defaultModel: 'grok-4-fast',
    baseURL: 'https://api.x.ai/v1',
  },
  openai: {
    envKey: 'OPENAI_API_KEY',
    defaultModel: 'gpt-4o-mini',
    baseURL: 'https://api.openai.com/v1',
  },
};

function resolveProvider(): { provider: Provider; config: ProviderConfig; model: string } {
  const provider = (process.env.INGEST_PROVIDER || 'anthropic') as Provider;
  if (!PROVIDERS[provider]) {
    throw new Error(
      `INGEST_PROVIDER must be one of: ${Object.keys(PROVIDERS).join(', ')} (got "${provider}")`
    );
  }
  const config = PROVIDERS[provider];
  const model = process.env.INGEST_MODEL || config.defaultModel;
  return { provider, config, model };
}

export async function callLLM(systemPrompt: string, userMsg: string): Promise<string> {
  const { provider, config, model } = resolveProvider();
  const apiKey = process.env[config.envKey];
  if (!apiKey) {
    throw new Error(
      `${config.envKey} is not set. Add it to .env.local or run with --mock.`
    );
  }

  if (provider === 'anthropic') {
    const client = new Anthropic({ apiKey });
    const resp = await client.messages.create({
      model,
      max_tokens: 1024,
      system: [
        {
          type: 'text',
          text: systemPrompt,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: userMsg }],
    });
    return resp.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .trim();
  }

  // Grok and OpenAI both speak the OpenAI Chat Completions API.
  const client = new OpenAI({ apiKey, baseURL: config.baseURL });
  const resp = await client.chat.completions.create({
    model,
    max_tokens: 1024,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMsg },
    ],
  });
  return resp.choices[0]?.message?.content?.trim() || '';
}

export function activeProvider(): { provider: Provider; model: string } {
  const { provider, model } = resolveProvider();
  return { provider, model };
}
