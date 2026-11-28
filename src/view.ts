import {
  mdiAirHumidifier, mdiAirFilter, mdiCalendarClock, mdiFan, mdiFlash, mdiLightbulb, mdiPalette, mdiPlay,
  mdiPowerPlug, mdiRobotVacuum, mdiSpeaker, mdiThermostat, mdiToggleSwitch, mdiValve, mdiWaterBoiler, mdiWindowShutter,
} from '@mdi/js';
import { svg } from 'lit';
import type { Action, Hass, Schedule, Slot } from './types';
import type { Key, Translate } from './i18n';
import { displayValue, domainOf, findDef, targetsOf } from './model/actions';
import type { SunTimes } from './model/time';

export const icon = (path: string) => svg`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${path} fill="currentColor"/></svg>`;

const DOMAINS: Record<string, [path: string, color: string]> = {
  light: [mdiLightbulb, '#e0a100'],
  climate: [mdiThermostat, '#ee7b2d'],
  cover: [mdiWindowShutter, '#3d8fe0'],
  switch: [mdiPowerPlug, '#7a68d9'],
  input_boolean: [mdiToggleSwitch, '#7a68d9'],
  fan: [mdiFan, '#17a2a8'],
  water_heater: [mdiWaterBoiler, '#2f9fc4'],
  script: [mdiPlay, '#3f9d5b'],
  scene: [mdiPalette, '#c65a9e'],
  media_player: [mdiSpeaker, '#c65a9e'],
  vacuum: [mdiRobotVacuum, '#3f9d5b'],
  valve: [mdiValve, '#2f9fc4'],
  humidifier: [mdiAirHumidifier, '#17a2a8'],
  input_number: [mdiAirFilter, '#6b7c93'],
  input_select: [mdiFlash, '#6b7c93'],
};

export function domainStyle(domain: string) {
  const [path, color] = DOMAINS[domain] ?? [mdiCalendarClock, '#6b7c93'];
  return { path, color };
}

export const domainLabel = (domain: string, t: Translate) => t((domain in DOMAINS ? `d_${domain}` : 'd_other') as Key);

export const scheduleDomain = (s: Schedule) => {
  const first = s.timeslots[0]?.actions[0];
  return domainOf(targetsOf(s.timeslots)[0] ?? first?.service ?? '');
};

export const friendly = (hass: Hass, entityId: string) =>
  (hass.states[entityId]?.attributes.friendly_name as string | undefined) ?? entityId;

export const scheduleName = (hass: Hass, s: Schedule) =>
  s.name || targetsOf(s.timeslots).map((e) => friendly(hass, e)).join(', ') || s.entity_id;

export function roomOf(hass: Hass, entityId: string): string | null {
  const entry = hass.entities?.[entityId];
  const areaId = entry?.area_id ?? (entry?.device_id ? hass.devices?.[entry.device_id]?.area_id : null);
  return areaId ? (hass.areas?.[areaId]?.name ?? null) : null;
}

/** Texte court : "20°", "Allumer", "50 %"… */
export function actionLabel(action: Action | undefined, t: Translate): string {
  if (!action) return '';
  const def = findDef(action);
  if (!def) return action.service.split('.')[1]?.replace(/_/g, ' ') ?? action.service;
  const raw = def.field ? action.service_data?.[def.field.key] : undefined;
  if (def.field && raw !== undefined) {
    if (def.field.type === 'select') return String(raw);
    const unit = def.field.unit ?? '';
    return `${displayValue(def.field, raw)}${unit === '%' ? ' %' : unit}`;
  }
  return t(`a_${def.label}` as Key);
}

const PASSIVE = /\.(turn_off|close_cover|close_valve|return_to_base)$/;
const level = (slot: Slot): number | null => {
  const action = slot.actions[0];
  const def = action && findDef(action);
  const raw = def?.field?.type === 'number' ? action.service_data?.[def.field.key] : undefined;
  return typeof raw === 'number' ? raw : null;
};

/** Plage « au repos » (affichée atténuée) : arrêt, fermeture, ou plus petite valeur réglée du planning. */
export function isPassive(slot: Slot, all: Slot[]): boolean {
  if (PASSIVE.test(slot.actions[0]?.service ?? '')) return true;
  const own = level(slot);
  if (own === null) return false;
  const levels = all
    .filter((s) => s.actions[0]?.service === slot.actions[0].service)
    .map(level)
    .filter((v): v is number => v !== null);
  return own === Math.min(...levels) && own < Math.max(...levels);
}

/** Heures de lever et coucher du soleil, en minutes, dans le fuseau de Home Assistant. */
export function sunTimes(hass: Hass): SunTimes {
  const read = (value: unknown, fallback: number) => {
    if (typeof value !== 'string') return fallback;
    return zonedMinutes(hass, new Date(value));
  };
  const attr = hass.states['sun.sun']?.attributes ?? {};
  return { sunrise: read(attr.next_rising, 420), sunset: read(attr.next_setting, 1140) };
}

/** Date « locale » telle que vue par Home Assistant (jour et heure). */
export function zonedNow(hass: Hass, date = new Date()): Date {
  const zone = hass.config?.time_zone;
  return zone ? new Date(date.toLocaleString('en-US', { timeZone: zone })) : date;
}

export function zonedMinutes(hass: Hass, date: Date): number {
  const d = zonedNow(hass, date);
  return d.getHours() * 60 + d.getMinutes();
}
