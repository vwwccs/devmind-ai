
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import './ChatPanel.css';

import {
  Bot,
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  Sparkles,
  ChevronDown,
  BrainCircuit,
  Code2,
  Bug,
  ShieldCheck,
  Database,
  Palette,
  BookOpen,
  Search,
  Square,
  Paperclip,
  Settings2,
  Zap,
  MessageSquare,
  X,
} from 'lucide-react';

import { loadData, saveData } from '../services/storage';

type Agent = {
  id: string;
  name: string;
  description: string;
  icon: typeof Bot;
};

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agent?: string;
};

type SavedChatMessage = Omit<ChatMessage, 'timestamp'> & {
  timestamp: string;
};

type ChatHistoryItem = {
  role: 'user' | 'assistant';
  content: string;
};

type ChatPanelProps = {
  onSendMessage?: (
    message: string,
    model: string,
    agent: string,
    useMemory: boolean,
    history: ChatHistoryItem[]
  ) => Promise<string> | string;
};

const agents: Agent[] = [
  {
    id: 'developer',
    name: 'Developer',
    description: 'Написание и улучшение кода',
    icon: Code2,
  },
  {
    id: 'architect',
    name: 'Architect',
    description: 'Архитектура проектов',
    icon: BrainCircuit,
  },
  {
    id: 'debugger',
    name: 'Debugger',
    description: 'Поиск и исправление ошибок',
    icon: Bug,
  },
  {
    id: 'security',
    name: 'Security',
    description: 'Защитный анализ кода',
    icon: ShieldCheck,
  },
  {
    id: 'database',
    name: 'Database',
    description: 'Работа с базами данных',
    icon: Database,
  },
  {
    id: 'designer',
    name: 'UI Designer',
    description: 'Интерфейсы и дизайн',
    icon: Palette,
  },
  {
    id: 'documentation',
    name: 'Documentation',
    description: 'Документация проектов',
    icon: BookOpen,
  },
  {
    id: 'research',
    name: 'Research',
    description: 'Исследование технологий',
    icon: Search,
  },
];

const models = [
  {
    id: 'groq',
    name: 'Groq Cloud',
    provider: 'Cloud AI',
    status: 'Cloud provider',
  },
  {
    id: 'ollama',
    name: 'Ollama Local',
    provider: 'Local AI',
    status: 'Local provider',
  },
  {
    id: 'auto',
    name: 'Auto Select',
    provider: 'Hybrid AI',
    status: 'Automatic selection',
  },
];

const welcomeMessage: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Привет! Я DevMind AI — твой интеллектуальный помощник по разработке.\n\nЯ могу помогать с архитектурой проектов, программированием, поиском ошибок, интерфейсами и документацией.\n\nВыбери AI-агента и напиши, что нужно сделать.',
  timestamp: new Date(),
  agent: 'developer',
};

function loadChatHistory(): ChatMessage[] {
  const saved = loadData<SavedChatMessage[]>(
    'chat-history',
    []
  );

  if (!Array.isArray(saved) || saved.length === 0) {
    return [welcomeMessage];
  }

  return saved
    .filter(
      (message) =>
        message &&
        (message.role === 'user' ||
          message.role === 'assistant') &&
        typeof message.content === 'string'
    )
    .map((message) => ({
      ...message,
      timestamp: Number.isNaN(
        new Date(message.timestamp).getTime()
      )
        ? new Date()
        : new Date(message.timestamp),
    }));
}

export default function ChatPanel({
  onSendMessage,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    loadChatHistory
  );

  const [input, setInput] = useState('');

  const [selectedAgent, setSelectedAgent] =
    useState('developer');

  const [selectedModel, setSelectedModel] =
    useState('auto');

  const [agentMenuOpen, setAgentMenuOpen] =
    useState(false);

  const [modelMenuOpen, setModelMenuOpen] =
    useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [copiedMessage, setCopiedMessage] =
    useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState('');

  const [useMemory, setUseMemory] = useState<boolean>(() =>
    loadData<boolean>('chat-use-memory', true)
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestIdRef = useRef(0);

  const activeAgent =
    agents.find((agent) => agent.id === selectedAgent) ??
    agents[0];

  const activeModel =
    models.find((model) => model.id === selectedModel) ??
    models[2];

  useEffect(() => {
    const savedMessages: SavedChatMessage[] = messages.map(
      (message) => ({
        ...message,
        timestamp: message.timestamp.toISOString(),
      })
    );

    saveData('chat-history', savedMessages);
  }, [messages]);

  useEffect(() => {
    saveData('chat-use-memory', useMemory);
  }, [useMemory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  const toggleMemory = () => {
    setUseMemory((current) => !current);
  };

  const sendMessage = async () => {
    const text = input.trim();

    if (!text || isLoading) return;

    const currentAgent = selectedAgent;
    const currentModel = selectedModel;
    const memoryEnabled = useMemory;

    const currentRequestId = ++requestIdRef.current;

    const history: ChatHistoryItem[] = messages
      .filter(
        (message) =>
          message.id !== 'welcome' &&
          (message.role === 'user' ||
            message.role === 'assistant')
      )
      .slice(-20)
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
      agent: currentAgent,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput('');
    setErrorMessage('');
    setIsLoading(true);

    try {
      let response: string;

      if (onSendMessage) {
        response = await onSendMessage(
          text,
          currentModel,
          currentAgent,
          memoryEnabled,
          history
        );
      } else {
        response =
          'AI backend пока не подключён.\n\n' +
          `Агент: ${activeAgent.name}\n` +
          `Модель: ${activeModel.name}\n` +
          `Память: ${memoryEnabled ? 'включена' : 'выключена'}\n\n` +
          'Для получения настоящих ответов подключи сервер DevMind AI.';
      }

      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        agent: currentAgent,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Не удалось получить ответ AI.'
      );
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const stopGeneration = () => {
    requestIdRef.current += 1;
    setIsLoading(false);
  };

  const clearChat = () => {
    requestIdRef.current += 1;
    setIsLoading(false);
    setMessages([welcomeMessage]);
    setErrorMessage('');
    setInput('');
  };

  const copyMessage = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(
        message.content
      );

      setCopiedMessage(message.id);

      window.setTimeout(() => {
        setCopiedMessage((current) =>
          current === message.id ? null : current
        );
      }, 1500);
    } catch {
      setErrorMessage(
        'Не удалось скопировать сообщение.'
      );
    }
  };

  const handleInputKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <div className="chat-header-left">
          <div className="chat-heading-icon">
            <Sparkles size={18} />
          </div>

          <div className="chat-heading-text">
            <h2>DevMind AI</h2>
            <span>AI Development Assistant</span>
          </div>
        </div>

        <div className="chat-header-actions">
          <button
            type="button"
            className="chat-header-button"
            title="Новый чат"
            onClick={clearChat}
          >
            <Plus size={17} />
          </button>

          <button
            type="button"
            className="chat-header-button"
            title="Очистить историю"
            onClick={clearChat}
          >
            <Trash2 size={16} />
          </button>

          <button
            type="button"
            className="chat-header-button"
            title="Настройки AI"
            onClick={() =>
              setErrorMessage(
                'Настройки AI будут доступны после подключения backend.'
              )
            }
          >
            <Settings2 size={16} />
          </button>
        </div>
      </header>

      <div className="chat-toolbar">
        <div className="chat-dropdown-wrapper">
          <button
            type="button"
            className="chat-selector"
            onClick={() => {
              setAgentMenuOpen((value) => !value);
              setModelMenuOpen(false);
            }}
          >
            <activeAgent.icon size={15} />
            <span>{activeAgent.name}</span>
            <ChevronDown size={13} />
          </button>

          {agentMenuOpen && (
            <div className="chat-dropdown chat-agent-menu">
              {agents.map((agent) => {
                const Icon = agent.icon;

                return (
                  <button
                    type="button"
                    key={agent.id}
                    className={
                      selectedAgent === agent.id
                        ? 'chat-dropdown-active'
                        : ''
                    }
                    onClick={() => {
                      setSelectedAgent(agent.id);
                      setAgentMenuOpen(false);
                    }}
                  >
                    <Icon size={15} />

                    <span className="chat-dropdown-info">
                      <strong>{agent.name}</strong>
                      <small>{agent.description}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="chat-dropdown-wrapper">
          <button
            type="button"
            className="chat-selector chat-model-selector"
            onClick={() => {
              setModelMenuOpen((value) => !value);
              setAgentMenuOpen(false);
            }}
          >
            <Zap size={14} />
            <span>{activeModel.name}</span>
            <ChevronDown size={13} />
          </button>

          {modelMenuOpen && (
            <div className="chat-dropdown chat-model-menu">
              {models.map((model) => (
                <button
                  type="button"
                  key={model.id}
                  className={
                    selectedModel === model.id
                      ? 'chat-dropdown-active'
                      : ''
                  }
                  onClick={() => {
                    setSelectedModel(model.id);
                    setModelMenuOpen(false);
                  }}
                >
                  <Zap size={14} />

                  <span className="chat-dropdown-info">
                    <strong>{model.name}</strong>
                    <small>
                      {model.provider} · {model.status}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className={`chat-memory-toggle ${
            useMemory ? 'chat-memory-active' : ''
          }`}
          onClick={toggleMemory}
          aria-pressed={useMemory}
          title={
            useMemory
              ? 'Выключить память AI'
              : 'Включить память AI'
          }
        >
          <BrainCircuit size={14} />
          <span>
            Память {useMemory ? 'ON' : 'OFF'}
          </span>
        </button>

        <span className="chat-mode-label">
          <span className="chat-status-dot" />
          {onSendMessage ? 'CONNECTED' : 'DEMO'}
        </span>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <article
            key={message.id}
            className={`chat-message chat-message-${message.role}`}
          >
            <div className="chat-message-avatar">
              {message.role === 'assistant' ? (
                <Bot size={17} />
              ) : (
                <span>U</span>
              )}
            </div>

            <div className="chat-message-content">
              <div className="chat-message-meta">
                <strong>
                  {message.role === 'assistant'
                    ? 'DevMind AI'
                    : 'Вы'}
                </strong>

                <time>
                  {formatTime(message.timestamp)}
                </time>

                {message.agent &&
                  message.role === 'assistant' && (
                    <span className="chat-message-agent">
                      {agents.find(
                        (agent) =>
                          agent.id === message.agent
                      )?.name ?? 'AI'}
                    </span>
                  )}
              </div>

              <div className="chat-message-text">
                {message.content}
              </div>

              {message.role === 'assistant' && (
                <div className="chat-message-actions">
                  <button
                    type="button"
                    onClick={() =>
                      void copyMessage(message)
                    }
                    title="Копировать ответ"
                  >
                    {copiedMessage === message.id ? (
                      <Check size={13} />
                    ) : (
                      <Copy size={13} />
                    )}

                    <span>
                      {copiedMessage === message.id
                        ? 'Скопировано'
                        : 'Копировать'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}

        {isLoading && (
          <div className="chat-loading">
            <div className="chat-message-avatar">
              <Bot size={17} />
            </div>

            <div className="chat-loading-content">
              <strong>DevMind AI работает...</strong>

              <div className="chat-loading-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="chat-error">
            <span>{errorMessage}</span>

            <button
              type="button"
              onClick={() => setErrorMessage('')}
              title="Закрыть"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-section">
        <div className="chat-input-container">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) =>
              setInput(event.target.value)
            }
            onKeyDown={handleInputKeyDown}
            placeholder="Напишите задачу для DevMind AI..."
            rows={2}
            disabled={isLoading}
          />

          <div className="chat-input-toolbar">
            <div className="chat-input-tools">
              <button
                type="button"
                title="Вложения будут добавлены позже"
                onClick={() =>
                  setErrorMessage(
                    'Загрузка файлов будет добавлена на следующем этапе.'
                  )
                }
              >
                <Paperclip size={16} />
              </button>

              <span>
                Shift + Enter — новая строка
              </span>
            </div>

            {isLoading ? (
              <button
                type="button"
                className="chat-stop-button"
                onClick={stopGeneration}
                title="Остановить отображение ответа"
              >
                <Square size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="chat-send-button"
                onClick={() => void sendMessage()}
                disabled={!input.trim()}
                title="Отправить сообщение"
              >
                <Send size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="chat-disclaimer">
          <MessageSquare size={11} />
          DevMind AI может допускать ошибки. Проверяйте важные изменения кода.
        </div>
      </div>
    </section>
  );
}
