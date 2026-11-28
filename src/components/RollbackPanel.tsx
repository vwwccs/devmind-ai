
import { useEffect, useState } from 'react';
import {
  Archive,
  RotateCcw,
  Search,
  Clock,
  FileText,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

import {
  getAgentBackups,
  type AgentBackup,
} from '../services/agentHistory';

import {
  restoreBackup,
  type RollbackResult,
} from '../services/rollback';

type Props = {
  readFile: (path: string) => Promise<string | null>;
  writeFile: (
    path: string,
    content: string,
    existed: boolean
  ) => Promise<void>;
};

export default function RollbackPanel({
  readFile,
  writeFile,
}: Props) {
  const [backups, setBackups] = useState<AgentBackup[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AgentBackup | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<RollbackResult | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = () => {
    setBackups(getAgentBackups());
  };

  useEffect(() => {
    refresh();
  }, []);

  const filteredBackups = backups.filter((backup) =>
    backup.path.toLowerCase().includes(search.toLowerCase())
  );

  const openPreview = async (backup: AgentBackup) => {
    setSelected(backup);
    setResult(null);
    setPreview(null);

    try {
      const current = await readFile(backup.path);
      setPreview(current);
    } catch {
      setPreview(null);
    }
  };

  const handleRestore = async () => {
    if (!selected) return;

    const confirmed = window.confirm(
      `Восстановить предыдущую версию файла?\n\n${selected.path}\n\nТекущее содержимое будет заменено.`
    );

    if (!confirmed) return;

    setLoading(true);
    setResult(null);

    try {
      const restoreResult = await restoreBackup(
        selected.id,
        async (path, content, existed) => {
          await writeFile(path, content, existed);
        }
      );

      setResult(restoreResult);
      refresh();

      if (restoreResult.success) {
        setPreview(selected.content);
      }
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: 'rgba(255,255,255,0.035)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 13,
    padding: 16,
  };

  const buttonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 14px',
    borderRadius: 9,
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(59,130,246,0.14)',
    color: '#60a5fa',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600 as const,
  };

  return (
    <div
      style={{
        padding: 24,
        height: '100%',
        overflow: 'auto',
        color: '#e4e4e7',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 23,
              margin: 0,
            }}
          >
            <RotateCcw color="#60a5fa" />
            Rollback Center
          </h1>

          <p style={{ color: '#71717a', fontSize: 13 }}>
            Управление версиями и восстановление файлов
          </p>
        </div>

        <button onClick={refresh} style={buttonStyle}>
          <RefreshCw size={15} />
          Обновить
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
          marginBottom: 22,
        }}
      >
        <div style={cardStyle}>
          <Archive color="#a78bfa" size={21} />
          <h2 style={{ fontSize: 25, margin: '12px 0 4px' }}>
            {backups.length}
          </h2>
          <span style={{ color: '#71717a', fontSize: 12 }}>
            Сохранённых копий
          </span>
        </div>

        <div style={cardStyle}>
          <ShieldCheck color="#22c55e" size={21} />
          <h2 style={{ fontSize: 25, margin: '12px 0 4px' }}>
            Protected
          </h2>
          <span style={{ color: '#71717a', fontSize: 12 }}>
            Подтверждение перед восстановлением
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 18,
          alignItems: 'start',
        }}
      >
        {/* BACKUP LIST */}

        <section style={cardStyle}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>
            Резервные копии
          </h2>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#09090b',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '10px 12px',
              borderRadius: 8,
              marginBottom: 14,
            }}
          >
            <Search size={16} color="#71717a" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по пути файла..."
              style={{
                background: 'transparent',
                border: 0,
                outline: 0,
                color: '#e4e4e7',
                width: '100%',
                fontSize: 13,
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredBackups.length === 0 ? (
              <div
                style={{
                  padding: 28,
                  textAlign: 'center',
                  color: '#71717a',
                }}
              >
                <Archive size={30} />
                <p>Резервные копии не найдены</p>
              </div>
            ) : (
              filteredBackups.map((backup) => (
                <button
                  key={backup.id}
                  onClick={() => openPreview(backup)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: 12,
                    borderRadius: 9,
                    border:
                      selected?.id === backup.id
                        ? '1px solid rgba(59,130,246,0.6)'
                        : '1px solid rgba(255,255,255,0.07)',
                    background:
                      selected?.id === backup.id
                        ? 'rgba(59,130,246,0.1)'
                        : 'rgba(255,255,255,0.02)',
                    color: '#e4e4e7',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      gap: 8,
                      alignItems: 'center',
                    }}
                  >
                    <FileText size={16} color="#60a5fa" />
                    <strong style={{ fontSize: 13, overflowWrap: 'anywhere' }}>
                      {backup.path}
                    </strong>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 6,
                      alignItems: 'center',
                      color: '#71717a',
                      fontSize: 11,
                      marginTop: 9,
                    }}
                  >
                    <Clock size={12} />
                    {new Date(backup.timestamp).toLocaleString('ru-RU')}
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* PREVIEW */}

        <section style={cardStyle}>
          <h2 style={{ fontSize: 16, marginTop: 0 }}>
            Предпросмотр восстановления
          </h2>

          {!selected ? (
            <div
              style={{
                textAlign: 'center',
                padding: 35,
                color: '#71717a',
              }}
            >
              <RotateCcw size={32} />
              <p>Выбери резервную копию</p>
            </div>
          ) : (
            <>
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: 'rgba(59,130,246,0.08)',
                  marginBottom: 14,
                  fontSize: 12,
                  overflowWrap: 'anywhere',
                }}
              >
                <strong>{selected.path}</strong>
                <p style={{ color: '#a1a1aa', marginBottom: 0 }}>
                  {selected.reason}
                </p>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: '#a1a1aa', marginBottom: 8 }}>
                  Содержимое резервной копии
                </div>

                <pre
                  style={{
                    background: '#09090b',
                    borderRadius: 8,
                    padding: 12,
                    color: '#a1a1aa',
                    fontSize: 11,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    maxHeight: 250,
                    overflow: 'auto',
                  }}
                >
                  {selected.content || '(Пустой файл)'}
                </pre>
              </div>

              {preview !== null && (
                <div style={{ fontSize: 11, color: '#71717a', marginBottom: 14 }}>
                  Текущий файл: {preview === selected.content ? 'содержимое совпадает' : 'содержимое отличается'}
                </div>
              )}

              {preview === null && (
                <div
                  style={{
                    color: '#eab308',
                    fontSize: 12,
                    marginBottom: 14,
                  }}
                >
                  <AlertTriangle size={14} style={{ verticalAlign: 'middle' }} />
                  {' '}Текущее содержимое не удалось прочитать.
                </div>
              )}

              <button
                onClick={handleRestore}
                disabled={loading}
                style={{
                  ...buttonStyle,
                  opacity: loading ? 0.6 : 1,
                  cursor: loading ? 'wait' : 'pointer',
                  width: '100%',
                  justifyContent: 'center',
                }}
              >
                <RotateCcw size={16} />
                {loading ? 'Восстановление...' : 'Восстановить версию'}
              </button>
            </>
          )}

          {result && (
            <div
              style={{
                marginTop: 14,
                padding: 12,
                borderRadius: 8,
                background: result.success
                  ? 'rgba(34,197,94,0.1)'
                  : 'rgba(239,68,68,0.1)',
                color: result.success ? '#22c55e' : '#ef4444',
                fontSize: 12,
              }}
            >
              {result.message}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
