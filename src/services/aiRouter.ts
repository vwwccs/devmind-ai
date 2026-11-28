
import type { AIProvider } from './ai';

// ==========================================
// TYPES
// ==========================================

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

// ==========================================
// PROVIDERS
// ==========================================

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
    description: 'Пользовательский совместимый API',
    defaultModel: 'custom-model',
    local: false,
  },
];

// ==========================================
// PROVIDER INFORMATION
// ==========================================

export function getProviderInfo(
  provider: AIProvider
): AIProviderInfo {
  const info = AI_PROVIDERS.find(
    (item) => item.id === provider
  );

  if (!info) {
    throw new Error(
      `AI Provider "${provider}" не найден.`
    );
  }

  return info;
}

// ==========================================
// MODEL MANAGEMENT
// ==========================================

export function getDefaultModel(
  provider: AIProvider
): string {
  return getProviderInfo(provider).defaultModel;
}

export function validateModel(
  provider: AIProvider,
  model?: string
): string {
  const cleaned = model?.trim();

  if (!cleaned) {
    return getDefaultModel(provider);
  }

  if (cleaned.length > 150) {
    throw new Error(
      'Название AI-модели слишком длинное.'
    );
  }

  return cleaned;
}

// ==========================================
// PROVIDER CONFIGURATION
// ==========================================

export function getProviderConfig(
  provider: AIProvider,
  model?: string,
  baseUrl?: string
): AIProviderConfig {
  const info = getProviderInfo(provider);

  return {
    provider,
    model: validateModel(provider, model),
    baseUrl: normalizeBaseUrl(baseUrl),
  };
}

// ==========================================
// URL MANAGEMENT
// ==========================================

export function normalizeBaseUrl(
  baseUrl?: string
): string | undefined {
  const cleaned = baseUrl?.trim();

  if (!cleaned) {
    return undefined;
  }

  if (cleaned.length > 500) {
    throw new Error('API URL слишком длинный.');
  }

  let url: URL;

  try {
    url = new URL(cleaned);
  } catch {
    throw new Error(
      'Некорректный адрес API. Укажи полный URL с https:// или http://.'
    );
  }

  if (
    url.protocol !== 'https:' &&
    url.protocol !== 'http:'
  ) {
    throw new Error(
      'Поддерживаются только HTTP и HTTPS адреса.'
    );
  }

  if (
    url.username ||
    url.password
  ) {
    throw new Error(
      'Не указывай логин и пароль непосредственно в URL.'
    );
  }

  return cleaned.replace(/\/+$/, '');
}

// ==========================================
// PROVIDER HELPERS
// ==========================================

export function isLocalProvider(
  provider: AIProvider
): boolean {
  return getProviderInfo(provider).local;
}

export function getAllProviders(): AIProviderInfo[] {
  return AI_PROVIDERS.map((provider) => ({
    ...provider,
  }));
}

export function getRecommendedProvider(): AIProvider {
  return 'groq';
}

// ==========================================
// PROVIDER LABELS
// ==========================================

export function getProviderName(
  provider: AIProvider
): string {
  return getProviderInfo(provider).name;
}

export function getProviderDescription(
  provider: AIProvider
): string {
  return getProviderInfo(provider).description;
}
