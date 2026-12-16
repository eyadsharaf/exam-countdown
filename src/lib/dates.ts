import type { Exam } from './types';

const DAY_MS = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseParts(date: string): [number, number, number] | null {
  const m = DATE_RE.exec(date);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** True when `date` is a real calendar date written as YYYY-MM-DD. */
export function isValidDate(date: string): boolean {
  const p = parseParts(date);
  if (!p) return false;
  const [y, mo, d] = p;
  const probe = new Date(Date.UTC(y, mo - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === mo - 1 && probe.getUTCDate() === d;
}

/**
 * Whole calendar days from `now` to `date` in local time:
 * 0 = today, 1 = tomorrow, negative = past. Uses UTC day numbers so
 * daylight-saving transitions (23h/25h days) can never shift the count.
 */
export function daysUntil(date: string, now: Date): number {
  const p = parseParts(date);
  if (!p) return NaN;
  const [y, mo, d] = p;
  const target = Date.UTC(y, mo - 1, d) / DAY_MS;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
  return Math.round(target - today);
}

/** Noon on the given local date (noon avoids daylight-saving edge cases). */
function noon(date: string): Date {
  return new Date(`${date}T12:00:00`);
}

/** "Monday, May 10, 2027" */
export function formatFullDate(date: string): string {
  return noon(date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

/** "Apr – Jun 2027" from the months spanned by the exams; "" when there are none. */
export function seriesLabel(exams: Exam[]): string {
  const dates = exams.map((e) => e.date).filter(isValidDate);
  if (dates.length === 0) return '';
  const times = dates.map((d) => noon(d).getTime());
  const first = noon(dates[times.indexOf(Math.min(...times))]);
  const last = noon(dates[times.indexOf(Math.max(...times))]);
  const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'short' });
  if (first.getFullYear() !== last.getFullYear()) {
    return `${month(first)} ${first.getFullYear()} – ${month(last)} ${last.getFullYear()}`;
  }
  if (first.getMonth() === last.getMonth()) return `${month(first)} ${first.getFullYear()}`;
  return `${month(first)} – ${month(last)} ${first.getFullYear()}`;
}
