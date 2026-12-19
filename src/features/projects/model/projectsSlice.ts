import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import { createAppAsyncThunk, toErrorMessage, type NewProject, type Project } from '@/shared/api';
import { domainEvents } from '@/shared/events';
import type { RequestStatus } from '@/shared/model';
import { projectsApi } from '../api/projectsApi';

/** Нормализованное хранение: { ids: [], entities: {} } — O(1) доступ по id и отсутствие дублей. */
const adapter = createEntityAdapter<Project>({
  sortComparer: (a, b) => a.createdAt.localeCompare(b.createdAt),
});

export interface ProjectsState extends ReturnType<typeof adapter.getInitialState> {
  status: RequestStatus;
  error: string | null;
  createStatus: RequestStatus;
  createError: string | null;
}

const initialState: ProjectsState = adapter.getInitialState({
  status: 'idle' as RequestStatus,
  error: null as string | null,
  createStatus: 'idle' as RequestStatus,
  createError: null as string | null,
});

export const fetchProjects = createAppAsyncThunk(
  'projects/fetchAll',
  async (_: void, { extra, rejectWithValue }) => {
    try {
      return await projectsApi.list(extra.api);
    } catch (e) {
      return rejectWithValue(toErrorMessage(e));
    }
  },
  {
    // Защита от дублирующихся запросов: если загрузка уже идёт — не запускаем вторую.
    condition: (_, { getState }) => (getState() as { projects: ProjectsState }).projects.status !== 'loading',
  },
);

export const createProject = createAppAsyncThunk('projects/create', async (input: NewProject, { extra, dispatch, rejectWithValue }) => {
  try {
    const project = await projectsApi.create(extra.api, input);
    dispatch(domainEvents.projectCreated({ id: project.id, name: project.name }));
    return project;
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchProjects.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    })
      .addCase(fetchProjects.fulfilled, (s, { payload }) => {
        s.status = 'succeeded';
        adapter.setAll(s, payload);
      })
      .addCase(fetchProjects.rejected, (s, { payload }) => {
        s.status = 'failed';
        s.error = payload ?? 'Не удалось загрузить проекты';
      })
      .addCase(createProject.pending, (s) => {
        s.createStatus = 'loading';
        s.createError = null;
      })
      .addCase(createProject.fulfilled, (s, { payload }) => {
        s.createStatus = 'succeeded';
        adapter.addOne(s, payload);
      })
      .addCase(createProject.rejected, (s, { payload }) => {
        s.createStatus = 'failed';
        s.createError = payload ?? 'Не удалось создать проект';
      })
      .addCase(domainEvents.userLoggedOut, () => initialState);
  },
});

export const projectsReducer = projectsSlice.reducer;

type WithProjects = { projects: ProjectsState };
const adapterSelectors = adapter.getSelectors((s: WithProjects) => s.projects);
export const selectAllProjects = adapterSelectors.selectAll;
export const selectProjectById = adapterSelectors.selectById;
export const selectProjectsStatus = (s: WithProjects) => s.projects.status;
export const selectProjectsError = (s: WithProjects) => s.projects.error;
export const selectCreateProjectStatus = (s: WithProjects) => s.projects.createStatus;
export const selectCreateProjectError = (s: WithProjects) => s.projects.createError;
