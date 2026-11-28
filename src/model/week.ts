import type { Schedule } from '../types';
import { runsOn } from './schedule';

/** Les 7 jours (lundi → dimanche) de la semaine de `today`, décalée de `offset` semaines. */
export function weekDates(today: Date, offset = 0): Date[] {
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return day;
  });
}

type Dated = Pick<Schedule, 'weekdays' | 'start_date' | 'end_date'>;

/** Pour chaque jour, les éléments dont le planning est prévu (jours et période). */
export function planWeek<T extends { schedule: Dated }>(items: T[], dates: Date[]): Array<{ date: Date; items: T[] }> {
  return dates.map((date) => ({ date, items: items.filter((i) => runsOn(i.schedule, date)) }));
}
