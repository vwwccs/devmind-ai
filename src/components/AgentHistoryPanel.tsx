
import { useState } from 'react';
import {
  Activity,
  Archive,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  RefreshCw,
  FileText,
  History,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';

import {
  getAgentHistory,
  getAgentBackups,
  getAgentSessions,
  getAgentHistoryStats,
  clearAgentHistory,
  deleteAgentBackup,
  deleteAgentSession,
  type AgentHistoryEntry,
  type AgentBackup,
  type AgentSession,
} from '../services/agentHistory';

import './AgentHistoryPanel.css';

type Tab = 'history' | 'backups' | 'sessions';

export default function AgentHistoryPanel() {
  const [activeTab, setActiveTab] = useState<Tab>('history');

  const [history, setHistory] = useState<AgentHistoryEntry[]>(
    () => getAgentHistory()
  );

  const [backups, setBackups] = useState<AgentBackup[]>(
    () => getAgentBackups()
  );

  const [sessions, setSessions] = useState<AgentSession[]>(
    () => getAgentSessions()
  );

  const [stats, setStats] = useState(
    () => getAgentHistoryStats()
  );

  function refreshData() {
    setHistory(getAgentHistory());
    setBackups(getAgentBackups());
    setSessions(getAgentSessions());
    setStats(getAgentHistoryStats());
  }

  function handleClearHistory() {
    if (!window.confirm('Очистить всю историю действий агента?')) {
      return;
    }

    clearAgentHistory();
    refreshData();
  }

  function handleDeleteBackup(id: string) {
    if (!window.confirm('Удалить эту резервную копию?')) {
      return;
    }

    deleteAgentBackup(id);
    refreshData();
  }

  function handleDeleteSession(id: string) {
    if (!window.confirm('Удалить эту сессию из истории?')) {
      return;
    }

    deleteAgentSession(id);
    refreshData();
  }

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return 'Неизвестная дата';
    }

    return date.toLocaleString('ru-RU');
  }

  function getStatusLabel(status: string) {
    switch (status) {
      case 'completed':
        return 'Выполнено';
      case 'failed':
        return 'Ошибка';
      case 'skipped':
        return 'Пропущено';
      default:
        return status;
    }
  }

  function getActionLabel(type: string) {
    const labels: Record<string, string> = {
      create_file: 'Создание файла',
      update_file: 'Изменение файла',
      create_folder: 'Создание папки',
      rename_file: 'Переименование',
      delete_file: 'Удаление файла',
    };

    return labels[type] || type;
  }

  return (
    <div className="agent-history">
      <div className="agent-history-header">
        <div>
          <div className="agent-history-title">
            <History size={24} />
            <h2>Agent History</h2>
          </div>

          <p>
            История работы автономного AI-агента
          </p>
        </div>

        <button
          className="agent-history-refresh"
          onClick={refreshData}
          title="Обновить данные"
        >
          <RefreshCw size={17} />
          Обновить
        </button>
      </div>

      <div className="agent-history-stats">
        <div className="agent-stat-card">
          <Activity size={20} />
          <span>Всего действий</span>
          <strong>{stats.totalActions}</strong>
        </div>

        <div className="agent-stat-card success">
          <CheckCircle2 size={20} />
          <span>Выполнено</span>
          <strong>{stats.completed}</strong>
        </div>

        <div className="agent-stat-card danger">
          <XCircle size={20} />
          <span>Ошибки</span>
          <strong>{stats.failed}</strong>
        </div>

        <div className="agent-stat-card">
          <Archive size={20} />
          <span>Резервные копии</span>
          <strong>{stats.backups}</strong>
        </div>

        <div className="agent-stat-card">
          <BarChart3 size={20} />
          <span>Сессии</span>
          <strong>{stats.sessions}</strong>
        </div>
      </div>

      <div className="agent-history-tabs">
        <button
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => setActiveTab('history')}
        >
          <Activity size={16} />
          История
        </button>

        <button
          className={activeTab === 'backups' ? 'active' : ''}
          onClick={() => setActiveTab('backups')}
        >
          <Archive size={16} />
          Резервные копии
        </button>

        <button
          className={activeTab === 'sessions' ? 'active' : ''}
          onClick={() => setActiveTab('sessions')}
        >
          <Clock size={16} />
          Сессии
        </button>
      </div>

      <div className="agent-history-content">
        {activeTab === 'history' && (
          <section>
            <div className="agent-history-section-header">
              <h3>История действий</h3>

              <button
                className="agent-history-danger-button"
                onClick={handleClearHistory}
                disabled={history.length === 0}
              >
                <Trash2 size={15} />
                Очистить
              </button>
            </div>

            {history.length === 0 ? (
              <div className="agent-history-empty">
                <Activity size={32} />
                <strong>История пока пуста</strong>
                <span>
                  Здесь появятся действия AI-агента.
                </span>
              </div>
            ) : (
              <div className="agent-history-list">
                {history.map((entry) => (
                  <div className="agent-history-item" key={entry.id}>
                    <div className="agent-history-item-icon">
                      {entry.status === 'completed' ? (
                        <CheckCircle2 className="green" size={19} />
                      ) : entry.status === 'failed' ? (
                        <XCircle className="red" size={19} />
                      ) : (
                        <ShieldCheck size={19} />
                      )}
                    </div>

                    <div className="agent-history-item-main">
                      <strong>
                        {getActionLabel(entry.type)}
                      </strong>

                      <code>{entry.path}</code>

                      <p>{entry.description}</p>

                      <span className="agent-history-message">
                        {entry.message}
                      </span>

                      <small>{formatDate(entry.createdAt)}</small>
                    </div>

                    <span
                      className={`agent-history-status ${entry.status}`}
                    >
                      {getStatusLabel(entry.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'backups' && (
          <section>
            <div className="agent-history-section-header">
              <h3>Резервные копии</h3>
              <span>{backups.length} копий</span>
            </div>

            {backups.length === 0 ? (
              <div className="agent-history-empty">
                <Archive size={32} />
                <strong>Резервных копий пока нет</strong>
                <span>
                  Они появятся после подключения автоматического
                  резервного копирования.
                </span>
              </div>
            ) : (
              <div className="agent-history-list">
                {backups.map((backup) => (
                  <div className="agent-history-item" key={backup.id}>
                    <div className="agent-history-item-icon">
                      <FileText size={19} />
                    </div>

                    <div className="agent-history-item-main">
                      <strong>{backup.path}</strong>
                      <p>{backup.reason}</p>
                      <small>{formatDate(backup.createdAt)}</small>
                    </div>

                    <button
                      className="agent-history-delete"
                      onClick={() => handleDeleteBackup(backup.id)}
                      title="Удалить резервную копию"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'sessions' && (
          <section>
            <div className="agent-history-section-header">
              <h3>Сессии агента</h3>
              <span>{sessions.length} сессий</span>
            </div>

            {sessions.length === 0 ? (
              <div className="agent-history-empty">
                <Clock size={32} />
                <strong>Сессий пока нет</strong>
                <span>
                  Здесь будет история анализов проекта.
                </span>
              </div>
            ) : (
              <div className="agent-history-list">
                {sessions.map((session) => (
                  <div className="agent-history-item" key={session.id}>
                    <div className="agent-history-item-icon">
                      <History size={19} />
                    </div>

                    <div className="agent-history-item-main">
                      <strong>{session.task}</strong>
                      <p>{session.summary}</p>

                      <span className="agent-history-message">
                        Действий в плане: {session.actionsCount}
                      </span>

                      <small>{formatDate(session.createdAt)}</small>
                    </div>

                    <button
                      className="agent-history-delete"
                      onClick={() => handleDeleteSession(session.id)}
                      title="Удалить сессию"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
