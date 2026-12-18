/**
 * Local date and time labels with the browser's time zone. Stored progress timestamps stay UTC
 * ISO strings; only the display is localised so labels show the time the learner saw.
 */

type Lang = 'en' | 'es';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function validDate(at: string): Date | null {
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? null : date;
}

function partsOf(date: Date, options: Intl.DateTimeFormatOptions): Map<string, string> {
  const parts = new Intl.DateTimeFormat('en-GB', options).formatToParts(date);
  const result = new Map<string, string>();
  for (const part of parts) {
    if (part.type !== 'literal') result.set(part.type, part.value);
  }
  return result;
}

/** Local calendar date as YYYY-MM-DD. Falls back to the stored date text if unparsable. */
export function formatLocalDate(at: string, _lang: Lang): string {
  const date = validDate(at);
  if (date === null) return at.slice(0, 10);
  const parts = partsOf(date, { year: 'numeric', month: '2-digit', day: '2-digit' });
  return `${parts.get('year') ?? '0000'}-${parts.get('month') ?? '00'}-${parts.get('day') ?? '00'}`;
}

/** Short time zone label for the browser's current zone, for example UTC or GMT+1. */
export function formatLocalTimeZone(at: string, lang: Lang): string {
  const date = validDate(at) ?? new Date();
  try {
    const parts = new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-US', {
      timeZoneName: 'short',
    }).formatToParts(date);
    return parts.find((part) => part.type === 'timeZoneName')?.value ?? 'UTC';
  } catch {
    return 'UTC';
  }
}

/** Local date and time with the time zone label, for example 2026-12-18 16:05 UTC. */
export function formatLocalDateTime(at: string, lang: Lang): string {
  const date = validDate(at);
  if (date === null) return at.slice(0, 16).replace('T', ' ');
  const parts = partsOf(date, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const hour = parts.get('hour') ?? '00';
  const minute = parts.get('minute') ?? '00';
  return `${parts.get('year') ?? '0000'}-${parts.get('month') ?? '00'}-${parts.get('day') ?? '00'} ${pad(Number(hour))}:${pad(Number(minute))} ${formatLocalTimeZone(at, lang)}`;
}
