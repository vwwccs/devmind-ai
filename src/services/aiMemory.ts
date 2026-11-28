
export type MemoryCategory =
  | 'project'
  | 'preference'
  | 'instruction'
  | 'note'
  | 'technical';

export type MemoryItem = {
  id: string;
  title: string;
  content: string;
  category: MemoryCategory;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = 'devmind-ai:memory';
const MAX_MEMORY_ITEMS = 300;

function createId(): string {
  return `memory-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function loadMemory(): MemoryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed as MemoryItem[];
  } catch {
    return [];
  }
}

function saveMemory(items: MemoryItem[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_MEMORY_ITEMS))
    );
  } catch {
    throw new Error('Не удалось сохранить память AI.');
  }
}

export function getAllMemory(): MemoryItem[] {
  return loadMemory();
}

export function addMemory(
  title: string,
  content: string,
  category: MemoryCategory = 'note'
): MemoryItem {
  if (!title.trim() || !content.trim()) {
    throw new Error('Название и содержание обязательны.');
  }

  const now = new Date().toISOString();

  const item: MemoryItem = {
    id: createId(),
    title: title.trim(),
    content: content.trim(),
    category,
    createdAt: now,
    updatedAt: now,
  };

  saveMemory([item, ...loadMemory()]);

  return item;
}

export function updateMemory(
  id: string,
  changes: {
    title?: string;
    content?: string;
    category?: MemoryCategory;
  }
): MemoryItem[] {
  const items = loadMemory();

  const updated = items.map((item) =>
    item.id === id
      ? {
          ...item,
          ...changes,
          title: changes.title?.trim() || item.title,
          content: changes.content?.trim() || item.content,
          updatedAt: new Date().toISOString(),
        }
      : item
  );

  saveMemory(updated);

  return updated;
}

export function deleteMemory(id: string): MemoryItem[] {
  const updated = loadMemory().filter(
    (item) => item.id !== id
  );

  saveMemory(updated);

  return updated;
}

export function searchMemory(
  query: string
): MemoryItem[] {
  const normalized = query.trim().toLowerCase();

  if (!normalized) return [];

  return loadMemory().filter((item) =>
    `${item.title} ${item.content} ${item.category}`
      .toLowerCase()
      .includes(normalized)
  );
}

export function getMemoryContext(
  limit = 10
): string {
  return loadMemory()
    .slice(0, Math.max(0, limit))
    .map(
      (item) =>
        `[${item.category}] ${item.title}: ${item.content}`
    )
    .join('\n\n');
}

export function clearMemory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    throw new Error('Не удалось очистить память.');
  }
}

export function getMemoryCount(): number {
  return loadMemory().length;
}
