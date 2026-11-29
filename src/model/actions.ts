import type { Action, Hass, Slot } from '../types';
import { toneOf } from './modes';

export interface Field {
  key: string;
  type: 'number' | 'select';
  optional?: boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** valeur envoyée = valeur affichée × scale */
  scale?: number;
  /** attributs de l'entité donnant les options ou les bornes */
  optionsAttr?: string;
  minAttr?: string;
  maxAttr?: string;
  stepAttr?: string;
  initial?: number;
}

export interface ActionDef {
  service: string;
  label: string;
  field?: Field;
  /** second réglage facultatif envoyé avec la même action */
  extra?: Field;
}

const onOff = (domain: string): ActionDef[] => [
  { service: `${domain}.turn_on`, label: 'turn_on' },
  { service: `${domain}.turn_off`, label: 'turn_off' },
];

const temperature: Field = {
  key: 'temperature', type: 'number', unit: '°', min: 7, max: 30, step: 0.5, initial: 20,
  minAttr: 'min_temp', maxAttr: 'max_temp', stepAttr: 'target_temp_step',
};

const select = (key: string, optionsAttr: string): Field => ({ key, type: 'select', optionsAttr });

export const CATALOG: Record<string, ActionDef[]> = {
  light: [
    {
      service: 'light.turn_on', label: 'turn_on',
      field: { key: 'brightness', type: 'number', optional: true, unit: '%', min: 1, max: 100, step: 1, scale: 2.55, initial: 100 },
    },
    { service: 'light.turn_off', label: 'turn_off' },
  ],
  switch: onOff('switch'),
  input_boolean: onOff('input_boolean'),
  fan: onOff('fan'),
  humidifier: onOff('humidifier'),
  media_player: onOff('media_player'),
  climate: [
    {
      service: 'climate.set_temperature', label: 'set_temperature', field: temperature,
      extra: { ...select('hvac_mode', 'hvac_modes'), optional: true },
    },
    { service: 'climate.set_preset_mode', label: 'set_preset_mode', field: select('preset_mode', 'preset_modes') },
    { service: 'climate.set_hvac_mode', label: 'set_hvac_mode', field: select('hvac_mode', 'hvac_modes') },
    { service: 'climate.turn_off', label: 'turn_off' },
  ],
  water_heater: [
    { service: 'water_heater.set_temperature', label: 'set_temperature', field: { ...temperature, min: 30, max: 70, step: 1, initial: 55 } },
    ...onOff('water_heater'),
  ],
  cover: [
    { service: 'cover.open_cover', label: 'open' },
    { service: 'cover.close_cover', label: 'close' },
    {
      service: 'cover.set_cover_position', label: 'set_position',
      field: { key: 'position', type: 'number', unit: '%', min: 0, max: 100, step: 5, initial: 50 },
    },
  ],
  valve: [
    { service: 'valve.open_valve', label: 'open' },
    { service: 'valve.close_valve', label: 'close' },
  ],
  vacuum: [
    { service: 'vacuum.start', label: 'start' },
    { service: 'vacuum.return_to_base', label: 'return_to_base' },
  ],
  script: [{ service: 'script.turn_on', label: 'run' }],
  scene: [{ service: 'scene.turn_on', label: 'activate' }],
  input_number: [
    { service: 'input_number.set_value', label: 'set_value', field: { key: 'value', type: 'number', minAttr: 'min', maxAttr: 'max', stepAttr: 'step', initial: 0 } },
  ],
  input_select: [{ service: 'input_select.select_option', label: 'select_option', field: select('option', 'options') }],
  select: [{ service: 'select.select_option', label: 'select_option', field: select('option', 'options') }],
};

export const domainOf = (entityId: string) => entityId.split('.')[0];

export function findDef(action: Action): ActionDef | null {
  const def = CATALOG[domainOf(action.service)]?.find((d) => d.service === action.service);
  if (!def) return null;
  const keys = Object.keys(action.service_data ?? {});
  return keys.every((k) => k === def.field?.key || k === def.extra?.key) ? def : null;
}

export function targetsOf(slots: Slot[]): string[] {
  return [...new Set(slots.flatMap((s) => s.actions.map((a) => a.entity_id).filter((e): e is string => !!e)))];
}

/** Réglages d'une action sous forme comparable : l'ordre des clés ne compte pas. */
export const stableData = (data: Record<string, unknown> | undefined) =>
  JSON.stringify(Object.entries(data ?? {}).sort(([a], [b]) => a.localeCompare(b)));

/**
 * L'action commune à toutes les entités visées, si le menu simple sait la représenter.
 * Sinon null : la plage est « personnalisée » et conservée telle quelle.
 */
export function uniformAction(slot: Slot, targets: string[]): Action | null {
  const [first] = slot.actions;
  if (!first || !findDef(first)) return null;
  const same = slot.actions.every((a) => a.service === first.service && stableData(a.service_data) === stableData(first.service_data));
  const covered = slot.actions.length === targets.length && targets.every((t) => slot.actions.some((a) => a.entity_id === t));
  return same && covered ? first : null;
}

export function buildActions(targets: string[], service: string, data: Record<string, unknown> = {}): Action[] {
  return targets.map((entity_id) => ({
    service,
    entity_id,
    ...(Object.keys(data).length ? { service_data: { ...data } } : {}),
  }));
}

export function resolveField(field: Field, hass: Hass, entityId: string) {
  const attr = hass.states[entityId]?.attributes ?? {};
  const pick = (name: string | undefined, fallback: number | undefined) =>
    name && typeof attr[name] === 'number' ? (attr[name] as number) : fallback;
  return {
    min: pick(field.minAttr, field.min),
    max: pick(field.maxAttr, field.max),
    step: pick(field.stepAttr, field.step),
    // Une intégration peut fournir autre chose qu'une liste : on l'ignore.
    options: field.optionsAttr && Array.isArray(attr[field.optionsAttr]) ? (attr[field.optionsAttr] as unknown[]).map(String) : [],
  };
}

export function defaultData(def: ActionDef, hass: Hass, entityId: string): Record<string, unknown> {
  const field = def.field;
  if (!field || field.optional) return {};
  const info = resolveField(field, hass, entityId);
  if (field.type === 'select') return { [field.key]: info.options[0] ?? '' };
  return { [field.key]: Math.min(info.max ?? Infinity, Math.max(info.min ?? -Infinity, field.initial ?? 0)) };
}

const STOP = /\.(turn_off|close_cover|close_valve|return_to_base)$/;

/**
 * Action « au repos » pour remplir les vides : un mode ou une option d'arrêt, sinon une action d'arrêt,
 * sinon éco. À défaut, la deuxième action du catalogue (ou la première) avec son réglage habituel.
 */
export function restAction(targets: string[], hass: Hass): Action[] {
  const [first] = targets;
  const defs = first ? (CATALOG[domainOf(first)] ?? []) : [];
  if (!defs.length) return [];
  const withOption = (tone: string) => {
    // Le mode CVC avant le préréglage : lui seul coupe vraiment un thermostat.
    for (const def of [...defs].reverse()) {
      if (def.field?.type !== 'select') continue;
      const option = resolveField(def.field, hass, first).options.find((o) => toneOf(o) === tone);
      if (option !== undefined) return buildActions(targets, def.service, { [def.field.key]: option });
    }
    return null;
  };
  const off = withOption('off');
  if (off) return off;
  const stop = defs.find((d) => STOP.test(d.service));
  if (stop) return buildActions(targets, stop.service);
  const eco = withOption('eco');
  if (eco) return eco;
  const usable = [defs[1], defs[0]].find((d) => d && !Object.values(defaultData(d, hass, first)).includes(''));
  return usable ? buildActions(targets, usable.service, defaultData(usable, hass, first)) : [];
}

export const displayValue = (field: Field, raw: unknown) =>
  field.scale ? Math.round(Number(raw) / field.scale) : Number(raw);

export const storedValue = (field: Field, shown: number) => (field.scale ? Math.round(shown * field.scale) : shown);
