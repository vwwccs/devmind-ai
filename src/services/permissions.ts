
export type PermissionAction =
  | 'read_files'
  | 'write_files'
  | 'delete_files'
  | 'run_commands'
  | 'open_apps'
  | 'browser_access'
  | 'network_access';

export type PermissionLevel =
  | 'ask'
  | 'allow'
  | 'deny';

export type PermissionRecord = {
  action: PermissionAction;
  level: PermissionLevel;
  updatedAt: string;
};

const STORAGE_KEY = 'devmind-ai:permissions';

const DEFAULT_PERMISSIONS: PermissionRecord[] = [
  {
    action: 'read_files',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'write_files',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'delete_files',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'run_commands',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'open_apps',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'browser_access',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'network_access',
    level: 'ask',
    updatedAt: new Date().toISOString(),
  },
];

function loadPermissions(): PermissionRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return DEFAULT_PERMISSIONS.map((item) => ({ ...item }));
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return DEFAULT_PERMISSIONS.map((item) => ({ ...item }));
    }

    return DEFAULT_PERMISSIONS.map((defaultItem) => {
      const saved = parsed.find(
        (item: unknown) =>
          typeof item === 'object' &&
          item !== null &&
          'action' in item &&
          item.action === defaultItem.action
      ) as PermissionRecord | undefined;

      if (
        !saved ||
        !['ask', 'allow', 'deny'].includes(saved.level)
      ) {
        return { ...defaultItem };
      }

      return {
        ...defaultItem,
        level: saved.level,
        updatedAt:
          typeof saved.updatedAt === 'string'
            ? saved.updatedAt
            : defaultItem.updatedAt,
      };
    });
  } catch {
    return DEFAULT_PERMISSIONS.map((item) => ({ ...item }));
  }
}

function savePermissions(
  permissions: PermissionRecord[]
): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(permissions)
    );

    return true;
  } catch {
    return false;
  }
}

export function getPermissions(): PermissionRecord[] {
  return loadPermissions();
}

export function getPermission(
  action: PermissionAction
): PermissionLevel {
  const permission = loadPermissions().find(
    (item) => item.action === action
  );

  return permission?.level ?? 'ask';
}

export function setPermission(
  action: PermissionAction,
  level: PermissionLevel
): PermissionRecord[] {
  const updated = loadPermissions().map((item) =>
    item.action === action
      ? {
          ...item,
          level,
          updatedAt: new Date().toISOString(),
        }
      : item
  );

  savePermissions(updated);

  return updated;
}

export function resetPermissions(): PermissionRecord[] {
  const defaults = DEFAULT_PERMISSIONS.map((item) => ({
    ...item,
    updatedAt: new Date().toISOString(),
  }));

  savePermissions(defaults);

  return defaults;
}

export function canPerformAction(
  action: PermissionAction
): boolean {
  return getPermission(action) === 'allow';
}

export function requiresConfirmation(
  action: PermissionAction
): boolean {
  return getPermission(action) === 'ask';
}

export function isActionDenied(
  action: PermissionAction
): boolean {
  return getPermission(action) === 'deny';
}

export function getPermissionLabel(
  level: PermissionLevel
): string {
  const labels: Record<PermissionLevel, string> = {
    ask: 'Спрашивать каждый раз',
    allow: 'Разрешено',
    deny: 'Запрещено',
  };

  return labels[level];
}

export function getActionLabel(
  action: PermissionAction
): string {
  const labels: Record<PermissionAction, string> = {
    read_files: 'Чтение файлов',
    write_files: 'Создание и изменение файлов',
    delete_files: 'Удаление файлов',
    run_commands: 'Выполнение команд',
    open_apps: 'Открытие приложений',
    browser_access: 'Управление браузером',
    network_access: 'Доступ к сети',
  };

  return labels[action];
}

/**
 * Проверка разрешения перед выполнением действия.
 * true означает, что действие разрешено настройками.
 * false означает, что нужно подтверждение или действие запрещено.
 */
export function checkPermission(
  action: PermissionAction
): {
  allowed: boolean;
  requiresConfirmation: boolean;
  denied: boolean;
  level: PermissionLevel;
} {
  const level = getPermission(action);

  return {
    allowed: level === 'allow',
    requiresConfirmation: level === 'ask',
    denied: level === 'deny',
    level,
  };
}
