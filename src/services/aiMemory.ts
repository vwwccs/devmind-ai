
// ==========================================
// TYPES
// ==========================================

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

export type MemorySearchOptions = {
  category?: MemoryCategory;
  limit?: number;
};

// ==========================================
// CONFIGURATION
// ==========================================

const STORAGE_KEY = 'devmind-ai:memory';

const MAX_MEMORY_ITEMS = 300;
const MAX_TITLE_LENGTH = 150;
const MAX_CONTENT_LENGTH = 10000;
const MAX_CONTEXT_LENGTH = 18000;

const MEMORY_CATEGORIES: MemoryCategory[] = [
  'project',
  'preference',
  'instruction',
  'note',
  'technical',
];

// ==========================================
// HELPERS
// ==========================================

function createId(): string {
  return `memory-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function isMemoryCategory(
  value: unknown
): value is MemoryCategory {
  return (
    typeof value === 'string' &&
    MEMORY_CATEGORIES.includes(value as MemoryCategory)
  );
}

function isValidMemory(
  value: unknown
): value is MemoryItem {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.content === 'string' &&
    isMemoryCategory(item.category) &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string'
  );
}

function normalizeText(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, ' ');
}

function sanitizeLimit(
  limit: number,
  fallback: number
): number {
  if (!Number.isFinite(limit)) {
    return fallback;
  }

  return Math.max(0, Math.floor(limit));
}

// ==========================================
// STORAGE
// ==========================================

function loadMemory(): MemoryItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isValidMemory)
      .slice(0, MAX_MEMORY_ITEMS);
  } catch {
    return [];
  }
}

function saveMemory(
  items: MemoryItem[]
): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(
        items.slice(0, MAX_MEMORY_ITEMS)
      )
    );
  } catch {
    throw new Error(
      'Не удалось сохранить память AI. Возможно, закончилось место в хранилище.'
    );
  }
}

// ==========================================
// GET MEMORY
// ==========================================

export function getAllMemory(): MemoryItem[] {
  return loadMemory();
}

export function getMemoryCount(): number {
  return loadMemory().length;
}

// ==========================================
// ADD MEMORY
// ==========================================

export function addMemory(
  title: string,
  content: string,
  category: MemoryCategory = 'note'
): MemoryItem {
  const cleanTitle = normalizeText(title);
  const cleanContent = content.trim();

  if (!cleanTitle || !cleanContent) {
    throw new Error(
      'Название и содержание обязательны.'
    );
  }

  if (!isMemoryCategory(category)) {
    throw new Error(
      'Неизвестная категория памяти.'
    );
  }

  if (cleanTitle.length > MAX_TITLE_LENGTH) {
    throw new Error(
      `Название не должно превышать ${MAX_TITLE_LENGTH} символов.`
    );
  }

  if (cleanContent.length > MAX_CONTENT_LENGTH) {
    throw new Error(
      `Содержание не должно превышать ${MAX_CONTENT_LENGTH} символов.`
    );
  }

  const now = new Date().toISOString();

  const item: MemoryItem = {
    id: createId(),
    title: cleanTitle,
    content: cleanContent,
    category,
    createdAt: now,
    updatedAt: now,
  };

  saveMemory([
    item,
    ...loadMemory(),
  ]);

  return item;
}

// ==========================================
// UPDATE MEMORY
// ==========================================

export function updateMemory(
  id: string,
  changes: {
    title?: string;
    content?: string;
    category?: MemoryCategory;
  }
): MemoryItem[] {
  const items = loadMemory();

  const index = items.findIndex(
    (item) => item.id === id
  );

  if (index === -1) {
    throw new Error(
      'Запись памяти не найдена.'
    );
  }

  const current = items[index];

  if (
    changes.category !== undefined &&
    !isMemoryCategory(changes.category)
  ) {
    throw new Error(
      'Неизвестная категория памяти.'
    );
  }

  const title =
    changes.title !== undefined
      ? normalizeText(changes.title)
      : current.title;

  const content =
    changes.content !== undefined
      ? changes.content.trim()
      : current.content;

  if (!title || !content) {
    throw new Error(
      'Название и содержание не могут быть пустыми.'
    );
  }

  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error(
      `Название не должно превышать ${MAX_TITLE_LENGTH} символов.`
    );
  }

  if (content.length > MAX_CONTENT_LENGTH) {
    throw new Error(
      `Содержание не должно превышать ${MAX_CONTENT_LENGTH} символов.`
    );
  }

  const updated = items.map((item) =>
    item.id === id
      ? {
          ...item,
          title,
          content,
          category:
            changes.category ?? item.category,
          updatedAt: new Date().toISOString(),
        }
      : item
  );

  saveMemory(updated);

  return updated;
}

// ==========================================
// DELETE MEMORY
// ==========================================

export function deleteMemory(
  id: string
): MemoryItem[] {
  const updated = loadMemory().filter(
    (item) => item.id !== id
  );

  saveMemory(updated);

  return updated;
}

// ==========================================
// SEARCH MEMORY
// ==========================================

export function searchMemory(
  query: string,
  options: MemorySearchOptions = {}
): MemoryItem[] {
  const normalized = normalizeText(query).toLowerCase();

  if (!normalized) {
    return [];
  }

  const limit =
    options.limit === undefined
      ? MAX_MEMORY_ITEMS
      : sanitizeLimit(options.limit, 0);

  return loadMemory()
    .filter((item) => {
      if (
        options.category &&
        item.category !== options.category
      ) {
        return false;
      }

      const searchableText = [
        item.title,
        item.content,
        item.category,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalized);
    })
    .slice(0, limit);
}

// ==========================================
// MEMORY CONTEXT FOR AI
// ==========================================

export function getMemoryContext(
  limit = 10
): string {
  const safeLimit = sanitizeLimit(limit, 10);

  if (safeLimit === 0) {
    return '';
  }

  const items = loadMemory().slice(0, safeLimit);

  const result: string[] = [];

  let totalLength = 0;

  for (const item of items) {
    const entry =
      `[${item.category}] ${item.title}: ${item.content}`;

    if (
      totalLength + entry.length >
      MAX_CONTEXT_LENGTH
    ) {
      break;
    }

    result.push(entry);
    totalLength += entry.length;
  }

  if (result.length === 0) {
    return '';
  }

  return result.join('\n\n');
}

// ==========================================
// CATEGORY HELPERS
// ==========================================

export function getMemoryCategories(): MemoryCategory[] {
  return [...MEMORY_CATEGORIES];
}

export function getMemoryByCategory(
  category: MemoryCategory
): MemoryItem[] {
  if (!isMemoryCategory(category)) {
    return [];
  }

  return loadMemory().filter(
    (item) => item.category === category
  );
}

// ==========================================
// CLEAR MEMORY
// ==========================================

export function clearMemory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    throw new Error(
      'Не удалось очистить память.'
    );
  }
}
