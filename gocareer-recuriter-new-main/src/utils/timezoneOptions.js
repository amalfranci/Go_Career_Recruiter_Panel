import { DateTime } from 'luxon';
import { DEFAULT_TIMEZONE, getTimezoneOffset } from './timezoneUtils.js';

/** Curated list — fast, readable; full IANA list merged from API when available. */
export const POPULAR_TIMEZONE_VALUES = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Hong_Kong',
  'Asia/Bangkok',
  'Asia/Jakarta',
  'Asia/Karachi',
  'Asia/Colombo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Amsterdam',
  'Europe/Moscow',
  'Europe/Istanbul',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Sao_Paulo',
  'America/Mexico_City',
  'Africa/Cairo',
  'Africa/Johannesburg',
  'Africa/Lagos',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Pacific/Auckland',
  'UTC',
];

const REGION_ORDER = ['Asia', 'Europe', 'America', 'Africa', 'Australia', 'Pacific', 'UTC'];

export const formatTimezoneLabel = (iana) => {
  const dt = DateTime.now().setZone(iana);
  if (!dt.isValid) return iana.replace(/_/g, ' ');
  const city = iana.includes('/')
    ? iana.split('/').slice(1).join(', ').replace(/_/g, ' ')
    : iana;
  return `${city} · UTC${getTimezoneOffset(iana)}`;
};

export const getRegionForTimezone = (iana) => {
  if (iana === 'UTC') return 'UTC';
  const prefix = REGION_ORDER.find((r) => iana.startsWith(`${r}/`));
  return prefix || 'Other';
};

/** Build react-select grouped options from API payload or popular list only. */
export const buildTimezoneSelectOptions = (apiGroups) => {
  const byValue = new Map();

  const add = (value) => {
    if (!value || byValue.has(value)) return;
    const dt = DateTime.now().setZone(value);
    if (!dt.isValid && value !== 'UTC') return;
    byValue.set(value, {
      value,
      label: formatTimezoneLabel(value),
      region: getRegionForTimezone(value),
    });
  };

  POPULAR_TIMEZONE_VALUES.forEach(add);

  if (Array.isArray(apiGroups)) {
    for (const group of apiGroups) {
      for (const tz of group.timezones || []) {
        add(tz.value);
      }
    }
  }

  const grouped = new Map(REGION_ORDER.map((r) => [r, []]));
  grouped.set('Other', []);

  for (const opt of byValue.values()) {
    const bucket = grouped.get(opt.region) || grouped.get('Other');
    bucket.push({ value: opt.value, label: opt.label });
  }

  for (const [, list] of grouped) {
    list.sort((a, b) => a.label.localeCompare(b.label));
  }

  return REGION_ORDER.filter((r) => grouped.get(r)?.length)
    .map((region) => ({
      label: region,
      options: grouped.get(region),
    }))
    .concat(grouped.get('Other')?.length ? [{ label: 'Other', options: grouped.get('Other') }] : []);
};

const TZ_ALIASES = { 'Asia/Calcutta': 'Asia/Kolkata' };

export const findTimezoneOption = (groupedOptions, value) => {
  const tz = TZ_ALIASES[value] || value || DEFAULT_TIMEZONE;
  for (const group of groupedOptions) {
    const hit = group.options?.find((o) => o.value === tz || o.value === value);
    if (hit) return hit;
  }
  return { value: tz, label: formatTimezoneLabel(tz) };
};
