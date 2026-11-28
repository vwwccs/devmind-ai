
export type DevMindFile = {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  extension?: string;
  content?: string;
  updatedAt: string;
};

const FILES_KEY = 'devmind-files';

function loadFiles(): DevMindFile[] {
  try {
    const saved = localStorage.getItem(FILES_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed as DevMindFile[] : [];
  } catch {
    return [];
  }
}

function saveFiles(files: DevMindFile[]): void {
  localStorage.setItem(FILES_KEY, JSON.stringify(files));
}

function createId(): string {
  return `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizePath(path: string): string {
  return path
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');
}

export function getFiles(): DevMindFile[] {
  return loadFiles();
}

export function createFolder(
  name: string,
  parentPath = ''
): DevMindFile {
  const folderName = name.trim();

  if (!folderName || /[<>:"|?*]/.test(folderName)) {
    throw new Error('Введите корректное название папки.');
  }

  const path = normalizePath(
    `${parentPath}/${folderName}`
  );

  const files = loadFiles();

  if (files.some((file) => file.path === path)) {
    throw new Error('Такая папка уже существует.');
  }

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

export function createFile(
  name: string,
  content = '',
  parentPath = ''
): DevMindFile {
  const fileName = name.trim();

  if (!fileName || /[<>:"|?*]/.test(fileName)) {
    throw new Error('Введите корректное название файла.');
  }

  const path = normalizePath(
    `${parentPath}/${fileName}`
  );

  const files = loadFiles();

  if (files.some((file) => file.path === path)) {
    throw new Error('Такой файл уже существует.');
  }

  const extension = fileName.includes('.')
    ? fileName.split('.').pop()?.toLowerCase()
    : undefined;

  const file: DevMindFile = {
    id: createId(),
    name: fileName,
    path,
    type: 'file',
    extension,
    content,
    updatedAt: new Date().toISOString(),
  };

  saveFiles([...files, file]);

  return file;
}

export function updateFile(
  id: string,
  content: string
): DevMindFile[] {
  const updatedFiles = loadFiles().map((file) =>
    file.id === id && file.type === 'file'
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

export function renameFile(
  id: string,
  newName: string
): DevMindFile[] {
  const name = newName.trim();

  if (!name || /[<>:"|?*]/.test(name)) {
    throw new Error('Введите корректное название.');
  }

  const files = loadFiles();
  const target = files.find((file) => file.id === id);

  if (!target) {
    throw new Error('Файл или папка не найдены.');
  }

  const parentPath = target.path.includes('/')
    ? target.path.slice(0, target.path.lastIndexOf('/'))
    : '';

  const newPath = normalizePath(`${parentPath}/${name}`);

  if (files.some((file) => file.id !== id && file.path === newPath)) {
    throw new Error('Такое имя уже используется.');
  }

  const updatedFiles = files.map((file) =>
    file.id === id
      ? {
          ...file,
          name,
          path: newPath,
          extension:
            file.type === 'file' && name.includes('.')
              ? name.split('.').pop()?.toLowerCase()
              : undefined,
          updatedAt: new Date().toISOString(),
        }
      : file
  );

  saveFiles(updatedFiles);

  return updatedFiles;
}

export function deleteFile(id: string): DevMindFile[] {
  const files = loadFiles();
  const target = files.find((file) => file.id === id);

  if (!target) return files;

  const updatedFiles = files.filter(
    (file) =>
      file.id !== id &&
      !file.path.startsWith(`${target.path}/`)
  );

  saveFiles(updatedFiles);

  return updatedFiles;
}
