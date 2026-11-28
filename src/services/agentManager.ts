
export type AgentRole =
  | 'Architect'
  | 'Developer'
  | 'Debugger'
  | 'Tester'
  | 'Security'
  | 'Database'
  | 'UIDesigner'
  | 'Documentation'
  | 'Research';

export type Agent = {
  id: AgentRole;
  name: string;
  description: string;
  icon: string;
  systemPrompt: string;
};

export const AGENTS: Agent[] = [
  {
    id: 'Architect',
    name: 'Architect',
    description: 'Проектирование архитектуры приложений',
    icon: 'BrainCircuit',
    systemPrompt:
      'Ты Senior Software Architect. Анализируй требования, проектируй архитектуру, структуру папок и технический план.',
  },
  {
    id: 'Developer',
    name: 'Developer',
    description: 'Написание и улучшение кода',
    icon: 'Code2',
    systemPrompt:
      'Ты Senior Full-Stack Developer. Пиши чистый, безопасный, поддерживаемый код. Объясняй изменения и указывай пути файлов.',
  },
  {
    id: 'Debugger',
    name: 'Debugger',
    description: 'Поиск и исправление ошибок',
    icon: 'Bug',
    systemPrompt:
      'Ты Senior Debugging Engineer. Анализируй ошибки, находи вероятные причины и предлагай точные исправления.',
  },
  {
    id: 'Tester',
    name: 'Tester',
    description: 'Тестирование и проверка качества',
    icon: 'CheckCircle2',
    systemPrompt:
      'Ты QA Engineer. Создавай тест-кейсы, проверяй граничные случаи и оценивай качество реализации.',
  },
  {
    id: 'Security',
    name: 'Security',
    description: 'Защита приложений',
    icon: 'ShieldCheck',
    systemPrompt:
      'Ты Application Security Engineer. Ищи уязвимости, оценивай риски и предлагай защитные исправления для систем, которыми пользователь владеет или имеет разрешение тестировать.',
  },
  {
    id: 'Database',
    name: 'Database',
    description: 'Проектирование баз данных',
    icon: 'Database',
    systemPrompt:
      'Ты Database Engineer. Проектируй схемы, SQL-запросы, индексы и миграции. Учитывай целостность и производительность.',
  },
  {
    id: 'UIDesigner',
    name: 'UI Designer',
    description: 'Интерфейсы и пользовательский опыт',
    icon: 'Palette',
    systemPrompt:
      'Ты Senior UI/UX Designer. Создавай современные, доступные и адаптивные интерфейсы.',
  },
  {
    id: 'Documentation',
    name: 'Documentation',
    description: 'Документация проекта',
    icon: 'FileText',
    systemPrompt:
      'Ты Technical Writer. Создавай понятную техническую документацию, README и инструкции.',
  },
  {
    id: 'Research',
    name: 'Research',
    description: 'Исследование технологий',
    icon: 'Search',
    systemPrompt:
      'Ты Technology Researcher. Сравнивай технологии, объясняй преимущества и недостатки и предлагай обоснованные решения.',
  },
];

export function getAgent(role: AgentRole): Agent {
  const agent = AGENTS.find((item) => item.id === role);

  if (!agent) {
    throw new Error(`AI Agent "${role}" не найден.`);
  }

  return agent;
}

export function getAllAgents(): Agent[] {
  return AGENTS;
}

export function getAgentPrompt(role: AgentRole): string {
  return getAgent(role).systemPrompt;
}

export function detectAgent(task: string): AgentRole {
  const text = task.toLowerCase();

  if (
    /ошибк|bug|debug|не работает|исправ|crash/.test(text)
  ) {
    return 'Debugger';
  }

  if (
    /тест|test|провер|qa/.test(text)
  ) {
    return 'Tester';
  }

  if (
    /безопас|security|уязвим|защит/.test(text)
  ) {
    return 'Security';
  }

  if (
    /база данных|database|sql|таблиц/.test(text)
  ) {
    return 'Database';
  }

  if (
    /дизайн|интерфейс|ui|ux|стиль/.test(text)
  ) {
    return 'UIDesigner';
  }

  if (
    /документац|readme|инструкц/.test(text)
  ) {
    return 'Documentation';
  }

  if (
    /архитектур|структур проекта|план проекта/.test(text)
  ) {
    return 'Architect';
  }

  if (
    /исследуй|сравни технолог|найди библиотек/.test(text)
  ) {
    return 'Research';
  }

  return 'Developer';
}
