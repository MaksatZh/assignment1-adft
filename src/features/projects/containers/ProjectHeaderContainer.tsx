import { Link } from 'react-router-dom';
import { AsyncBoundary } from '@/shared/ui';
import { useProject } from '../hooks/useProjects';

export function ProjectHeaderContainer({ projectId }: { projectId: string }) {
  const { project, status, error, reload } = useProject(projectId);
  return (
    <AsyncBoundary status={status} error={error} onRetry={reload} hasData={!!project}>
      {project ? (
        <div className="page-header" style={{ borderLeftColor: project.color }}>
          <Link to="/projects" className="muted small">
            ← Все проекты
          </Link>
          <h1>{project.name}</h1>
          <p className="muted">{project.description}</p>
        </div>
      ) : (
        <p className="muted">Проект не найден</p>
      )}
    </AsyncBoundary>
  );
}
