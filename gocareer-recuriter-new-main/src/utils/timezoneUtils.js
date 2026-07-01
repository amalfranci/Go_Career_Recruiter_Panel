import { DateTime } from 'luxon';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

const BROWSER_TZ_ALIASES = {
  'Asia/Calcutta': 'Asia/Kolkata',
};

export const getUserTimezone = () => {
  try {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE;
    return BROWSER_TZ_ALIASES[detected] || detected;
  } catch {
    return DEFAULT_TIMEZONE;
  }
};

/** Recruiter scheduling — prefer saved profile timezone over browser detection. */
export const resolveRecruiterTimezone = (user) =>
  user?.timezone || DEFAULT_TIMEZONE;

export const getTimezoneOffset = (timezone) => {
  const tz = timezone || getUserTimezone();
  const offset = DateTime.now().setZone(tz).offset;
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
};

export const formatToLocalTime = (utcDateString, timezone) => {
  const dt = DateTime.fromISO(String(utcDateString), { zone: 'utc' }).setZone(
    timezone || getUserTimezone(),
  );
  if (!dt.isValid) return 'Unable to convert time, showing UTC';
  const abbr = dt.offsetNameShort || 'UTC';
  return `${dt.toFormat('cccc, LLLL d, yyyy')} at ${dt.toFormat('h:mm a')} ${abbr} (UTC${getTimezoneOffset(timezone)})`;
};

export const convertForDisplay = (utcDate, timezone) => {
  const tz = timezone || getUserTimezone();
  const dt = DateTime.fromISO(
    utcDate instanceof Date ? utcDate.toISOString() : String(utcDate),
    { zone: 'utc' },
  ).setZone(tz);
  if (!dt.isValid) {
    return {
      date: '—',
      time: '—',
      offset: '+0',
      label: tz,
      fullLine: 'Unable to convert time, showing UTC',
    };
  }
  const abbr = dt.offsetNameShort || 'UTC';
  return {
    date: dt.toFormat('cccc, LLLL d, yyyy'),
    time: `${dt.toFormat('h:mm a')} ${abbr}`,
    offset: getTimezoneOffset(tz),
    label: tz,
    fullLine: formatToLocalTime(
      utcDate instanceof Date ? utcDate.toISOString() : utcDate,
      tz,
    ),
  };
};

/** datetime-local value from UTC instant in a given zone. */
export const utcToDatetimeLocalValue = (utcDate, timezone) => {
  const dt = DateTime.fromISO(
    utcDate instanceof Date ? utcDate.toISOString() : String(utcDate),
    { zone: 'utc' },
  ).setZone(timezone || getUserTimezone());
  return dt.toFormat("yyyy-MM-dd'T'HH:mm");
};

/** Earliest allowed value for datetime-local in the given timezone (now). */
export const minDatetimeLocalValue = (timezone) =>
  DateTime.now().setZone(timezone || getUserTimezone()).toFormat("yyyy-MM-dd'T'HH:mm");

export const isDatetimeLocalInPast = (datetimeLocal, timezone) => {
  if (!datetimeLocal?.trim()) return false;
  const tz = timezone || getUserTimezone();
  const selected = DateTime.fromISO(datetimeLocal.trim(), { zone: tz });
  if (!selected.isValid) return true;
  return selected < DateTime.now().setZone(tz).startOf('minute');
};

export const validateFutureDatetimeLocal = (datetimeLocal, timezone) => {
  if (!datetimeLocal?.trim()) {
    return { valid: false, message: 'Please select date and time.' };
  }
  const tz = timezone || getUserTimezone();
  const selected = DateTime.fromISO(datetimeLocal.trim(), { zone: tz });
  if (!selected.isValid) {
    return { valid: false, message: 'Please enter a valid date and time.' };
  }
  if (selected < DateTime.now().setZone(tz).startOf('minute')) {
    return {
      valid: false,
      message: 'Interview must be scheduled for the current time or later.',
    };
  }
  return { valid: true };
};

export const getCurrentTimeInZone = (timezone) => {
  const dt = DateTime.now().setZone(timezone || getUserTimezone());
  return dt.toFormat('h:mm:ss a');
};

/** Convert datetime-local value in one zone to display strings in another. */
export const formatDatetimeLocalInZone = (datetimeLocal, fromTimezone, toTimezone) => {
  if (!datetimeLocal?.trim() || !fromTimezone || !toTimezone) return null;

  const source = DateTime.fromISO(datetimeLocal.trim(), { zone: fromTimezone });
  if (!source.isValid) return null;

  const target = source.setZone(toTimezone);
  const abbr = target.offsetNameShort || 'UTC';
  const offset = getTimezoneOffset(toTimezone);

  return {
    date: target.toFormat('cccc, LLLL d, yyyy'),
    time: `${target.toFormat('h:mm a')} ${abbr}`,
    label: toTimezone,
    fullLine: `${target.toFormat('cccc, LLLL d, yyyy')} at ${target.toFormat('h:mm a')} ${abbr} (UTC${offset})`,
    sameZone: fromTimezone === toTimezone,
  };
};
