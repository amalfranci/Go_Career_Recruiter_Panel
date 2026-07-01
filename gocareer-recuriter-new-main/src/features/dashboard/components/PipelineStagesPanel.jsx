import { cn } from '@/lib/utils';

const STAGE_COLORS = ['#8b5cf6', '#a855f7', '#c084fc', '#7c3aed', '#5b21b6', '#a78bfa'];

export function PipelineStagesPanel({ pipeline = [], total = 0 }) {
  const max = Math.max(1, ...pipeline.map((p) => p.count));

  return (
    <div className="command-panel h-full">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold tracking-tight">Pipeline health</h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {total > 0 ? `${total} candidates in active stages` : 'Stages fill as candidates progress'}
          </p>
        </div>
        <span className="command-pill">Live</span>
      </div>

      {pipeline.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-10 text-center text-sm text-[var(--text-muted)]">
          No pipeline data yet. Move candidates on your kanban boards to see conversion here.
        </div>
      ) : (
        <div className="space-y-4">
          {pipeline.map((stage, i) => {
            const pct = Math.round((stage.count / max) * 100);
            const color = STAGE_COLORS[i % STAGE_COLORS.length];
            return (
              <div key={stage.stage}>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-[var(--text-primary)]">{stage.stage}</span>
                  <span className="shrink-0 font-semibold" style={{ color }}>
                    {stage.count}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${color}, ${color}99)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StatusBreakdownPanel({ breakdown = {} }) {
  const items = [
    { key: 'active', label: 'Active', color: 'bg-brand' },
    { key: 'hired', label: 'Hired', color: 'bg-emerald-500' },
    { key: 'rejected', label: 'Rejected', color: 'bg-muted-foreground/40' },
  ];
  const total = items.reduce((s, i) => s + (breakdown[i.key] || 0), 0) || 1;

  return (
    <div className="command-panel">
      <h3 className="text-[15px] font-semibold tracking-tight">Hiring outcomes</h3>
      <p className="mt-1 text-xs text-[var(--text-muted)]">Application status distribution</p>
      <div className="mt-5 flex h-3 overflow-hidden rounded-full">
        {items.map((item) => {
          const w = Math.round(((breakdown[item.key] || 0) / total) * 100);
          if (w <= 0) return null;
          return (
            <div
              key={item.key}
              className={cn('h-full', item.color)}
              style={{ width: `${w}%` }}
              title={`${item.label}: ${breakdown[item.key] || 0}`}
            />
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {items.map((item) => (
          <div key={item.key} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3">
            <div className="flex items-center gap-2">
              <span className={cn('h-2 w-2 rounded-full', item.color)} />
              <span className="text-[11px] text-[var(--text-muted)]">{item.label}</span>
            </div>
            <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
              {breakdown[item.key] ?? 0}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
