
import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import {
  Terminal as TerminalIcon,
  Trash2,
  Maximize2,
  Minimize2,
  ChevronRight,
  Circle,
} from 'lucide-react';

import './Terminal.css';

type TerminalLine = {
  id: number;
  text: string;
  type: 'command' | 'output' | 'error' | 'system';
};

const initialLines: TerminalLine[] = [
  {
    id: 1,
    text: 'DevMind AI Terminal v1.0.0',
    type: 'system',
  },
  {
    id: 2,
    text: 'Демонстрационный режим. Команды Windows пока не выполняются.',
    type: 'system',
  },
  {
    id: 3,
    text: 'Введите help для просмотра доступных команд.',
    type: 'output',
  },
];

const commands: Record<string, string> = {
  help: `Доступные команды:

  help       — список команд
  clear      — очистить терминал
  date       — текущая дата
  whoami     — текущий пользователь (демо)
  version    — версия DevMind AI
  pwd        — текущая папка (демо)
  ls         — список демонстрационных файлов`,

  whoami: 'devmind-user',

  version: 'DevMind AI Terminal v1.0.0',

  pwd: 'C:\\DevMind\\Projects',

  ls: `App.tsx
Editor.tsx
Terminal.tsx
package.json
README.md
src/
public/`,

  date: new Date().toLocaleString('ru-RU'),
};

export default function Terminal() {
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>(initialLines);
  const [isMaximized, setIsMaximized] = useState(false);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(4);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [lines]);

  const addLine = (
    text: string,
    type: TerminalLine['type'],
  ) => {
    setLines((previous) => [
      ...previous,
      {
        id: nextId.current++,
        text,
        type,
      },
    ]);
  };

  const executeCommand = (rawCommand: string) => {
    const command = rawCommand.trim().toLowerCase();

    if (!command) return;

    addLine(rawCommand, 'command');

    if (command === 'clear') {
      setLines([]);
      return;
    }

    if (command === 'help') {
      addLine(commands.help, 'output');
      return;
    }

    if (command === 'date') {
      addLine(new Date().toLocaleString('ru-RU'), 'output');
      return;
    }

    if (command in commands) {
      addLine(commands[command], 'output');
      return;
    }

    addLine(
      `Команда "${rawCommand}" не найдена. Введите help.`,
      'error',
    );
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Enter') {
      executeCommand(input);
      setInput('');
    }
  };

  const clearTerminal = () => {
    setLines([]);
    inputRef.current?.focus();
  };

  return (
    <section
      className={`terminal-panel ${isMaximized ? 'terminal-maximized' : ''}`}
    >
      <div className="terminal-header">
        <div className="terminal-title">
          <TerminalIcon size={17} />
          <span>Terminal</span>
          <span className="terminal-demo-badge">DEMO</span>
        </div>

        <div className="terminal-window-controls">
          <button
            className="terminal-icon-button"
            onClick={clearTerminal}
            title="Очистить терминал"
            type="button"
          >
            <Trash2 size={15} />
          </button>

          <button
            className="terminal-icon-button"
            onClick={() => setIsMaximized(!isMaximized)}
            title={isMaximized ? 'Свернуть' : 'Развернуть'}
            type="button"
          >
            {isMaximized ? (
              <Minimize2 size={15} />
            ) : (
              <Maximize2 size={15} />
            )}
          </button>
        </div>
      </div>

      <div
        className="terminal-body"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="terminal-top-line">
          <div className="terminal-dots">
            <Circle size={9} fill="#ff5f57" color="#ff5f57" />
            <Circle size={9} fill="#febc2e" color="#febc2e" />
            <Circle size={9} fill="#28c840" color="#28c840" />
          </div>
          <span>DevMind Shell</span>
        </div>

        <div className="terminal-output">
          {lines.map((line) => (
            <div
              className={`terminal-line terminal-${line.type}`}
              key={line.id}
            >
              {line.type === 'command' && (
                <ChevronRight size={14} />
              )}

              <pre>{line.text}</pre>
            </div>
          ))}

          <div className="terminal-input-row">
            <ChevronRight size={16} />

            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Введите команду..."
              spellCheck={false}
              autoComplete="off"
            />
          </div>

          <div ref={terminalEndRef} />
        </div>
      </div>

      <div className="terminal-statusbar">
        <span>
          <Circle size={7} fill="#28c840" color="#28c840" />
          Demo mode
        </span>

        <span>UTF-8</span>
        <span>PowerShell integration: disabled</span>
      </div>
    </section>
  );
}
