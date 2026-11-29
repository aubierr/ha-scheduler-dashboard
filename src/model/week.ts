import { Timing, overnight, ranges, runsOn } from './schedule';
import { DAY, SunTimes } from './time';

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

/** Ce qu'un planning occupe dans une journée donnée. */
export interface DayPiece {
  /** index de la plage dans `timeslots` */
  index: number;
  start: number;
  /** null pour un déclenchement ponctuel */
  length: number | null;
  /** matin d'une plage commencée la veille */
  continued: boolean;
}

/**
 * Morceaux d'un planning dans la journée `date` : ses plages s'il est prévu ce jour-là (le soir seulement pour
 * une plage qui passe minuit), plus le matin des plages de nuit commencées la veille, si la veille était prévue.
 */
export function dayPieces(s: Timing, sun: SunTimes, date: Date): DayPiece[] {
  const today = runsOn(s, date);
  const before = runsOn(s, new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12));
  const out: DayPiece[] = [];
  for (const r of ranges(s.timeslots, sun)) {
    if (r.stop === null) {
      if (today) out.push({ index: r.index, start: r.start, length: null, continued: false });
    } else if (!overnight(r)) {
      if (today) out.push({ index: r.index, start: r.start, length: r.stop - r.start, continued: false });
    } else {
      if (today) out.push({ index: r.index, start: r.start, length: DAY - r.start, continued: false });
      if (before && r.stop > 0) out.push({ index: r.index, start: 0, length: r.stop, continued: true });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

/** Pour chaque jour, les éléments qui occupent la journée, avec leurs morceaux. */
export function planWeek<T extends { schedule: Timing }>(
  items: T[],
  dates: Date[],
  sun: SunTimes,
): Array<{ date: Date; items: Array<T & { pieces: DayPiece[] }> }> {
  return dates.map((date) => ({
    date,
    items: items
      .map((i) => ({ ...i, pieces: dayPieces(i.schedule, sun, date) }))
      .filter((i) => i.pieces.length),
  }));
}
