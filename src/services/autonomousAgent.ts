
import { sendAIMessage } from './ai';

// ==========================================
// TYPES
// ==========================================

export type ProjectFile = {
  path: string;
  content: string;
};

export type AgentActionType =
  | 'create_file'
  | 'update_file'
  | 'create_folder'
  | 'rename_file'
  | 'delete_file';

export type AgentAction = {
  id: string;
  type: AgentActionType;
  path: string;
  newPath?: string;
  content?: string;
  reason: string;
};

export type AgentPlan = {
  title: string;
  summary: string;
  actions: AgentAction[];
};

export type AgentActionResult = {
  actionId: string;
  status: 'completed' | 'failed' | 'skipped';
  message: string;
};

// ==========================================
// LIMITS AND VALIDATION
// ==========================================

const MAX_FILES = 40;
const MAX_FILE_CHARS = 12000;
const MAX_TOTAL_CHARS = 40000;
const MAX_ACTIONS = 15;
const MAX_CONTENT_CHARS = 30000;

function validatePath(path: string): boolean {
  if (!path || typeof path !== 'string') return false;

  const normalized = path.replace(/\\/g, '/');

  if (
    normalized.startsWith('/') ||
    /^[a-zA-Z]:/.test(normalized) ||
    normalized.includes('\0')
  ) {
    return false;
  }

  const parts = normalized.split('/');

  return parts.every(
    (part) => part !== '..' && part !== '.' && part.trim() !== ''
  );
}

function safeString(value: unknown, maxLength = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

// ==========================================
// PROJECT CONTEXT
// ==========================================

function prepareProjectContext(files: ProjectFile[]): string {
  let totalChars = 0;

  const selectedFiles = files
    .filter((file) => {
      return (
        file &&
        typeof file.path === 'string' &&
        typeof file.content === 'string' &&
        validatePath(file.path)
      );
    })
    .slice(0, MAX_FILES);

  const result: string[] = [];

  for (const file of selectedFiles) {
    const content = file.content.slice(0, MAX_FILE_CHARS);

    if (totalChars + content.length > MAX_TOTAL_CHARS) {
      break;
    }

    totalChars += content.length;

    result.push(
      `FILE: ${file.path}\nCONTENT:\n${content}`
    );
  }

  return result.join('\n\n--------------------\n\n');
}

// ==========================================
// JSON PARSER
// ==========================================

function extractJSON(text: string): unknown {
  const cleaned = text
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI не вернул корректный JSON-план.');
  }

  return JSON.parse(cleaned.slice(start, end + 1));
}

// ==========================================
// PLAN VALIDATION
// ==========================================

const ALLOWED_ACTIONS: AgentActionType[] = [
  'create_file',
  'update_file',
  'create_folder',
  'rename_file',
  'delete_file',
];

function validatePlan(data: unknown): AgentPlan {
  if (!data || typeof data !== 'object') {
    throw new Error('Некорректный план агента.');
  }

  const raw = data as Record<string, unknown>;

  if (!Array.isArray(raw.actions)) {
    throw new Error('В плане отсутствует список действий.');
  }

  const actions: AgentAction[] = raw.actions
    .slice(0, MAX_ACTIONS)
    .map((item, index) => {
      if (!item || typeof item !== 'object') {
        throw new Error(`Действие ${index + 1} имеет неверный формат.`);
      }

      const action = item as Record<string, unknown>;
      const type = safeString(action.type) as AgentActionType;
      const path = safeString(action.path, 500);
      const newPath = safeString(action.newPath, 500);
      const content = safeString(action.content, MAX_CONTENT_CHARS);
      const reason = safeString(action.reason, 1000);

      if (!ALLOWED_ACTIONS.includes(type)) {
        throw new Error(`Недопустимый тип действия: ${type}`);
      }

      if (!validatePath(path)) {
        throw new Error(`Небезопасный путь: ${path}`);
      }

      if (type === 'rename_file' && !validatePath(newPath)) {
        throw new Error('Для переименования нужен корректный newPath.');
      }

      if (
        (type === 'create_file' || type === 'update_file') &&
        typeof action.content !== 'string'
      ) {
        throw new Error(`Для ${type} необходимо содержимое файла.`);
      }

      return {
        id: `action-${index + 1}`,
        type,
        path,
        ...(newPath ? { newPath } : {}),
        ...(typeof action.content === 'string' ? { content } : {}),
        reason: reason || 'Изменение предложено AI-агентом.',
      };
    });

  return {
    title: safeString(raw.title, 200) || 'План изменений проекта',
    summary: safeString(raw.summary, 2000),
    actions,
  };
}

// ==========================================
// PROJECT ANALYSIS
// ==========================================

export async function analyzeProject(
  files: ProjectFile[],
  task: string
): Promise<AgentPlan> {
  const cleanTask = safeString(task, 4000);

  if (!cleanTask) {
    throw new Error('Сначала опиши задачу для AI-агента.');
  }

  if (!files || files.length === 0) {
    throw new Error('В проекте нет файлов для анализа.');
  }

  const projectContext = prepareProjectContext(files);

  if (!projectContext) {
    throw new Error('Не удалось получить содержимое файлов проекта.');
  }

  const prompt = `
Ты автономный AI-агент для разработки программного обеспечения DevMind AI.

ТВОЯ ЗАДАЧА:
Проанализировать проект и предложить план изменений.

ЗАДАНИЕ ПОЛЬЗОВАТЕЛЯ:
${cleanTask}

ФАЙЛЫ ПРОЕКТА:
${projectContext}

ПРАВИЛА:
1. Сначала изучи структуру и содержимое файлов.
2. Не выдумывай существующие файлы и функции.
3. Предлагай только необходимые изменения.
4. Не создавай опасные команды.
5. Не предлагай запуск shell-команд.
6. Не предлагай сетевые запросы или выполнение произвольного кода.
7. Не удаляй важные файлы без явной необходимости.
8. Для удаления обязательно укажи причину.
9. Для переименования укажи новый путь в newPath.
10. Содержимое создаваемых и изменяемых файлов указывай полностью.
11. Не включай действия, которые невозможно выполнить через файловый менеджер.

РАЗРЕШЁННЫЕ ТИПЫ ДЕЙСТВИЙ:
- create_file
- update_file
- create_folder
- rename_file
- delete_file

ОТВЕТ:
Верни только JSON без Markdown и пояснений.

ФОРМАТ:
{
  "title": "Название плана",
  "summary": "Краткое описание анализа",
  "actions": [
    {
      "type": "create_file",
      "path": "src/example.ts",
      "content": "полный код файла",
      "reason": "Зачем создаётся файл"
    }
  ]
}

Если изменения не нужны, верни пустой массив actions.
`;

  const response = await sendAIMessage({
    message: prompt,
    agent: 'Architect',
    history: [],
    useMemory: true,
  });

  if (!response || typeof response.reply !== 'string') {
    throw new Error('AI не вернул ответ.');
  }

  const parsed = extractJSON(response.reply);

  return validatePlan(parsed);
}

// ==========================================
// EXECUTE APPROVED PLAN
// ==========================================

export async function executeApprovedPlan(
  actions: AgentAction[],
  onExecuteAction: (action: AgentAction) => Promise<void>
): Promise<AgentActionResult[]> {
  const results: AgentActionResult[] = [];

  for (const action of actions) {
    try {
      if (!ALLOWED_ACTIONS.includes(action.type)) {
        throw new Error('Недопустимое действие.');
      }

      if (!validatePath(action.path)) {
        throw new Error('Небезопасный путь.');
      }

      if (
        action.type === 'rename_file' &&
        (!action.newPath || !validatePath(action.newPath))
      ) {
        throw new Error('Небезопасный новый путь.');
      }

      if (
        action.content &&
        action.content.length > MAX_CONTENT_CHARS
      ) {
        throw new Error('Содержимое файла превышает допустимый размер.');
      }

      await onExecuteAction(action);

      results.push({
        actionId: action.id,
        status: 'completed',
        message: `Выполнено: ${action.path}`,
      });
    } catch (error) {
      results.push({
        actionId: action.id,
        status: 'failed',
        message:
          error instanceof Error
            ? error.message
            : 'Неизвестная ошибка.',
      });
    }
  }

  return results;
}
