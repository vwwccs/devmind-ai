
// ==========================================
// DEVMIND AI — AGENT HISTORY & BACKUPS
// ==========================================

export type AgentActionStatus =
  | 'success'
  | 'failed'
  | 'skipped';

export type AgentHistoryEntry = {
  id: string;
  timestamp: number;
  actionType: string;
  path: string;
  description: string;
  status: AgentActionStatus;
  details?: string;
};

export type AgentBackup = {
  id: string;
  timestamp: number;
  path: string;
  content: string;
  existed: boolean;
  fileType: 'file' | 'folder';
  reason: string;
};

const HISTORY_KEY = 'devmind_agent_history_v1';
const BACKUPS_KEY = 'devmind_agent_backups_v1';

const MAX_HISTORY = 500;
const MAX_BACKUPS = 100;

// ==========================================
// HELPERS
// ==========================================

function createId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function readStorage<T>(key: string): T[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }

    const value = localStorage.getItem(key);

    if (!value) {
      return [];
    }

    const parsed: unknown = JSON.parse(value);

    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, value: T[]): void {
  try {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('DevMind AI storage error:', error);
  }
}

// ==========================================
// AGENT HISTORY
// ==========================================

export function getAgentHistory(): AgentHistoryEntry[] {
  return readStorage<AgentHistoryEntry>(HISTORY_KEY).sort(
    (a, b) => b.timestamp - a.timestamp
  );
}

export function recordAgentAction(
  entry: Omit<AgentHistoryEntry, 'id' | 'timestamp'>
): AgentHistoryEntry {
  const history = readStorage<AgentHistoryEntry>(HISTORY_KEY);

  const newEntry: AgentHistoryEntry = {
    ...entry,
    id: createId(),
    timestamp: Date.now(),
  };

  history.unshift(newEntry);

  writeStorage(
    HISTORY_KEY,
    history.slice(0, MAX_HISTORY)
  );

  return newEntry;
}

export function clearAgentHistory(): void {
  writeStorage<AgentHistoryEntry>(HISTORY_KEY, []);
}

export function deleteAgentHistoryEntry(id: string): void {
  const history = readStorage<AgentHistoryEntry>(HISTORY_KEY);

  writeStorage(
    HISTORY_KEY,
    history.filter((entry) => entry.id !== id)
  );
}

// ==========================================
// BACKUPS
// ==========================================

export function getAgentBackups(): AgentBackup[] {
  return readStorage<AgentBackup>(BACKUPS_KEY).sort(
    (a, b) => b.timestamp - a.timestamp
  );
}

export function createAgentBackup(data: {
  path: string;
  content: string;
  existed: boolean;
  fileType?: 'file' | 'folder';
  reason?: string;
}): AgentBackup {
  const backups = readStorage<AgentBackup>(BACKUPS_KEY);

  const backup: AgentBackup = {
    id: createId(),
    timestamp: Date.now(),
    path: data.path,
    content: data.content,
    existed: data.existed,
    fileType: data.fileType ?? 'file',
    reason: data.reason ?? 'Before AI agent modification',
  };

  backups.unshift(backup);

  writeStorage(
    BACKUPS_KEY,
    backups.slice(0, MAX_BACKUPS)
  );

  return backup;
}

export function getAgentBackup(
  id: string
): AgentBackup | undefined {
  return readStorage<AgentBackup>(BACKUPS_KEY).find(
    (backup) => backup.id === id
  );
}

export function deleteAgentBackup(id: string): void {
  const backups = readStorage<AgentBackup>(BACKUPS_KEY);

  writeStorage(
    BACKUPS_KEY,
    backups.filter((backup) => backup.id !== id)
  );
}

export function clearAgentBackups(): void {
  writeStorage<AgentBackup>(BACKUPS_KEY, []);
}

// ==========================================
// STATISTICS
// ==========================================

export function getAgentHistoryStats() {
  const history = getAgentHistory();
  const backups = getAgentBackups();

  return {
    total: history.length,
    successful: history.filter(
      (item) => item.status === 'success'
    ).length,
    failed: history.filter(
      (item) => item.status === 'failed'
    ).length,
    skipped: history.filter(
      (item) => item.status === 'skipped'
    ).length,
    backups: backups.length,
  };
}
