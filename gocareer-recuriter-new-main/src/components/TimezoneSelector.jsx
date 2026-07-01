import { useEffect, useMemo, useState } from 'react';
import Select from 'react-select';
import { fetchTimezones } from '../features/timezone/api/timezone.api.js';
import { getCurrentTimeInZone, getUserTimezone } from '../utils/timezoneUtils.js';
import {
  buildTimezoneSelectOptions,
  findTimezoneOption,
  getRegionForTimezone,
} from '../utils/timezoneOptions.js';
import './TimezoneSelector.css';

const filterTimezone = (option, input) => {
  if (!input) return true;
  const q = input.toLowerCase().trim();
  const value = (option.value || '').toLowerCase();
  const label = (option.label || '').toLowerCase();
  const region = getRegionForTimezone(option.value).toLowerCase();
  return value.includes(q) || label.includes(q) || region.includes(q);
};

export default function TimezoneSelector({
  value,
  onChange,
  label = 'Timezone',
  required = false,
  disabled = false,
}) {
  const [groupedOptions, setGroupedOptions] = useState(() =>
    buildTimezoneSelectOptions(null),
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [liveClock, setLiveClock] = useState('');

  const resolvedValue = value || getUserTimezone();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchTimezones()
      .then((res) => {
        if (cancelled) return;
        const apiGroups = res.data?.data ?? res.data;
        setGroupedOptions(buildTimezoneSelectOptions(Array.isArray(apiGroups) ? apiGroups : null));
        setLoadError('');
      })
      .catch(() => {
        if (cancelled) return;
        setGroupedOptions(buildTimezoneSelectOptions(null));
        setLoadError('Using offline timezone list');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const tick = () => setLiveClock(getCurrentTimeInZone(resolvedValue));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [resolvedValue]);

  const selected = useMemo(
    () => findTimezoneOption(groupedOptions, resolvedValue),
    [groupedOptions, resolvedValue],
  );

  return (
    <div className="timezone-selector" style={{ marginBottom: 16, position: 'relative' }}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 1,
            color: 'var(--text-muted)',
            marginBottom: 7,
          }}
        >
          {label}
          {required ? ' *' : ''}
        </label>
      )}

      <Select
        classNamePrefix="timezone-select"
        isDisabled={disabled || loading}
        isLoading={loading}
        isSearchable
        isClearable={false}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
        menuPosition="fixed"
        menuPlacement="auto"
        menuShouldScrollIntoView
        value={selected}
        options={groupedOptions}
        onChange={(opt) => {
          if (opt?.value) onChange?.(opt.value);
        }}
        filterOption={(option, raw) => filterTimezone(option, raw)}
        placeholder={loading ? 'Loading timezones…' : 'Search city or region…'}
        noOptionsMessage={() => 'No timezone found'}
        formatGroupLabel={(g) => g.label}
        getOptionLabel={(o) => o.label}
        getOptionValue={(o) => o.value}
        styles={{
          menuPortal: (base) => ({ ...base, zIndex: 10050 }),
        }}
      />

      <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
        Now: <strong style={{ color: 'var(--text-primary)' }}>{liveClock}</strong>
      </p>

      {loadError && (
        <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>{loadError}</p>
      )}
    </div>
  );
}
