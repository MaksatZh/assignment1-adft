import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import type { NewProject } from '@/shared/api';
import {
  createProject,
  fetchProjects,
  selectAllProjects,
  selectCreateProjectError,
  selectCreateProjectStatus,
  selectProjectById,
  selectProjectsError,
  selectProjectsStatus,
} from '../model/projectsSlice';

/** Загружает проекты при первом использовании и отдаёт данные + статусы. */
export function useProjects() {
  const dispatch = useAppDispatch();
  const projects = useAppSelector(selectAllProjects);
  const status = useAppSelector(selectProjectsStatus);
  const error = useAppSelector(selectProjectsError);
  const createStatus = useAppSelector(selectCreateProjectStatus);
  const createError = useAppSelector(selectCreateProjectError);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchProjects());
  }, [status, dispatch]);

  return {
    projects,
    status,
    error,
    createStatus,
    createError,
    reload: useCallback(() => dispatch(fetchProjects()), [dispatch]),
    create: useCallback((p: NewProject) => dispatch(createProject(p)).unwrap(), [dispatch]),
  };
}

export function useProject(id: string) {
  const { status, error, reload } = useProjects();
  const project = useAppSelector((s) => selectProjectById(s, id));
  return { project, status, error, reload };
}
