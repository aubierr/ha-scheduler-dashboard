import { describe, expect, it } from 'vitest';
import { translator } from '../src/i18n';
import { buildActions, findDef, restAction, uniformAction } from '../src/model/actions';
import { toneOf } from '../src/model/modes';
import type { Hass, Slot } from '../src/types';
import { actionLabel, isPassive, toneColor } from '../src/view';

const t = translator('fr');
const at = (service: string, data: Record<string, unknown>): Slot => ({
  start: '08:00:00', stop: '09:00:00', actions: buildActions([`${service.split('.')[0]}.a`], service, data),
});
const hassWith = (id: string, attributes: Record<string, unknown>) => ({ states: { [id]: { attributes } } }) as unknown as Hass;
const pilot = (option: string) => at('select.select_option', { option });
const heatPump = (temperature: number, hvac_mode: string) => at('climate.set_temperature', { temperature, hvac_mode });

describe('radiateurs à fil pilote (select)', () => {
  it('reconnaît l’action et traduit les modes standard', () => {
    expect(uniformAction(pilot('comfort_-2'), ['select.a'])).not.toBeNull();
    expect(actionLabel(pilot('comfort_-2').actions[0], t)).toBe('Confort −2');
    expect(actionLabel(pilot('Chauffe 19 LV1').actions[0], t)).toBe('Chauffe 19 LV1');
  });
  it('colore par mode et atténue l’arrêt', () => {
    expect(new Set(['comfort', 'comfort_-2', 'eco', 'off'].map((o) => toneColor(pilot(o)))).size).toBe(4);
    expect(isPassive(pilot('Arret'), [pilot('Arret')])).toBe(true);
    expect(toneColor(pilot('Salon'))).toBeNull();
  });
  it('remplit les vides avec l’arrêt, à défaut éco', () => {
    const rest = (options: string[]) => restAction(['select.a'], hassWith('select.a', { options }))[0].service_data;
    expect(rest(['comfort', 'eco', 'off'])).toEqual({ option: 'off' });
    expect(rest(['comfort', 'eco'])).toEqual({ option: 'eco' });
    expect(rest(['a', 'b'])).toEqual({ option: 'a' });
  });
  it('ne propose jamais de remplir avec un réglage vide ou un allumage', () => {
    const pump = restAction(['climate.a'], hassWith('climate.a', { hvac_modes: ['off', 'heat'] }))[0];
    expect([pump.service, pump.service_data]).toEqual(['climate.set_hvac_mode', { hvac_mode: 'off' }]);
    expect(restAction(['climate.a'], hassWith('climate.a', {}))[0].service).toBe('climate.turn_off');
    expect(restAction(['water_heater.a'], hassWith('water_heater.a', {}))[0].service).toBe('water_heater.turn_off');
    expect(restAction(['select.a'], hassWith('select.a', {}))).toEqual([]);
  });
});

describe('température et mode ensemble', () => {
  it('reconnaît l’action et affiche les deux', () => {
    expect(findDef(heatPump(19, 'heat').actions[0])?.label).toBe('set_temperature');
    expect(actionLabel(heatPump(19, 'heat').actions[0], t)).toBe('19° · Chauffage');
    expect(actionLabel(heatPump(19, 'off').actions[0], t)).toBe('Arrêt');
  });
  it('ne compare les températures qu’à mode identique', () => {
    const all = [heatPump(19, 'heat'), heatPump(21, 'heat'), heatPump(24, 'cool')];
    expect(all.map((s) => isPassive(s, all))).toEqual([true, false, false]);
  });
  it('classe les valeurs', () => {
    expect(['Chauffe 16 AUTO', 'Ventilation LV2', 'heat_cool', 'auto'].map(toneOf)).toEqual(['heat', 'air', null, null]);
  });
});
