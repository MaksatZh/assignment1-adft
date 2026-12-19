import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnalyticsSummary } from '@/shared/api';

const STATUS_META = [
  { key: 'todo', label: 'К выполнению', color: '#94a3b8' },
  { key: 'in_progress', label: 'В работе', color: '#6366f1' },
  { key: 'done', label: 'Готово', color: '#10b981' },
] as const;

export function StatusPie({ byStatus }: { byStatus: AnalyticsSummary['byStatus'] }) {
  const data = STATUS_META.map((m) => ({ name: m.label, value: byStatus[m.key], color: m.color }));
  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ProjectProgressChart({ byProject }: { byProject: AnalyticsSummary['byProject'] }) {
  const data = byProject.map((p) => ({ name: p.name, Готово: p.done, Осталось: p.total - p.done }));
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ left: 24 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Готово" stackId="a" fill="#10b981" />
        <Bar dataKey="Осталось" stackId="a" fill="#cbd5e1" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CompletedTrend({ data }: { data: AnalyticsSummary['completedByDay'] }) {
  const rows = data.map((d) => ({
    day: new Date(d.date).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' }),
    Завершено: d.count,
  }));
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="Завершено" fill="#6366f1" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
