import { Plus, Trash2 } from 'lucide-react';

const styles = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 10 },
  row: { display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' },
  input: {
    flex: '1 1 140px',
    minWidth: 0,
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    fontFamily: 'inherit',
  },
  remove: {
    padding: 10,
    borderRadius: 10,
    border: '1px solid rgba(239,68,68,0.35)',
    background: 'rgba(239,68,68,0.08)',
    color: '#ef4444',
    cursor: 'pointer',
    flexShrink: 0,
  },
  add: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 14px',
    borderRadius: 10,
    border: '1px dashed var(--border)',
    background: 'transparent',
    color: 'var(--accent-purple-light)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    alignSelf: 'flex-start',
  },
  hint: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 },
};

/**
 * Editable list of { key, value } rows.
 * @param {{ items: {key:string,value:string}[], onChange: (items) => void, keyPlaceholder?: string, valuePlaceholder?: string, hint?: string }} props
 */
export default function KeyValueListEditor({
  items = [],
  onChange,
  keyPlaceholder = 'Field name',
  valuePlaceholder = 'Value',
  hint,
}) {
  const updateRow = (index, field, val) => {
    const next = items.map((row, i) => (i === index ? { ...row, [field]: val } : row));
    onChange(next);
  };

  const addRow = () => onChange([...items, { key: '', value: '' }]);

  const removeRow = (index) => onChange(items.filter((_, i) => i !== index));

  return (
    <div style={styles.wrap}>
      {hint && <p style={styles.hint}>{hint}</p>}
      {items.map((row, index) => (
        <div key={index} style={styles.row}>
          <input
            type="text"
            value={row.key}
            onChange={(e) => updateRow(index, 'key', e.target.value)}
            placeholder={keyPlaceholder}
            style={styles.input}
          />
          <input
            type="text"
            value={row.value}
            onChange={(e) => updateRow(index, 'value', e.target.value)}
            placeholder={valuePlaceholder}
            style={styles.input}
          />
          <button
            type="button"
            onClick={() => removeRow(index)}
            style={styles.remove}
            aria-label="Remove row"
            disabled={items.length <= 1}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <button type="button" onClick={addRow} style={styles.add}>
        <Plus size={14} /> Add field
      </button>
    </div>
  );
}
