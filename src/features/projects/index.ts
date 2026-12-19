export { projectsReducer, fetchProjects, selectAllProjects } from './model/projectsSlice';
export type { ProjectsState } from './model/projectsSlice';
export { useProjects } from './hooks/useProjects';
export { ProjectsContainer as ProjectsPanel } from './containers/ProjectsContainer';
export { ProjectHeaderContainer as ProjectHeader } from './containers/ProjectHeaderContainer';
