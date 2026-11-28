
export type DevMindFile = {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  extension?: string;
  content?: string;
  updatedAt: string;
};

export type FileOperationResult = {
  success: boolean;
  files: DevMindFile[];
};

const FILES_KEY = 'devmind-files';

const INVALID_NAME = /[<>:"|?*\u0000-\u001F]/;

function createId(): string {
  return `file-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');
}

function validateName(name: string): string {
  const cleaned = name.trim();

  if (
    !cleaned ||
    cleaned === '.' ||
    cleaned === '..' ||
    INVALID_NAME.test(cleaned)
  ) {
    throw new Error('Введите корректное название файла или папки.');
  }

  return cleaned;
}

function getExtension(name: string): string | undefined {
  const index = name.lastIndexOf('.');

  if (index <= 0 || index === name.length - 1) {
    return undefined;
  }

  return name.slice(index + 1).toLowerCase();
}

function loadFiles(): DevMindFile[] {
  try {
    const saved = localStorage.getItem(FILES_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is DevMindFile => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.path === 'string' &&
        (item.type === 'file' || item.type === 'folder')
      );
    });
  } catch {
    return [];
  }
}

function saveFiles(files: DevMindFile[]): void {
  try {
    localStorage.setItem(FILES_KEY, JSON.stringify(files));
  } catch {
    throw new Error(
      'Не удалось сохранить файлы. Возможно, закончилось место в хранилище.'
    );
  }
}

function buildPath(parentPath: string, name: string): string {
  return normalizePath(`${parentPath}/${name}`);
}

function ensureUniquePath(
  files: DevMindFile[],
  path: string,
  excludeId?: string
): void {
  if (
    files.some(
      (file) => file.id !== excludeId && file.path === path
    )
  ) {
    throw new Error('Файл или папка с таким именем уже существует.');
  }
}

function isInsideFolder(
  filePath: string,
  folderPath: string
): boolean {
  return filePath.startsWith(`${folderPath}/`);
}

// ==========================================
// GET FILES
// ==========================================

export function getFiles(): DevMindFile[] {
  return loadFiles();
}

export function getFileById(
  id: string
): DevMindFile | undefined {
  return loadFiles().find((file) => file.id === id);
}

export function getFileByPath(
  path: string
): DevMindFile | undefined {
  const normalized = normalizePath(path);

  return loadFiles().find(
    (file) => file.path === normalized
  );
}

export function getChildren(
  parentPath = ''
): DevMindFile[] {
  const parent = normalizePath(parentPath);

  return loadFiles().filter((file) => {
    const fileParent = file.path.includes('/')
      ? file.path.slice(0, file.path.lastIndexOf('/'))
      : '';

    return fileParent === parent;
  });
}

// ==========================================
// CREATE FOLDER
// ==========================================

export function createFolder(
  name: string,
  parentPath = ''
): DevMindFile {
  const folderName = validateName(name);
  const parent = normalizePath(parentPath);
  const path = buildPath(parent, folderName);

  const files = loadFiles();

  ensureUniquePath(files, path);

  const folder: DevMindFile = {
    id: createId(),
    name: folderName,
    path,
    type: 'folder',
    updatedAt: new Date().toISOString(),
  };

  saveFiles([...files, folder]);

  return folder;
}

// ==========================================
// CREATE FILE
// ==========================================

export function createFile(
  name: string,
  content = '',
  parentPath = ''
): DevMindFile {
  const fileName = validateName(name);
  const parent = normalizePath(parentPath);
  const path = buildPath(parent, fileName);

  const files = loadFiles();

  ensureUniquePath(files, path);

  const file: DevMindFile = {
    id: createId(),
    name: fileName,
    path,
    type: 'file',
    extension: getExtension(fileName),
    content,
    updatedAt: new Date().toISOString(),
  };

  saveFiles([...files, file]);

  return file;
}

// ==========================================
// UPDATE FILE
// ==========================================

export function updateFile(
  id: string,
  content: string
): DevMindFile[] {
  const files = loadFiles();

  const target = files.find(
    (file) => file.id === id && file.type === 'file'
  );

  if (!target) {
    throw new Error('Файл не найден.');
  }

  const updatedFiles = files.map((file) =>
    file.id === id
      ? {
          ...file,
          content,
          updatedAt: new Date().toISOString(),
        }
      : file
  );

  saveFiles(updatedFiles);

  return updatedFiles;
}

// ==========================================
// RENAME FILE OR FOLDER
// ==========================================

export function renameFile(
  id: string,
  newName: string
): DevMindFile[] {
  const name = validateName(newName);
  const files = loadFiles();

  const target = files.find((file) => file.id === id);

  if (!target) {
    throw new Error('Файл или папка не найдены.');
  }

  const parentPath = target.path.includes('/')
    ? target.path.slice(0, target.path.lastIndexOf('/'))
    : '';

  const newPath = buildPath(parentPath, name);

  ensureUniquePath(files, newPath, id);

  const affectedFiles = files.filter(
    (file) =>
      file.id === id ||
      (target.type === 'folder' &&
        isInsideFolder(file.path, target.path))
  );

  const updatedFiles = files.map((file) => {
    const affected = affectedFiles.some(
      (item) => item.id === file.id
    );

    if (!affected) return file;

    const nextPath =
      file.id === id
        ? newPath
        : `${newPath}${file.path.slice(target.path.length)}`;

    const nextName =
      file.id === id
        ? name
        : file.name;

    return {
      ...file,
      name: nextName,
      path: nextPath,
      extension:
        file.type === 'file'
          ? getExtension(nextName)
          : undefined,
      updatedAt: new Date().toISOString(),
    };
  });

  saveFiles(updatedFiles);

  return updatedFiles;
}

// ==========================================
// DELETE FILE OR FOLDER
// ==========================================

export function deleteFile(id: string): DevMindFile[] {
  const files = loadFiles();
  const target = files.find((file) => file.id === id);

  if (!target) return files;

  const updatedFiles = files.filter(
    (file) =>
      file.id !== id &&
      !isInsideFolder(file.path, target.path)
  );

  saveFiles(updatedFiles);

  return updatedFiles;
}

// ==========================================
// SEARCH
// ==========================================

export function searchFiles(
  query: string
): DevMindFile[] {
  const cleaned = query.trim().toLowerCase();

  if (!cleaned) return [];

  return loadFiles().filter((file) => {
    return (
      file.name.toLowerCase().includes(cleaned) ||
      file.path.toLowerCase().includes(cleaned)
    );
  });
}

// ==========================================
// CLEAR STORAGE
// ==========================================

export function clearFileStorage(): void {
  localStorage.removeItem(FILES_KEY);
}
