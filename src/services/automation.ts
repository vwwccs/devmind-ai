
import {
  checkPermission,
  type PermissionAction,
} from './permissions';

import {
  info,
  warning,
  securityLog,
} from './logger';

export type AutomationActionType =
  | 'read_files'
  | 'write_files'
  | 'delete_files'
  | 'run_commands'
  | 'open_apps'
  | 'browser_access'
  | 'network_access';

export type AutomationStatus =
  | 'pending'
  | 'awaiting_confirmation'
  | 'running'
  | 'completed'
  | 'rejected'
  | 'failed';

export type AutomationTask = {
  id: string;
  title: string;
  description: string;
  action: AutomationActionType;
  payload?: Record<string, unknown>;
  status: AutomationStatus;
  createdAt: string;
  updatedAt: string;
  result?: string;
};

const STORAGE_KEY = 'devmind-ai:automation-tasks';

function createId(): string {
  return `task-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function loadTasks(): AutomationTask[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed)
      ? (parsed as AutomationTask[])
      : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks: AutomationTask[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tasks)
    );
  } catch {
    throw new Error('Не удалось сохранить задачи.');
  }
}

function updateTask(
  id: string,
  changes: Partial<AutomationTask>
): AutomationTask {
  const tasks = loadTasks();

  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    throw new Error('Задача не найдена.');
  }

  const updated: AutomationTask = {
    ...tasks[index],
    ...changes,
    updatedAt: new Date().toISOString(),
  };

  tasks[index] = updated;
  saveTasks(tasks);

  return updated;
}

function toPermissionAction(
  action: AutomationActionType
): PermissionAction {
  return action;
}

export function getAutomationTasks(): AutomationTask[] {
  return loadTasks();
}

export function createAutomationTask(
  title: string,
  description: string,
  action: AutomationActionType,
  payload?: Record<string, unknown>
): AutomationTask {
  if (!title.trim()) {
    throw new Error('Введите название задачи.');
  }

  const permission = checkPermission(
    toPermissionAction(action)
  );

  const status: AutomationStatus =
    permission.denied
      ? 'rejected'
      : permission.requiresConfirmation
        ? 'awaiting_confirmation'
        : 'pending';

  const task: AutomationTask = {
    id: createId(),
    title: title.trim(),
    description: description.trim(),
    action,
    payload,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  saveTasks([task, ...loadTasks()]);

  info(
    'Automation',
    `Создана задача: ${task.title}`
  );

  if (permission.requiresConfirmation) {
    securityLog(
      `Требуется подтверждение: ${task.title}`
    );
  }

  if (permission.denied) {
    warning(
      'Automation',
      `Задача заблокирована: ${task.title}`
    );
  }

  return task;
}

export function confirmAutomationTask(
  id: string
): AutomationTask {
  const task = loadTasks().find((item) => item.id === id);

  if (!task) {
    throw new Error('Задача не найдена.');
  }

  if (task.status !== 'awaiting_confirmation') {
    throw new Error('Задача не ожидает подтверждения.');
  }

  const permission = checkPermission(
    toPermissionAction(task.action)
  );

  if (permission.denied) {
    return updateTask(id, {
      status: 'rejected',
      result: 'Действие запрещено настройками.',
    });
  }

  if (permission.requiresConfirmation) {
    return updateTask(id, {
      status: 'pending',
      result: 'Пользователь подтвердил эту задачу.',
    });
  }

  return updateTask(id, {
    status: 'pending',
    result: 'Задача готова к выполнению.',
  });
}

export function rejectAutomationTask(
  id: string
): AutomationTask {
  const task = updateTask(id, {
    status: 'rejected',
    result: 'Пользователь отклонил действие.',
  });

  securityLog(
    `Пользователь отклонил задачу: ${task.title}`
  );

  return task;
}

export function markTaskRunning(
  id: string
): AutomationTask {
  const task = loadTasks().find((item) => item.id === id);

  if (!task) {
    throw new Error('Задача не найдена.');
  }

  if (task.status !== 'pending') {
    throw new Error('Задача не готова к выполнению.');
  }

  const permission = checkPermission(
    toPermissionAction(task.action)
  );

  if (!permission.allowed) {
    throw new Error(
      'Действие требует нового подтверждения или запрещено.'
    );
  }

  return updateTask(id, {
    status: 'running',
    result: undefined,
  });
}

export function completeAutomationTask(
  id: string,
  result: string
): AutomationTask {
  return updateTask(id, {
    status: 'completed',
    result,
  });
}

export function failAutomationTask(
  id: string,
  reason: string
): AutomationTask {
  return updateTask(id, {
    status: 'failed',
    result: reason,
  });
}

export function deleteAutomationTask(
  id: string
): void {
  const tasks = loadTasks().filter(
    (task) => task.id !== id
  );

  saveTasks(tasks);
}
