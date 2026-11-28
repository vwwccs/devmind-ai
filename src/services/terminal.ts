
export type TerminalResult = {
  output: string[];
  clear?: boolean;
};

const HELP_TEXT = [
  'DevMind AI Terminal',
  '',
  'Доступные команды:',
  'help       — список команд',
  'clear      — очистить терминал',
  'version    — версия приложения',
  'date       — текущая дата',
  'time       — текущее время',
  'projects   — список проектов',
  'files      — список файлов приложения',
  'system     — информация о среде',
];

export function executeTerminalCommand(
  input: string
): TerminalResult {
  const command = input.trim().toLowerCase();

  if (!command) {
    return { output: [] };
  }

  switch (command) {
    case 'help':
      return { output: HELP_TEXT };

    case 'clear':
      return { output: [], clear: true };

    case 'version':
      return {
        output: ['DevMind AI v1.0.0', 'Build: Development'],
      };

    case 'date':
      return {
        output: [new Date().toLocaleDateString('ru-RU')],
      };

    case 'time':
      return {
        output: [new Date().toLocaleTimeString('ru-RU')],
      };

    case 'projects':
      return {
        output: [
          'Для просмотра проектов откройте раздел Dashboard.',
        ],
      };

    case 'files':
      return {
        output: [
          'Для просмотра файлов откройте раздел Explorer.',
        ],
      };

    case 'system':
      return {
        output: [
          `Platform: ${navigator.platform || 'Unknown'}`,
          `Language: ${navigator.language || 'Unknown'}`,
          `Online: ${navigator.onLine ? 'Yes' : 'No'}`,
        ],
      };

    default:
      return {
        output: [
          `Неизвестная команда: ${input}`,
          'Введите help для просмотра доступных команд.',
        ],
      };
  }
}
