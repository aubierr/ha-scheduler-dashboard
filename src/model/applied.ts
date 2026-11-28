import type { Action, Hass } from '../types';
import { domainOf } from './actions';

/** Ce que l'appareil devrait montrer une fois l'action appliquée : son état, ou l'un de ses attributs. */
export interface Expected {
  entity_id: string;
  attribute?: string;
  /** valeurs acceptées (« open » et « opening » pour un volet qu'on ouvre…) */
  values: Array<string | number>;
}

const ON_OFF = new Set(['light', 'switch', 'input_boolean', 'fan', 'humidifier']);

/** Résultat attendu d'une action, ou null si on ne sait pas le vérifier. */
export function expectedOf(action: Action): Expected | null {
  const entity_id = action.entity_id;
  if (!entity_id) return null;
  const [domain, service] = action.service.split('.');
  if (domainOf(entity_id) !== domain) return null;
  const data = action.service_data ?? {};
  const state = (...values: Array<string | number>): Expected => ({ entity_id, values });
  const attr = (attribute: string, value: unknown): Expected | null =>
    typeof value === 'string' || typeof value === 'number' ? { entity_id, attribute, values: [value] } : null;
  switch (`${domain}.${service}`) {
    case 'select.select_option':
    case 'input_select.select_option':
      return typeof data.option === 'string' ? state(data.option) : null;
    case 'input_number.set_value':
      return typeof data.value === 'number' ? state(data.value) : null;
    case 'climate.set_hvac_mode':
      return typeof data.hvac_mode === 'string' ? state(data.hvac_mode) : null;
    case 'climate.set_preset_mode':
      return attr('preset_mode', data.preset_mode);
    case 'climate.set_temperature':
      // Le mode compte davantage : à l'arrêt, la consigne n'a pas d'importance.
      if (typeof data.hvac_mode === 'string') return state(data.hvac_mode);
      return attr('temperature', data.temperature);
    case 'climate.turn_off':
      return state('off');
    case 'cover.open_cover':
      return state('open', 'opening');
    case 'cover.close_cover':
      return state('closed', 'closing');
    case 'cover.set_cover_position':
      return attr('current_position', data.position);
    case 'valve.open_valve':
      return state('open', 'opening');
    case 'valve.close_valve':
      return state('closed', 'closing');
  }
  if (ON_OFF.has(domain) && service === 'turn_on') return state('on');
  if (ON_OFF.has(domain) && service === 'turn_off') return state('off');
  return null;
}

const same = (a: unknown, b: string | number) => {
  const x = typeof a === 'number' ? a : typeof a === 'string' && a.trim() !== '' ? Number(a) : NaN;
  const y = typeof b === 'number' ? b : Number(b);
  return !Number.isNaN(x) && !Number.isNaN(y) ? x === y : String(a) === String(b);
};

/** Valeur réelle qui ne correspond pas à l'action, ou null (conforme, inconnu ou appareil indisponible). */
export function driftOf(hass: Hass, action: Action): { entity_id: string; actual: unknown } | null {
  const expected = expectedOf(action);
  if (!expected) return null;
  const entity = hass.states[expected.entity_id];
  if (!entity || entity.state === 'unavailable' || entity.state === 'unknown') return null;
  const actual = expected.attribute ? entity.attributes[expected.attribute] : entity.state;
  if (actual === undefined || actual === null) return null;
  return expected.values.some((v) => same(actual, v)) ? null : { entity_id: expected.entity_id, actual };
}
