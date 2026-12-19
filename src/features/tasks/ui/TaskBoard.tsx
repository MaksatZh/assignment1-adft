import type { Task, TaskStatus } from '@/shared/api';
import { STATUS_LABEL, STATUS_ORDER } from '../model/filters';
import { TaskCard } from './TaskCard';

export interface TaskBoardProps {
  columns: Record<TaskStatus, Task[]>;
  pending: Record<string, boolean>;
  onMove: (task: Task, to: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

/** Канбан-доска. Чистый presenter: данные и колбэки приходят через props. */
export function TaskBoard({ columns, pending, onMove, onDelete }: TaskBoardProps) {
  return (
    <div className="board">
      {STATUS_ORDER.map((status) => (
        <section key={status} className={`column column-${status}`} aria-label={STATUS_LABEL[status]}>
          <h3>
            {STATUS_LABEL[status]} <span className="muted">{columns[status].length}</span>
          </h3>
          {columns[status].map((t) => (
            <TaskCard key={t.id} task={t} busy={!!pending[t.id]} onMove={onMove} onDelete={onDelete} />
          ))}
        </section>
      ))}
    </div>
  );
}
