import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildItems, conditionText, insightNote, insights, markOf, statusText } from '../src/components/items';
import { translator } from '../src/i18n';
import { driftOf, expectedOf } from '../src/model/applied';
import type { Action, Condition, Hass, Schedule } from '../src/types';
import { sunTimes } from '../src/view';

const select = (option: string, entity = 'input_select.pac'): Action =>
  ({ service: 'input_select.select_option', entity_id: entity, service_data: { option } });

const schedule = (id: string, action: Action, conditions: Condition[] = [], start = '00:00:00'): Schedule => ({
  schedule_id: id, entity_id: `switch.schedule_${id}`, name: id, weekdays: ['daily'], start_date: null, end_date: null,
  repeat_type: 'repeat', tags: [], enabled: true,
  timeslots: [{ start, stop: '23:59:00', actions: [action], conditions, condition_type: 'and' }],
});

const hass = (pac: string, extra: Record<string, unknown> = {}) => ({
  states: {
    'input_select.pac': { state: pac, attributes: { friendly_name: 'Mode PAC' } },
    'binary_sensor.vent': { state: 'on', attributes: { friendly_name: 'Ventilation' } },
    'climate.salon': { state: 'heat', attributes: { preset_mode: 'eco', temperature: 19 } },
    ...Object.fromEntries(['a', 'b', 'c'].map((id) => [`switch.schedule_${id}`, { state: 'on', attributes: {} }])),
    ...extra,
  },
}) as unknown as Hass;

const t = translator('fr');

describe('état réel des appareils', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 28, 12, 0));
  });
  afterAll(() => vi.useRealTimers());

  it('sait ce que chaque action doit produire', () => {
    expect(expectedOf(select('Eco'))).toEqual({ entity_id: 'input_select.pac', values: ['Eco'] });
    expect(expectedOf({ service: 'climate.set_temperature', entity_id: 'climate.salon', service_data: { temperature: 20, hvac_mode: 'off' } }))
      .toEqual({ entity_id: 'climate.salon', values: ['off'] });
    expect(expectedOf({ service: 'cover.open_cover', entity_id: 'cover.x' })?.values).toEqual(['open', 'opening']);
    expect(expectedOf({ service: 'script.turn_on', entity_id: 'script.x' })).toBeNull();
  });

  it('repère un appareil dans un autre état, pas un appareil indisponible', () => {
    const h = hass('Chauffe');
    expect(driftOf(h, select('Chauffe'))).toBeNull();
    expect(driftOf(h, select('Arret'))).toEqual({ entity_id: 'input_select.pac', actual: 'Chauffe' });
    expect(driftOf(h, { service: 'climate.set_preset_mode', entity_id: 'climate.salon', service_data: { preset_mode: 'eco' } })).toBeNull();
    expect(driftOf(h, { service: 'climate.set_temperature', entity_id: 'climate.salon', service_data: { temperature: 19.0 } })).toBeNull();
    expect(driftOf(hass('unavailable'), select('Arret'))).toBeNull();
  });

  it('signale l’écart, les conflits et les conditions qui bloquent', () => {
    const h = hass('Chauffe');
    const sun = sunTimes(h);
    const blocked = schedule('c', select('Arret'), [{ entity_id: 'binary_sensor.vent', attribute: 'state', match_type: 'is', value: 'off' }]);
    const alone = insights(h, buildItems(h, [schedule('a', select('Arret')), blocked]), sun);
    expect(alone.get('a')).toMatchObject({ live: 'running', drift: { actual: 'Chauffe' }, conflicts: [] });
    expect(alone.get('c')).toMatchObject({ live: 'blocked', drift: null });
    expect(conditionText(h, alone.get('c')!.blocking[0], t)).toBe('Ventilation : on (attendu : est off)');

    const both = insights(h, buildItems(h, [schedule('a', select('Arret')), schedule('b', select('Chauffe')), blocked]), sun);
    expect(both.get('a')!.conflicts.map((i) => i.name)).toEqual(['b']);
    expect(both.get('a')!.drift).toBeNull();
    expect(markOf(both.get('a'))).toBe('conflict');
    expect(markOf(alone.get('a'))).toBe('drift');
    expect(insightNote(alone.get('c'), buildItems(h, [blocked])[0], h, t)).toBe('Conditions non remplies\nVentilation : on (attendu : est off)');
    // Un planning bloqué n'entre pas en conflit.
    expect(both.get('b')!.conflicts.map((i) => i.name)).toEqual(['a']);
  });

  it('laisse deux minutes à l’appareil après le début de la plage', () => {
    const h = hass('Chauffe');
    const found = insights(h, buildItems(h, [schedule('a', select('Arret'), [], '11:59:00')]), sunTimes(h));
    expect(found.get('a')!.drift).toBeNull();
  });

  it('écrit « jusqu’à » quand l’action suivante est la même', () => {
    const h = hass('Eco', { 'switch.schedule_a': { state: 'on', attributes: { next_trigger: new Date(2026, 10, 28, 23, 59).toISOString(), next_slot: 0 } } });
    const [item] = buildItems(h, [schedule('a', select('eco'))]);
    expect(statusText(h, item, sunTimes(h), t, 'fr')).toBe('Éco jusqu\'à 23:59');
  });
  it('signale qu’une plage bloquée n’est pas appliquée', () => {
    const h = hass('Chauffe', { 'switch.schedule_c': { state: 'on', attributes: { next_trigger: new Date(2026, 10, 28, 23, 59).toISOString(), next_slot: 0 } } });
    const [item] = buildItems(h, [schedule('c', select('Arret'), [{ entity_id: 'binary_sensor.vent', attribute: 'state', match_type: 'is', value: 'off' }])]);
    expect(statusText(h, item, sunTimes(h), t, 'fr')).toBe('Arret (non appliqué) jusqu\x27à 23:59');
  });
  it('marque « en attente » une plage bloquée seulement par un capteur sans valeur', () => {
    const h = hass('Chauffe', { 'binary_sensor.vent': { state: 'unknown', attributes: { friendly_name: 'Ventilation' } } });
    const blocked = schedule('c', select('Arret'), [{ entity_id: 'binary_sensor.vent', attribute: 'state', match_type: 'is', value: 'off' }]);
    const [item] = buildItems(h, [blocked]);
    expect(insights(h, [item], sunTimes(h)).get('c')).toMatchObject({ live: 'waiting', drift: null });
    expect(statusText(h, item, sunTimes(h), t, 'fr')).toBe('Arret (en attente des capteurs)');
  });
});
