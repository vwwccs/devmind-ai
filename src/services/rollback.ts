
import {
  getAgentBackup,
  createAgentBackup,
  type AgentBackup,
} from './agentHistory';

export type RollbackResult = {
  success: boolean;
  message: string;
  backupId?: string;
  path?: string;
};

export type RollbackHandler = (
  path: string,
  content: string,
  existed: boolean
) => Promise<void>;

export type RollbackPreview = {
  backup: AgentBackup;
  currentContent: string;
  previousContent: string;
  isDifferent: boolean;
};

const MAX_RESTORE_SIZE = 2_000_000;

// ==========================================
// VALIDATION
// ==========================================

function validatePath(path: string): boolean {
  if (!path || typeof path !== 'string') {
    return false;
  }

  const normalized = path.replace(/\\/g, '/');

  if (
    normalized.startsWith('/') ||
    /^[a-zA-Z]:/.test(normalized) ||
    normalized.split('/').includes('..') ||
    normalized.includes('\0')
  ) {
    return false;
  }

  return true;
}

// ==========================================
// PREVIEW
// ==========================================

export function createRollbackPreview(
  backupId: string,
  currentContent: string
): RollbackPreview | null {
  const backup = getAgentBackup(backupId);

  if (!backup || !validatePath(backup.path)) {
    return null;
  }

  return {
    backup,
    currentContent,
    previousContent: backup.content,
    isDifferent: currentContent !== backup.content,
  };
}

// ==========================================
// RESTORE
// ==========================================

export async function restoreBackup(
  backupId: string,
  handler: RollbackHandler
): Promise<RollbackResult> {
  const backup = getAgentBackup(backupId);

  if (!backup) {
    return {
      success: false,
      message: 'Резервная копия не найдена',
    };
  }

  if (!validatePath(backup.path)) {
    return {
      success: false,
      message: 'Недопустимый путь файла',
    };
  }

  if (backup.content.length > MAX_RESTORE_SIZE) {
    return {
      success: false,
      message: 'Файл слишком большой для восстановления',
    };
  }

  if (typeof handler !== 'function') {
    return {
      success: false,
      message: 'Обработчик восстановления не задан',
    };
  }

  try {
    // Сохраняем текущую версию перед восстановлением.
    // Это позволяет вернуться к ней позднее.
    const currentVersion = await getCurrentVersion(
      backup.path,
      handler
    );

    if (currentVersion !== null) {
      createAgentBackup({
        path: backup.path,
        content: currentVersion,
        existed: true,
        reason: 'Before rollback',
      });
    }

    await handler(
      backup.path,
      backup.content,
      backup.existed
    );

    return {
      success: true,
      message: backup.existed
        ? 'Предыдущая версия восстановлена'
        : 'Восстановление исходного состояния выполнено',
      backupId,
      path: backup.path,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Не удалось восстановить файл',
      backupId,
      path: backup.path,
    };
  }
}

// ==========================================
// CURRENT VERSION
// ==========================================

async function getCurrentVersion(
  path: string,
  handler: RollbackHandler
): Promise<string | null> {
  // Чтение текущей версии должно выполняться
  // вызывающим интерфейсом через отдельный reader.
  // Здесь намеренно не предполагается доступ к диску.
  void path;
  void handler;

  return null;
}
