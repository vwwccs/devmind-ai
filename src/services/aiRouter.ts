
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

  if (url.username || url.password) {
    throw new Error(
      'Не указывай логин и пароль непосредственно в URL.'
    );
  }

  return cleaned.replace(/\/+$/, '');
}

// ==========================================
// PROVIDER CONFIGURATION
// ==========================================

export function getProviderConfig(
  provider: AIProvider,
  model?: string,
  baseUrl?: string
): AIProviderConfig {
  getProviderInfo(provider);

  return {
    provider,
    model: validateModel(provider, model),
    baseUrl: normalizeBaseUrl(baseUrl),
  };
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

// ==========================================
// AUTO PROVIDER SELECTION
// ==========================================

export function resolveProvider(
  provider?: AIProvider
): AIProvider {
  if (!provider) {
    return getRecommendedProvider();
  }

  getProviderInfo(provider);

  return provider;
}

// ==========================================
// AUTO MODEL SELECTION
// ==========================================

export function resolveModel(
  provider?: AIProvider,
  model?: string
): AIProviderConfig {
  const selectedProvider = resolveProvider(provider);

  return getProviderConfig(
    selectedProvider,
    model
  );
}

// ==========================================
// OLLAMA CONFIGURATION
// ==========================================

export const OLLAMA_DEFAULT_URL =
  'http://127.0.0.1:11434';

export function getOllamaConfig(
  model?: string,
  baseUrl?: string
): AIProviderConfig {
  return getProviderConfig(
    'ollama',
    model || 'llama3.2',
    baseUrl || OLLAMA_DEFAULT_URL
  );
}

// ==========================================
// OLLAMA CONNECTION CHECK
// ==========================================

export async function checkOllamaConnection(
  baseUrl?: string
): Promise<boolean> {
  const url = normalizeBaseUrl(
    baseUrl || OLLAMA_DEFAULT_URL
  );

  if (!url) {
    return false;
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 3000);

  try {
    const response = await fetch(
      `${url}/api/tags`,
      {
        method: 'GET',
        signal: controller.signal,
      }
    );

    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

// ==========================================
// MODEL LIST
// ==========================================

export async function getOllamaModels(
  baseUrl?: string
): Promise<string[]> {
  const url = normalizeBaseUrl(
    baseUrl || OLLAMA_DEFAULT_URL
  );

  if (!url) {
    return [];
  }

  try {
    const response = await fetch(
      `${url}/api/tags`
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json() as {
      models?: Array<{
        name?: string;
      }>;
    };

    return (data.models || [])
      .map((item) => item.name)
      .filter(
        (name): name is string =>
          typeof name === 'string' &&
          name.length > 0
      );
  } catch {
    return [];
  }
}
