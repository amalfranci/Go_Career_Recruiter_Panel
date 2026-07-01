import SaveSpinner from './SaveSpinner.jsx';

/** Blocks interaction and shows a spinner while a form/modal is saving. */
export default function FormSavingOverlay({ show, label = 'Saving…' }) {
  if (!show) return null;

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-[inherit] bg-[var(--bg-card)]/75 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <SaveSpinner size={28} className="text-brand" />
      <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
    </div>
  );
}
