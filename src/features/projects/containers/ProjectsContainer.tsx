import { AsyncBoundary, Card } from '@/shared/ui';
import { useProjects } from '../hooks/useProjects';
import { ProjectForm } from '../ui/ProjectForm';
import { ProjectList } from '../ui/ProjectList';

export function ProjectsContainer() {
  const { projects, status, error, reload, create, createStatus, createError } = useProjects();
  return (
    <>
      <Card title="Новый проект">
        <ProjectForm saving={createStatus === 'loading'} error={createError} onSubmit={create} />
      </Card>
      <Card title="Все проекты">
        <AsyncBoundary status={status} error={error} onRetry={reload} hasData={projects.length > 0}>
          <ProjectList projects={projects} />
        </AsyncBoundary>
      </Card>
    </>
  );
}
