
import { useEffect, useState } from 'react';

import {
  Settings as SettingsIcon,
  BrainCircuit,
  Palette,
  Shield,
  Cloud,
  Cpu,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Monitor,
  RotateCcw,
} from 'lucide-react';

import {
  loadData,
  saveData,
} from '../services/storage';

type SettingsProps = {
  onBack?: () => void;
};

type AppSettings = {
  provider: string;
  model: string;
  theme: string;
  animations: boolean;
  localUrl: string;
};

const defaultSettings: AppSettings = {
  provider: 'groq',
  model: 'llama-3.3-70b-versatile',
  theme: 'dark',
  animations: true,
  localUrl: 'http://localhost:11434',
};

function getInitialSettings(): AppSettings {
  const saved = loadData<Partial<AppSettings>>(
    'app-settings',
    {}
  );

  return {
    ...defaultSettings,
    ...saved,
  };
}

export default function Settings({
  onBack,
}: SettingsProps) {
  const [settings, setSettings] =
    useState<AppSettings>(getInitialSettings);

  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  };

  useEffect(() => {
    document.documentElement.dataset.theme =
      settings.theme;

    document.documentElement.dataset.animations =
      settings.animations ? 'enabled' : 'disabled';
  }, [settings.theme, settings.animations]);

  const saveSettings = () => {
    saveData('app-settings', settings);

    // API-ключ намеренно не сохраняется в браузере.
    setApiKey('');

    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  const resetSettings = () => {
    const confirmed = window.confirm(
      'Вернуть настройки DevMind AI к значениям по умолчанию?'
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    setApiKey('');

    saveData('app-settings', defaultSettings);

    setSaved(true);
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="eyebrow">
            PREFERENCES
          </span>

          <h1>Настройки</h1>

          <p>
            Настрой рабочее пространство DevMind AI.
          </p>
        </div>

        {onBack && (
          <button
            className="secondary-button"
            onClick={onBack}
          >
            Назад
          </button>
        )}
      </div>

      {/* AI PROVIDER */}
      <section className="settings-card">
        <div className="settings-section-title">
          <BrainCircuit size={20} />

          <div>
            <h2>AI Provider</h2>
            <p>
              Выбери поставщика искусственного интеллекта.
            </p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="ai-provider">
            Поставщик AI
          </label>

          <select
            id="ai-provider"
            value={settings.provider}
            onChange={(event) =>
              updateSetting('provider', event.target.value)
            }
          >
            <option value="groq">Groq Cloud</option>
            <option value="ollama">Ollama Local</option>
            <option value="openai">OpenAI</option>
            <option value="custom">Custom API</option>
          </select>
        </div>

        {settings.provider === 'groq' && (
          <div className="settings-field">
            <label htmlFor="ai-model">
              Модель
            </label>

            <select
              id="ai-model"
              value={settings.model}
              onChange={(event) =>
                updateSetting('model', event.target.value)
              }
            >
              <option value="llama-3.3-70b-versatile">
                Llama 3.3 70B
              </option>

              <option value="openai/gpt-oss-20b">
                GPT OSS 20B
              </option>
            </select>
          </div>
        )}

        {settings.provider === 'ollama' && (
          <>
            <div className="settings-field">
              <label htmlFor="ollama-url">
                Локальный сервер Ollama
              </label>

              <input
                id="ollama-url"
                value={settings.localUrl}
                onChange={(event) =>
                  updateSetting('localUrl', event.target.value)
                }
                placeholder="http://localhost:11434"
              />
            </div>

            <div className="settings-info">
              <Cpu size={17} />

              <span>
                Ollama должна быть отдельно установлена и
                запущена на компьютере.
              </span>
            </div>
          </>
        )}

        {settings.provider !== 'ollama' && (
          <div className="settings-field">
            <label htmlFor="ai-api-key">
              API Key
            </label>

            <div className="secret-input">
              <input
                id="ai-api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(event) =>
                  setApiKey(event.target.value)
                }
                placeholder="Введи API Key..."
                autoComplete="off"
              />

              <button
                type="button"
                className="icon-button"
                onClick={() =>
                  setShowKey((current) => !current)
                }
                aria-label="Показать или скрыть ключ"
              >
                {showKey ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>

            <small>
              Ключ пока не подключён к серверу и не
              сохраняется. Не вставляй сюда настоящий
              секретный ключ до настройки защищённого
              backend.
            </small>
          </div>
        )}
      </section>

      {/* APPEARANCE */}
      <section className="settings-card">
        <div className="settings-section-title">
          <Palette size={20} />

          <div>
            <h2>Внешний вид</h2>
            <p>
              Персонализируй интерфейс.
            </p>
          </div>
        </div>

        <div className="settings-field">
          <label htmlFor="app-theme">
            Тема
          </label>

          <select
            id="app-theme"
            value={settings.theme}
            onChange={(event) =>
              updateSetting('theme', event.target.value)
            }
          >
            <option value="dark">Dark Glass</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </div>

        <label className="settings-toggle">
          <span>
            <strong>Анимации интерфейса</strong>

            <small>
              Плавные переходы и эффекты.
            </small>
          </span>

          <input
            type="checkbox"
            checked={settings.animations}
            onChange={(event) =>
              updateSetting(
                'animations',
                event.target.checked
              )
            }
          />
        </label>
      </section>

      {/* SECURITY */}
      <section className="settings-card">
        <div className="settings-section-title">
          <Shield size={20} />

          <div>
            <h2>Безопасность</h2>
            <p>
              Контроль доступа к компьютеру.
            </p>
          </div>
        </div>

        <div className="settings-info">
          <Shield size={17} />

          <span>
            Управление файлами, запуск команд и другие
            действия должны запрашивать подтверждение
            перед выполнением. Реальная защита должна
            обеспечиваться локальным модулем Tauri,
            а не только этими настройками интерфейса.
          </span>
        </div>

        <div className="settings-module">
          <span>Удаление файлов</span>
          <span className="module-pending">
            Confirmation required
          </span>
        </div>

        <div className="settings-module">
          <span>Запуск команд</span>
          <span className="module-pending">
            Confirmation required
          </span>
        </div>
      </section>

      {/* SYSTEM */}
      <section className="settings-card">
        <div className="settings-section-title">
          <Cloud size={20} />

          <div>
            <h2>Система</h2>
            <p>
              Состояние модулей DevMind AI.
            </p>
          </div>
        </div>

        <div className="settings-module">
          <span>
            <Monitor size={15} />
            React Interface
          </span>

          <span className="module-ready">
            Ready
          </span>
        </div>

        <div className="settings-module">
          <span>
            <Cpu size={15} />
            Tauri Desktop
          </span>

          <span className="module-pending">
            Not connected
          </span>
        </div>

        <div className="settings-module">
          <span>
            <BrainCircuit size={15} />
            AI Backend
          </span>

          <span className="module-pending">
            Not verified
          </span>
        </div>
      </section>

      {/* ACTIONS */}
      <div className="settings-actions">
        <button
          className="secondary-button"
          onClick={resetSettings}
        >
          <RotateCcw size={16} />
          Сбросить
        </button>

        <button
          className="primary-button"
          onClick={saveSettings}
        >
          {saved ? (
            <Check size={17} />
          ) : (
            <RefreshCw size={16} />
          )}

          {saved ? 'Сохранено' : 'Сохранить настройки'}
        </button>
      </div>
    </div>
  );
}
