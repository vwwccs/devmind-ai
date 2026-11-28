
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
    level: 'deny',
    updatedAt: new Date().toISOString(),
  },
  {
    action: 'run_commands',
    level: 'deny',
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

    if (!stored) return DEFAULT_PERMISSIONS;

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return DEFAULT_PERMISSIONS;
    }

    return DEFAULT_PERMISSIONS.map((defaultItem) => {
      const saved = parsed.find(
        (item: PermissionRecord) =>
          item.action === defaultItem.action
      );

      if (
        !saved ||
        !['ask', 'allow', 'deny'].includes(saved.level)
      ) {
        return defaultItem;
      }

      return saved as PermissionRecord;
    });
  } catch {
    return DEFAULT_PERMISSIONS;
  }
}

function savePermissions(
  permissions: PermissionRecord[]
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(permissions)
  );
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

  return permission?.level || 'ask';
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

export function getPermissionLabel(
  level: PermissionLevel
): string {
  const labels: Record<PermissionLevel, string> = {
    ask: 'Спрашивать',
    allow: 'Разрешено',
    deny: 'Запрещено',
  };

  return labels[level];
}
