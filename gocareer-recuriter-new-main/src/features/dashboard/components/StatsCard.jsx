export default function StatsCard({
  icon: Icon,
  value,
  label,
  badge,
  badgeColor = '#10b981',
  accent = 'linear-gradient(90deg, #7c3aed, #3b82f6)',
  sublabel,
  onClick,
}) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className="dash-stat-card"
      style={{
        '--dash-accent': accent,
        cursor: onClick ? 'pointer' : 'default',
        width: '100%',
        textAlign: 'left',
        font: 'inherit',
      }}
    >
      {badge && (
        <span
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            background: `${badgeColor}22`,
            color: badgeColor,
            fontSize: 11,
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: 20,
          }}
        >
          {badge}
        </span>
      )}
      {Icon && (
        <span
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: 'rgba(124, 58, 237, 0.1)',
            border: '1px solid rgba(124, 58, 237, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-purple-light)',
            marginBottom: 14,
          }}
        >
          <Icon size={22} strokeWidth={2} />
        </span>
      )}
      <div style={{ fontSize: 'clamp(28px, 6vw, 36px)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, letterSpacing: '-0.02em' }}>
        {value}
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginTop: 8 }}>{label}</div>
      {sublabel && (
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{sublabel}</div>
      )}
    </Wrapper>
  );
}
