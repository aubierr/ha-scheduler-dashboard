import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import constPy from '../custom_components/scheduler_dashboard/const.py?raw';
import { PANEL_PATH } from '../src/api';
import { buildItems, insights } from '../src/components/items';
import { pieces } from '../src/components/day-bar';
import { buildActions, resolveField, restAction } from '../src/model/actions';
import {
  activeSlot, clashes, currentSlot, editPayload, fillGaps, gaps, moveEdge, ranges, splitSlot, toDraft, validate,
} from '../src/model/schedule';
import { DAY, resolveStop } from '../src/model/time';
import type { Draft, Hass, Schedule, Slot } from '../src/types';
import { zonedNow } from '../src/view';

const sun = { sunrise: 420, sunset: 1140 };
const on = buildActions(['light.a'], 'light.turn_on');
const slot = (start: string, stop: string | null = null): Slot => ({ start, stop, actions: on });
const draft = (slots: Slot[]): Draft => ({ name: '', weekdays: ['daily'], start_date: null, end_date: null, slots, repeat_type: 'repeat', tags: [] });
const night = slot('22:00:00', '02:00:00');

describe('plage qui passe minuit', () => {
  it('est acceptée, mais pas une fin égale au début ni un chevauchement le matin', () => {
    expect(validate(draft([slot('08:00:00', '20:00:00'), night]), sun)).toBeNull();
    expect(validate(draft([slot('08:00:00', '08:00:00')]), sun)).toBe('badRange');
    expect(validate(draft([night, slot('01:00:00', '03:00:00')]), sun)).toBe('overlap');
    expect(validate(draft([night, slot('01:00:00')]), sun)).toBe('overlap');
  });
  it('occupe le soir et le matin', () => {
    expect(gaps([night], sun)).toEqual([[120, 1320]]);
    expect(currentSlot([night], sun, 23 * 60)).toBe(night);
    expect(currentSlot([night], sun, 60)).toBe(night);
    expect(currentSlot([night], sun, 12 * 60)).toBeNull();
    expect(pieces(ranges([night], sun)[0])).toEqual([[1320, 120], [0, 120]]);
  });
  it('compte après minuit selon les jours de la veille', () => {
    const friday: Schedule = {
      schedule_id: 'f', entity_id: 'switch.schedule_f', name: 'f', weekdays: ['fri'], start_date: null, end_date: null,
      repeat_type: 'repeat', tags: [], enabled: true, timeslots: [night],
    };
    expect(activeSlot(friday, sun, new Date(2026, 10, 27, 23, 0))).toBe(night); // vendredi soir
    expect(activeSlot(friday, sun, new Date(2026, 10, 28, 1, 0))).toBe(night); // samedi matin
    expect(activeSlot(friday, sun, new Date(2026, 10, 27, 1, 0))).toBeNull(); // vendredi matin : jeudi n'est pas prévu
  });
  it('se divise à minuit et ne se déplace pas à la souris', () => {
    expect(splitSlot([night], sun, 0).map((s) => [s.start, s.stop])).toEqual([['22:00:00', '00:00:00'], ['00:00:00', '02:00:00']]);
    const slots = [night];
    expect(moveEdge(slots, sun, 0, 'start', 21 * 60, 15)).toBe(slots);
    // la première plage du matin ne peut pas commencer avant la fin de celle de la nuit
    const morning = [slot('03:00:00', '05:00:00'), night];
    expect(moveEdge(morning, sun, 0, 'start', 0, 15)[0].start).toBe('02:00:00');
  });
  it('se dispute un appareil aussi après minuit', () => {
    const timing = (timeslots: Slot[]) => ({ weekdays: ['daily'], start_date: null, end_date: null, timeslots });
    expect(clashes(timing([night]), timing([slot('01:00:00', '03:00:00')]), 'light.a', sun)).toBe(true);
    expect(clashes(timing([night]), timing([slot('03:00:00', '05:00:00')]), 'light.a', sun)).toBe(false);
  });
  it('compte le matin d’une plage de nuit le lendemain pour les conflits', () => {
    const plan = (weekdays: string[], timeslots: Slot[]) => ({ weekdays, start_date: null, end_date: null, timeslots });
    const friday = plan(['fri'], [night]);
    expect(clashes(friday, plan(['sat'], [slot('01:00:00', '03:00:00')]), 'light.a', sun)).toBe(true);
    expect(clashes(friday, plan(['fri'], [slot('01:00:00', '03:00:00')]), 'light.a', sun)).toBe(false);
    // dimanche soir → lundi matin
    expect(clashes(plan(['sun'], [night]), plan(['mon'], [slot('01:00:00')]), 'light.a', sun)).toBe(true);
  });
  it('déplace la fin d’une plage collée à une plage de nuit', () => {
    const slots = [slot('08:00:00', '22:00:00'), night];
    const moved = moveEdge(slots, sun, 0, 'stop', 20 * 60, 15);
    expect(moved.map((s) => [s.start, s.stop])).toEqual([['08:00:00', '20:00:00'], ['20:00:00', '02:00:00']]);
    // la plage de nuit garde au moins un pas avant minuit
    expect(moveEdge(slots, sun, 0, 'stop', DAY, 15)[0].stop).toBe('23:45:00');
  });
});

describe('corrections diverses', () => {
  it("ne lit pas une fin solaire ramenée à minuit comme la fin de la journée", () => {
    expect(resolveStop('sunrise-10:00:00', sun)).toBe(0);
    expect(resolveStop('00:00:00', sun)).toBe(1440);
  });
  it('ne remplit pas un vide qui contient un déclenchement ponctuel', () => {
    const mixed = [slot('08:00:00', '10:00:00'), slot('12:00:00')];
    const full = fillGaps(mixed, sun, on);
    expect(validate(draft(full), sun)).toBeNull();
    expect(full.map((s) => [s.start, s.stop])).toEqual([['00:00:00', '08:00:00'], ['08:00:00', '10:00:00'], ['12:00:00', null]]);
  });
  it('efface le nom quand le champ est vidé', () => {
    const schedule: Schedule = {
      schedule_id: 'n', entity_id: 'switch.schedule_n', name: 'Nom', weekdays: ['daily'], start_date: null, end_date: null,
      repeat_type: 'repeat', tags: [], enabled: true, timeslots: [slot('08:00:00')],
    };
    expect(editPayload(schedule, { ...toDraft(schedule), name: '  ' })).toHaveProperty('name', '');
    expect(editPayload({ ...schedule, name: null }, { ...toDraft(schedule), name: '' })).not.toHaveProperty('name');
  });
  it('ignore des options qui ne sont pas une liste', () => {
    const hass = { states: { 'select.x': { entity_id: 'select.x', state: 'a', attributes: { options: 'abc' } } } } as unknown as Hass;
    expect(resolveField({ key: 'option', type: 'select', optionsAttr: 'options' }, hass, 'select.x').options).toEqual([]);
    expect(() => restAction(['select.x'], hass)).not.toThrow();
  });
  it('lit l’heure de Home Assistant dans son fuseau, quel que soit le navigateur', () => {
    const at = new Date(Date.UTC(2026, 10, 29, 12, 30));
    const view = (zone: string) => zonedNow({ config: { time_zone: zone } } as Hass, at);
    expect([view('America/New_York').getHours(), view('America/New_York').getMinutes()]).toEqual([7, 30]);
    expect([view('Asia/Kolkata').getHours(), view('Asia/Kolkata').getMinutes()]).toEqual([18, 0]);
    expect(view('Europe/Paris').getDate()).toBe(29);
    expect(view('Pas/Un_Fuseau')).toBe(at);
  });
  it('utilise l’adresse du panneau déclarée par l’intégration', () => {
    expect(constPy).toContain(`PANEL_URL = "${PANEL_PATH.slice(1)}"`);
  });
});

describe('conflits', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 28, 12, 0));
  });
  afterAll(() => vi.useRealTimers());

  it('ignore l’ordre des réglages de deux actions identiques', () => {
    const make = (id: string, service_data: Record<string, unknown>): Schedule => ({
      schedule_id: id, entity_id: `switch.schedule_${id}`, name: id, weekdays: ['daily'], start_date: null, end_date: null,
      repeat_type: 'repeat', tags: [], enabled: true,
      timeslots: [{ start: '00:00:00', stop: '00:00:00', actions: [{ service: 'climate.set_temperature', entity_id: 'climate.a', service_data }] }],
    });
    const hass = { states: { 'climate.a': { entity_id: 'climate.a', state: 'heat', attributes: { temperature: 20 } } } } as unknown as Hass;
    const items = buildItems(hass, [make('a', { hvac_mode: 'heat', temperature: 20 }), make('b', { temperature: 20, hvac_mode: 'heat' })]);
    expect(insights(hass, items, sun).get('a')!.conflicts).toEqual([]);
  });
});
