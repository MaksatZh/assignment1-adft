import { useState, type FormEvent } from 'react';
import type { NewTask, TaskPriority } from '@/shared/api';
import { Button } from '@/shared/ui';
import { PRIORITY_LABEL } from '../model/filters';

const inAWeek = () => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);

export function TaskForm({ onSubmit }: { onSubmit: (t: Omit<NewTask, 'projectId'>) => Promise<unknown> }) {
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(inAWeek);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSubmit({ title, assignee, priority, description: '', dueDate: new Date(dueDate).toISOString() });
      setTitle('');
    } catch {
      /* ошибка отображается контейнером */
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form inline-form" onSubmit={submit}>
      <input placeholder="Новая задача" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Название задачи" />
      <input placeholder="Исполнитель" value={assignee} onChange={(e) => setAssignee(e.target.value)} aria-label="Исполнитель" />
      <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} aria-label="Приоритет задачи">
        {(Object.keys(PRIORITY_LABEL) as TaskPriority[]).map((p) => (
          <option key={p} value={p}>
            {PRIORITY_LABEL[p]}
          </option>
        ))}
      </select>
      <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Срок" />
      <Button type="submit" loading={saving} disabled={!title.trim()}>
        Добавить
      </Button>
    </form>
  );
}
