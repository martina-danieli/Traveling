// Date helpers. Dates are stored as ISO 'YYYY-MM-DD' strings and compared
// as strings (which sorts correctly), avoiding time-zone surprises.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function todayISO(): string {
  return toISO(new Date());
}
export function addDays(iso: string, n: number): string {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
export function isoOf(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

/** A calendar month, month is 0-based like JS Date. */
export interface YM {
  year: number;
  month: number;
}
export function currentYM(): YM {
  const d = new Date();
  return { year: d.getFullYear(), month: d.getMonth() };
}
export function shiftYM({ year, month }: YM, delta: number): YM {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}
export function ymKey({ year, month }: YM): string {
  return `${year}-${pad(month + 1)}`;
}
export function ymOf(iso: string): YM {
  const [y, m] = iso.split('-').map(Number);
  return { year: y, month: m - 1 };
}
export function monthStart({ year, month }: YM): string {
  return isoOf(year, month, 1);
}
export function monthEnd({ year, month }: YM): string {
  return isoOf(year, month, new Date(year, month + 1, 0).getDate());
}
export function monthLabel(ym: YM, long = true): string {
  return `${(long ? MONTHS_LONG : MONTHS)[ym.month]} ${ym.year}`;
}

/** Weeks of a month as rows of 7 ISO dates (null = padding), Monday first. */
export function monthGrid({ year, month }: YM): (string | null)[][] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(isoOf(year, month, d));
  while (cells.length % 7) cells.push(null);
  const rows: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

/** Does the date range [start, end] touch the given month? Handles multi-month trips. */
export function rangeInMonth(start: string, end: string, ym: YM): boolean {
  return start <= monthEnd(ym) && end >= monthStart(ym);
}
export function rangeCovers(start: string, end: string, day: string): boolean {
  return start <= day && day <= end;
}
/** All months (YM) a date range spans, in order. */
export function monthsSpanned(start: string, end: string): YM[] {
  const out: YM[] = [];
  let ym = ymOf(start);
  const last = ymKey(ymOf(end));
  for (let i = 0; i < 60; i++) {
    out.push(ym);
    if (ymKey(ym) === last) break;
    ym = shiftYM(ym, 1);
  }
  return out;
}

/** "Jul 10–24", "Jul 28 – Aug 3", "Dec 30, 2026 – Jan 4, 2027" */
export function formatRange(start: string, end: string): string {
  const s = parseISO(start);
  const e = parseISO(end);
  const thisYear = new Date().getFullYear();
  const yr = (d: Date) => (d.getFullYear() !== thisYear || s.getFullYear() !== e.getFullYear() ? `, ${d.getFullYear()}` : '');
  if (start === end) return `${MONTHS[s.getMonth()]} ${s.getDate()}${yr(s)}`;
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    return `${MONTHS[s.getMonth()]} ${s.getDate()}–${e.getDate()}${yr(e)}`;
  }
  if (s.getFullYear() === e.getFullYear()) {
    return `${MONTHS[s.getMonth()]} ${s.getDate()} – ${MONTHS[e.getMonth()]} ${e.getDate()}${yr(e)}`;
  }
  return `${MONTHS[s.getMonth()]} ${s.getDate()}, ${s.getFullYear()} – ${MONTHS[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
}

export function formatDay(iso: string): string {
  const d = parseISO(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** "in 3 days", "in 2 months", "now" */
export function relativeStart(start: string, end: string): string {
  const today = todayISO();
  if (start <= today && today <= end) return 'happening now';
  const days = Math.round((parseISO(start).getTime() - parseISO(today).getTime()) / 86400000);
  if (days < 0) return 'past';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days < 14) return `in ${days} days`;
  if (days < 60) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30)} months`;
}

export function timeAgo(isoTs: string): string {
  const diff = (Date.now() - new Date(isoTs).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return formatDay(isoTs.slice(0, 10));
}
