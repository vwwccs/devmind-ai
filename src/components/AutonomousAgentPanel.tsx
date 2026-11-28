
import { useState } from 'react';

import {
  analyzeProject,
  executeApprovedPlan,
  type AgentPlan,
  type AgentAction,
  type AgentActionResult,
  type ProjectFile,
} from '../services/autonomousAgent';

import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  FolderPlus,
  Loader2,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Pencil,
  Plus,
} from 'lucide-react';

type Props = {
  files: ProjectFile[];
  onExecuteAction: (action: AgentAction) => Promise<void>;
};

function getActionLabel(type: AgentAction['type']): string {
  const labels: Record<AgentAction['type'], string> = {
    create_file: 'Создать файл',
    update_file: 'Изменить файл',
    create_folder: 'Создать папку',
    rename_file: 'Переименовать',
    delete_file: 'Удалить',
  };

  return labels[type];
}

function getActionIcon(type: AgentAction['type']) {
  switch (type) {
    case 'create_file':
      return Plus;
    case 'update_file':
      return Pencil;
    case 'create_folder':
      return FolderPlus;
    case 'rename_file':
      return RefreshCw;
    case 'delete_file':
      return Trash2;
  }
}

export default function AutonomousAgentPanel({
  files,
  onExecuteAction,
}: Props) {
  const [task, setTask] = useState('');
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  const [results, setResults] = useState<AgentActionResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!task.trim()) {
      setError('Сначала опиши задачу для агента.');
      return;
    }

    setLoading(true);
    setError('');
    setPlan(null);
    setResults([]);

    try {
      const nextPlan = await analyzeProject(task, files, {
        useMemory: true,
      });

      setPlan(nextPlan);

      if (nextPlan.actions.length === 0) {
        setError('AI не предложил изменений для этого проекта.');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось проанализировать проект.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async () => {
    if (!plan || executing) return;

    setExecuting(true);
    setError('');
    setResults([]);

    try {
      const executionResults = await executeApprovedPlan(
        plan,
        async (action) => {
          return window.confirm(
            `Разрешить действие?\n\n` +
            `${getActionLabel(action.type)}\n` +
            `Путь: ${action.path}\n` +
            (action.newPath
              ? `Новый путь: ${action.newPath}\n`
              : '') +
            `Причина: ${action.reason}\n\n` +
            `Подтверди действие, чтобы продолжить.`
          );
        },
        onExecuteAction
      );

      setResults(executionResults);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ошибка выполнения плана.'
      );
    } finally {
      setExecuting(false);
    }
  };

  const completedCount = results.filter(
    (item) => item.status === 'completed'
  ).length;

  const failedCount = results.filter(
    (item) => item.status === 'failed'
  ).length;

  return (
    <div className="autonomous-agent-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">AUTONOMOUS DEVELOPMENT</span>
          <h1>Autonomous Agent</h1>
          <p>
            AI анализирует проект, предлагает изменения и ждёт твоего разрешения.
          </p>
        </div>

        <div className="autonomous-status">
          <span className="status-dot online" />
          Planning Mode
        </div>
      </div>

      <section className="content-card autonomous-intro">
        <div className="autonomous-icon">
          <Sparkles size={25} />
        </div>

        <div>
          <h2>Твой AI-разработчик</h2>
          <p>
            Агент может изучать переданные файлы, искать проблемы,
            предлагать изменения и выполнять подтверждённые действия.
          </p>
        </div>
      </section>

      <section className="content-card autonomous-task">
        <div className="section-heading">
          <div>
            <h2>Задача для агента</h2>
            <p>Опиши, что нужно сделать с проектом.</p>
          </div>

          <Activity size={19} className="muted-icon" />
        </div>

        <textarea
          className="autonomous-task-input"
          value={task}
          onChange={(event) => setTask(event.target.value)}
          placeholder="Например: проанализируй проект, найди ошибки и предложи улучшения..."
          rows={5}
          disabled={loading || executing}
        />

        <div className="autonomous-controls">
          <span>
            <FileCode2 size={15} />
            Передано файлов: {files.length}
          </span>

          <button
            className="primary-button"
            onClick={handleAnalyze}
            disabled={loading || executing || !task.trim()}
          >
            {loading ? (
              <Loader2 size={17} className="spin" />
            ) : (
              <Sparkles size={17} />
            )}

            {loading ? 'Анализирую...' : 'Анализировать проект'}
          </button>
        </div>
      </section>

      {error && (
        <div className="autonomous-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <section className="content-card autonomous-loading">
          <Loader2 size={25} className="spin" />
          <div>
            <strong>AI анализирует проект</strong>
            <p>Изучает файлы и составляет план изменений.</p>
          </div>
        </section>
      )}

      {plan && (
        <section className="content-card autonomous-plan">
          <div className="section-heading">
            <div>
              <span className="eyebrow">PROPOSED PLAN</span>
              <h2>{plan.title}</h2>
              <p>{plan.summary}</p>
            </div>

            <ShieldCheck
              size={23}
              className="success-icon"
            />
          </div>

          <div className="autonomous-plan-info">
            <span>{plan.actions.length} действий предложено</span>
            <span>Все требуют подтверждения</span>
          </div>

          <div className="autonomous-action-list">
            {plan.actions.map((action, index) => {
              const Icon = getActionIcon(action.type);

              return (
                <div
                  className="autonomous-action"
                  key={action.id}
                >
                  <div className="autonomous-action-number">
                    {index + 1}
                  </div>

                  <div className="autonomous-action-icon">
                    <Icon size={18} />
                  </div>

                  <div className="autonomous-action-content">
                    <strong>
                      {getActionLabel(action.type)}
                    </strong>

                    <code>{action.path}</code>

                    {action.newPath && (
                      <code>→ {action.newPath}</code>
                    )}

                    <p>{action.reason}</p>
                  </div>

                  <ChevronDown
                    size={17}
                    className="muted-icon"
                  />
                </div>
              );
            })}
          </div>

          {plan.actions.length > 0 && (
            <div className="autonomous-approval">
              <div>
                <ShieldCheck size={19} />
                <span>
                  Каждое действие будет отдельно согласовано.
                </span>
              </div>

              <button
                className="primary-button"
                onClick={handleExecute}
                disabled={executing}
              >
                {executing ? (
                  <Loader2 size={17} className="spin" />
                ) : (
                  <Play size={17} />
                )}

                {executing
                  ? 'Выполнение...'
                  : 'Выполнить план'}
              </button>
            </div>
          )}
        </section>
      )}

      {results.length > 0 && (
        <section className="content-card autonomous-results">
          <div className="section-heading">
            <div>
              <h2>Результаты выполнения</h2>
              <p>
                Успешно: {completedCount} · Ошибки: {failedCount}
              </p>
            </div>

            <CheckCircle2
              size={22}
              className="success-icon"
            />
          </div>

          {results.map((result) => (
            <div
              className="autonomous-result"
              key={result.actionId}
            >
              {result.status === 'completed' ? (
                <CheckCircle2 size={18} className="success-icon" />
              ) : result.status === 'failed' ? (
                <AlertCircle size={18} className="error-icon" />
              ) : (
                <ShieldCheck size={18} className="muted-icon" />
              )}

              <span>{result.message}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
