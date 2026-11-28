import { describe, expect, it } from 'vitest';
import { isoDate } from '../src/model/time';
import { planWeek, weekDates } from '../src/model/week';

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
    const item = { schedule: { weekdays: ['workday'], start_date: '2026-11-25', end_date: '2026-11-26' } };
    const planned = planWeek([item], weekDates(new Date(2026, 10, 28)));
    expect(planned.map((d) => d.items.length)).toEqual([0, 0, 1, 1, 0, 0, 0]);
  });
});
