import { useCallback, useEffect, useMemo } from 'react';
import { createSelector } from '@reduxjs/toolkit';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { ID, NewTask, Task, TaskStatus } from '@/shared/api';
import { useDebouncedValue } from '@/shared/hooks';
import {
  changeTaskStatus,
  createTask,
  deleteTask,
  dismissMutationError,
  fetchTasks,
  selectAllTasks,
  selectMutationError,
  selectPendingTasks,
  selectTaskQuery,
} from '../model/tasksSlice';
import { filterTasks, groupByStatus, type TaskFilters } from '../model/filters';

/** Мемоизированный селектор «задачи проекта» — пересчитывается только при изменении задач. */
const makeSelectProjectTasks = () =>
  createSelector([selectAllTasks, (_: unknown, projectId: ID) => projectId], (tasks, projectId) =>
    tasks.filter((t) => t.projectId === projectId),
  );

export function useProjectTasks(projectId: ID, filters: TaskFilters) {
  const dispatch = useAppDispatch();
  const selectProjectTasks = useMemo(makeSelectProjectTasks, []);
  const tasks = useAppSelector((s) => selectProjectTasks(s, projectId));
  const query = useAppSelector((s) => selectTaskQuery(s, projectId));
  const pending = useAppSelector(selectPendingTasks);
  const mutationError = useAppSelector(selectMutationError);

  useEffect(() => {
    if (query.status === 'idle') dispatch(fetchTasks(projectId));
  }, [projectId, query.status, dispatch]);

  // Поиск применяется с задержкой, чтобы не пересчитывать доску на каждый символ.
  const debouncedSearch = useDebouncedValue(filters.search, 250);
  const columns = useMemo(
    () => groupByStatus(filterTasks(tasks, { ...filters, search: debouncedSearch })),
    [tasks, filters, debouncedSearch],
  );

  return {
    columns,
    total: tasks.length,
    status: query.status,
    error: query.error,
    pending,
    mutationError,
    reload: useCallback(() => dispatch(fetchTasks(projectId)), [dispatch, projectId]),
    create: useCallback((t: Omit<NewTask, 'projectId'>) => dispatch(createTask({ ...t, projectId })).unwrap(), [dispatch, projectId]),
    move: useCallback((task: Task, to: TaskStatus) => dispatch(changeTaskStatus({ task, to })), [dispatch]),
    remove: useCallback((task: Task) => dispatch(deleteTask(task)), [dispatch]),
    dismissError: useCallback(() => dispatch(dismissMutationError()), [dispatch]),
  };
}
