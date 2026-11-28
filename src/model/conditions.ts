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
