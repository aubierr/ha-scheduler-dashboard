import { describe, expect, it } from 'vitest';
import { Timing, clashes } from '../src/model/schedule';
import type { Condition, Slot } from '../src/types';

const sun = { sunrise: 480, sunset: 1080 };
const radiator = 'select.radiateur_sdb';
const slot = (start: string, stop: string | null, option: string, conditions: Condition[] = []): Slot => ({
  start, stop, conditions,
  actions: [{ service: 'select.select_option', entity_id: radiator, service_data: { option } }],
});
const plan = (weekdays: string[], timeslots: Slot[], dates: Partial<Timing> = {}): Timing =>
  ({ weekdays, start_date: null, end_date: null, timeslots, ...dates });

const allDay = [slot('00:00:00', '12:00:00', 'eco'), slot('12:00:00', '00:00:00', 'comfort')];
const absent: Condition = { entity_id: 'binary_sensor.presence', attribute: 'state', match_type: 'is', value: 'off' };

describe('plannings qui se disputent un appareil', () => {
  it('ignore des jours différents (semaine / week-end)', () => {
    expect(clashes(plan(['workday'], allDay), plan(['weekend'], allDay), radiator, sun)).toBe(false);
  });
  it('ignore une dérogation à conditions', () => {
    const eco = plan(['daily'], [slot('00:00:00', '00:00:00', 'eco', [absent])]);
    expect(clashes(eco, plan(['weekend'], allDay), radiator, sun)).toBe(false);
  });
  it('signale les mêmes jours et heures sans condition', () => {
    expect(clashes(plan(['daily'], allDay), plan(['sat'], [slot('18:00:00', '20:00:00', 'eco')]), radiator, sun)).toBe(true);
  });
  it('ignore des heures qui se suivent sans se chevaucher', () => {
    const morning = plan(['daily'], [slot('06:00:00', '08:00:00', 'comfort')]);
    expect(clashes(morning, plan(['daily'], [slot('08:00:00', '10:00:00', 'eco')]), radiator, sun)).toBe(false);
  });
  it('ignore des périodes qui ne se recouvrent pas, et un autre appareil', () => {
    const winter = plan(['daily'], allDay, { end_date: '2026-03-31' });
    expect(clashes(winter, plan(['daily'], allDay, { start_date: '2026-10-01' }), radiator, sun)).toBe(false);
    expect(clashes(plan(['daily'], allDay), plan(['daily'], allDay), 'select.autre', sun)).toBe(false);
  });
});
