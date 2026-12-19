import { memo } from 'react';
import type { Task, TaskStatus } from '@/shared/api';
import { formatDate, isOverdue } from '@/shared/lib';
import { Badge } from '@/shared/ui';
import { PRIORITY_LABEL, nextStatus, prevStatus } from '../model/filters';

const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'neutral' } as const;

export interface TaskCardProps {
  task: Task;
  busy: boolean;
  onMove: (task: Task, to: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

/** memo: карточка перерисовывается, только если изменилась её задача или флаг busy. */
export const TaskCard = memo(function TaskCard({ task, busy, onMove, onDelete }: TaskCardProps) {
  const prev = prevStatus(task.status);
  const next = nextStatus(task.status);
  const overdue = isOverdue(task.dueDate, task.status);
  return (
    <article className={`task-card ${busy ? 'busy' : ''}`} data-testid={`task-${task.id}`}>
      <div className="task-card-top">
        <strong>{task.title}</strong>
        <Badge tone={PRIORITY_TONE[task.priority]}>{PRIORITY_LABEL[task.priority]}</Badge>
      </div>
      <div className="task-meta muted small">
        <span>👤 {task.assignee || '—'}</span>
        <span className={overdue ? 'overdue' : ''}>📅 {formatDate(task.dueDate)}</span>
      </div>
      <div className="task-actions">
        {prev ? (
          <button className="icon-btn" disabled={busy} onClick={() => onMove(task, prev)} aria-label="Назад">
            ←
          </button>
        ) : (
          <span />
        )}
        <button className="icon-btn danger" disabled={busy} onClick={() => onDelete(task)} aria-label="Удалить">
          ✕
        </button>
        {next ? (
          <button className="icon-btn" disabled={busy} onClick={() => onMove(task, next)} aria-label="Вперёд">
            →
          </button>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
});
