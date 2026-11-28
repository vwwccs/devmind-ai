
import { useState } from 'react';

import {
  Activity,
  Bot,
  BrainCircuit,
  Bug,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Cpu,
  Database,
  FileCode2,
  FileText,
  Folder,
  FolderPlus,
  Github,
  HardDrive,
  History,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Palette,
  PanelLeftClose,
  PanelRightClose,
  Play,
  Plus,
  Search,
  Send,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Wifi,
  X,
  type LucideIcon,
} from 'lucide-react';

import Settings from './components/Settings';
import ChatPanel from './components/ChatPanel';
import AutonomousAgentPanel from './components/AutonomousAgentPanel';
import AgentHistoryPanel from './components/AgentHistoryPanel';

import { sendAIMessage } from './services/ai';
import { loadData, saveData } from './services/storage';

import {
  AGENTS,
  type AgentRole,
} from './services/agentManager';

import {
  getFiles,
  getFileByPath,
  createFile,
  createFolder,
  updateFile,
  renameFile,
  deleteFile,
} from './services/fileManager';

import type {
  AgentAction,
  ProjectFile,
} from './services/autonomousAgent';

// ==========================================
// TYPES
// ==========================================

type Project = {
  id: number;
  name: string;
  description: string;
  updated: string;
};

type AIHistoryMessage = {
  role: 'user' | 'assistant';
  content: string;
};

type AIStatus = 'online' | 'offline' | 'connecting';

type AppPage =
  | 'Dashboard'
  | 'Explorer'
  | 'Editor'
  | 'Terminal'
  | 'AI Chat'
  | 'Autonomous Agent'
  | 'Agent History'
  | 'Settings';

// ==========================================
// AGENT ICONS
// ==========================================

const AGENT_ICONS: Record<AgentRole, LucideIcon> = {
  Architect: BrainCircuit,
  Developer: Code2,
  Debugger: Bug,
  Tester: CheckCircle2,
  Security: ShieldCheck,
  Database: Database,
  UIDesigner: Palette,
  Documentation: FileText,
  Research: Search,
};

const agents = AGENTS.map((agent) => ({
  ...agent,
  icon: AGENT_ICONS[agent.id],
}));

// ==========================================
// AGENT NORMALIZATION
// ==========================================

function normalizeAgentRole(value: string): AgentRole {
  const normalized = value
    .toLowerCase()
    .replace(/[\s_-]/g, '');

  const roles: Record<string, AgentRole> = {
    architect: 'Architect',
    developer: 'Developer',
    debugger: 'Debugger',
    tester: 'Tester',
    security: 'Security',
    database: 'Database',
    designer: 'UIDesigner',
    uidesigner: 'UIDesigner',
    documentation: 'Documentation',
    research: 'Research',
  };

  return roles[normalized] ?? 'Developer';
}

// ==========================================
// INITIAL DATA
// ==========================================

const initialProjects: Project[] = [
  {
    id: 1,
    name: 'DevMind AI',
    description: 'AI Development Workspace',
    updated: 'Сегодня',
  },
  {
    id: 2,
    name: 'My Website',
    description: 'React + TypeScript',
    updated: 'Вчера',
  },
];

const initialFiles = [
  { name: 'src', type: 'folder' },
  { name: 'App.tsx', type: 'file' },
  { name: 'package.json', type: 'file' },
  { name: 'README.md', type: 'file' },
];

const initialCode = `import React from 'react';

function App() {
  return (
    <main>
      <h1>Hello DevMind AI</h1>
      <p>Your AI development workspace.</p>
    </main>
  );
}

export default App;
`;

// ==========================================
// NAVIGATION
// ==========================================

const navigation: {
  name: AppPage;
  icon: LucideIcon;
}[] = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Explorer', icon: Folder },
  { name: 'Editor', icon: Code2 },
  { name: 'Terminal', icon: Terminal },
  { name: 'AI Chat', icon: MessageSquare },
  { name: 'Autonomous Agent', icon: BrainCircuit },
  { name: 'Agent History', icon: History },
];

// ==========================================
// PATH HELPERS
// ==========================================

function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '');
}

function getParentPath(path: string): string {
  const normalized = normalizePath(path);
  const index = normalized.lastIndexOf('/');

  return index === -1
    ? ''
    : normalized.slice(0, index);
}

function getBaseName(path: string): string {
  const normalized = normalizePath(path);
  return normalized.split('/').pop() ?? '';
}

function validateAgentPath(path: string): string {
  const normalized = normalizePath(path);

  if (
    !normalized ||
    normalized.includes('..') ||
    normalized.startsWith('/') ||
    /^[a-zA-Z]:/.test(normalized) ||
    normalized.includes('\0')
  ) {
    throw new Error('Недопустимый путь файла.');
  }

  return normalized;
}

// ==========================================
// APP
// ==========================================

function App() {
  const [activePage, setActivePage] =
    useState<AppPage>('Dashboard');

  const [activeAgent, setActiveAgent] =
    useState<AgentRole>('Developer');

  const [activeFile, setActiveFile] =
    useState('App.tsx');

  const [projectName, setProjectName] = useState('');

  const [showProjectInput, setShowProjectInput] =
    useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [chatOpen, setChatOpen] = useState(true);

  const [terminalOpen, setTerminalOpen] = useState(false);

  const [code, setCode] = useState(initialCode);

  const [terminalCommand, setTerminalCommand] =
    useState('');

  const [aiStatus, setAIStatus] =
    useState<AIStatus>('offline');

  const [terminalOutput, setTerminalOutput] =
    useState<string[]>([
      'DevMind AI Terminal',
      'Демонстрационный режим.',
      'Команды Windows пока не выполняются.',
    ]);

  const [projects, setProjects] = useState<Project[]>(() =>
    loadData<Project[]>('projects', initialProjects),
  );

  const currentAgent = agents.find(
    (agent) => agent.id === activeAgent,
  );

  // ========================================
  // PROJECT STORAGE
  // ========================================

  const updateProjects = (nextProjects: Project[]) => {
    setProjects(nextProjects);
    saveData('projects', nextProjects);
  };

  // ========================================
  // AGENT SELECTION
  // ========================================

  const selectAgent = (role: AgentRole) => {
    setActiveAgent(role);
    setActivePage('AI Chat');
  };

  const handleAgentChange = (value: AgentRole) => {
    setActiveAgent(normalizeAgentRole(value));
  };

  // ========================================
  // AI MESSAGE HANDLER
  // ========================================

  const handleSendAIMessage = async (
    message: string,
    model: string,
    agent: string,
    useMemory: boolean,
    history: AIHistoryMessage[] = [],
  ): Promise<string> => {
    const selectedRole = normalizeAgentRole(
      agent || activeAgent,
    );

    setActiveAgent(selectedRole);
    setAIStatus('connecting');

    try {
      const selectedProvider =
        model === 'groq'
          ? 'groq'
          : model === 'ollama'
            ? 'ollama'
            : undefined;

      const selectedModel =
        model === 'auto' ||
        model === 'groq' ||
        model === 'ollama'
          ? undefined
          : model;

      const response = await sendAIMessage({
        message: message.trim(),
        agent: selectedRole,
        provider: selectedProvider,
        model: selectedModel,
        useMemory,
        history: history
          .filter(
            (item) =>
              item.role === 'user' ||
              item.role === 'assistant',
          )
          .slice(-20),
      });

      setAIStatus('online');

      return response.reply;
    } catch (error) {
      setAIStatus('offline');

      if (error instanceof Error) {
        throw error;
      }

      throw new Error(
        'Не удалось получить ответ от DevMind AI.',
      );
    }
  };

  // ========================================
  // AUTONOMOUS AGENT FILES
  // ========================================

  const getAgentProjectFiles = (): ProjectFile[] => {
    const storedFiles = getFiles();

    const result: ProjectFile[] = storedFiles
      .filter((file) => file.type === 'file')
      .map((file) => ({
        path: file.path,
        content: file.content ?? '',
      }));

    const editorFile = result.find(
      (file) => file.path === activeFile,
    );

    if (editorFile) {
      editorFile.content = code;
    } else {
      result.push({
        path: activeFile,
        content: code,
      });
    }

    return result;
  };

  // ========================================
  // CREATE PARENT FOLDERS
  // ========================================

  const ensureAgentFolders = (path: string) => {
    const normalized = validateAgentPath(path);

    const parts = normalized.split('/');
    let currentPath = '';

    for (const part of parts) {
      currentPath = currentPath
        ? `${currentPath}/${part}`
        : part;

      const existing = getFileByPath(currentPath);

      if (!existing) {
        createFolder(currentPath);
      } else if (existing.type !== 'folder') {
        throw new Error(
          `Путь занят файлом: ${currentPath}`,
        );
      }
    }
  };

  // ========================================
  // EXECUTE APPROVED ACTION
  // ========================================

  const executeAgentAction = async (
    action: AgentAction,
  ): Promise<void> => {
    const path = validateAgentPath(action.path);

    switch (action.type) {
      case 'create_folder': {
        if (getFileByPath(path)) {
          throw new Error(
            'Такая папка или файл уже существует.',
          );
        }

        const parent = getParentPath(path);

        if (parent) {
          ensureAgentFolders(parent);
        }

        createFolder(path);
        break;
      }

      case 'create_file': {
        if (getFileByPath(path)) {
          throw new Error('Файл уже существует.');
        }

        const parent = getParentPath(path);

        if (parent) {
          ensureAgentFolders(parent);
        }

        createFile(
          getBaseName(path),
          action.content ?? '',
          parent,
        );

        break;
      }

      case 'update_file': {
        const existing = getFileByPath(path);

        if (!existing || existing.type !== 'file') {
          throw new Error(
            'Файл для изменения не найден.',
          );
        }

        updateFile(
          existing.id,
          action.content ?? '',
        );

        break;
      }

      case 'rename_file': {
        const newPath = validateAgentPath(
          action.newPath ?? '',
        );

        const existing = getFileByPath(path);

        if (!existing || existing.type !== 'file') {
          throw new Error(
            'Файл для переименования не найден.',
          );
        }

        if (
          getParentPath(newPath) !==
          getParentPath(path)
        ) {
          throw new Error(
            'Перемещение между папками пока не поддерживается.',
          );
        }

        if (getFileByPath(newPath)) {
          throw new Error('Новое имя уже занято.');
        }

        renameFile(
          existing.id,
          getBaseName(newPath),
        );

        break;
      }

      case 'delete_file': {
        const existing = getFileByPath(path);

        if (!existing || existing.type !== 'file') {
          throw new Error(
            'Удаление разрешено только для отдельных файлов.',
          );
        }

        deleteFile(existing.id);
        break;
      }

      default: {
        throw new Error(
          'Неизвестное действие автономного агента.',
        );
      }
    }
  };

  // ========================================
  // PROJECT ACTIONS
  // ========================================

  const createProject = () => {
    const name = projectName.trim();

    if (!name) return;

    const newProject: Project = {
      id: Date.now(),
      name,
      description: 'Новый проект',
      updated: 'Только что',
    };

    updateProjects([...projects, newProject]);

    setProjectName('');
    setShowProjectInput(false);
  };

  const deleteProject = (id: number) => {
    const confirmed = window.confirm(
      'Удалить этот проект из рабочего пространства?',
    );

    if (!confirmed) return;

    updateProjects(
      projects.filter((project) => project.id !== id),
    );
  };

  // ========================================
  // TERMINAL DEMO
  // ========================================

  const runTerminalCommand = () => {
    const command = terminalCommand.trim();

    if (!command) return;

    setTerminalOutput((previous) => [
      ...previous,
      `> ${command}`,
      'Команды Windows пока не подключены.',
      'Для настоящего терминала потребуется локальный модуль Tauri.',
    ]);

    setTerminalCommand('');
  };

  // ========================================
  // COPY CODE
  // ========================================

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setTerminalOutput((previous) => [
        ...previous,
        'Код скопирован в буфер обмена.',
      ]);
    } catch {
      setTerminalOutput((previous) => [
        ...previous,
        'Не удалось скопировать код.',
      ]);
    }
  };

  // ========================================
  // DASHBOARD
  // ========================================

  const renderDashboard = () => (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            WORKSPACE OVERVIEW
          </span>

          <h1>Добро пожаловать в DevMind AI</h1>

          <p>
            Твоя единая среда для разработки с искусственным интеллектом.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setShowProjectInput(true)}
        >
          <Plus size={17} />
          Новый проект
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">
            <Folder size={20} />
          </div>

          <span>Проекты</span>
          <strong>{projects.length}</strong>
          <small>В рабочем пространстве</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <Bot size={20} />
          </div>

          <span>AI Agents</span>
          <strong>{agents.length}</strong>
          <small>Специализированные агенты</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Code2 size={20} />
          </div>

          <span>Редактор</span>
          <strong>Ready</strong>
          <small>Демонстрационный режим</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Activity size={20} />
          </div>

          <span>AI</span>

          <strong>
            {aiStatus === 'online'
              ? 'Online'
              : aiStatus === 'connecting'
                ? 'Connecting'
                : 'Offline'}
          </strong>

          <small>Состояние подключения</small>
        </div>
      </div>

      {showProjectInput && (
        <div className="create-project-panel">
          <div>
            <h3>Создать проект</h3>
            <p>Введи название нового проекта.</p>
          </div>

          <div className="project-input-row">
            <input
              value={projectName}
              onChange={(event) =>
                setProjectName(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  createProject();
                }
              }}
              placeholder="Название проекта..."
              autoFocus
            />

            <button
              className="primary-button"
              onClick={createProject}
            >
              Создать
            </button>

            <button
              className="icon-button"
              onClick={() => setShowProjectInput(false)}
              aria-label="Закрыть"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Последние проекты</h2>
              <p>Твои рабочие пространства</p>
            </div>

            <button
              className="text-button"
              onClick={() => setActivePage('Explorer')}
            >
              Все проекты
            </button>
          </div>

          <div className="project-list">
            {projects.map((project) => (
              <div
                className="project-item"
                key={project.id}
              >
                <div className="project-icon">
                  <Code2 size={20} />
                </div>

                <div className="project-info">
                  <strong>{project.name}</strong>
                  <span>{project.description}</span>
                </div>

                <span className="project-date">
                  {project.updated}
                </span>

                <button
                  className="icon-button"
                  onClick={() => setActivePage('Editor')}
                  aria-label="Открыть проект"
                >
                  <ChevronDown size={17} />
                </button>

                <button
                  className="icon-button"
                  onClick={() => deleteProject(project.id)}
                  aria-label="Удалить проект"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {projects.length === 0 && (
              <p>Пока нет проектов. Создай первый проект.</p>
            )}
          </div>
        </section>

        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>AI Agents</h2>
              <p>Все специализированные помощники</p>
            </div>

            <Sparkles
              size={19}
              className="muted-icon"
            />
          </div>

          <div className="agent-list">
            {agents.map((agent) => {
              const Icon = agent.icon;

              return (
                <button
                  className={`agent-item ${
                    activeAgent === agent.id ? 'selected' : ''
                  }`}
                  key={agent.id}
                  onClick={() => selectAgent(agent.id)}
                >
                  <div className="agent-icon">
                    <Icon size={19} />
                  </div>

                  <div>
                    <strong>{agent.name}</strong>
                    <span>{agent.description}</span>
                  </div>

                  {activeAgent === agent.id && (
                    <CheckCircle2
                      size={17}
                      className="success-icon"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <section className="content-card system-card">
        <div className="section-heading">
          <div>
            <h2>Подключения</h2>
            <p>Состояние основных модулей</p>
          </div>

          <SettingsIcon
            size={19}
            className="muted-icon"
          />
        </div>

        <div className="connection-grid">
          <div className="connection-item">
            <div className="connection-title">
              <BrainCircuit size={18} />
              <strong>Cloud AI</strong>
            </div>

            <span
              className={`status-dot ${
                aiStatus === 'online' ? 'online' : 'offline'
              }`}
            />

            <small>Подключение через backend</small>
          </div>

          <div className="connection-item">
            <div className="connection-title">
              <Cpu size={18} />
              <strong>Local AI</strong>
            </div>

            <span className="status-dot offline" />
            <small>Требуется настройка Ollama</small>
          </div>

          <div className="connection-item">
            <div className="connection-title">
              <Github size={18} />
              <strong>GitHub</strong>
            </div>

            <span className="status-dot offline" />
            <small>Не подключён</small>
          </div>

          <div className="connection-item">
            <div className="connection-title">
              <HardDrive size={18} />
              <strong>Local Files</strong>
            </div>

            <span className="status-dot offline" />
            <small>Доступ к диску не настроен</small>
          </div>
        </div>
      </section>
    </div>
  );

  // ========================================
  // EXPLORER
  // ========================================

  const renderExplorer = () => (
    <div className="workspace-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">FILE EXPLORER</span>
          <h1>Проводник проектов</h1>

          <p>
            Демонстрационная структура файлов проекта.
          </p>
        </div>
      </div>

      <section className="content-card explorer-card">
        <div className="section-heading">
          <div>
            <h2>DevMind Project</h2>
            <p>Рабочая директория (демо)</p>
          </div>

          <FolderPlus
            size={20}
            className="muted-icon"
          />
        </div>

        <div className="file-list">
          {initialFiles.map((file) => (
            <button
              className={`file-item ${
                activeFile === file.name ? 'active' : ''
              }`}
              key={file.name}
              onClick={() => {
                setActiveFile(file.name);

                if (file.type === 'file') {
                  setActivePage('Editor');
                }
              }}
            >
              {file.type === 'folder' ? (
                <Folder
                  size={18}
                  className="folder-color"
                />
              ) : (
                <FileCode2
                  size={18}
                  className="file-color"
                />
              )}

              <span>{file.name}</span>

              <small>
                {file.type === 'folder' ? 'Папка' : 'Файл'}
              </small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  // ========================================
  // EDITOR
  // ========================================

  const renderEditor = () => (
    <div className="workspace-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CODE EDITOR</span>
          <h1>Редактор кода</h1>
          <p>Редактируй код в рабочей области.</p>
        </div>

        <div className="heading-actions">
          <button
            className="secondary-button"
            onClick={() => void copyCode()}
          >
            <Copy size={16} />
            Копировать
          </button>

          <button
            className="primary-button"
            onClick={() => setTerminalOpen(true)}
          >
            <Play size={16} />
            Запустить
          </button>
        </div>
      </div>

      <section className="editor-card">
        <div className="editor-toolbar">
          <div className="editor-tab">
            <FileCode2 size={16} />
            {activeFile === 'src' ? 'App.tsx' : activeFile}
          </div>

          <span className="editor-language">
            TypeScript React
          </span>
        </div>

        <textarea
          className="code-editor"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          spellCheck={false}
          aria-label="Редактор кода"
        />

        <div className="editor-footer">
          <span>UTF-8</span>
          <span>TypeScript JSX</span>
          <span>{code.split('\n').length} строк</span>
        </div>
      </section>
    </div>
  );

  // ========================================
  // TERMINAL
  // ========================================

  const renderTerminal = () => (
    <div className="workspace-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">DEVELOPMENT TOOLS</span>
          <h1>Terminal</h1>

          <p>
            Пока работает только демонстрационный вывод.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={() => setTerminalOutput([])}
        >
          <Trash2 size={16} />
          Очистить
        </button>
      </div>

      <section className="terminal-card">
        <div className="terminal-toolbar">
          <div className="terminal-dots">
            <span />
            <span />
            <span />
          </div>

          <span>DevMind Terminal</span>
          <Terminal size={17} />
        </div>

        <div className="terminal-output">
          {terminalOutput.map((line, index) => (
            <div
              className="terminal-line"
              key={`${index}-${line}`}
            >
              {line}
            </div>
          ))}
        </div>

        <form
          className="terminal-input-row"
          onSubmit={(event) => {
            event.preventDefault();
            runTerminalCommand();
          }}
        >
          <span>$</span>

          <input
            value={terminalCommand}
            onChange={(event) =>
              setTerminalCommand(event.target.value)
            }
            placeholder="Введите команду..."
          />

          <button
            type="submit"
            aria-label="Отправить команду"
          >
            <Send size={17} />
          </button>
        </form>
      </section>
    </div>
  );

  // ========================================
  // AI CHAT
  // ========================================

  const renderChat = () => (
    <div className="workspace-page chat-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            ARTIFICIAL INTELLIGENCE
          </span>

          <h1>AI Chat</h1>

          <p>
            Активный агент: {currentAgent?.name ?? activeAgent}
          </p>
        </div>
      </div>

      <ChatPanel
        selectedAgent={activeAgent}
        onAgentChange={handleAgentChange}
        onSendMessage={handleSendAIMessage}
      />
    </div>
  );

  // ========================================
  // AUTONOMOUS AGENT
  // ========================================

  const renderAutonomousAgent = () => (
    <div className="workspace-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            AUTONOMOUS DEVELOPMENT
          </span>

          <h1>Autonomous Agent</h1>

          <p>
            AI анализирует проект, предлагает изменения
            и ждёт твоего подтверждения.
          </p>
        </div>
      </div>

      <AutonomousAgentPanel
        files={getAgentProjectFiles()}
        onExecuteAction={executeAgentAction}
      />
    </div>
  );

  // ========================================
  // PAGE ROUTER
  // ========================================

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return renderDashboard();

      case 'Explorer':
        return renderExplorer();

      case 'Editor':
        return renderEditor();

      case 'Terminal':
        return renderTerminal();

      case 'AI Chat':
        return renderChat();

      case 'Autonomous Agent':
        return renderAutonomousAgent();

      case 'Agent History':
        return <AgentHistoryPanel />;

      case 'Settings':
        return (
          <Settings
            onBack={() => setActivePage('Dashboard')}
          />
        );

      default:
        return renderDashboard();
    }
  };

  // ========================================
  // SIDEBAR AND MAIN UI
  // ========================================

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${
          sidebarOpen ? '' : 'sidebar-hidden'
        }`}
      >
        <div className="brand">
          <div className="brand-logo">
            <BrainCircuit size={23} />
          </div>

          <div className="brand-text">
            <strong>DevMind</strong>
            <span>AI WORKSPACE</span>
          </div>

          <button
            className="icon-button sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Скрыть меню"
          >
            <PanelLeftClose size={18} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">D</div>

          <div>
            <strong>My Workspace</strong>
            <span>Personal account</span>
          </div>

          <ChevronDown size={16} />
        </div>

        <div className="sidebar-section">
          <span className="sidebar-label">WORKSPACE</span>

          <nav className="navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  className={`nav-item ${
                    activePage === item.name ? 'active' : ''
                  }`}
                  onClick={() => {
                    setActivePage(item.name);

                    if (item.name === 'Terminal') {
                      setTerminalOpen(false);
                    }
                  }}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>

                  {item.name === 'AI Chat' && (
                    <span className="nav-badge">AI</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-section agents-section">
          <div className="sidebar-label-row">
            <span className="sidebar-label">AI AGENTS</span>
            <Sparkles size={14} />
          </div>

          {agents.map((agent) => {
            const Icon = agent.icon;

            return (
              <button
                key={agent.id}
                className={`nav-item agent-nav ${
                  activeAgent === agent.id ? 'agent-active' : ''
                }`}
                onClick={() => selectAgent(agent.id)}
              >
                <Icon size={17} />
                <span>{agent.name}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span
              className={`status-dot ${
                aiStatus === 'online'
                  ? 'online'
                  : aiStatus === 'connecting'
                    ? 'connecting'
                    : 'offline'
              }`}
            />

            <span>
              {aiStatus === 'online'
                ? 'AI Connected'
                : aiStatus === 'connecting'
                  ? 'AI Connecting'
                  : 'AI Disconnected'}
            </span>
          </div>

          <button
            className={`nav-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={() => setActivePage('Settings')}
          >
            <SettingsIcon size={18} />
            <span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="user-avatar">D</div>

            <div>
              <strong>Developer</strong>
              <span>Free Workspace</span>
            </div>

            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <button
                className="icon-button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Показать меню"
              >
                <Menu size={19} />
              </button>
            )}

            <div className="breadcrumb">
              <span>DevMind AI</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-status">
              <span
                className={`status-dot ${
                  aiStatus === 'online'
                    ? 'online'
                    : aiStatus === 'connecting'
                      ? 'connecting'
                      : 'offline'
                }`}
              />

              <span>
                {aiStatus === 'online'
                  ? 'AI Connected'
                  : aiStatus === 'connecting'
                    ? 'Connecting'
                    : 'AI Offline'}
              </span>
            </div>

            <button
              className="icon-button"
              onClick={() => setChatOpen((value) => !value)}
              title="Показать или скрыть AI Chat"
              aria-label="Переключить боковой чат"
            >
              <PanelRightClose size={18} />
            </button>

            <button
              className="icon-button"
              onClick={() => setActivePage('Settings')}
              aria-label="Настройки"
            >
              <SettingsIcon size={18} />
            </button>

            <div className="topbar-avatar">D</div>
          </div>
        </header>

        <div className="page-container">
          {renderPage()}
        </div>

        <footer className="app-footer">
          <div className="footer-left">
            <span>
              <Wifi size={13} />
              DevMind UI
            </span>

            <span>
              <CheckCircle2 size={13} />
              Ready
            </span>
          </div>

          <div className="footer-right">
            <span>AI connection: Backend required</span>
            <span>Version 1.0.0</span>
          </div>
        </footer>
      </main>

      {/* CHAT SIDEBAR */}

      {chatOpen && activePage !== 'AI Chat' && (
        <aside className="chat-sidebar">
          <ChatPanel
            selectedAgent={activeAgent}
            onAgentChange={handleAgentChange}
            onSendMessage={handleSendAIMessage}
          />
        </aside>
      )}

      {/* FLOATING TERMINAL */}

      {terminalOpen && activePage !== 'Terminal' && (
        <button
          className="floating-terminal"
          onClick={() => {
            setActivePage('Terminal');
            setTerminalOpen(false);
          }}
        >
          <Terminal size={16} />
          Terminal
        </button>
      )}
    </div>
  );
}

export default App;
