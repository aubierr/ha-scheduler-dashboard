import { setEnabled } from '../api';
import type { Translate } from '../i18n';
import { stableData, targetsOf } from '../model/actions';
import { driftOf } from '../model/applied';
import { blockingConditions, conditionValue, slotConditionsMet, slotPending, usesAttribute } from '../model/conditions';
import { activeSlot, ranges } from '../model/schedule';
import { DAY, SunTimes, clock } from '../model/time';
import type { Action, Condition, Hass, Schedule, Slot } from '../types';
import { actionLabel, areaOf, friendly, scheduleDomain, scheduleName, valueLabel, zonedMinutes, zonedNow } from '../view';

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
  return item.enabled ? activeSlot(item.schedule, sun, zonedNow(hass)) : null;
}

/**
 * « running » : une plage est en cours et ses conditions sont remplies (ou elle n'en a pas) ;
 * « blocked » : une plage est en cours mais ses conditions ne sont pas remplies ; null : rien en cours.
 */
export type Live = 'running' | 'blocked' | 'waiting' | null;

export function liveState(hass: Hass, item: Item, sun: SunTimes): Live {
  if (!item.enabled || item.state === 'unavailable') return null;
  const slot = runningSlot(hass, item, sun);
  if (!slot) return null;
  if (slotConditionsMet(hass, slot) !== false) return 'running';
  // Capteurs sans valeur (redémarrage) : en attente plutôt que bloqué.
  return slotPending(hass, slot) ? 'waiting' : 'blocked';
}

/** Ce qui mérite d'être signalé sur un planning en cours. */
export interface Insight {
  live: Live;
  /** conditions qui bloquent la plage en cours */
  blocking: Condition[];
  /** appareil qui n'est pas dans l'état demandé par la plage en cours */
  drift: { entity_id: string; actual: unknown } | null;
  /** autres plannings en marche qui demandent autre chose aux mêmes appareils */
  conflicts: Item[];
}

/** Laisse à l'appareil le temps de réagir après le début d'une plage. */
const GRACE_MINUTES = 2;

/** L'ordre des réglages ne compte pas : deux actions identiques écrites autrement ne sont pas en conflit. */
const actionKey = (action: Action) => `${action.service}|${stableData(action.service_data)}`;

/**
 * Analyse de tous les plannings ensemble : les conflits concernent des plannings
 * qu'un filtre peut masquer.
 */
export function insights(hass: Hass, items: Item[], sun: SunTimes): Map<string, Insight> {
  const now = zonedNow(hass);
  const minute = now.getHours() * 60 + now.getMinutes();
  const running = new Map<string, { item: Item; slot: Slot }>();
  const out = new Map<string, Insight>();
  for (const item of items) {
    const live = liveState(hass, item, sun);
    const slot = live ? runningSlot(hass, item, sun) : null;
    if (live === 'running' && slot) running.set(item.schedule.schedule_id, { item, slot });
    out.set(item.schedule.schedule_id, {
      live,
      blocking: (live === 'blocked' || live === 'waiting') && slot ? blockingConditions(hass, slot) : [],
      drift: null,
      conflicts: [],
    });
  }
  const list = [...running.values()];
  for (const { item, slot } of list) {
    const insight = out.get(item.schedule.schedule_id)!;
    insight.conflicts = list
      .filter((other) => other.item !== item)
      .filter((other) => slot.actions.some((a) => a.entity_id && other.slot.actions.some(
        (b) => b.entity_id === a.entity_id && actionKey(a) !== actionKey(b))))
      .map((other) => other.item);
    // En cas de conflit, l'écart est attendu : le conflit suffit.
    if (insight.conflicts.length) continue;
    const start = ranges(item.schedule.timeslots, sun).find((r) => item.schedule.timeslots[r.index] === slot)?.start;
    // Modulo une journée : après minuit, une plage commencée la veille a démarré depuis longtemps.
    if (start !== undefined && (minute - start + DAY) % DAY < GRACE_MINUTES) continue;
    insight.drift = slot.actions.map((a) => driftOf(hass, a)).find((d) => d) ?? null;
  }
  return out;
}

/** Marque à afficher : le conflit l'emporte sur l'écart, qui l'emporte sur l'état. */
export type Mark = Live | 'drift' | 'conflict';

export const markOf = (insight: Insight | undefined): Mark =>
  insight?.conflicts.length ? 'conflict' : insight?.drift ? 'drift' : (insight?.live ?? null);

/** Résumé en texte (info-bulle de la vue Semaine) : état, puis le détail. */
export function insightNote(insight: Insight | undefined, item: Item, hass: Hass, t: Translate): string {
  const mark = markOf(insight);
  if (!insight || !mark) return '';
  const head = { running: t('liveRunning'), blocked: t('liveBlocked'), waiting: t('liveWaiting'), drift: t('drift'), conflict: t('conflict') }[mark];
  const detail = insight.conflicts.length
    ? [`${t('conflictWith')} ${insight.conflicts.map((i) => i.name).join(', ')}`]
    : insight.drift
      ? [`${t('deviceIs')} ${driftText(hass, insight.drift, t, targetsOf(item.schedule.timeslots).length > 1)}`]
      : insight.blocking.map((c) => conditionText(hass, c, t));
  return [head, ...detail].join('\n');
}

/** Valeur telle que Home Assistant l'affiche (« Détecté », « 17,9 °C »), sinon brute. */
function shownValue(hass: Hass, entityId: string, value: unknown, attribute?: string | null): string {
  const state = hass.states[entityId];
  try {
    if (state && attribute && hass.formatEntityAttributeValue) return hass.formatEntityAttributeValue(state, attribute, value);
    if (state && !attribute && hass.formatEntityState) return hass.formatEntityState(state, String(value));
  } catch {
    // formatage indisponible : valeur brute
  }
  return String(value);
}

/** « Activation ventilation : on (attendu : est off) » */
export function conditionText(hass: Hass, condition: Condition, t: Translate): string {
  const attribute = usesAttribute(condition) ? condition.attribute : null;
  const name = friendly(hass, condition.entity_id) + (attribute ? ` (${attribute})` : '');
  const actual = conditionValue(hass, condition);
  const show = (v: unknown) => shownValue(hass, condition.entity_id, v, attribute);
  return `${name} : ${actual === undefined ? '?' : show(actual)} (${t('expected')} ${t(condition.match_type)} ${show(condition.value)})`;
}

/** « Ventilation LV2 », ou « Mode PAC : Ventilation LV2 » si le planning pilote plusieurs appareils. */
export function driftText(hass: Hass, drift: { entity_id: string; actual: unknown }, t: Translate, withName: boolean): string {
  const raw = valueLabel(drift.actual, t);
  const label = raw !== String(drift.actual) ? raw : shownValue(hass, drift.entity_id, drift.actual);
  return withName ? `${friendly(hass, drift.entity_id)} : ${label}` : label;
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
  // Plage bloquée par ses conditions : son action n'est pas appliquée, il ne faut pas laisser croire le contraire.
  const blocked = !!current && slotConditionsMet(hass, current) === false;
  const waiting = blocked && slotPending(hass, current!);
  const label = current ? actionLabel(current.actions[0], t) : '';
  if (current) parts.push(`${label} (${(waiting ? t('pendingSensor') : blocked ? t('notApplied') : t('now')).toLowerCase()})`);
  const upcoming = item.nextSlot === null ? undefined : item.schedule.timeslots[item.nextSlot];
  if (item.next && upcoming) {
    const verb = actionLabel(upcoming.actions[0], t);
    const at = when(hass, item.next, language);
    // Même action ensuite : « Éco jusqu'à dim. 00:00 » plutôt que « Éco (en cours) · puis Éco ».
    if (current && verb === label) return blocked ? `${parts[0]} ${t('until')} ${at}` : `${verb} ${t('until')} ${at}`;
    parts.push(`${current ? `${t('then')} ` : ''}${verb} · ${at}`);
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
