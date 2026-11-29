export const DAY = 1440;

export type SunEvent = 'sunrise' | 'sunset';

export interface SunTimes {
  sunrise: number;
  sunset: number;
}

export type ParsedTime =
  | { type: 'fixed'; minutes: number }
  | { type: 'sun'; event: SunEvent; offset: number };

const SUN = /^(sunrise|sunset)([+-])(\d{1,2}):(\d{2})(?::\d{2})?$/;

export function parseTime(value: string): ParsedTime {
  const sun = SUN.exec(value);
  if (sun) {
    const offset = Number(sun[3]) * 60 + Number(sun[4]);
    return { type: 'sun', event: sun[1] as SunEvent, offset: sun[2] === '-' ? -offset : offset };
  }
  const [h, m] = value.split(':').map(Number);
  return { type: 'fixed', minutes: h * 60 + (m || 0) };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** 1440 (fin de journée) est écrit "00:00:00", comme attendu par le composant. */
export function formatFixed(minutes: number): string {
  const m = ((Math.round(minutes) % DAY) + DAY) % DAY;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}:00`;
}

export function formatSun(event: SunEvent, offset: number): string {
  const abs = Math.abs(Math.round(offset));
  return `${event}${offset < 0 ? '-' : '+'}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}:00`;
}

export function resolveTime(value: string, sun: SunTimes): number {
  const t = parseTime(value);
  if (t.type === 'fixed') return t.minutes;
  return Math.min(DAY - 1, Math.max(0, sun[t.event] + t.offset));
}

/** "00:00" en fin de plage veut dire minuit, la fin de la journée. Une heure solaire n'est jamais lue ainsi. */
export function resolveStop(value: string, sun: SunTimes): number {
  const t = parseTime(value);
  return t.type === 'fixed' && t.minutes === 0 ? DAY : resolveTime(value, sun);
}

export function clock(minutes: number): string {
  if (minutes >= DAY) return '24:00';
  return formatFixed(minutes).slice(0, 5);
}

export const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/** `workday` et `weekend` sont approchés (lun-ven / sam-dim) : les jours fériés sont ignorés. */
export function expandDays(weekdays: string[]): string[] {
  if (weekdays.includes('daily')) return [...WEEK];
  const days = new Set<string>();
  for (const d of weekdays) {
    if (d === 'workday') WEEK.slice(0, 5).forEach((x) => days.add(x));
    else if (d === 'weekend') WEEK.slice(5).forEach((x) => days.add(x));
    else days.add(d);
  }
  return WEEK.filter((d) => days.has(d));
}

export function dayKey(date: Date): string {
  return WEEK[(date.getDay() + 6) % 7];
}

export function isoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
