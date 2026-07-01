export default function PipelineChart({ stages = [], totalLabel = 'candidates in pipeline' }) {
  const hasData = stages.length > 0;
  const max = hasData ? Math.max(...stages.map((s) => s.value), 1) : 1;
  const total = stages.reduce((sum, s) => sum + s.value, 0);

  return (
    <div
      className="dash-enter dash-enter-delay-3"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 18,
        padding: 'clamp(18px, 4vw, 24px)',
        flex: 2,
        minWidth: 0,
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>Pipeline health</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            {hasData ? `${total} ${totalLabel} · last 30 days` : 'Conversion across active hiring stages'}
          </div>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--accent-purple-light)',
            background: 'rgba(124, 58, 237, 0.12)',
            padding: '5px 12px',
            borderRadius: 20,
            border: '1px solid rgba(124, 58, 237, 0.2)',
          }}
        >
          Last 30 days
        </span>
      </div>

      {!hasData ? (
        <div
          style={{
            marginTop: 20,
            padding: '28px 20px',
            borderRadius: 14,
            background: 'var(--bg-secondary)',
            border: '1px dashed var(--border-light)',
            color: 'var(--text-secondary)',
            fontSize: 14,
            textAlign: 'center',
            lineHeight: 1.6,
          }}
        >
          No pipeline data yet. When candidates move through stages, you will see live conversion here.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
          {stages.map((s) => (
            <div key={s.fullLabel || s.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }} title={s.fullLabel}>
                  {s.label}
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>
                  {s.value} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>({s.pct})</span>
                </span>
              </div>
              <div className="dash-pipeline-bar">
                <div
                  className="dash-pipeline-bar-fill"
                  style={{
                    width: `${Math.round((s.value / max) * 100)}%`,
                    background: `linear-gradient(90deg, ${s.color}, ${s.color}99)`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
