import type { Condition, Hass, Slot } from '../types';

const number = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);

/** Le composant enregistre « state » pour désigner l'état lui-même, pas un attribut. */
export const usesAttribute = (condition: Condition) => !!condition.attribute && condition.attribute !== 'state';

/** Valeur lue pour une condition : l'état de l'entité, ou l'un de ses attributs. */
export function conditionValue(hass: Hass, condition: Condition): unknown {
  const state = hass.states[condition.entity_id];
  if (!state) return undefined;
  return usesAttribute(condition) ? state.attributes[condition.attribute!] : state.state;
}

/** Même règle que le composant Scheduler : égalité de texte (ou de nombre), comparaison numérique pour below / above. */
export function conditionMet(hass: Hass, condition: Condition): boolean {
  const actual = conditionValue(hass, condition);
  if (actual === undefined || actual === null || actual === 'unavailable' || actual === 'unknown') return false;
  const a = number(actual);
  const b = number(condition.value);
  const same = !Number.isNaN(a) && !Number.isNaN(b) ? a === b : String(actual) === String(condition.value);
  switch (condition.match_type) {
    case 'is': return same;
    case 'not': return !same;
    case 'below': return !Number.isNaN(a) && !Number.isNaN(b) && a < b;
    case 'above': return !Number.isNaN(a) && !Number.isNaN(b) && a > b;
    default: return false;
  }
}

const STATES_BY_DOMAIN: Record<string, string[]> = {
  binary_sensor: ['on', 'off'], input_boolean: ['on', 'off'], switch: ['on', 'off'], light: ['on', 'off'],
  fan: ['on', 'off'], automation: ['on', 'off'], schedule: ['on', 'off'], humidifier: ['on', 'off'],
  cover: ['open', 'closed', 'opening', 'closing'], valve: ['open', 'closed', 'opening', 'closing'],
  lock: ['locked', 'unlocked'], person: ['home', 'not_home'], device_tracker: ['home', 'not_home'],
  sun: ['above_horizon', 'below_horizon'],
  alarm_control_panel: ['disarmed', 'armed_home', 'armed_away', 'armed_night', 'armed_vacation', 'triggered'],
};

/** Attributs dont la liste des valeurs possibles est donnée par un autre attribut. */
const OPTIONS_OF_ATTRIBUTE: Record<string, string> = {
  preset_mode: 'preset_modes', hvac_mode: 'hvac_modes', fan_mode: 'fan_modes', swing_mode: 'swing_modes',
  effect: 'effect_list', source: 'source_list',
};

/**
 * Valeurs à proposer pour une condition : les états possibles de l'entité (on / off, options d'une liste,
 * modes d'un thermostat…), sinon sa valeur actuelle. La saisie libre reste possible.
 */
export function valueSuggestions(hass: Hass, condition: Condition): string[] {
  const state = hass.states[condition.entity_id];
  if (!state) return [];
  const current = conditionValue(hass, condition);
  const list = (v: unknown) => (Array.isArray(v) ? v.map(String) : []);
  let values: string[] = [];
  if (usesAttribute(condition)) values = list(state.attributes[OPTIONS_OF_ATTRIBUTE[condition.attribute!] ?? '']);
  else {
    const domain = condition.entity_id.split('.')[0];
    values = STATES_BY_DOMAIN[domain] ?? list(state.attributes.options);
    if (domain === 'climate') values = list(state.attributes.hvac_modes);
    if (domain === 'input_select' || domain === 'select') values = list(state.attributes.options);
  }
  const extra = current === undefined || current === null || typeof current === 'object' ? [] : [String(current)];
  return [...new Set([...values, ...extra])];
}

/** Les conditions qui empêchent la plage de s'appliquer (aucune si elle s'applique). */
export function blockingConditions(hass: Hass, slot: Slot): Condition[] {
  if (slotConditionsMet(hass, slot) !== false) return [];
  return (slot.conditions ?? []).filter((c) => !conditionMet(hass, c));
}

/** true / false selon les conditions de la plage, null si elle n'en a pas. */
export function slotConditionsMet(hass: Hass, slot: Slot): boolean | null {
  const conditions = slot.conditions ?? [];
  if (!conditions.length) return null;
  const results = conditions.map((c) => conditionMet(hass, c));
  return slot.condition_type === 'or' ? results.some(Boolean) : results.every(Boolean);
}

/**
 * L'entité existe mais n'a pas encore de valeur (« inconnu » ou « indisponible »), typiquement juste après
 * un redémarrage de Home Assistant. Une entité absente est un vrai problème, pas une attente.
 */
export function conditionPending(hass: Hass, condition: Condition): boolean {
  const state = hass.states[condition.entity_id];
  return !!state && (state.state === 'unknown' || state.state === 'unavailable');
}

/**
 * La plage est bloquée seulement parce que des capteurs n'ont pas encore de valeur :
 * aucune condition connue ne la bloque (« toutes ») ou aucune n'est remplie (« au moins une »).
 */
export function slotPending(hass: Hass, slot: Slot): boolean {
  if (slotConditionsMet(hass, slot) !== false) return false;
  const conditions = slot.conditions ?? [];
  const pending = conditions.filter((c) => conditionPending(hass, c));
  if (!pending.length) return false;
  if (slot.condition_type === 'or') return true;
  return conditions.every((c) => conditionPending(hass, c) || conditionMet(hass, c));
}
