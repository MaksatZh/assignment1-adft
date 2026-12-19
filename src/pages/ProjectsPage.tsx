import { ProjectsPanel } from '@/features/projects';
import { useDocumentTitle } from '@/shared/hooks';

export function ProjectsPage() {
  useDocumentTitle('Проекты');
  return (
    <>
      <h1>Проекты</h1>
      <ProjectsPanel />
    </>
  );
}
