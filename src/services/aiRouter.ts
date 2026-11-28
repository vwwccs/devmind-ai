
import type { AIProvider } from './ai';

export type AIProviderConfig = {
  provider: AIProvider;
  model: string;
  baseUrl?: string;
};

export type AIProviderInfo = {
  id: AIProvider;
  name: string;
  description: string;
  defaultModel: string;
  local: boolean;
};

export const AI_PROVIDERS: AIProviderInfo[] = [
  {
    id: 'groq',
    name: 'Groq Cloud',
    description: 'Быстрые облачные AI-модели',
    defaultModel: 'llama-3.3-70b-versatile',
    local: false,
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Облачные модели OpenAI',
    defaultModel: 'gpt-4.1-mini',
    local: false,
  },
  {
    id: 'ollama',
    name: 'Ollama Local',
    description: 'Локальные модели на компьютере',
    defaultModel: 'llama3.2',
    local: true,
  },
  {
    id: 'custom',
    name: 'Custom API',
    description: 'Совместимый пользовательский API',
    defaultModel: 'custom-model',
    local: false,
  },
];

export function getProviderInfo(
  provider: AIProvider
): AIProviderInfo {
  const info = AI_PROVIDERS.find(
    (item) => item.id === provider
  );

  if (!info) {
    throw new Error(`AI Provider "${provider}" не найден.`);
  }

  return info;
}

export function getDefaultModel(
  provider: AIProvider
): string {
  return getProviderInfo(provider).defaultModel;
}

export function getProviderConfig(
  provider: AIProvider,
  model?: string,
  baseUrl?: string
): AIProviderConfig {
  const info = getProviderInfo(provider);

  return {
    provider,
    model: model?.trim() || info.defaultModel,
    baseUrl: baseUrl?.trim() || undefined,
  };
}

export function isLocalProvider(
  provider: AIProvider
): boolean {
  return getProviderInfo(provider).local;
}

export function getAllProviders(): AIProviderInfo[] {
  return AI_PROVIDERS;
}

export function getRecommendedProvider(): AIProvider {
  return 'groq';
}
