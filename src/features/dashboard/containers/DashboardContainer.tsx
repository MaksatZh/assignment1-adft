import { AsyncBoundary, Button, Card, Spinner } from '@/shared/ui';
import { useDashboard } from '../hooks/useDashboard';
import { CompletedTrend, ProjectProgressChart, StatusPie } from '../ui/Charts';
import { StatTiles } from '../ui/StatTiles';

export function DashboardContainer() {
  const { summary, status, error, reload, lastUpdated } = useDashboard();
  const refreshing = status === 'loading' && !!summary;

  return (
    <AsyncBoundary status={status} error={error} onRetry={reload} hasData={!!summary} loadingLabel="Считаем аналитику…">
      {summary ? (
        <div className="dashboard">
          <div className="toolbar">
            <span className="muted small">
              {refreshing ? <Spinner size="sm" label="Обновление…" /> : lastUpdated ? `Обновлено ${new Date(lastUpdated).toLocaleTimeString('ru-RU')}` : null}
            </span>
            <Button variant="secondary" onClick={reload} disabled={refreshing}>
              Обновить
            </Button>
          </div>
          <StatTiles totals={summary.totals} />
          <div className="chart-grid">
            <Card title="Задачи по статусам">
              <StatusPie byStatus={summary.byStatus} />
            </Card>
            <Card title="Прогресс по проектам">
              <ProjectProgressChart byProject={summary.byProject} />
            </Card>
          </div>
          <Card title="Завершено за 7 дней">
            <CompletedTrend data={summary.completedByDay} />
          </Card>
        </div>
      ) : null}
    </AsyncBoundary>
  );
}
