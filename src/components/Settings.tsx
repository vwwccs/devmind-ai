
import { useState } from 'react';
import {
  Settings as SettingsIcon,
  BrainCircuit,
  Monitor,
  Palette,
  Shield,
  Cloud,
  Cpu,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';

type SettingsProps = {
  onBack?: () => void;
};

export default function Settings({ onBack }: SettingsProps) {
  const [provider, setProvider] = useState('groq');
  const [model, setModel] = useState('llama-3.3-70b-versatile');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [animations, setAnimations] = useState(true);
  const [localUrl, setLocalUrl] = useState('http://localhost:11434');
  const [saved, setSaved] = useState(false);

  const saveSettings = () => {
    // Пока настройки хранятся только в состоянии интерфейса.
    // Не сохраняй секретные API-ключи в localStorage.
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="eyebrow">PREFERENCES</span>
          <h1>Настройки</h1>
          <p>Настрой рабочее пространство DevMind AI.</p>
        </div>

        {onBack && (
          <button className="secondary-button" onClick={onBack}>
            Назад
          </button>
        )}
      </div>

      <section className="settings-card">
        <div className="settings-section-title">
          <BrainCircuit size={20} />
          <div>
            <h2>AI Provider</h2>
            <p>Выбери поставщика искусственного интеллекта.</p>
          </div>
        </div>

        <div className="settings-field">
          <label>Поставщик AI</label>
          <select
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
          >
            <option value="groq">Groq Cloud</option>
            <option value="ollama">Ollama Local</option>
            <option value="openai">OpenAI</option>
            <option value="custom">Custom API</option>
          </select>
        </div>

        {provider === 'groq' && (
          <div className="settings-field">
            <label>Модель</label>
            <select
              value={model}
              onChange={(event) => setModel(event.target.value)}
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

        {provider === 'ollama' && (
          <>
            <div className="settings-field">
              <label>Локальный сервер Ollama</label>
              <input
                value={localUrl}
                onChange={(event) => setLocalUrl(event.target.value)}
                placeholder="http://localhost:11434"
              />
            </div>

            <div className="settings-info">
              <Cpu size={17} />
              <span>
                Ollama должна быть отдельно установлена и запущена на компьютере.
              </span>
            </div>
          </>
        )}

        {provider !== 'ollama' && (
          <div className="settings-field">
            <label>API Key</label>
            <div className="secret-input">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="Введи API Key..."
                autoComplete="off"
              />
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowKey(!showKey)}
                aria-label="Показать или скрыть ключ"
              >
                {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <small>
              Демоверсия: ключ пока не отправляется и не сохраняется.
              В рабочей версии запросы будут проходить через защищённый сервер.
            </small>
          </div>
        )}
      </section>

      <section className="settings-card">
        <div className="settings-section-title">
          <Palette size={20} />
          <div>
            <h2>Внешний вид</h2>
            <p>Персонализируй интерфейс.</p>
          </div>
        </div>

        <div className="settings-field">
          <label>Тема</label>
          <select
            value={theme}
            onChange={(event) => setTheme(event.target.value)}
          >
            <option value="dark">Dark Glass</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </div>

        <label className="settings-toggle">
          <span>
            <strong>Анимации интерфейса</strong>
            <small>Плавные переходы и эффекты.</small>
          </span>
          <input
            type="checkbox"
            checked={animations}
            onChange={(event) => setAnimations(event.target.checked)}
          />
        </label>
      </section>

      <section className="settings-card">
        <div className="settings-section-title">
          <Shield size={20} />
          <div>
            <h2>Безопасность</h2>
            <p>Контроль доступа к компьютеру.</p>
          </div>
        </div>

        <div className="settings-info">
          <Shield size={17} />
          <span>
            Управление файлами, запуск команд и другие действия будут
            запрашивать разрешение перед выполнением.
          </span>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-section-title">
          <Cloud size={20} />
          <div>
            <h2>Система</h2>
            <p>Состояние модулей DevMind AI.</p>
          </div>
        </div>

        <div className="settings-module">
          <span>React Interface</span>
          <span className="module-ready">Ready</span>
        </div>

        <div className="settings-module">
          <span>Tauri Desktop</span>
          <span className="module-pending">Not connected</span>
        </div>

        <div className="settings-module">
          <span>AI Backend</span>
          <span className="module-pending">Not connected</span>
        </div>
      </section>

      <div className="settings-actions">
        <button className="primary-button" onClick={saveSettings}>
          {saved ? <Check size={17} /> : <RefreshCw size={16} />}
          {saved ? 'Применено в интерфейсе' : 'Применить'}
        </button>
      </div>
    </div>
  );
}
