import { setEnabled } from '../api';
import type { Translate } from '../i18n';
import { targetsOf } from '../model/actions';
import { slotConditionsMet } from '../model/conditions';
import { currentSlot, runsOn } from '../model/schedule';
import { SunTimes, clock } from '../model/time';
import type { Hass, Schedule, Slot } from '../types';
import { actionLabel, areaOf, scheduleDomain, scheduleName, zonedMinutes, zonedNow } from '../view';

/** Un planning prêt à afficher. */
export interface Item {
  schedule: Schedule;
  name: string;
  domain: string;
  /** identifiants des pièces des appareils visés */
  areas: string[];
  /** noms de ces pièces */
  rooms: string[];
  enabled: boolean;
  state: string;
  next: Date | null;
  nextSlot: number | null;
}

export function buildItems(hass: Hass, schedules: Schedule[]): Item[] {
  return schedules.map((schedule) => {
    const state = hass.states[schedule.entity_id];
    const next = state?.attributes.next_trigger ? new Date(state.attributes.next_trigger) : null;
    const enabled = state ? state.state !== 'off' : schedule.enabled;
    const areas = [...new Set(targetsOf(schedule.timeslots).map((e) => areaOf(hass, e)).filter((a): a is string => !!a))];
    return {
      schedule,
      name: scheduleName(hass, schedule),
      domain: scheduleDomain(schedule),
      areas,
      rooms: areas.map((a) => hass.areas?.[a]?.name).filter((r): r is string => !!r),
      enabled,
      state: state?.state ?? '',
      next: enabled && next && !Number.isNaN(next.getTime()) ? next : null,
      nextSlot: state?.attributes.next_slot ?? null,
    };
  });
}

/** Heure seule aujourd'hui, sinon jour abrégé et heure. */
export function when(hass: Hass, date: Date, language: string): string {
  const time = clock(zonedMinutes(hass, date));
  if (zonedNow(hass, date).toDateString() === zonedNow(hass).toDateString()) return time;
  const day = date.toLocaleDateString(language, { weekday: 'short', timeZone: hass.config?.time_zone });
  return `${day} ${time}`;
}

/** « Tous les jours », « Week-end » ou « lun. mer. ». */
export function daysLabel(weekdays: string[], t: Translate, language: string) {
  for (const key of ['daily', 'workday', 'weekend'] as const) if (weekdays.includes(key)) return t(key);
  const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  // Le 1er janvier 2024 était un lundi.
  return order
    .filter((d) => weekdays.includes(d))
    .map((d) => new Date(2024, 0, 1 + order.indexOf(d)).toLocaleDateString(language, { weekday: 'short' }))
    .join(' ');
}

/** Plage en cours maintenant, s'il y en a une. */
export function runningSlot(hass: Hass, item: Item, sun: SunTimes): Slot | null {
  const now = zonedNow(hass);
  return item.enabled && runsOn(item.schedule, now)
    ? currentSlot(item.schedule.timeslots, sun, now.getHours() * 60 + now.getMinutes())
    : null;
}

/**
 * « running » : une plage est en cours et ses conditions sont remplies (ou elle n'en a pas) ;
 * « blocked » : une plage est en cours mais ses conditions ne sont pas remplies ; null : rien en cours.
 */
export type Live = 'running' | 'blocked' | null;

export function liveState(hass: Hass, item: Item, sun: SunTimes): Live {
  if (!item.enabled || item.state === 'unavailable') return null;
  const slot = runningSlot(hass, item, sun);
  if (!slot) return null;
  return slotConditionsMet(hass, slot) === false ? 'blocked' : 'running';
}

/** Groupe d'affichage : la pièce des appareils, sinon le premier tag (souvent le nom de la pièce). */
export const groupOf = (item: Item) => item.rooms[0] ?? item.schedule.tags[0] ?? '';

/** « Éco (en cours) · puis Confort · 18:00 » */
export function statusText(hass: Hass, item: Item, sun: SunTimes, t: Translate, language: string): string {
  if (!item.enabled) return t('disabled');
  if (item.state === 'unavailable') return t('unavailable');
  if (item.state === 'completed') return t('completed');
  const parts: string[] = [];
  const current = runningSlot(hass, item, sun);
  if (current) parts.push(`${actionLabel(current.actions[0], t)} (${t('now').toLowerCase()})`);
  const upcoming = item.nextSlot === null ? undefined : item.schedule.timeslots[item.nextSlot];
  if (item.next && upcoming) {
    const verb = actionLabel(upcoming.actions[0], t);
    parts.push(`${current ? `${t('then')} ` : ''}${verb} · ${when(hass, item.next, language)}`);
  }
  return parts.join(' · ') || t('nothing');
}

/** Active ou désactive un planning depuis un interrupteur ; renvoie le message d'erreur, ou ''. */
export async function toggleItem(hass: Hass, item: Item, event: Event): Promise<string> {
  const input = event.target as HTMLInputElement;
  try {
    await setEnabled(hass, item.schedule.entity_id, input.checked);
    return '';
  } catch (err) {
    input.checked = item.enabled;
    return (err as Error)?.message ?? String(err);
  }
}

/** Réglages de la carte compacte. */
export interface CardConfig {
  type?: string;
  title?: string;
  /** identifiant de pièce */
  area?: string;
  tag?: string;
  /** type d'appareil (light, climate, select…) */
  domain?: string;
  hide_disabled?: boolean;
}

export const matchesCard = (item: Item, config: CardConfig) =>
  (!config.area || item.areas.includes(config.area)) &&
  (!config.tag || item.schedule.tags.includes(config.tag)) &&
  (!config.domain || item.domain === config.domain) &&
  (!config.hide_disabled || item.enabled);

/** Activés d'abord, puis par prochain déclenchement, puis par nom. */
export const byNext = (a: Item, b: Item) =>
  Number(b.enabled) - Number(a.enabled) ||
  (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity) ||
  a.name.localeCompare(b.name);
