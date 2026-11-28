
import type { AgentAction, AgentActionResult } from './autonomousAgent';

// ==========================================
// TYPES
// ==========================================

export type AgentHistoryStatus =
  | 'completed'
  | 'failed'
  | 'skipped';

export type AgentHistoryEntry = {
  id: string;
  actionId: string;
  type: string;
  path: string;
  description: string;
  status: AgentHistoryStatus;
  message: string;
  createdAt: string;
};

export type AgentBackup = {
  id: string;
  fileId: string;
  path: string;
  content: string;
  reason: string;
  createdAt: string;
};

export type AgentSession = {
  id: string;
  task: string;
  summary: string;
  createdAt: string;
  actionsCount: number;
};

// ==========================================
// STORAGE
// ==========================================

const HISTORY_KEY = 'devmind_agent_history';
const BACKUPS_KEY = 'devmind_agent_backups';
const SESSIONS_KEY = 'devmind_agent_sessions';

const MAX_HISTORY = 500;
const MAX_BACKUPS = 200;
const MAX_SESSIONS = 100;

function createId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readStorage<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    throw new Error(
      'Не удалось сохранить данные. Возможно, закончилось место в localStorage.'
    );
  }
}

// ==========================================
// HISTORY
// ==========================================

export function getAgentHistory(): AgentHistoryEntry[] {
  return readStorage<AgentHistoryEntry>(HISTORY_KEY);
}

export function addAgentHistoryEntry(
  entry: Omit<AgentHistoryEntry, 'id' | 'createdAt'>
): AgentHistoryEntry {
  const history = getAgentHistory();

  const newEntry: AgentHistoryEntry = {
    ...entry,
    id: createId(),
    createdAt: new Date().toISOString(),
  };

  writeStorage(
    HISTORY_KEY,
    [newEntry, ...history].slice(0, MAX_HISTORY)
  );

  return newEntry;
}

export function recordAgentAction(
  action: AgentAction,
  result: AgentActionResult
): AgentHistoryEntry {
  return addAgentHistoryEntry({
    actionId: action.id,
    type: action.type,
    path: action.path,
    description: action.reason,
    status: result.status,
    message: result.message,
  });
}

export function clearAgentHistory(): void {
  writeStorage(HISTORY_KEY, []);
}

export function deleteAgentHistoryEntry(id: string): void {
  const history = getAgentHistory().filter(
    (entry) => entry.id !== id
  );

  writeStorage(HISTORY_KEY, history);
}

// ==========================================
// BACKUPS
// ==========================================

export function getAgentBackups(): AgentBackup[] {
  return readStorage<AgentBackup>(BACKUPS_KEY);
}

export function createAgentBackup(
  fileId: string,
  path: string,
  content: string,
  reason: string
): AgentBackup {
  if (!fileId || !path) {
    throw new Error('Не указан файл для резервного копирования.');
  }

  if (typeof content !== 'string') {
    throw new Error('Содержимое файла должно быть текстом.');
  }

  const backups = getAgentBackups();

  const backup: AgentBackup = {
    id: createId(),
    fileId,
    path,
    content,
    reason: reason || 'Резервная копия перед изменением',
    createdAt: new Date().toISOString(),
  };

  writeStorage(
    BACKUPS_KEY,
    [backup, ...backups].slice(0, MAX_BACKUPS)
  );

  return backup;
}

export function getAgentBackup(
  backupId: string
): AgentBackup | undefined {
  return getAgentBackups().find(
    (backup) => backup.id === backupId
  );
}

export function getFileBackups(
  fileId: string
): AgentBackup[] {
  return getAgentBackups().filter(
    (backup) => backup.fileId === fileId
  );
}

export function deleteAgentBackup(backupId: string): void {
  const backups = getAgentBackups().filter(
    (backup) => backup.id !== backupId
  );

  writeStorage(BACKUPS_KEY, backups);
}

export function clearAgentBackups(): void {
  writeStorage(BACKUPS_KEY, []);
}

// ==========================================
// SESSIONS
// ==========================================

export function getAgentSessions(): AgentSession[] {
  return readStorage<AgentSession>(SESSIONS_KEY);
}

export function createAgentSession(
  task: string,
  summary: string,
  actionsCount: number
): AgentSession {
  const sessions = getAgentSessions();

  const session: AgentSession = {
    id: createId(),
    task,
    summary,
    actionsCount,
    createdAt: new Date().toISOString(),
  };

  writeStorage(
    SESSIONS_KEY,
    [session, ...sessions].slice(0, MAX_SESSIONS)
  );

  return session;
}

export function deleteAgentSession(id: string): void {
  const sessions = getAgentSessions().filter(
    (session) => session.id !== id
  );

  writeStorage(SESSIONS_KEY, sessions);
}

export function clearAgentSessions(): void {
  writeStorage(SESSIONS_KEY, []);
}

// ==========================================
// STATISTICS
// ==========================================

export function getAgentHistoryStats() {
  const history = getAgentHistory();
  const backups = getAgentBackups();
  const sessions = getAgentSessions();

  return {
    totalActions: history.length,
    completed: history.filter(
      (item) => item.status === 'completed'
    ).length,
    failed: history.filter(
      (item) => item.status === 'failed'
    ).length,
    skipped: history.filter(
      (item) => item.status === 'skipped'
    ).length,
    backups: backups.length,
    sessions: sessions.length,
  };
}
