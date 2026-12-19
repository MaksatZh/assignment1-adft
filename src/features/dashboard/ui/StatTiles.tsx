import type { AnalyticsSummary } from '@/shared/api';

export function StatTiles({ totals }: { totals: AnalyticsSummary['totals'] }) {
  const completion = totals.tasks ? Math.round((totals.done / totals.tasks) * 100) : 0;
  const tiles = [
    { label: 'Проекты', value: totals.projects },
    { label: 'Задачи', value: totals.tasks },
    { label: 'Выполнено', value: `${completion}%` },
    { label: 'Просрочено', value: totals.overdue, tone: totals.overdue ? 'danger' : undefined },
  ];
  return (
    <div className="stat-grid">
      {tiles.map((t) => (
        <div key={t.label} className={`stat-tile ${t.tone ?? ''}`}>
          <span className="muted small">{t.label}</span>
          <strong>{t.value}</strong>
        </div>
      ))}
    </div>
  );
}
