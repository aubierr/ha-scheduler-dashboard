import { describe, expect, it } from 'vitest';
import { buildItems, byNext, matchesCard } from '../src/components/items';
import type { Hass, Schedule } from '../src/types';

const schedule = (id: string, entity: string, tags: string[] = []): Schedule => ({
  schedule_id: id, entity_id: `switch.schedule_${id}`, name: id, weekdays: ['daily'], start_date: null, end_date: null,
  repeat_type: 'repeat', tags, enabled: true,
  timeslots: [{ start: '08:00:00', stop: null, actions: [{ service: 'light.turn_on', entity_id: entity }] }],
});

const hass = {
  states: {
    'switch.schedule_a': { state: 'on', attributes: { next_trigger: '2026-11-28T20:00:00Z' } },
    'switch.schedule_b': { state: 'off', attributes: {} },
    'switch.schedule_c': { state: 'on', attributes: { next_trigger: '2026-11-28T09:00:00Z' } },
  },
  // la pièce vient de l'entité, ou à défaut de son appareil
  entities: { 'light.a': { area_id: 'salon' }, 'select.b': { device_id: 'd1' }, 'light.c': {} },
  devices: { d1: { area_id: 'sdb' } },
  areas: { salon: { name: 'Salon' }, sdb: { name: 'Salle de bain' } },
} as unknown as Hass;

const items = buildItems(hass, [schedule('a', 'light.a', ['chauffage']), schedule('b', 'select.b'), schedule('c', 'light.c', ['chauffage'])]);
const names = (config: object) => items.filter((i) => matchesCard(i, config)).sort(byNext).map((i) => i.name);

describe('carte compacte', () => {
  it('trouve la pièce par l’entité ou par l’appareil', () => {
    expect(items.map((i) => i.rooms)).toEqual([['Salon'], ['Salle de bain'], []]);
  });
  it('filtre par pièce, tag, type et état', () => {
    expect(names({ area: 'sdb' })).toEqual(['b']);
    expect(names({ tag: 'chauffage' })).toEqual(['c', 'a']);
    expect(names({ domain: 'select' })).toEqual(['b']);
    expect(names({ hide_disabled: true })).toEqual(['c', 'a']);
  });
  it('met les plannings désactivés à la fin', () => {
    expect(names({})).toEqual(['c', 'a', 'b']);
  });
});
