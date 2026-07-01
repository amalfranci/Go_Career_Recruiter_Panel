const block = (h, w = '100%', r = 8) => ({
  height: h,
  width: w,
  borderRadius: r,
});

export default function KanbanCardSkeleton({ index = 0 }) {
  return (
    <div
      className="kanbans-card-enter"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        animationDelay: `${index * 70}ms`,
      }}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div className="kanbans-skeleton-shimmer" style={block(44, 44, 12)} />
        <div style={{ flex: 1 }}>
          <div className="kanbans-skeleton-shimmer" style={block(18, '70%', 6)} />
          <div className="kanbans-skeleton-shimmer" style={{ ...block(12, '40%', 6), marginTop: 8 }} />
        </div>
      </div>
      <div className="kanbans-skeleton-shimmer" style={block(56, '100%', 10)} />
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="kanbans-skeleton-shimmer" style={block(28, 80, 20)} />
        <div className="kanbans-skeleton-shimmer" style={block(28, 64, 20)} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <div className="kanbans-skeleton-shimmer" style={block(40, '50%', 10)} />
        <div className="kanbans-skeleton-shimmer" style={block(40, '50%', 10)} />
      </div>
    </div>
  );
}
