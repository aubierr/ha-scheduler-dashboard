// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SchedulerPlannerCard } from '../src/components/card';
import '../src/index';
import type { Hass, Schedule } from '../src/types';
import { zonedNow } from '../src/view';

const schedule: Schedule = {
  schedule_id: 's1', entity_id: 'switch.schedule_s1', name: 'Lumière', weekdays: ['daily'], start_date: null, end_date: null,
  repeat_type: 'repeat', tags: [], enabled: true,
  timeslots: [{
    start: '08:00:00', stop: '10:00:00',
    actions: [{ service: 'light.turn_on', entity_id: 'light.a' }],
    conditions: [{ entity_id: 'sensor.temp', value: 20, match_type: 'below' }],
  }],
};

const states = () => ({
  'light.a': { entity_id: 'light.a', state: 'off', attributes: { friendly_name: 'Lampe' } },
  'sensor.temp': { entity_id: 'sensor.temp', state: '18', attributes: {} },
  'sensor.other': { entity_id: 'sensor.other', state: '1', attributes: {} },
  'switch.schedule_s1': { entity_id: 'switch.schedule_s1', state: 'on', attributes: {} },
});

const makeHass = (): Hass => ({
  language: 'fr',
  states: states(),
  callWS: vi.fn(async () => [schedule] as never),
  callService: vi.fn(async () => undefined),
  connection: { subscribeMessage: vi.fn(async () => () => undefined) },
});

const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
};

afterEach(() => {
  document.body.innerHTML = '';
});

/** Nouvel objet hass, comme à chaque changement d'état dans Home Assistant : seules les entités citées changent. */
const next = (hass: Hass, changes: Record<string, string>): Hass => {
  const copy = { ...hass, states: { ...hass.states } };
  for (const [id, state] of Object.entries(changes)) copy.states[id] = { ...copy.states[id], state };
  return copy;
};

async function mount() {
  const card = document.createElement('scheduler-planner-card') as SchedulerPlannerCard;
  card.hass = makeHass();
  document.body.append(card);
  await settle();
  const render = vi.spyOn(card as unknown as { render(): unknown }, 'render');
  return { card, render };
}

describe('rendu', () => {
  it('ignore le changement d’une entité que les plannings n’utilisent pas', async () => {
    const { card, render } = await mount();
    card.hass = next(card.hass!, { 'sensor.other': '2' });
    await settle();
    expect(render).not.toHaveBeenCalled();
  });

  it.each(['switch.schedule_s1', 'light.a', 'sensor.temp'])('se met à jour quand %s change', async (id) => {
    const { card, render } = await mount();
    card.hass = next(card.hass!, { [id]: 'changed' });
    await settle();
    expect(render).toHaveBeenCalledTimes(1);
  });

  it('se met à jour quand les pièces changent', async () => {
    const { card, render } = await mount();
    card.hass = { ...card.hass!, areas: { salon: { name: 'Salon' } } };
    await settle();
    expect(render).toHaveBeenCalledTimes(1);
  });

  it('suit tous les changements tant que l’éditeur est ouvert', async () => {
    const { card, render } = await mount();
    card.editing = schedule;
    await settle();
    render.mockClear();
    card.hass = next(card.hass!, { 'sensor.other': '2' });
    await settle();
    expect(render).toHaveBeenCalledTimes(1);
  });
});

describe('zonedNow', () => {
  const hass = { config: { time_zone: 'Europe/Paris' } } as Hass;

  it('donne le même résultat à la même seconde, et un autre à la suivante', () => {
    const a = zonedNow(hass, new Date('2026-07-01T10:00:00.100Z'));
    const b = zonedNow(hass, new Date('2026-07-01T10:00:00.900Z'));
    const c = zonedNow(hass, new Date('2026-07-01T10:00:01.000Z'));
    expect(b.getTime()).toBe(a.getTime());
    expect(c.getTime() - a.getTime()).toBe(1000);
    expect([a.getHours(), a.getMinutes()]).toEqual([12, 0]);
  });

  it('rend une copie que l’appelant peut modifier', () => {
    const date = new Date('2026-07-01T10:00:00Z');
    zonedNow(hass, date).setHours(0);
    expect(zonedNow(hass, date).getHours()).toBe(12);
  });
});
