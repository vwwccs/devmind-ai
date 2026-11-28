
import { useState } from 'react';
import './Editor.css';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  Code2,
  Copy,
  Download,
  FileCode2,
  Maximize2,
  Moon,
  Save,
  Sun,
  Check,
  Plus,
  X,
} from 'lucide-react';

type EditorFile = {
  name: string;
  language: string;
  content: string;
};

const initialFiles: EditorFile[] = [
  {
    name: 'App.tsx',
    language: 'typescript',
    content: `import React from 'react';

export default function App() {
  return (
    <main>
      <h1>Hello, DevMind AI!</h1>
      <p>Your AI development workspace.</p>
    </main>
  );
}`,
  },
  {
    name: 'index.html',
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DevMind Project</title>
</head>
<body>
  <div id="root"></div>
</body>
</html>`,
  },
  {
    name: 'style.css',
    language: 'css',
    content: `body {
  margin: 0;
  font-family: sans-serif;
  background: #080b14;
  color: white;
}`,
  },
  {
    name: 'script.js',
    language: 'javascript',
    content: `function startApp() {
  console.log('DevMind AI is ready!');
}

startApp();`,
  },
  {
    name: 'data.json',
    language: 'json',
    content: `{
  "name": "DevMind AI",
  "version": "1.0.0",
  "mode": "development"
}`,
  },
];

type EditorProps = {
  initialContent?: string;
  initialLanguage?: string;
  onSave?: (file: EditorFile) => void;
};

export default function CodeEditor({
  initialContent,
  initialLanguage,
  onSave,
}: EditorProps) {
  const [files, setFiles] = useState<EditorFile[]>(() => {
    if (initialContent !== undefined) {
      return [{
        name: 'untitled.txt',
        language: initialLanguage || 'plaintext',
        content: initialContent,
      }];
    }

    return initialFiles;
  });

  const [activeFile, setActiveFile] = useState(0);
  const [theme, setTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const [saved, setSaved] = useState(true);
  const [showNewFile, setShowNewFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [editorInstance, setEditorInstance] = useState<any>(null);

  const currentFile = files[activeFile];

  function detectLanguage(filename: string) {
    const extension = filename.split('.').pop()?.toLowerCase();

    const languages: Record<string, string> = {
      ts: 'typescript',
      tsx: 'typescript',
      js: 'javascript',
      jsx: 'javascript',
      html: 'html',
      css: 'css',
      scss: 'scss',
      json: 'json',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      cs: 'csharp',
      php: 'php',
      sql: 'sql',
      md: 'markdown',
      xml: 'xml',
      yaml: 'yaml',
      yml: 'yaml',
      sh: 'shell',
      rs: 'rust',
      go: 'go',
    };

    return languages[extension || ''] || 'plaintext';
  }

  function updateContent(value: string | undefined) {
    setFiles((previous) =>
      previous.map((file, index) =>
        index === activeFile
          ? { ...file, content: value ?? '' }
          : file
      )
    );

    setSaved(false);
  }

  function saveFile() {
    if (!currentFile) return;

    onSave?.(currentFile);
    setSaved(true);
  }

  function createFile() {
    const name = newFileName.trim();

    if (!name) return;

    if (files.some((file) => file.name === name)) {
      alert('Файл с таким именем уже существует.');
      return;
    }

    const file: EditorFile = {
      name,
      language: detectLanguage(name),
      content: '',
    };

    setFiles((previous) => [...previous, file]);
    setActiveFile(files.length);
    setNewFileName('');
    setShowNewFile(false);
    setSaved(true);
  }

  function removeFile(index: number) {
    if (files.length === 1) return;

    const next = files.filter((_, i) => i !== index);

    setFiles(next);
    setActiveFile((current) => {
      if (current === index) return Math.max(0, index - 1);
      if (current > index) return current - 1;
      return current;
    });

    setSaved(true);
  }

  async function copyCode() {
    if (!currentFile) return;

    try {
      await navigator.clipboard.writeText(currentFile.content);
    } catch {
      alert('Не удалось скопировать код. Проверь разрешения браузера.');
    }
  }

  function downloadFile() {
    if (!currentFile) return;

    const blob = new Blob([currentFile.content], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = currentFile.name;
    link.click();

    URL.revokeObjectURL(url);
  }

  const handleEditorMount: OnMount = (editor) => {
    setEditorInstance(editor);
  };

  if (!currentFile) return null;

  return (
    <section className="devmind-editor">
      <header className="devmind-editor-header">
        <div className="devmind-editor-title">
          <Code2 size={18} />
          <div>
            <strong>Code Editor</strong>
            <span>DevMind AI Workspace</span>
          </div>
        </div>

        <div className="devmind-editor-actions">
          <button
            className="devmind-editor-button"
            onClick={() => setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark')}
            title="Изменить тему"
          >
            {theme === 'vs-dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            className="devmind-editor-button"
            onClick={copyCode}
            title="Копировать код"
          >
            <Copy size={16} />
          </button>

          <button
            className="devmind-editor-button"
            onClick={downloadFile}
            title="Скачать файл"
          >
            <Download size={16} />
          </button>

          <button
            className="devmind-editor-save"
            onClick={saveFile}
            title="Сохранить файл"
          >
            {saved ? <Check size={15} /> : <Save size={15} />}
            {saved ? 'Сохранено' : 'Сохранить'}
          </button>
        </div>
      </header>

      <div className="devmind-editor-body">
        <aside className="devmind-file-sidebar">
          <div className="devmind-file-heading">
            <span>EXPLORER</span>
            <button
              onClick={() => setShowNewFile(!showNewFile)}
              title="Создать файл"
            >
              <Plus size={16} />
            </button>
          </div>

          {showNewFile && (
            <div className="devmind-new-file">
              <input
                autoFocus
                value={newFileName}
                onChange={(event) => setNewFileName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') createFile();
                  if (event.key === 'Escape') setShowNewFile(false);
                }}
                placeholder="filename.tsx"
              />
              <button onClick={createFile}>OK</button>
            </div>
          )}

          <div className="devmind-file-list">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className={`devmind-file-item ${activeFile === index ? 'active' : ''}`}
              >
                <button
                  className="devmind-file-select"
                  onClick={() => setActiveFile(index)}
                >
                  <FileCode2 size={15} />
                  <span>{file.name}</span>
                  {activeFile === index && !saved && (
                    <span className="devmind-unsaved-dot" />
                  )}
                </button>

                <button
                  className="devmind-file-remove"
                  onClick={() => removeFile(index)}
                  title="Убрать из редактора"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        <div className="devmind-editor-main">
          <div className="devmind-editor-tab">
            <FileCode2 size={15} />
            <span>{currentFile.name}</span>
            {!saved && <span className="devmind-unsaved-dot" />}
            <button
              onClick={() => editorInstance?.getAction('editor.action.formatDocument')?.run()}
              title="Форматировать код"
            >
              <Maximize2 size={14} />
            </button>
          </div>

          <div className="devmind-monaco">
            <Editor
              height="100%"
              language={currentFile.language}
              value={currentFile.content}
              theme={theme}
              onChange={updateContent}
              onMount={handleEditorMount}
              options={{
                automaticLayout: true,
                fontSize: 14,
                fontFamily: 'Consolas, monospace',
                fontLigatures: true,
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorSmoothCaretAnimation: 'on',
                cursorBlinking: 'smooth',
                padding: { top: 16, bottom: 16 },
                wordWrap: 'on',
                tabSize: 2,
                formatOnPaste: true,
                formatOnType: true,
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                bracketPairColorization: { enabled: true },
                guides: {
                  indentation: true,
                  bracketPairs: true,
                },
              }}
            />
          </div>

          <footer className="devmind-editor-status">
            <span>{currentFile.language.toUpperCase()}</span>
            <span>UTF-8</span>
            <span>Spaces: 2</span>
            <span>{saved ? 'Saved' : 'Modified'}</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
