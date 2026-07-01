import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ClientOnly } from '@/components/client-only';

export function VolumeTrendChart({ data = [] }) {
  const chartData = data.length
    ? data
    : [
        { month: 'Jan', applications: 0 },
        { month: 'Feb', applications: 0 },
        { month: 'Mar', applications: 0 },
      ];

  return (
    <div className="command-panel h-full min-h-[280px]">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
            Application volume
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Monthly applications across your open roles
          </p>
        </div>
        <span className="command-pill">Last 6 months</span>
      </div>
      <div className="h-56 sm:h-64">
        <ClientOnly fallback={<div className="h-full rounded-xl bg-[var(--surface-muted)]" />}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke="var(--border-subtle)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="applications"
                stroke="#8b5cf6"
                strokeWidth={2}
                fill="url(#volGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </div>
  );
}
