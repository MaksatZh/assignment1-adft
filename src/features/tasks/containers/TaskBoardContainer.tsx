import { useState } from 'react';
import type { ID } from '@/shared/api';
import { AsyncBoundary, Card, ErrorState } from '@/shared/ui';
import { useProjectTasks } from '../hooks/useProjectTasks';
import type { TaskFilters } from '../model/filters';
import { TaskBoard } from '../ui/TaskBoard';
import { TaskFilterBar } from '../ui/TaskFilterBar';
import { TaskForm } from '../ui/TaskForm';

/**
 * Container доски задач. Получает только projectId — всё остальное
 * (загрузка, фильтрация, мутации) инкапсулировано в хуке useProjectTasks.
 */
export function TaskBoardContainer({ projectId }: { projectId: ID }) {
  const [filters, setFilters] = useState<TaskFilters>({ search: '', priority: 'all' });
  const { columns, total, status, error, pending, mutationError, reload, create, move, remove, dismissError } =
    useProjectTasks(projectId, filters);

  return (
    <Card title={`Задачи (${total})`} actions={<TaskFilterBar value={filters} onChange={setFilters} />}>
      <TaskForm onSubmit={create} />
      {mutationError ? <ErrorState message={mutationError} onRetry={dismissError} /> : null}
      <AsyncBoundary status={status} error={error} onRetry={reload} hasData={total > 0} loadingLabel="Загружаем задачи…">
        <TaskBoard columns={columns} pending={pending} onMove={move} onDelete={remove} />
      </AsyncBoundary>
    </Card>
  );
}
