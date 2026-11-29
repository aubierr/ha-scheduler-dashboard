import { describe, expect, it } from 'vitest';
import { isoDate } from '../src/model/time';
import type { Slot } from '../src/types';
import { dayPieces, planWeek, weekDates } from '../src/model/week';

const sun = { sunrise: 420, sunset: 1140 };
const slot = (start: string, stop: string | null): Slot => ({ start, stop, actions: [{ service: 'light.turn_on', entity_id: 'light.a' }] });

describe('semaine', () => {
  it('commence le lundi, même un dimanche', () => {
    const week = weekDates(new Date(2026, 10, 29, 23, 30));
    expect(week.map(isoDate)).toEqual([
      '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29',
    ]);
  });
  it("change d'année et de semaine", () => {
    const week = weekDates(new Date(2026, 11, 28), 1);
    expect([isoDate(week[0]), isoDate(week[6])]).toEqual(['2027-01-04', '2027-01-10']);
  });
  it('respecte les jours et la période', () => {
    const item = { schedule: { weekdays: ['workday'], start_date: '2026-11-25', end_date: '2026-11-26', timeslots: [slot('08:00:00', '09:00:00')] } };
    const planned = planWeek([item], weekDates(new Date(2026, 10, 28)), sun);
    expect(planned.map((d) => d.items.length)).toEqual([0, 0, 1, 1, 0, 0, 0]);
  });
  it('place le matin d’une plage de nuit le lendemain', () => {
    // le vendredi seulement, de 22:00 à 02:00 : le soir vendredi, le matin samedi
    const friday = { weekdays: ['fri'], start_date: null, end_date: null, timeslots: [slot('22:00:00', '02:00:00')] };
    const planned = planWeek([{ schedule: friday }], weekDates(new Date(2026, 10, 28)), sun);
    expect(planned.map((d) => d.items.map((i) => i.pieces.map((p) => [p.start, p.length, p.continued])))).toEqual([
      [], [], [], [], [[[1320, 120, false]]], [[[0, 120, true]]], [],
    ]);
    // lundi : le matin vient du dimanche de la semaine précédente
    const daily = { ...friday, weekdays: ['daily'] };
    expect(dayPieces(daily, sun, new Date(2026, 10, 23)).map((p) => [p.start, p.continued])).toEqual([[0, true], [1320, false]]);
  });
});
