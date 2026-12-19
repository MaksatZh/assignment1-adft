import { useParams } from 'react-router-dom';
import { ProjectHeader } from '@/features/projects';
import { TaskBoard } from '@/features/tasks';
import { useDocumentTitle } from '@/shared/hooks';

/**
 * Пример композиции двух независимых фич: projects и tasks не знают друг о друге,
 * их связывает только страница через общий параметр маршрута projectId.
 */
export function ProjectPage() {
  const { projectId = '' } = useParams();
  useDocumentTitle('Проект');
  return (
    <>
      <ProjectHeader projectId={projectId} />
      <TaskBoard projectId={projectId} />
    </>
  );
}
