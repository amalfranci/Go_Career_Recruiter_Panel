export default function EmptyState({ message = 'No data found' }) {
  return (
    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 14 }}>
      {message}
    </div>
  );
}
