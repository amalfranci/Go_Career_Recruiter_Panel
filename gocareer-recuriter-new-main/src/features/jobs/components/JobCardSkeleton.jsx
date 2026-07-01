const block = (h, w = '100%', r = 8) => ({
  height: h,
  width: w,
  borderRadius: r,
});

export default function JobCardSkeleton({ index = 0 }) {
  return (
    <div
      className="jobs-card-enter"
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 16,
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        animationDelay: `${index * 60}ms`,
      }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="jobs-skeleton-shimmer" style={block(24, 80, 20)} />
        <div className="jobs-skeleton-shimmer" style={block(24, 72, 20)} />
      </div>
      <div className="jobs-skeleton-shimmer" style={block(22, '85%', 6)} />
      <div className="jobs-skeleton-shimmer" style={block(14, '60%', 6)} />
      <div
        style={{
          borderRadius: 12,
          padding: 14,
          background: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div className="jobs-skeleton-shimmer" style={block(8, '100%', 4)} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="jobs-skeleton-shimmer" style={block(48, '100%', 8)} />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <div className="jobs-skeleton-shimmer" style={block(36, 36, 10)} />
        <div className="jobs-skeleton-shimmer" style={block(36, 120, 6)} />
      </div>
    </div>
  );
}
