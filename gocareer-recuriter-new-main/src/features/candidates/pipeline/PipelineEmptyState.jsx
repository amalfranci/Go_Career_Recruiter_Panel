export default function PipelineEmptyState({ variant = 'column', stage }) {
  if (variant === 'column') {
    return (
      <div className="pipeline-empty pipeline-empty--column">
        <span className="pipeline-empty__icon" aria-hidden>
          📂
        </span>
        <strong style={{ color: 'var(--pl-text)', fontWeight: 600 }}>No candidates yet</strong>
        <span>Drag candidates here or wait for new applications.</span>
      </div>
    );
  }

  return (
    <div className="pipeline-center-state">
      <span style={{ fontSize: '2.5rem' }} aria-hidden>
        📂
      </span>
      <h2>No candidates yet</h2>
      <p>
        {stage
          ? `No one in ${stage} yet.`
          : 'Select a job to view the pipeline or wait for new applications.'}
      </p>
    </div>
  );
}
