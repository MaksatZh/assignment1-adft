import type { TaskPriority } from '@/shared/api';
import { PRIORITY_LABEL, type TaskFilters } from '../model/filters';

export function TaskFilterBar({ value, onChange }: { value: TaskFilters; onChange: (f: TaskFilters) => void }) {
  return (
    <div className="filter-bar">
      <input
        type="search"
        placeholder="Поиск по названию или исполнителю"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
        aria-label="Поиск задач"
      />
      <select
        value={value.priority}
        onChange={(e) => onChange({ ...value, priority: e.target.value as TaskPriority | 'all' })}
        aria-label="Приоритет"
      >
        <option value="all">Любой приоритет</option>
        {(Object.keys(PRIORITY_LABEL) as TaskPriority[]).map((p) => (
          <option key={p} value={p}>
            {PRIORITY_LABEL[p]}
          </option>
        ))}
      </select>
    </div>
  );
}
