/** Faux objet `hass` : imite les points du composant Scheduler utilisés par le tableau de bord. */
import { expectedOf } from '../src/model/applied';
import { slotConditionsMet } from '../src/model/conditions';
import { currentSlot, ranges, runsOn } from '../src/model/schedule';
import type { Hass, HassEntity, Schedule, Slot } from '../src/types';

const slot = (start: string, stop: string | null, service: string, entity_id: string, data: Record<string, unknown> = {}): Slot => ({
  start, stop, conditions: [], condition_type: null, track_conditions: false,
  actions: [{ service, entity_id, service_data: data }],
});

const make = (id: string, name: string, patch: Partial<Schedule> & Pick<Schedule, 'timeslots'>): Schedule => ({
  schedule_id: id, entity_id: `switch.schedule_${id}`, name, weekdays: ['daily'], start_date: null, end_date: null,
  repeat_type: 'repeat', tags: [], enabled: true, ...patch,
});

const heat = (a: string, b: string, temperature: number) => slot(a, b, 'climate.set_temperature', 'climate.living_room', { temperature });

const schedules: Schedule[] = [
  make('heating', 'Chauffage salon', {
    weekdays: ['workday'], tags: ['chauffage'],
    timeslots: [
      heat('00:00:00', '06:30:00', 17), heat('06:30:00', '08:30:00', 20), heat('08:30:00', '17:30:00', 17),
      heat('17:30:00', '22:30:00', 20), heat('22:30:00', '00:00:00', 17),
    ],
  }),
  make('garden', 'Lumières jardin', {
    end_date: '2027-12-31',
    timeslots: [slot('sunset+00:15:00', '23:30:00', 'light.turn_on', 'light.garden')],
  }),
  make('blinds', 'Volets chambre', {
    timeslots: [
      slot('07:30:00', null, 'cover.open_cover', 'cover.bedroom'),
      slot('sunset+00:30:00', null, 'cover.close_cover', 'cover.bedroom'),
    ],
  }),
  make('boiler', 'Chauffe-eau nuit', {
    timeslots: [slot('02:00:00', '05:30:00', 'switch.turn_on', 'switch.water_heater'), slot('05:30:00', '00:00:00', 'switch.turn_off', 'switch.water_heater')],
  }),
  make('towel', 'Radiateur salle de bain', {
    tags: ['chauffage'],
    timeslots: [
      slot('00:00:00', '06:00:00', 'select.select_option', 'select.bathroom_radiator', { option: 'eco' }),
      slot('06:00:00', '08:00:00', 'select.select_option', 'select.bathroom_radiator', { option: 'comfort' }),
      slot('08:00:00', '18:00:00', 'select.select_option', 'select.bathroom_radiator', { option: 'off' }),
      slot('18:00:00', '22:00:00', 'select.select_option', 'select.bathroom_radiator', { option: 'comfort_-2' }),
      slot('22:00:00', '00:00:00', 'select.select_option', 'select.bathroom_radiator', { option: 'eco' }),
    ],
  }),
  make('fan', 'Ventilation salon', {
    tags: ['Salon'],
    timeslots: [
      { ...slot('00:00:00', '00:00:00', 'input_select.select_option', 'input_select.vmc', { option: 'Ventilation LV2' }),
        conditions: [
          { entity_id: 'sensor.salon_temperature', attribute: 'state', match_type: 'above', value: 24 },
          { entity_id: 'light.living_room', attribute: 'state', match_type: 'is', value: 'on' },
        ], condition_type: 'and' },
    ],
  }),
  // Deux plannings sans condition qui se disputent la VMC : conflit.
  make('vmcboost', 'VMC boost', {
    tags: ['Salon'],
    timeslots: [slot('00:00:00', '00:00:00', 'input_select.select_option', 'input_select.vmc', { option: 'Ventilation LV3' })],
  }),
  make('vmcstop', 'VMC silence', {
    tags: ['Salon'],
    timeslots: [slot('00:00:00', '00:00:00', 'input_select.select_option', 'input_select.vmc', { option: 'Arret' })],
  }),
  make('heatpump', 'Pompe à chaleur étage', {
    tags: ['chauffage'],
    timeslots: [
      slot('05:00:00', '09:00:00', 'climate.set_temperature', 'climate.upstairs', { hvac_mode: 'heat', temperature: 19 }),
      slot('09:00:00', '16:00:00', 'climate.set_hvac_mode', 'climate.upstairs', { hvac_mode: 'off' }),
      slot('16:00:00', '23:00:00', 'climate.set_temperature', 'climate.upstairs', { hvac_mode: 'heat', temperature: 20.5 }),
    ],
  }),
  make('holiday', 'Absence vacances', {
    enabled: false, weekdays: ['sat', 'sun'], tags: ['vacances'],
    timeslots: [slot('19:00:00', '23:00:00', 'light.turn_on', 'light.living_room', { brightness: 128 })],
  }),
];

const entity = (entity_id: string, friendly_name: string, attributes: Record<string, unknown> = {}, state = 'off'): HassEntity => ({
  entity_id, state, attributes: { friendly_name, ...attributes },
});

const at = (hours: number, minutes: number) => {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
};

const devices: HassEntity[] = [
  entity('sun.sun', 'Soleil', { next_rising: at(7, 52), next_setting: at(17, 8) }),
  entity('climate.living_room', 'Thermostat salon', { min_temp: 7, max_temp: 30, target_temp_step: 0.5, preset_modes: ['comfort', 'eco', 'away'], hvac_modes: ['off', 'heat'] }),
  entity('select.bathroom_radiator', 'Fil pilote salle de bain', { options: ['off', 'frost_protection', 'eco', 'comfort_-2', 'comfort_-1', 'comfort'] }, 'frost_protection'),
  entity('climate.upstairs', 'PAC étage', { min_temp: 16, max_temp: 30, target_temp_step: 0.5, hvac_modes: ['off', 'heat', 'cool', 'fan_only'] }),
  entity('input_select.vmc', 'VMC', { options: ['Arret', 'Ventilation LV2', 'Ventilation LV3'] }, 'Arret'),
  entity('sensor.salon_temperature', 'Température salon', { unit_of_measurement: '°C' }, '21.5'),
  entity('light.garden', 'Éclairage jardin'),
  entity('light.living_room', 'Lampe salon'),
  entity('light.kitchen', 'Plafonnier cuisine'),
  entity('cover.bedroom', 'Volet chambre'),
  entity('switch.water_heater', 'Prise chauffe-eau'),
  entity('script.morning', 'Routine du matin'),
];

const areas = { sdb: { name: 'Salle de bain' }, salon: { name: 'Salon' }, chambre: { name: 'Chambre' }, jardin: { name: 'Jardin' } };
const entities = {
  'climate.living_room': { area_id: 'salon' }, 'light.living_room': { area_id: 'salon' }, 'select.bathroom_radiator': { area_id: 'sdb' },
  'cover.bedroom': { area_id: 'chambre' }, 'light.garden': { area_id: 'jardin' },
};

function scheduleState(s: Schedule): HassEntity {
  const now = new Date();
  const sun = { sunrise: 472, sunset: 1028 };
  const minute = now.getHours() * 60 + now.getMinutes();
  let next: { when: Date; index: number } | null = null;
  for (let offset = 0; offset < 8 && !next; offset++) {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    if (!runsOn(s, day)) continue;
    const hit = ranges(s.timeslots, sun).find((r) => offset > 0 || r.start > minute);
    if (hit) {
      day.setHours(Math.floor(hit.start / 60), hit.start % 60, 0, 0);
      next = { when: day, index: hit.index };
    }
  }
  const current = currentSlot(s.timeslots, sun, minute);
  return {
    entity_id: s.entity_id,
    state: s.enabled ? 'on' : 'off',
    attributes: {
      friendly_name: s.name,
      current_slot: current ? s.timeslots.indexOf(current) : null,
      next_slot: next?.index ?? null,
      next_trigger: next?.when.toISOString() ?? null,
    },
  };
}

/** Plannings dont l'appareil reste volontairement à l'écart, pour montrer la pastille « Écart ». */
const LEFT_ALONE = new Set(['towel']);

/** Les appareils suivent les plages en cours, comme si Scheduler les avait déclenchées. */
function settle(list: Schedule[]) {
  const byId = new Map(devices.map((d) => [d.entity_id, d]));
  const states = { states: Object.fromEntries(byId) } as unknown as Hass;
  const now = new Date();
  for (const s of list) {
    if (!s.enabled || LEFT_ALONE.has(s.schedule_id) || !runsOn(s, now)) continue;
    const slot = currentSlot(s.timeslots, { sunrise: 472, sunset: 1028 }, now.getHours() * 60 + now.getMinutes());
    if (!slot || slotConditionsMet(states, slot) === false) continue;
    for (const action of slot.actions) {
      const expected = expectedOf(action);
      const device = expected && byId.get(expected.entity_id);
      if (!device) continue;
      if (expected.attribute) device.attributes = { ...device.attributes, [expected.attribute]: expected.values[0] };
      else device.state = String(expected.values[0]);
    }
  }
}

export function createMockHass(language: string, onUpdate: (hass: Hass) => void, log: (line: string) => void): Hass {
  let data = structuredClone(schedules);
  settle(data);
  const listeners = new Set<() => void>();
  let counter = 0;

  const snapshot = (): Hass => ({
    language,
    states: Object.fromEntries([...devices, ...data.map(scheduleState)].map((e) => [e.entity_id, e])),
    entities,
    areas,
    devices: {},
    callWS: async <T>() => structuredClone(data) as T,
    connection: {
      subscribeMessage: async (cb) => {
        const listener = () => cb({} as never);
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    },
    callService: async (domain, service, payload: any = {}) => {
      log(`${domain}.${service} ${JSON.stringify(payload)}`);
      const index = data.findIndex((s) => s.entity_id === payload.entity_id);
      // Comme Home Assistant : une entité inconnue est une erreur (sans cela, splice(-1) supprimerait le dernier planning).
      if (service !== 'add' && index < 0) throw new Error(`Entity ${payload.entity_id} not found`);
      const withDefaults = (slots: Slot[]) => slots.map((s) => ({ stop: null, conditions: [], condition_type: null, track_conditions: false, ...s }));
      if (domain === 'switch') data[index] = { ...data[index], enabled: service === 'turn_on' };
      else if (service === 'add') {
        const id = `demo${++counter}`;
        data.push(make(id, payload.name ?? '', { ...payload, name: payload.name ?? null, tags: payload.tags ?? [], timeslots: withDefaults(payload.timeslots) }));
      } else if (service === 'edit') {
        const { entity_id: _id, timeslots, ...changes } = payload;
        // Comme le composant : une date absente est remise à null.
        data[index] = { ...data[index], start_date: null, end_date: null, ...changes, ...(timeslots ? { timeslots: withDefaults(timeslots) } : {}) };
      } else if (service === 'remove') data.splice(index, 1);
      else if (service === 'copy') {
        const id = `demo${++counter}`;
        data.push({ ...structuredClone(data[index]), schedule_id: id, entity_id: `switch.schedule_${id}`, name: payload.name });
      }
      onUpdate(snapshot());
      listeners.forEach((l) => l());
    },
  });

  return snapshot();
}
