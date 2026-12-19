import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import {
  createAppAsyncThunk,
  toErrorMessage,
  type ID,
  type NewTask,
  type Task,
  type TaskStatus,
} from '@/shared/api';
import { domainEvents } from '@/shared/events';
import type { AsyncState } from '@/shared/model';
import { tasksApi } from '../api/tasksApi';

const adapter = createEntityAdapter<Task>();

export interface TasksState extends ReturnType<typeof adapter.getInitialState> {
  /** Статус загрузки для каждого проекта отдельно: ключ — projectId. */
  queries: Record<ID, AsyncState>;
  /** Задачи, по которым сейчас идёт мутация (для блокировки кнопок). */
  pending: Record<ID, boolean>;
  mutationError: string | null;
}

const initialState: TasksState = adapter.getInitialState({
  queries: {} as Record<ID, AsyncState>,
  pending: {} as Record<ID, boolean>,
  mutationError: null as string | null,
});

type WithTasks = { tasks: TasksState };

export const fetchTasks = createAppAsyncThunk(
  'tasks/fetchByProject',
  async (projectId: ID, { extra, rejectWithValue }) => {
    try {
      return await tasksApi.list(extra.api, projectId);
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  { condition: (projectId, { getState }) => (getState() as WithTasks).tasks.queries[projectId]?.status !== 'loading' },
);

export const createTask = createAppAsyncThunk('tasks/create', async (input: NewTask, { extra, dispatch, rejectWithValue }) => {
  try {
    const task = await tasksApi.create(extra.api, input);
    dispatch(domainEvents.taskCreated({ id: task.id, title: task.title, projectId: task.projectId }));
    return task;
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

/**
 * Смена статуса с оптимистичным обновлением:
 * pending — сразу меняем статус в UI, fulfilled — подтверждаем данными сервера,
 * rejected — откатываем к предыдущему значению (оно передаётся в аргументе).
 */
export const changeTaskStatus = createAppAsyncThunk(
  'tasks/changeStatus',
  async ({ task, to }: { task: Task; to: TaskStatus }, { extra, dispatch, rejectWithValue }) => {
    try {
      const updated = await tasksApi.update(extra.api, task.id, { status: to });
      dispatch(domainEvents.taskStatusChanged({ id: task.id, title: task.title, from: task.status, to }));
      return updated;
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
);

export const deleteTask = createAppAsyncThunk('tasks/delete', async (task: Task, { extra, dispatch, rejectWithValue }) => {
  try {
    await tasksApi.remove(extra.api, task.id);
    dispatch(domainEvents.taskDeleted({ id: task.id, title: task.title }));
    return task.id;
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    dismissMutationError(s) {
      s.mutationError = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchTasks.pending, (s, { meta }) => {
      s.queries[meta.arg] = { status: 'loading', error: null };
    })
      .addCase(fetchTasks.fulfilled, (s, { meta, payload }) => {
        s.queries[meta.arg] = { status: 'succeeded', error: null };
        // заменяем только задачи этого проекта, не трогая остальные
        const stale = Object.values(s.entities)
          .filter((t) => t.projectId === meta.arg)
          .map((t) => t.id);
        adapter.removeMany(s, stale);
        adapter.upsertMany(s, payload);
      })
      .addCase(fetchTasks.rejected, (s, { meta, payload }) => {
        s.queries[meta.arg] = { status: 'failed', error: payload ?? 'Не удалось загрузить задачи' };
      })
      .addCase(createTask.pending, (s) => {
        s.mutationError = null;
      })
      .addCase(createTask.fulfilled, (s, { payload }) => {
        adapter.addOne(s, payload);
      })
      .addCase(createTask.rejected, (s, { payload }) => {
        s.mutationError = payload ?? 'Не удалось создать задачу';
      })
      .addCase(changeTaskStatus.pending, (s, { meta }) => {
        s.pending[meta.arg.task.id] = true;
        s.mutationError = null;
        adapter.updateOne(s, { id: meta.arg.task.id, changes: { status: meta.arg.to } });
      })
      .addCase(changeTaskStatus.fulfilled, (s, { payload }) => {
        delete s.pending[payload.id];
        adapter.upsertOne(s, payload);
      })
      .addCase(changeTaskStatus.rejected, (s, { meta, payload }) => {
        delete s.pending[meta.arg.task.id];
        adapter.updateOne(s, { id: meta.arg.task.id, changes: { status: meta.arg.task.status } }); // откат
        s.mutationError = payload ?? 'Не удалось изменить статус';
      })
      .addCase(deleteTask.pending, (s, { meta }) => {
        s.pending[meta.arg.id] = true;
      })
      .addCase(deleteTask.fulfilled, (s, { payload }) => {
        delete s.pending[payload];
        adapter.removeOne(s, payload);
      })
      .addCase(deleteTask.rejected, (s, { meta, payload }) => {
        delete s.pending[meta.arg.id];
        s.mutationError = payload ?? 'Не удалось удалить задачу';
      })
      .addCase(domainEvents.userLoggedOut, () => initialState);
  },
});

export const tasksReducer = tasksSlice.reducer;
export const { dismissMutationError } = tasksSlice.actions;

const selectors = adapter.getSelectors((s: WithTasks) => s.tasks);
export const selectAllTasks = selectors.selectAll;
const IDLE: AsyncState = { status: 'idle', error: null };
export const selectTaskQuery = (s: WithTasks, projectId: ID): AsyncState => s.tasks.queries[projectId] ?? IDLE;
export const selectPendingTasks = (s: WithTasks) => s.tasks.pending;
export const selectMutationError = (s: WithTasks) => s.tasks.mutationError;
