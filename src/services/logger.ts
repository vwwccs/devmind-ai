
export type LogLevel =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'security';

export type LogEntry = {
  id: string;
  level: LogLevel;
  category: string;
  message: string;
  timestamp: string;
  details?: string;
};

const STORAGE_KEY = 'devmind-ai:logs';
const MAX_LOGS = 500;

function createId(): string {
  return `log-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function loadLogs(): LogEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed)
      ? (parsed as LogEntry[])
      : [];
  } catch {
    return [];
  }
}

function saveLogs(logs: LogEntry[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(logs.slice(0, MAX_LOGS))
    );
  } catch {
    // Журнал может быть недоступен при ограниченном хранилище.
  }
}

export function getLogs(): LogEntry[] {
  return loadLogs();
}

export function addLog(
  level: LogLevel,
  category: string,
  message: string,
  details?: string
): LogEntry {
  const entry: LogEntry = {
    id: createId(),
    level,
    category,
    message,
    timestamp: new Date().toISOString(),
    details,
  };

  const logs = loadLogs();

  saveLogs([entry, ...logs]);

  return entry;
}

export function info(
  category: string,
  message: string,
  details?: string
): LogEntry {
  return addLog('info', category, message, details);
}

export function success(
  category: string,
  message: string,
  details?: string
): LogEntry {
  return addLog('success', category, message, details);
}

export function warning(
  category: string,
  message: string,
  details?: string
): LogEntry {
  return addLog('warning', category, message, details);
}

export function error(
  category: string,
  message: string,
  details?: string
): LogEntry {
  return addLog('error', category, message, details);
}

export function securityLog(
  message: string,
  details?: string
): LogEntry {
  return addLog('security', 'Security', message, details);
}

export function clearLogs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Хранилище может быть недоступно.
  }
}

export function getLogsByLevel(
  level: LogLevel
): LogEntry[] {
  return loadLogs().filter(
    (entry) => entry.level === level
  );
}

export function getLogsByCategory(
  category: string
): LogEntry[] {
  return loadLogs().filter(
    (entry) => entry.category === category
  );
}

export function exportLogs(): string {
  return JSON.stringify(loadLogs(), null, 2);
}
