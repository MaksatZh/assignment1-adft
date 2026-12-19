import type { Theme } from '@/shared/ui';

export interface SettingsFormProps {
  theme: Theme;
  latencyMs: number;
  failureRate: number;
  mockEnabled: boolean;
  onThemeChange: (t: Theme) => void;
  onLatencyChange: (ms: number) => void;
  onFailureRateChange: (rate: number) => void;
  onResetData: () => void;
}

export function SettingsForm(p: SettingsFormProps) {
  return (
    <div className="form settings-form">
      <fieldset>
        <legend>Оформление</legend>
        <label className="row">
          <input type="radio" name="theme" checked={p.theme === 'light'} onChange={() => p.onThemeChange('light')} /> Светлая тема
        </label>
        <label className="row">
          <input type="radio" name="theme" checked={p.theme === 'dark'} onChange={() => p.onThemeChange('dark')} /> Тёмная тема
        </label>
      </fieldset>
      {p.mockEnabled ? (
        <fieldset>
          <legend>Мок-API (для демонстрации асинхронных состояний)</legend>
          <label>
            Задержка ответа: {p.latencyMs} мс
            <input type="range" min={0} max={3000} step={100} value={p.latencyMs} onChange={(e) => p.onLatencyChange(Number(e.target.value))} />
          </label>
          <label>
            Доля ошибочных ответов: {Math.round(p.failureRate * 100)}%
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={p.failureRate}
              onChange={(e) => p.onFailureRateChange(Number(e.target.value))}
              aria-label="Доля ошибок"
            />
          </label>
          <button type="button" className="btn btn-secondary" onClick={p.onResetData}>
            Сбросить демо-данные
          </button>
        </fieldset>
      ) : (
        <p className="muted">Используется реальный REST API (VITE_API_URL).</p>
      )}
    </div>
  );
}
