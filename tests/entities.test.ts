import { describe, expect, it } from 'vitest';
import type { Hass } from '../src/types';
import { entityLabels, resolveEntity } from '../src/view';

const hass = {
  states: {
    'sensor.sdb_temp': { state: '18.8', attributes: { friendly_name: 'Température salle d’eau' } },
    'binary_sensor.a': { state: 'on', attributes: { friendly_name: 'Présence' } },
    'binary_sensor.b': { state: 'off', attributes: { friendly_name: 'Présence' } },
    'sun.sun': { state: 'above_horizon', attributes: {} },
  },
} as unknown as Hass;

describe('nom des entités dans les conditions', () => {
  it('montre le nom, et l’identifiant seulement quand deux entités portent le même nom', () => {
    const labels = entityLabels(hass);
    expect(labels.get('sensor.sdb_temp')).toBe('Température salle d’eau');
    expect(labels.get('binary_sensor.a')).toBe('Présence (binary_sensor.a)');
    expect(labels.get('sun.sun')).toBe('sun.sun');
  });
  it('retrouve l’entité depuis son nom, son libellé ou son identifiant', () => {
    expect(resolveEntity(hass, 'température salle d’eau ')).toBe('sensor.sdb_temp');
    expect(resolveEntity(hass, 'Présence (binary_sensor.b)')).toBe('binary_sensor.b');
    expect(resolveEntity(hass, 'binary_sensor.a')).toBe('binary_sensor.a');
    expect(resolveEntity(hass, 'input_boolean.inconnu')).toBe('input_boolean.inconnu');
  });
});
