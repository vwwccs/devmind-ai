
export type AIProvider = 'groq' | 'openai' | 'ollama' | 'custom';

export type AIMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

export type AIRequest = {
  message: string;
  agent?: string;
  model?: string;
  provider?: AIProvider;
  history?: AIMessage[];
};

export type AIResponse = {
  reply: string;
  model?: string;
  provider?: string;
};

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ''
).replace(/\/+$/, '');

const CHAT_ENDPOINT = `${API_BASE_URL}/api/chat`;

export async function sendAIMessage(
  request: AIRequest
): Promise<AIResponse> {
  const message = request.message.trim();

  if (!message) {
    throw new Error('Сообщение не может быть пустым.');
  }

  let response: Response;

  try {
    response = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        agent: request.agent || 'Developer',
        model: request.model,
        provider: request.provider,
        history: request.history || [],
      }),
    });
  } catch {
    throw new Error(
      'Не удалось подключиться к серверу DevMind AI. Проверь подключение и адрес API.'
    );
  }

  let data: Record<string, unknown>;

  try {
    data = await response.json() as Record<string, unknown>;
  } catch {
    throw new Error('Сервер вернул некорректный ответ.');
  }

  if (!response.ok) {
    const errorMessage =
      typeof data.error === 'string'
        ? data.error
        : `Ошибка сервера: ${response.status}`;

    throw new Error(errorMessage);
  }

  const reply =
    typeof data.reply === 'string'
      ? data.reply
      : typeof data.message === 'string'
        ? data.message
        : '';

  if (!reply) {
    throw new Error('AI вернул пустой ответ.');
  }

  return {
    reply,
    model: typeof data.model === 'string' ? data.model : undefined,
    provider:
      typeof data.provider === 'string' ? data.provider : undefined,
  };
}
