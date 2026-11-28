import { describe, expect, it } from 'vitest';
import { buildActions, findDef, uniformAction } from '../src/model/actions';
import { addRange, editPayload, fillGaps, gaps, moveEdge, serializeSlot, splitSlot, toDraft, validate } from '../src/model/schedule';
import { expandDays, formatFixed, formatSun, parseTime, resolveStop } from '../src/model/time';
import type { Schedule, Slot } from '../src/types';

const sun = { sunrise: 420, sunset: 1140 };
const on = buildActions(['light.a'], 'light.turn_on');
const slot = (start: string, stop: string | null = null): Slot => ({ start, stop, actions: on });

const schedule: Schedule = {
  schedule_id: 'abc123', entity_id: 'switch.schedule_test', name: 'Test', weekdays: ['daily'],
  start_date: '2026-01-01', end_date: '2026-12-31', repeat_type: 'repeat', tags: ['a'], enabled: true,
  timeslots: [{ start: '08:00:00', stop: null, conditions: [], condition_type: null, track_conditions: false, actions: [{ service: 'light.turn_on', entity_id: 'light.a', service_data: {} }] }],
};

describe('heures', () => {
  it('lit les heures fixes et liées au soleil', () => {
    expect(parseTime('06:30:00')).toEqual({ type: 'fixed', minutes: 390 });
    expect(parseTime('sunset-00:15:00')).toEqual({ type: 'sun', event: 'sunset', offset: -15 });
    expect(formatSun('sunrise', 75)).toBe('sunrise+01:15:00');
  });
  it('traite 00:00 comme la fin de journée', () => {
    expect(resolveStop('00:00:00', sun)).toBe(1440);
    expect(formatFixed(1440)).toBe('00:00:00');
  });
  it('développe les groupes de jours', () => {
    expect(expandDays(['weekend'])).toEqual(['sat', 'sun']);
    expect(expandDays(['daily'])).toHaveLength(7);
  });
});

describe('plages', () => {
  const day = [slot('06:00:00', '08:00:00'), slot('08:00:00', '10:00:00')];

  it('trouve et remplit les vides', () => {
    expect(gaps(day, sun)).toEqual([[0, 360], [600, 1440]]);
    const full = fillGaps(day, sun, on);
    expect(gaps(full, sun)).toEqual([]);
    expect(full.at(-1)!.stop).toBe('00:00:00');
  });
  it('déplace ensemble deux bornes collées', () => {
    const moved = moveEdge(day, sun, 0, 'stop', 9 * 60, 15);
    expect([moved[0].stop, moved[1].start]).toEqual(['09:00:00', '09:00:00']);
  });
  it("n'écrase pas la plage voisine", () => {
    const moved = moveEdge(day, sun, 0, 'stop', 23 * 60, 15);
    expect(moved[1].start).toBe('09:45:00');
  });
  it('ne déplace pas une borne liée au soleil', () => {
    const slots = [slot('sunset+00:00:00', '23:00:00')];
    expect(moveEdge(slots, sun, 0, 'start', 100, 15)).toBe(slots);
  });
  it('ajoute dans un vide seulement', () => {
    expect(addRange(day, sun, 7 * 60, on)).toBeNull();
    const added = addRange(day, sun, 12 * 60, on)!;
    expect([added.added.start, added.added.stop]).toEqual(['11:00:00', '13:00:00']);
  });
  it('divise une plage en deux', () => {
    const parts = splitSlot([slot('06:00:00', '08:00:00')], sun, 0);
    expect(parts.map((s) => [s.start, s.stop])).toEqual([['06:00:00', '07:00:00'], ['07:00:00', '08:00:00']]);
  });
});

describe('enregistrement', () => {
  it('renvoie toujours les dates et ne renvoie pas un nom inchangé', () => {
    const payload = editPayload(schedule, toDraft(schedule));
    expect(payload).toMatchObject({ start_date: '2026-01-01', end_date: '2026-12-31', tags: ['a'] });
    expect(payload).not.toHaveProperty('name');
  });
  it('permet de vider les tags et de renommer', () => {
    const payload = editPayload(schedule, { ...toDraft(schedule), tags: [], name: ' Autre ' });
    expect(payload).toMatchObject({ tags: [], name: 'Autre' });
  });
  it('retire les valeurs refusées par le schéma', () => {
    expect(serializeSlot(schedule.timeslots[0])).toEqual({ start: '08:00:00', actions: [{ service: 'light.turn_on', entity_id: 'light.a' }] });
    const withCondition = serializeSlot({ ...schedule.timeslots[0], conditions: [{ entity_id: 'person.x', attribute: null, value: 'home', match_type: 'is' }] });
    expect(withCondition.conditions![0]).not.toHaveProperty('attribute');
    expect(withCondition.condition_type).toBe('and');
  });
  it('refuse les chevauchements', () => {
    const draft = { ...toDraft(schedule), slots: [slot('06:00:00', '09:00:00'), slot('08:00:00', '10:00:00')] };
    expect(validate(draft, sun)).toBe('overlap');
    expect(validate(toDraft(schedule), sun)).toBeNull();
  });
});

describe('actions', () => {
  it('conserve comme personnalisée une action que le menu ne sait pas représenter', () => {
    expect(findDef({ service: 'climate.set_temperature', service_data: { temperature: 20, hvac_mode: 'heat' } })).toBeNull();
    const mixed: Slot = { start: '08:00:00', actions: [...buildActions(['light.a'], 'light.turn_on'), ...buildActions(['light.b'], 'light.turn_off')] };
    expect(uniformAction(mixed, ['light.a', 'light.b'])).toBeNull();
  });
});
