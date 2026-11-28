
import { useMemo, useState } from 'react';
import './Dashboard.css';

import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock3,
  Code2,
  Cpu,
  FolderCode,
  Github,
  HardDrive,
  LayoutDashboard,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
  type LucideIcon,
} from 'lucide-react';

import './Dashboard.css';

interface DashboardProps {
  onNavigate?: (page: string) => void;
  onCreateProject?: () => void;
}

interface StatItem {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: LucideIcon;
  color: string;
}

interface Project {
  id: number;
  name: string;
  description: string;
  language: string;
  updated: string;
  progress: number;
  color: string;
}

interface Agent {
  name: string;
  description: string;
  icon: LucideIcon;
  status: 'online' | 'idle';
  color: string;
}

const stats: StatItem[] = [
  {
    title: 'Всего проектов',
    value: '12',
    change: '+2 за неделю',
    positive: true,
    icon: FolderCode,
    color: 'blue',
  },
  {
    title: 'AI-запросы',
    value: '248',
    change: '+18% за неделю',
    positive: true,
    icon: MessageSquare,
    color: 'purple',
  },
  {
    title: 'Выполнено задач',
    value: '86',
    change: '+12 за неделю',
    positive: true,
    icon: CheckCircle2,
    color: 'green',
  },
  {
    title: 'Время работы',
    value: '32 ч',
    change: 'За последние 7 дней',
    positive: true,
    icon: Clock3,
    color: 'orange',
  },
];

const initialProjects: Project[] = [
  {
    id: 1,
    name: 'DevMind AI',
    description: 'AI Coding Assistant',
    language: 'TypeScript',
    updated: 'Сегодня',
    progress: 75,
    color: 'blue',
  },
  {
    id: 2,
    name: 'Pole Chudes AI',
    description: 'AI Game Platform',
    language: 'JavaScript',
    updated: 'Вчера',
    progress: 90,
    color: 'purple',
  },
  {
    id: 3,
    name: 'EduRate',
    description: 'University Management',
    language: 'JavaScript',
    updated: '2 дня назад',
    progress: 60,
    color: 'green',
  },
];

const agents: Agent[] = [
  {
    name: 'Developer',
    description: 'Разработка и написание кода',
    icon: Code2,
    status: 'online',
    color: 'blue',
  },
  {
    name: 'Architect',
    description: 'Архитектура проектов',
    icon: LayoutDashboard,
    status: 'online',
    color: 'purple',
  },
  {
    name: 'Debugger',
    description: 'Поиск и исправление ошибок',
    icon: Terminal,
    status: 'idle',
    color: 'orange',
  },
  {
    name: 'Security',
    description: 'Анализ безопасности',
    icon: ShieldCheck,
    status: 'idle',
    color: 'green',
  },
];

const activities = [
  {
    id: 1,
    title: 'Создан проект DevMind AI',
    description: 'Новый проект добавлен в рабочее пространство',
    time: 'Сегодня, 14:32',
    icon: FolderCode,
    color: 'blue',
  },
  {
    id: 2,
    title: 'AI Developer запущен',
    description: 'Демонстрационный агент готов к работе',
    time: 'Сегодня, 13:15',
    icon: Bot,
    color: 'purple',
  },
  {
    id: 3,
    title: 'Редактор открыт',
    description: 'Monaco Editor готов к редактированию',
    time: 'Сегодня, 11:40',
    icon: Code2,
    color: 'green',
  },
];

export default function Dashboard({
  onNavigate,
  onCreateProject,
}: DashboardProps) {
  const [projects] = useState<Project[]>(initialProjects);

  const onlineAgents = useMemo(
    () => agents.filter((agent) => agent.status === 'online').length,
    []
  );

  const handleNavigate = (page: string) => {
    onNavigate?.(page);
  };

  return (
    <main className="dashboard">
      <section className="dashboard-header">
        <div className="dashboard-heading">
          <div className="dashboard-eyebrow">
            <Sparkles size={14} />
            AI WORKSPACE
          </div>

          <h1>
            Добро пожаловать в <span>DevMind AI</span>
          </h1>

          <p>
            Твоё единое пространство для разработки, автоматизации
            и работы с искусственным интеллектом.
          </p>
        </div>

        <button
          className="dashboard-create-button"
          onClick={onCreateProject}
          type="button"
        >
          <Plus size={18} />
          Новый проект
        </button>
      </section>

      <section className="dashboard-status">
        <div className="dashboard-status-indicator">
          <span className="dashboard-status-dot" />
          Workspace активен
        </div>

        <div className="dashboard-status-divider" />

        <div className="dashboard-status-item">
          <Bot size={15} />
          {onlineAgents} AI-агента активны
        </div>

        <div className="dashboard-status-item">
          <Cpu size={15} />
          Готовность интерфейса
        </div>
      </section>

      <section className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className="dashboard-stat-card"
              key={stat.title}
            >
              <div className="dashboard-stat-top">
                <div className={`dashboard-stat-icon ${stat.color}`}>
                  <Icon size={20} />
                </div>

                <span className="dashboard-stat-change">
                  {stat.positive ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <ArrowDownRight size={14} />
                  )}
                  {stat.change}
                </span>
              </div>

              <div className="dashboard-stat-value">
                {stat.value}
              </div>

              <div className="dashboard-stat-title">
                {stat.title}
              </div>
            </article>
          );
        })}
      </section>

      <section className="dashboard-main-grid">
        <div className="dashboard-panel dashboard-projects-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Мои проекты</h2>
              <p>Недавно открытые проекты</p>
            </div>

            <button
              className="dashboard-text-button"
              onClick={() => handleNavigate('projects')}
              type="button"
            >
              Все проекты
            </button>
          </div>

          <div className="dashboard-project-list">
            {projects.map((project) => (
              <article
                className="dashboard-project"
                key={project.id}
              >
                <div
                  className={`dashboard-project-icon ${project.color}`}
                >
                  <FolderCode size={21} />
                </div>

                <div className="dashboard-project-info">
                  <div className="dashboard-project-title-row">
                    <h3>{project.name}</h3>
                    <span className="dashboard-project-updated">
                      {project.updated}
                    </span>
                  </div>

                  <p>{project.description}</p>

                  <div className="dashboard-project-progress">
                    <div className="dashboard-progress-track">
                      <div
                        className={`dashboard-progress-fill ${project.color}`}
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>

                    <span>{project.progress}%</span>
                  </div>

                  <span className="dashboard-project-language">
                    <Code2 size={12} />
                    {project.language}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <button
            className="dashboard-add-project"
            onClick={onCreateProject}
            type="button"
          >
            <Plus size={17} />
            Создать новый проект
          </button>
        </div>

        <div className="dashboard-panel dashboard-agents-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>AI-агенты</h2>
              <p>Твои интеллектуальные помощники</p>
            </div>

            <button
              className="dashboard-icon-button"
              onClick={() => handleNavigate('agents')}
              type="button"
              title="Все агенты"
            >
              <Zap size={17} />
            </button>
          </div>

          <div className="dashboard-agent-list">
            {agents.map((agent) => {
              const Icon = agent.icon;

              return (
                <article
                  className="dashboard-agent"
                  key={agent.name}
                >
                  <div
                    className={`dashboard-agent-icon ${agent.color}`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="dashboard-agent-info">
                    <h3>{agent.name}</h3>
                    <p>{agent.description}</p>
                  </div>

                  <div
                    className={`dashboard-agent-status ${agent.status}`}
                  >
                    <span />
                    {agent.status === 'online' ? 'Активен' : 'Ожидание'}
                  </div>
                </article>
              );
            })}
          </div>

          <button
            className="dashboard-agent-button"
            onClick={() => handleNavigate('chat')}
            type="button"
          >
            <Sparkles size={16} />
            Открыть AI Chat
          </button>
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="dashboard-panel dashboard-activity-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Последняя активность</h2>
              <p>События рабочего пространства</p>
            </div>

            <Activity size={19} className="dashboard-muted-icon" />
          </div>

          <div className="dashboard-activity-list">
            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div
                  className="dashboard-activity"
                  key={activity.id}
                >
                  <div
                    className={`dashboard-activity-icon ${activity.color}`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="dashboard-activity-content">
                    <h3>{activity.title}</h3>
                    <p>{activity.description}</p>
                    <span>{activity.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dashboard-panel dashboard-system-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Система</h2>
              <p>Состояние компонентов</p>
            </div>

            <Cpu size={19} className="dashboard-muted-icon" />
          </div>

          <div className="dashboard-system-list">
            <div className="dashboard-system-item">
              <div className="dashboard-system-label">
                <Cpu size={17} />
                <span>AI Workspace</span>
              </div>
              <span className="dashboard-system-badge demo">
                Demo
              </span>
            </div>

            <div className="dashboard-system-item">
              <div className="dashboard-system-label">
                <Code2 size={17} />
                <span>Monaco Editor</span>
              </div>
              <span className="dashboard-system-badge ready">
                Ready
              </span>
            </div>

            <div className="dashboard-system-item">
              <div className="dashboard-system-label">
                <HardDrive size={17} />
                <span>Cloud Storage</span>
              </div>
              <span className="dashboard-system-badge pending">
                Pending
              </span>
            </div>

            <div className="dashboard-system-item">
              <div className="dashboard-system-label">
                <Github size={17} />
                <span>GitHub</span>
              </div>
              <span className="dashboard-system-badge pending">
                Pending
              </span>
            </div>
          </div>

          <div className="dashboard-system-note">
            <Sparkles size={15} />
            Подключение сервисов будет добавлено на следующих этапах.
          </div>
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>DevMind AI Workspace</span>
        <span>Version 1.0.0 · Development Preview</span>
      </footer>
    </main>
  );
}
