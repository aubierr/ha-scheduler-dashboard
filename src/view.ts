import {
  mdiAirHumidifier, mdiAirFilter, mdiCalendarClock, mdiFan, mdiFlash, mdiLightbulb, mdiPalette, mdiPlay,
  mdiPowerPlug, mdiRobotVacuum, mdiSpeaker, mdiThermostat, mdiToggleSwitch, mdiTune, mdiValve, mdiWaterBoiler, mdiWindowShutter,
} from '@mdi/js';
import { svg } from 'lit';
import type { Action, Hass, Schedule, Slot } from './types';
import type { Key, Translate } from './i18n';
import { displayValue, domainOf, findDef, targetsOf } from './model/actions';
import { KNOWN_VALUES, Tone, toneOf } from './model/modes';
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
  select: [mdiTune, '#6b7c93'],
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

/**
 * Libellé de chaque entité pour un champ de saisie : son nom, suivi de l'identifiant
 * quand plusieurs entités portent le même nom.
 */
export function entityLabels(hass: Hass): Map<string, string> {
  const ids = Object.keys(hass.states).sort();
  const count = new Map<string, number>();
  for (const id of ids) count.set(friendly(hass, id), (count.get(friendly(hass, id)) ?? 0) + 1);
  return new Map(ids.map((id) => {
    const name = friendly(hass, id);
    return [id, name === id || count.get(name) === 1 ? name : `${name} (${id})`];
  }));
}

/** Entité désignée par un texte saisi : un identifiant, ou un libellé de entityLabels. Sinon le texte tel quel. */
export function resolveEntity(hass: Hass, text: string, labels = entityLabels(hass)): string {
  const typed = text.trim();
  if (hass.states[typed]) return typed;
  const lower = typed.toLocaleLowerCase();
  for (const [id, label] of labels) if (label.toLocaleLowerCase() === lower) return id;
  return typed;
}

export const scheduleName = (hass: Hass, s: Schedule) =>
  s.name || targetsOf(s.timeslots).map((e) => friendly(hass, e)).join(', ') || s.entity_id;

/** Pièce de l'entité, sinon celle de son appareil. */
export function areaOf(hass: Hass, entityId: string): string | null {
  const entry = hass.entities?.[entityId];
  return entry?.area_id ?? (entry?.device_id ? hass.devices?.[entry.device_id]?.area_id : null) ?? null;
}

export function roomOf(hass: Hass, entityId: string): string | null {
  const areaId = areaOf(hass, entityId);
  return areaId ? (hass.areas?.[areaId]?.name ?? null) : null;
}

/** Nom traduit d'un mode standard ; les autres valeurs sont affichées telles quelles. */
export function valueLabel(raw: unknown, t: Translate): string {
  const text = String(raw);
  return Object.hasOwn(KNOWN_VALUES, text) ? t(KNOWN_VALUES[text as keyof typeof KNOWN_VALUES]) : text;
}

const TONE_COLORS: Record<Tone, string> = {
  off: '#8a94a3', eco: '#5cb878', comfort: '#ee7b2d', comfort_low: '#efb02e',
  heat: '#ee7b2d', cool: '#4f9ee8', frost: '#4f9ee8', air: '#2fb5ba',
};

const toneOfAction = (action: Action | undefined) => {
  const data = action?.service_data;
  return toneOf(data?.hvac_mode ?? data?.preset_mode ?? data?.option);
};

/** Couleur propre au mode réglé par la plage, sinon null (couleur du type d'appareil). */
export function toneColor(slot: Slot | undefined): string | null {
  const tone = toneOfAction(slot?.actions[0]);
  return tone && TONE_COLORS[tone];
}

export const toneStyle = (slot: Slot) => {
  const color = toneColor(slot);
  return color ? `--c:${color}` : '';
};

/** Texte court : "20°", "Allumer", "50 %"… */
export function actionLabel(action: Action | undefined, t: Translate): string {
  if (!action) return '';
  const def = findDef(action);
  if (!def) return action.service.split('.')[1]?.replace(/_/g, ' ') ?? action.service;
  const raw = def.field ? action.service_data?.[def.field.key] : undefined;
  if (def.field && raw !== undefined) {
    if (def.field.type === 'select') return valueLabel(raw, t);
    const unit = def.field.unit ?? '';
    const text = `${displayValue(def.field, raw)}${unit === '%' ? ' %' : unit}`;
    const mode = def.extra && action.service_data?.[def.extra.key];
    if (mode === undefined) return text;
    // À l'arrêt, la température envoyée n'a pas d'intérêt à l'écran.
    return toneOf(mode) === 'off' ? valueLabel(mode, t) : `${text} · ${valueLabel(mode, t)}`;
  }
  const extra = def.extra && action.service_data?.[def.extra.key];
  return extra === undefined ? t(`a_${def.label}` as Key) : valueLabel(extra, t);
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
  if (PASSIVE.test(slot.actions[0]?.service ?? '') || toneOfAction(slot.actions[0]) === 'off') return true;
  const own = level(slot);
  if (own === null) return false;
  // Les valeurs ne se comparent qu'à action et mode identiques (chauffer à 19° n'est pas « moins » que refroidir à 24°).
  const mode = slot.actions[0].service_data?.hvac_mode;
  const levels = all
    .filter((s) => s.actions[0]?.service === slot.actions[0].service && s.actions[0].service_data?.hvac_mode === mode)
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

const zoneFormats = new Map<string, Intl.DateTimeFormat | null>();

/** Formateur numérique pour un fuseau, ou null si le navigateur ne le connaît pas. */
function zoneFormat(zone: string): Intl.DateTimeFormat | null {
  if (!zoneFormats.has(zone)) {
    let format: Intl.DateTimeFormat | null = null;
    try {
      format = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hourCycle: 'h23',
        year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
      });
    } catch {
      // fuseau inconnu : heure du navigateur
    }
    zoneFormats.set(zone, format);
  }
  return zoneFormats.get(zone)!;
}

/**
 * Date « locale » telle que vue par Home Assistant (jour et heure). Lue champ par champ : relire le texte
 * de toLocaleString dépend du navigateur (espace spéciale avant AM/PM, heure ambiguë au changement d'heure).
 */
export function zonedNow(hass: Hass, date = new Date()): Date {
  const zone = hass.config?.time_zone;
  const format = zone ? zoneFormat(zone) : null;
  if (!format) return date;
  // Un rendu demande « maintenant » des dizaines de fois (une par planning et par analyse) : formatToParts coûte cher,
  // et le résultat ne change qu'à la seconde. Une copie est rendue, les appelants peuvent la modifier.
  const second = Math.floor(date.getTime() / 1000);
  const key = `${zone}|${second}`;
  let time = zonedCache.get(key);
  if (time === undefined) {
    const part = Object.fromEntries(format.formatToParts(date).map((p) => [p.type, Number(p.value)]));
    time = new Date(part.year, part.month - 1, part.day, part.hour % 24, part.minute, part.second).getTime();
    if (zonedCache.size >= 32) zonedCache.clear();
    zonedCache.set(key, time);
  }
  return new Date(time);
}

const zonedCache = new Map<string, number>();

export function zonedMinutes(hass: Hass, date: Date): number {
  const d = zonedNow(hass, date);
  return d.getHours() * 60 + d.getMinutes();
}
