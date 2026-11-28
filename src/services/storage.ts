
const STORAGE_PREFIX = 'devmind-ai';

export type StoredProject = {
  id: number;
  name: string;
  description: string;
  updated: string;
};

export type StoredMessage = {
  role: 'user' | 'assistant';
  text: string;
};

export type AppSettings = {
  provider: 'groq' | 'openai' | 'ollama' | 'custom';
  model: string;
  theme: 'dark' | 'light';
  animations: boolean;
  localUrl: string;
};

function getStorageKey(key: string): string {
  return `${STORAGE_PREFIX}:${key}`;
}

function isBrowserStorageAvailable(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage;
}

export function saveData<T>(key: string, value: T): boolean {
  if (!isBrowserStorageAvailable()) return false;

  try {
    localStorage.setItem(
      getStorageKey(key),
      JSON.stringify(value)
    );
    return true;
  } catch {
    return false;
  }
}

export function loadData<T>(
  key: string,
  fallback: T
): T {
  if (!isBrowserStorageAvailable()) return fallback;

  try {
    const stored = localStorage.getItem(getStorageKey(key));

    if (!stored) return fallback;

    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

export function removeData(key: string): boolean {
  if (!isBrowserStorageAvailable()) return false;

  try {
    localStorage.removeItem(getStorageKey(key));
    return true;
  } catch {
    return false;
  }
}

export function saveProjects(
  projects: StoredProject[]
): boolean {
  return saveData('projects', projects);
}

export function loadProjects(
  fallback: StoredProject[] = []
): StoredProject[] {
  return loadData('projects', fallback);
}

export function saveMessages(
  messages: StoredMessage[]
): boolean {
  return saveData('messages', messages);
}

export function loadMessages(
  fallback: StoredMessage[] = []
): StoredMessage[] {
  return loadData('messages', fallback);
}

export function saveSettings(
  settings: AppSettings
): boolean {
  return saveData('settings', settings);
}

export function loadSettings(
  fallback: AppSettings
): AppSettings {
  return loadData('settings', fallback);
}

export function clearAppData(): void {
  if (!isBrowserStorageAvailable()) return;

  try {
    const keys = Object.keys(localStorage);

    for (const key of keys) {
      if (key.startsWith(`${STORAGE_PREFIX}:`)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Storage may be unavailable or restricted.
  }
}

