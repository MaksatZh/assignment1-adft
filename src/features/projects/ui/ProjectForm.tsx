import { useState, type FormEvent } from 'react';
import type { NewProject } from '@/shared/api';
import { Button } from '@/shared/ui';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#a855f7'];

export function ProjectForm({
  saving,
  error,
  onSubmit,
}: {
  saving: boolean;
  error: string | null;
  onSubmit: (p: NewProject) => Promise<unknown>;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await onSubmit({ name, description, color });
      setName('');
      setDescription('');
    } catch {
      /* ошибка уже в сторе и показывается ниже */
    }
  };

  return (
    <form className="form inline-form" onSubmit={submit}>
      <input placeholder="Название проекта" value={name} onChange={(e) => setName(e.target.value)} aria-label="Название проекта" />
      <input placeholder="Описание" value={description} onChange={(e) => setDescription(e.target.value)} aria-label="Описание" />
      <div className="color-picker" role="radiogroup" aria-label="Цвет">
        {COLORS.map((c) => (
          <button
            type="button"
            key={c}
            role="radio"
            aria-checked={c === color}
            className={`swatch ${c === color ? 'active' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>
      <Button type="submit" loading={saving} disabled={!name.trim()}>
        Создать проект
      </Button>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
