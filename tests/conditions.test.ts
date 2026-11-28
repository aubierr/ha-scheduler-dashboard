import { describe, expect, it } from 'vitest';
import { conditionMet, slotConditionsMet, slotPending, valueSuggestions } from '../src/model/conditions';
import type { Condition, Hass, Slot } from '../src/types';

const hass = {
  states: {
    'sensor.t': { state: '21.5', attributes: {} },
    'binary_sensor.b': { state: 'on', attributes: {} },
    'climate.c': { state: 'heat', attributes: { current_temperature: 19 } },
    'sensor.down': { state: 'unavailable', attributes: {} },
    'sensor.boot': { state: 'unknown', attributes: {} },
    'input_select.pac': { state: 'Arret', attributes: { options: ['Arret', 'Chauffe 16 AUTO'] } },
    'climate.salon': { state: 'heat', attributes: { hvac_modes: ['off', 'heat'], preset_modes: ['eco', 'comfort'], preset_mode: 'eco' } },
  },
} as unknown as Hass;
const c = (entity_id: string, match_type: Condition['match_type'], value: string | number, attribute?: string): Condition =>
  ({ entity_id, match_type, value, attribute });

describe('conditions', () => {
  it('compare comme le composant', () => {
    expect(conditionMet(hass, c('sensor.t', 'below', 22))).toBe(true);
    expect(conditionMet(hass, c('sensor.t', 'above', 22))).toBe(false);
    expect(conditionMet(hass, c('sensor.t', 'is', '21.50'))).toBe(true);
    expect(conditionMet(hass, c('binary_sensor.b', 'is', 'on'))).toBe(true);
    expect(conditionMet(hass, c('binary_sensor.b', 'not', 'on'))).toBe(false);
    expect(conditionMet(hass, c('climate.c', 'below', 20, 'current_temperature'))).toBe(true);
  });
  it('lit l’état quand l’attribut vaut « state », comme le composant l’enregistre', () => {
    expect(conditionMet(hass, c('sensor.t', 'below', 22, 'state'))).toBe(true);
    expect(conditionMet(hass, c('binary_sensor.b', 'is', 'on', 'state'))).toBe(true);
  });
  it('considère une entité absente ou indisponible comme non remplie', () => {
    expect(conditionMet(hass, c('sensor.down', 'not', 'on'))).toBe(false);
    expect(conditionMet(hass, c('sensor.nope', 'is', 'on'))).toBe(false);
  });
  it('combine avec « toutes » ou « au moins une »', () => {
    const slot = (type: 'and' | 'or'): Slot => ({ start: '08:00:00', actions: [], condition_type: type,
      conditions: [c('binary_sensor.b', 'is', 'on'), c('sensor.t', 'above', 25)] });
    expect(slotConditionsMet(hass, slot('and'))).toBe(false);
    expect(slotConditionsMet(hass, slot('or'))).toBe(true);
    expect(slotConditionsMet(hass, { start: '08:00:00', actions: [] })).toBeNull();
  });
  it('propose les valeurs possibles de l’entité', () => {
    expect(valueSuggestions(hass, c('binary_sensor.b', 'is', ''))).toEqual(['on', 'off']);
    expect(valueSuggestions(hass, c('input_select.pac', 'is', '', 'state'))).toEqual(['Arret', 'Chauffe 16 AUTO']);
    expect(valueSuggestions(hass, c('climate.salon', 'is', ''))).toEqual(['off', 'heat']);
    expect(valueSuggestions(hass, c('climate.salon', 'is', '', 'preset_mode'))).toEqual(['eco', 'comfort']);
    expect(valueSuggestions(hass, c('sensor.t', 'above', 0))).toEqual(['21.5']);
    expect(valueSuggestions(hass, c('sensor.nope', 'is', ''))).toEqual([]);
  });
  it('attend les capteurs sans valeur plutôt que de bloquer', () => {
    const slot = (type: 'and' | 'or', ...conditions: Condition[]): Slot => ({ start: '08:00:00', actions: [], condition_type: type, conditions });
    const boot = c('sensor.boot', 'below', 21);
    // Seul un capteur inconnu empêche la plage : en attente.
    expect(slotPending(hass, slot('and', boot, c('binary_sensor.b', 'is', 'on')))).toBe(true);
    // Une condition connue la bloque déjà : vraiment bloquée.
    expect(slotPending(hass, slot('and', boot, c('binary_sensor.b', 'is', 'off')))).toBe(false);
    // « Au moins une » : rien de rempli et un capteur inconnu, en attente.
    expect(slotPending(hass, slot('or', boot, c('binary_sensor.b', 'is', 'off')))).toBe(true);
    // Remplie, ou entité absente : pas d'attente.
    expect(slotPending(hass, slot('or', boot, c('binary_sensor.b', 'is', 'on')))).toBe(false);
    expect(slotPending(hass, slot('and', c('sensor.nope', 'is', 'on')))).toBe(false);
  });
});
