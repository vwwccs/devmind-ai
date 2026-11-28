
import { useState } from 'react';
import {
  Activity,
  Bot,
  BrainCircuit,
  Bug,
  CheckCircle2,
  ChevronDown,
  Code2,
  Command,
  FileCode2,
  Folder,
  FolderPlus,
  Globe,
  LayoutDashboard,
  MessageSquare,
  Monitor,
  Play,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
  Zap,
} from 'lucide-react';

type Agent = {
  name: string;
  description: string;
  icon: typeof Bot;
};

const agents: Agent[] = [
  { name: 'Architect', description: 'Архитектура проектов', icon: BrainCircuit },
  { name: 'Developer', description: 'Написание кода', icon: Code2 },
  { name: 'Debugger', description: 'Поиск ошибок', icon: Bug },
  { name: 'Security', description: 'Анализ безопасности', icon: ShieldCheck },
];

const initialFiles = [
  { name: 'src', type: 'folder' },
  { name: 'App.tsx', type: 'file' },
  { name: 'package.json', type: 'file' },
  { name: 'README.md', type: 'file' },
];

export default function App() {
  const [activeAgent, setActiveAgent] = useState('Developer');
  const [activeTab, setActiveTab] = useState('App.tsx');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Привет! Я DevMind AI. Я помогу создавать проекты, писать код, находить ошибки и анализировать приложения. Что будем создавать?',
    },
  ]);
  const [projectName, setProjectName] = useState('Мой первый проект');
  const [showProjectInput, setShowProjectInput] = useState(false);
  const [projects, setProjects] = useState(['Мой первый проект']);

  function sendMessage() {
    const text = message.trim();

    if (!text) return;

    setMessages((previous) => [
      ...previous,
      { role: 'user', text },
      {
        role: 'assistant',
        text: 'Сообщение принято. AI-подключение будет добавлено на следующем этапе разработки. Сейчас интерфейс работает в демонстрационном режиме.',
      },
    ]);

    setMessage('');
  }

  function createProject() {
    const name = projectName.trim();

    if (!name) return;

    setProjects((previous) => [...previous, name]);
    setProjectName('');
    setShowProjectInput(false);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={23} />
          </div>
          <div>
            <div className="brand-name">DevMind <span>AI</span></div>
            <div className="brand-subtitle">ULTIMATE WORKSPACE</div>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          <button className="nav-item active">
            <LayoutDashboard size={18} /> Обзор
          </button>
          <button className="nav-item">
            <Code2 size={18} /> AI Editor
          </button>
          <button className="nav-item">
            <MessageSquare size={18} /> AI Chat
          </button>
          <button className="nav-item">
            <Folder size={18} /> Проекты
          </button>
          <button className="nav-item">
            <Terminal size={18} /> Терминал
          </button>
        </nav>

        <div className="sidebar-divider" />

        <div className="workspace-label">AI AGENTS</div>

        <div className="agent-list">
          {agents.map((agent) => {
            const Icon = agent.icon;

            return (
              <button
                key={agent.name}
                className={`agent-item ${activeAgent === agent.name ? 'selected' : ''}`}
                onClick={() => setActiveAgent(agent.name)}
              >
                <Icon size={17} />
                <span>{agent.name}</span>
                {activeAgent === agent.name && <span className="agent-dot" />}
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={18} /> Настройки
          </button>

          <div className="profile-card">
            <div className="avatar">DM</div>
            <div className="profile-info">
              <strong>Developer</strong>
              <span>Personal workspace</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Overview</strong>
          </div>

          <div className="topbar-right">
            <div className="connection-status">
              <span className="status-dot" />
              Interface online
            </div>
            <button className="icon-button" title="Поиск">
              <Search size={18} />
            </button>
            <button className="icon-button" title="Настройки">
              <Settings size={18} />
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} /> YOUR AI DEVELOPMENT ENVIRONMENT
              </div>
              <h1>Добро пожаловать в <span>DevMind AI</span></h1>
              <p>Твоя единая среда для разработки, автоматизации и искусственного интеллекта.</p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowProjectInput(true)}
            >
              <Plus size={18} /> Новый проект
            </button>
          </section>

          {showProjectInput && (
            <div className="project-create">
              <input
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="Название проекта"
              />
              <button className="primary-button" onClick={createProject}>
                Создать
              </button>
              <button
                className="secondary-button"
                onClick={() => setShowProjectInput(false)}
              >
                Отмена
              </button>
            </div>
          )}

          <section className="status-grid">
            <div className="status-card">
              <div className="status-card-top">
                <span>AI SYSTEM</span>
                <BrainCircuit size={19} />
              </div>
              <div className="status-value">Ready</div>
              <div className="status-description">
                <CheckCircle2 size={14} /> Интерфейс запущен
              </div>
            </div>

            <div className="status-card">
              <div className="status-card-top">
                <span>LOCAL AI</span>
                <Monitor size={19} />
              </div>
              <div className="status-value">Not connected</div>
              <div className="status-description muted">
                <Activity size={14} /> Ожидает настройки Ollama
              </div>
            </div>

            <div className="status-card">
              <div className="status-card-top">
                <span>CLOUD AI</span>
                <Globe size={19} />
              </div>
              <div className="status-value">Not connected</div>
              <div className="status-description muted">
                <Wifi size={14} /> Требуется API-подключение
              </div>
            </div>

            <div className="status-card">
              <div className="status-card-top">
                <span>ACTIVE AGENT</span>
                <Zap size={19} />
              </div>
              <div className="status-value">{activeAgent}</div>
              <div className="status-description">
                <CheckCircle2 size={14} /> Агент выбран
              </div>
            </div>
          </section>

          <section className="work-grid">
            <div className="panel project-panel">
              <div className="panel-heading">
                <div>
                  <h2>Мои проекты</h2>
                  <p>Твои рабочие пространства</p>
                </div>
                <button
                  className="icon-button"
                  onClick={() => setShowProjectInput(true)}
                >
                  <FolderPlus size={18} />
                </button>
              </div>

              <div className="project-list">
                {projects.map((project, index) => (
                  <button
                    key={`${project}-${index}`}
                    className="project-row"
                    onClick={() => setActiveTab('App.tsx')}
                  >
                    <div className="project-icon">
                      <Folder size={19} />
                    </div>
                    <div className="project-info">
                      <strong>{project}</strong>
                      <span>Cloud workspace · Demo</span>
                    </div>
                    <span className="project-arrow">›</span>
                  </button>
                ))}
              </div>

              <div className="panel-footer">
                <span>{projects.length} проекта</span>
                <span>Cloud storage — не подключено</span>
              </div>
            </div>

            <div className="panel editor-panel">
              <div className="panel-heading">
                <div>
                  <h2>Code Workspace</h2>
                  <p>Предпросмотр файлов проекта</p>
                </div>
                <div className="editor-actions">
                  <button className="icon-button" title="Запустить">
                    <Play size={16} />
                  </button>
                  <button className="icon-button" title="Ещё">
                    <Command size={17} />
                  </button>
                </div>
              </div>

              <div className="editor-tabs">
                <div className="editor-tab active">
                  <FileCode2 size={15} />
                  {activeTab}
                </div>
              </div>

              <div className="file-preview">
                {initialFiles.map((file) => (
                  <div className="file-row" key={file.name}>
                    {file.type === 'folder' ? (
                      <Folder size={16} />
                    ) : (
                      <FileCode2 size={16} />
                    )}
                    {file.name}
                  </div>
                ))}
              </div>

              <div className="editor-note">
                <Code2 size={15} />
                Редактор Monaco будет подключён на следующем этапе.
              </div>
            </div>
          </section>

          <section className="panel chat-panel">
            <div className="panel-heading">
              <div>
                <h2><Bot size={19} /> DevMind AI Assistant</h2>
                <p>Твой AI-помощник для разработки</p>
              </div>

              <div className="agent-selector">
                <span>Agent:</span>
                <strong>{activeAgent}</strong>
                <ChevronDown size={15} />
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((item, index) => (
                <div
                  className={`chat-message ${item.role}`}
                  key={`${item.role}-${index}`}
                >
                  <div className="chat-avatar">
                    {item.role === 'assistant' ? <BrainCircuit size={17} /> : 'You'}
                  </div>
                  <div className="message-content">
                    <strong>{item.role === 'assistant' ? 'DevMind AI' : 'Ты'}</strong>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="chat-input-area">
              <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') sendMessage();
                }}
                placeholder={`Спроси ${activeAgent}, что нужно сделать...`}
              />
              <button
                className="send-button"
                onClick={sendMessage}
                disabled={!message.trim()}
                title="Отправить сообщение"
              >
                <Send size={18} />
              </button>
            </div>

            <div className="chat-hint">
              <Sparkles size={13} />
              Сейчас работает демонстрационный режим. AI API подключим отдельно.
            </div>
          </section>
        </div>

        <footer className="app-footer">
          <div><span className="footer-dot" /> DevMind AI Workspace</div>
          <div>Version 1.0.0 · Hybrid AI Architecture</div>
        </footer>
      </main>
    </div>
  );
}
