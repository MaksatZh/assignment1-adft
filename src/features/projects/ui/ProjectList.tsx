import type { Project } from '@/shared/api';
import { EmptyState } from '@/shared/ui';
import { ProjectCard } from './ProjectCard';

export function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return <EmptyState>Проектов пока нет — создайте первый.</EmptyState>;
  return (
    <div className="project-grid">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}
