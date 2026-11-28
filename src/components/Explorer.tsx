
import { useMemo, useState } from 'react';
import './Explorer.css';

import {
  Folder,
  FolderOpen,
  FileCode2,
  FileJson,
  FileText,
  FilePlus2,
  FolderPlus,
  Search,
  Trash2,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  MoreHorizontal,
  X,
  Code2,
} from 'lucide-react';

import './Explorer.css';

export type ExplorerFile = {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: ExplorerFile[];
};

type ExplorerProps = {
  onFileSelect?: (file: ExplorerFile) => void;
  onFileCreate?: (file: ExplorerFile) => void;
  onFileDelete?: (file: ExplorerFile) => void;
};

const initialFiles: ExplorerFile[] = [
  {
    id: 'src',
    name: 'src',
    type: 'folder',
    path: 'src',
    children: [
      {
        id: 'components',
        name: 'components',
        type: 'folder',
        path: 'src/components',
        children: [
          {
            id: 'editor',
            name: 'Editor.tsx',
            type: 'file',
            path: 'src/components/Editor.tsx',
          },
          {
            id: 'terminal',
            name: 'Terminal.tsx',
            type: 'file',
            path: 'src/components/Terminal.tsx',
          },
          {
            id: 'explorer',
            name: 'Explorer.tsx',
            type: 'file',
            path: 'src/components/Explorer.tsx',
          },
        ],
      },
      {
        id: 'app',
        name: 'App.tsx',
        type: 'file',
        path: 'src/App.tsx',
      },
      {
        id: 'main',
        name: 'main.tsx',
        type: 'file',
        path: 'src/main.tsx',
      },
      {
        id: 'global-css',
        name: 'global.css',
        type: 'file',
        path: 'src/styles/global.css',
      },
    ],
  },
  {
    id: 'public',
    name: 'public',
    type: 'folder',
    path: 'public',
    children: [
      {
        id: 'favicon',
        name: 'favicon.svg',
        type: 'file',
        path: 'public/favicon.svg',
      },
    ],
  },
  {
    id: 'package',
    name: 'package.json',
    type: 'file',
    path: 'package.json',
  },
  {
    id: 'tsconfig',
    name: 'tsconfig.json',
    type: 'file',
    path: 'tsconfig.json',
  },
  {
    id: 'vite',
    name: 'vite.config.ts',
    type: 'file',
    path: 'vite.config.ts',
  },
  {
    id: 'index',
    name: 'index.html',
    type: 'file',
    path: 'index.html',
  },
  {
    id: 'readme',
    name: 'README.md',
    type: 'file',
    path: 'README.md',
  },
];

function getFileIcon(file: ExplorerFile) {
  if (file.type === 'folder') {
    return <Folder size={15} />;
  }

  const extension = file.name.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'tsx':
    case 'ts':
    case 'jsx':
    case 'js':
      return <FileCode2 size={15} />;

    case 'json':
      return <FileJson size={15} />;

    case 'css':
    case 'html':
    case 'md':
    case 'txt':
      return <FileText size={15} />;

    default:
      return <FileText size={15} />;
  }
}

function filterTree(
  items: ExplorerFile[],
  query: string,
): ExplorerFile[] {
  if (!query.trim()) return items;

  const normalizedQuery = query.toLowerCase();

  return items.reduce<ExplorerFile[]>((result, item) => {
    if (item.type === 'folder') {
      const filteredChildren = filterTree(
        item.children ?? [],
        query,
      );

      if (
        item.name.toLowerCase().includes(normalizedQuery) ||
        filteredChildren.length > 0
      ) {
        result.push({
          ...item,
          children: filteredChildren,
        });
      }
    } else if (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.path.toLowerCase().includes(normalizedQuery)
    ) {
      result.push(item);
    }

    return result;
  }, []);
}

function addItemToTree(
  items: ExplorerFile[],
  parentId: string | null,
  newItem: ExplorerFile,
): ExplorerFile[] {
  if (!parentId) {
    return [...items, newItem];
  }

  return items.map((item) => {
    if (item.id === parentId && item.type === 'folder') {
      return {
        ...item,
        children: [...(item.children ?? []), newItem],
      };
    }

    if (item.children) {
      return {
        ...item,
        children: addItemToTree(
          item.children,
          parentId,
          newItem,
        ),
      };
    }

    return item;
  });
}

function removeItemFromTree(
  items: ExplorerFile[],
  targetId: string,
): ExplorerFile[] {
  return items
    .filter((item) => item.id !== targetId)
    .map((item) => ({
      ...item,
      children: item.children
        ? removeItemFromTree(item.children, targetId)
        : undefined,
    }));
}

export default function Explorer({
  onFileSelect,
  onFileCreate,
  onFileDelete,
}: ExplorerProps) {
  const [files, setFiles] = useState<ExplorerFile[]>(initialFiles);
  const [expandedFolders, setExpandedFolders] = useState<string[]>(
    ['src', 'components', 'public'],
  );
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [creatingType, setCreatingType] = useState<
    'file' | 'folder' | null
  >(null);
  const [newName, setNewName] = useState('');
  const [parentFolder, setParentFolder] = useState<string | null>(null);

  const filteredFiles = useMemo(
    () => filterTree(files, searchQuery),
    [files, searchQuery],
  );

  const toggleFolder = (id: string) => {
    setExpandedFolders((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const handleSelect = (file: ExplorerFile) => {
    if (file.type === 'folder') {
      toggleFolder(file.id);
      return;
    }

    setSelectedFile(file.id);
    onFileSelect?.(file);
  };

  const startCreate = (
    type: 'file' | 'folder',
    folderId: string | null = null,
  ) => {
    setCreatingType(type);
    setParentFolder(folderId);
    setNewName('');
    setShowCreateMenu(false);
  };

  const createItem = () => {
    const name = newName.trim();

    if (!name || !creatingType) return;

    const parent = parentFolder
      ? findFile(files, parentFolder)
      : null;

    if (parentFolder && (!parent || parent.type !== 'folder')) {
      return;
    }

    const parentPath = parent?.path ?? '';
    const path = parentPath ? `${parentPath}/${name}` : name;

    const newItem: ExplorerFile = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      type: creatingType,
      path,
      children: creatingType === 'folder' ? [] : undefined,
    };

    setFiles((previous) =>
      addItemToTree(previous, parentFolder, newItem),
    );

    if (parentFolder) {
      setExpandedFolders((previous) =>
        previous.includes(parentFolder)
          ? previous
          : [...previous, parentFolder],
      );
    }

    onFileCreate?.(newItem);

    setCreatingType(null);
    setNewName('');
    setParentFolder(null);
  };

  const deleteItem = (file: ExplorerFile) => {
    const confirmed = window.confirm(
      `Удалить "${file.name}" из демонстрационного дерева?`,
    );

    if (!confirmed) return;

    setFiles((previous) =>
      removeItemFromTree(previous, file.id),
    );

    if (selectedFile === file.id) {
      setSelectedFile(null);
    }

    onFileDelete?.(file);
  };

  const handleInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Enter') createItem();

    if (event.key === 'Escape') {
      setCreatingType(null);
      setNewName('');
    }
  };

  const renderTree = (
    items: ExplorerFile[],
    depth = 0,
  ): React.ReactNode =>
    items.map((file) => {
      const isFolder = file.type === 'folder';
      const isExpanded = expandedFolders.includes(file.id);
      const isSelected = selectedFile === file.id;

      return (
        <div key={file.id}>
          <div
            className={`explorer-item ${
              isSelected ? 'explorer-item-selected' : ''
            }`}
            style={{ paddingLeft: `${12 + depth * 16}px` }}
            onClick={() => handleSelect(file)}
            title={file.path}
          >
            <span className="explorer-chevron">
              {isFolder ? (
                isExpanded ? (
                  <ChevronDown size={13} />
                ) : (
                  <ChevronRight size={13} />
                )
              ) : null}
            </span>

            <span
              className={`explorer-file-icon ${
                isFolder ? 'explorer-folder-icon' : ''
              }`}
            >
              {isFolder && isExpanded ? (
                <FolderOpen size={15} />
              ) : (
                getFileIcon(file)
              )}
            </span>

            <span className="explorer-file-name">
              {file.name}
            </span>

            <span className="explorer-item-actions">
              {isFolder && (
                <button
                  type="button"
                  title="Создать файл в папке"
                  onClick={(event) => {
                    event.stopPropagation();
                    startCreate('file', file.id);
                  }}
                >
                  <FilePlus2 size={13} />
                </button>
              )}

              <button
                type="button"
                title="Удалить из демо-дерева"
                onClick={(event) => {
                  event.stopPropagation();
                  deleteItem(file);
                }}
              >
                <Trash2 size={13} />
              </button>
            </span>
          </div>

          {isFolder && isExpanded && (
            <div className="explorer-children">
              {renderTree(file.children ?? [], depth + 1)}
            </div>
          )}
        </div>
      );
    });

  return (
    <section className="explorer-panel">
      <div className="explorer-header">
        <div className="explorer-heading">
          <Code2 size={16} />
          <span>EXPLORER</span>
        </div>

        <div className="explorer-header-actions">
          <button
            type="button"
            title="Новый файл"
            onClick={() => startCreate('file')}
          >
            <FilePlus2 size={15} />
          </button>

          <button
            type="button"
            title="Новая папка"
            onClick={() => startCreate('folder')}
          >
            <FolderPlus size={15} />
          </button>

          <button
            type="button"
            title="Обновить демо-дерево"
            onClick={() => {
              setFiles(initialFiles);
              setExpandedFolders(['src', 'components', 'public']);
              setSelectedFile(null);
              setSearchQuery('');
            }}
          >
            <RefreshCw size={14} />
          </button>

          <button
            type="button"
            title="Дополнительные действия"
            onClick={() => setShowCreateMenu((value) => !value)}
          >
            <MoreHorizontal size={17} />
          </button>
        </div>
      </div>

      <div className="explorer-project-name">
        <ChevronDown size={14} />
        <span>DEVMIND-AI</span>
        <span className="explorer-project-label">DEMO</span>
      </div>

      <div className="explorer-search">
        <Search size={14} />

        <input
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Поиск файлов..."
          aria-label="Поиск файлов"
        />

        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            title="Очистить поиск"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {showCreateMenu && (
        <div className="explorer-create-menu">
          <button
            type="button"
            onClick={() => startCreate('file')}
          >
            <FilePlus2 size={14} />
            Новый файл
          </button>

          <button
            type="button"
            onClick={() => startCreate('folder')}
          >
            <FolderPlus size={14} />
            Новая папка
          </button>
        </div>
      )}

      {creatingType && (
        <div className="explorer-create-form">
          <div className="explorer-create-label">
            {creatingType === 'file' ? 'Новый файл' : 'Новая папка'}
          </div>

          <input
            autoFocus
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={
              creatingType === 'file'
                ? 'например, App.tsx'
                : 'например, components'
            }
            aria-label="Имя нового элемента"
          />

          <div className="explorer-create-buttons">
            <button
              type="button"
              onClick={createItem}
              disabled={!newName.trim()}
            >
              Создать
            </button>

            <button
              type="button"
              onClick={() => setCreatingType(null)}
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      <div className="explorer-tree">
        {filteredFiles.length > 0 ? (
          renderTree(filteredFiles)
        ) : (
          <div className="explorer-empty">
            Файлы не найдены
          </div>
        )}
      </div>

      <div className="explorer-footer">
        <span>
          {files.length} элементов верхнего уровня
        </span>
        <span className="explorer-footer-status">
          Demo workspace
        </span>
      </div>
    </section>
  );
}

function findFile(
  items: ExplorerFile[],
  id: string,
): ExplorerFile | null {
  for (const item of items) {
    if (item.id === id) return item;

    if (item.children) {
      const found = findFile(item.children, id);
      if (found) return found;
    }
  }

  return null;
}
