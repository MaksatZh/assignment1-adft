import { Link } from 'react-router-dom';
import type { Project } from '@/shared/api';
import { formatDate } from '@/shared/lib';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`/projects/${project.id}`} className="project-card" style={{ borderTopColor: project.color }}>
      <h3>{project.name}</h3>
      <p className="muted">{project.description || 'Без описания'}</p>
      <span className="muted small">Создан {formatDate(project.createdAt)}</span>
    </Link>
  );
}
