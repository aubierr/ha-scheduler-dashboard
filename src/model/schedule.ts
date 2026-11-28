import type { Action, Condition, Draft, Schedule, Slot } from '../types';
import { DAY, SunTimes, dayKey, expandDays, formatFixed, isoDate, parseTime, resolveStop, resolveTime } from './time';

export interface Range {
  index: number;
  start: number;
  /** null pour un déclenchement ponctuel (sans heure de fin). */
  stop: number | null;
}

export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

export function ranges(slots: Slot[], sun: SunTimes): Range[] {
  return slots
    .map((s, index) => ({
      index,
      start: resolveTime(s.start, sun),
      stop: s.stop ? resolveStop(s.stop, sun) : null,
    }))
    .sort((a, b) => a.start - b.start);
}

export function sortSlots(slots: Slot[], sun: SunTimes): Slot[] {
  return ranges(slots, sun).map((r) => slots[r.index]);
}

export function currentSlot(slots: Slot[], sun: SunTimes, minute: number): Slot | null {
  const hit = ranges(slots, sun).find((r) => r.stop !== null && r.start <= minute && minute < r.stop);
  return hit ? slots[hit.index] : null;
}

export function runsOn(s: Pick<Schedule, 'weekdays' | 'start_date' | 'end_date'>, date: Date): boolean {
  const iso = isoDate(date);
  if (s.start_date && iso < s.start_date) return false;
  if (s.end_date && iso > s.end_date) return false;
  return expandDays(s.weekdays).includes(dayKey(date));
}

export function gaps(slots: Slot[], sun: SunTimes): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let cursor = 0;
  for (const r of ranges(slots, sun)) {
    if (r.stop === null) continue;
    if (r.start > cursor) out.push([cursor, r.start]);
    cursor = Math.max(cursor, r.stop);
  }
  if (cursor < DAY) out.push([cursor, DAY]);
  return out;
}

export const snap = (minutes: number, step: number) => Math.round(minutes / step) * step;

/**
 * Déplace une borne. Une plage voisine collée à cette borne suit le mouvement.
 * Les bornes liées au soleil ne sont pas déplaçables.
 */
export function moveEdge(
  slots: Slot[],
  sun: SunTimes,
  index: number,
  edge: 'start' | 'stop',
  minute: number,
  step: number,
): Slot[] {
  const all = ranges(slots, sun);
  const pos = all.findIndex((r) => r.index === index);
  const self = all[pos];
  const value = slots[index][edge];
  if (!value || parseTime(value).type === 'sun') return slots;

  const neighbour = edge === 'start' ? all[pos - 1] : all[pos + 1];
  const current = edge === 'start' ? self.start : self.stop!;
  const touching =
    !!neighbour && neighbour.stop !== null && (edge === 'start' ? neighbour.stop : neighbour.start) === current;
  const otherEdge = edge === 'start' ? 'stop' : 'start';
  const linkedValue = touching ? slots[neighbour.index][otherEdge] : null;
  const linked = !!linkedValue && parseTime(linkedValue).type === 'fixed';
  if (touching && !linked) return slots;

  let min: number;
  let max: number;
  if (edge === 'start') {
    min = !neighbour ? 0 : linked ? neighbour.start + step : (neighbour.stop ?? neighbour.start + step);
    max = self.stop !== null ? self.stop - step : all[pos + 1] ? all[pos + 1].start - step : DAY - step;
  } else {
    min = self.start + step;
    max = !neighbour ? DAY : linked ? (neighbour.stop ?? DAY) - step : neighbour.start;
  }
  if (min > max) return slots;

  const next = clone(slots);
  const target = formatFixed(Math.min(max, Math.max(min, snap(minute, step))));
  next[index][edge] = target;
  if (linked) next[neighbour.index][otherEdge] = target;
  return next;
}

/** Ajoute une plage dans le vide qui contient `minute`. Renvoie null si l'endroit est occupé. */
export function addRange(
  slots: Slot[],
  sun: SunTimes,
  minute: number,
  actions: Action[],
  length = 120,
  step = 15,
): { slots: Slot[]; added: Slot } | null {
  const gap = gaps(slots, sun).find(([a, b]) => minute >= a && minute < b);
  if (!gap) return null;
  const start = Math.max(gap[0], Math.min(snap(minute - length / 2, step), gap[1] - length));
  const stop = Math.min(gap[1], start + length);
  const added: Slot = { ...inheritedOptions(slots), start: formatFixed(start), stop: formatFixed(stop), actions: clone(actions) };
  return { slots: sortSlots([...slots, added], sun), added };
}

export function splitSlot(slots: Slot[], sun: SunTimes, index: number, step = 15): Slot[] {
  const slot = slots[index];
  if (!slot.stop) return slots;
  const start = resolveTime(slot.start, sun);
  const stop = resolveStop(slot.stop, sun);
  const middle = snap((start + stop) / 2, step);
  if (middle <= start || middle >= stop) return slots;
  const second = { ...clone(slot), start: formatFixed(middle) };
  const first = { ...clone(slot), stop: formatFixed(middle) };
  return [...slots.slice(0, index), first, second, ...slots.slice(index + 1)];
}

export function fillGaps(slots: Slot[], sun: SunTimes, actions: Action[]): Slot[] {
  const added = gaps(slots, sun).map(([a, b]) => ({
    ...inheritedOptions(slots),
    start: formatFixed(a),
    stop: formatFixed(b),
    actions: clone(actions),
  }));
  return sortSlots([...slots, ...added], sun);
}

/** Conditions communes à toutes les plages, ou null si elles diffèrent. */
export function sharedConditions(
  slots: Slot[],
): { conditions: Condition[]; condition_type: 'and' | 'or'; track_conditions: boolean } | null {
  const key = (s: Slot) =>
    JSON.stringify([
      (s.conditions ?? []).map((c) => [c.entity_id, c.attribute ?? null, c.value, c.match_type]),
      s.conditions?.length ? (s.condition_type ?? 'and') : null,
      !!s.track_conditions,
    ]);
  if (slots.some((s) => key(s) !== key(slots[0]))) return null;
  return {
    conditions: clone(slots[0]?.conditions ?? []),
    condition_type: slots[0]?.condition_type ?? 'and',
    track_conditions: !!slots[0]?.track_conditions,
  };
}

function inheritedOptions(slots: Slot[]): Partial<Slot> {
  const shared = slots.length ? sharedConditions(slots) : null;
  return shared?.conditions.length ? shared : {};
}

export type DraftError = 'noSlot' | 'noDay' | 'noAction' | 'badRange' | 'overlap' | 'badDates' | 'badCondition';

export function validate(draft: Draft, sun: SunTimes): DraftError | null {
  if (!draft.slots.length) return 'noSlot';
  if (!draft.weekdays.length) return 'noDay';
  if (draft.slots.some((s) => !s.actions.length || s.actions.some((a) => !a.service))) return 'noAction';
  if (draft.slots.some((s) => s.conditions?.some((c) => !c.entity_id || c.value === ''))) return 'badCondition';
  const list = ranges(draft.slots, sun);
  if (list.some((r) => r.stop !== null && r.stop <= r.start)) return 'badRange';
  for (let i = 1; i < list.length; i++) {
    const prev = list[i - 1];
    if (list[i].start === prev.start || (prev.stop !== null && list[i].start < prev.stop)) return 'overlap';
  }
  if (draft.start_date && draft.end_date && draft.start_date > draft.end_date) return 'badDates';
  return null;
}

/** Retire les valeurs null/vides que le schéma du composant refuse. */
export function serializeSlot(slot: Slot): Slot {
  const out: Slot = {
    start: slot.start,
    actions: slot.actions.map((a) => ({
      service: a.service,
      ...(a.entity_id ? { entity_id: a.entity_id } : {}),
      ...(a.service_data && Object.keys(a.service_data).length ? { service_data: clone(a.service_data) } : {}),
    })),
  };
  if (slot.stop) out.stop = slot.stop;
  if (slot.conditions?.length) {
    out.conditions = slot.conditions.map((c) => ({
      entity_id: c.entity_id,
      value: c.value,
      match_type: c.match_type,
      ...(c.attribute ? { attribute: c.attribute } : {}),
    }));
    out.condition_type = slot.condition_type ?? 'and';
    out.track_conditions = !!slot.track_conditions;
  }
  return out;
}

export function addPayload(draft: Draft): Record<string, unknown> {
  const name = draft.name.trim();
  return {
    weekdays: [...draft.weekdays],
    start_date: draft.start_date || null,
    end_date: draft.end_date || null,
    timeslots: draft.slots.map(serializeSlot),
    repeat_type: draft.repeat_type,
    ...(name ? { name } : {}),
    ...(draft.tags.length ? { tags: [...draft.tags] } : {}),
  };
}

/**
 * `scheduler.edit` remet les dates à null si elles sont absentes : on les envoie toujours.
 * `name` n'est envoyé que s'il change (null fait planter le composant).
 */
export function editPayload(original: Schedule, draft: Draft): Record<string, unknown> {
  const { name: _name, tags: _tags, ...rest } = addPayload(draft);
  const name = draft.name.trim();
  return {
    entity_id: original.entity_id,
    ...rest,
    tags: [...draft.tags],
    ...(name && name !== (original.name ?? '') ? { name } : {}),
  };
}

export function toDraft(s: Schedule): Draft {
  return clone({
    name: s.name ?? '',
    weekdays: s.weekdays,
    start_date: s.start_date,
    end_date: s.end_date,
    slots: s.timeslots,
    repeat_type: s.repeat_type,
    tags: s.tags ?? [],
  });
}

/** Les jours, la période et les plages d'un planning (enregistré ou en cours d'édition). */
export type Timing = Pick<Schedule, 'weekdays' | 'start_date' | 'end_date' | 'timeslots'>;

/**
 * Deux plannings commandent-ils le même appareil au même moment, sans condition pour les départager ?
 * Des jours différents (semaine / week-end) ou une plage à conditions (une dérogation voulue) ne comptent pas.
 */
export function clashes(a: Timing, b: Timing, entityId: string, sun: SunTimes): boolean {
  const days = expandDays(b.weekdays);
  if (!expandDays(a.weekdays).some((d) => days.includes(d))) return false;
  if ((a.end_date && b.start_date && a.end_date < b.start_date) || (b.end_date && a.start_date && b.end_date < a.start_date)) return false;
  const spans = (s: Timing) =>
    ranges(s.timeslots, sun)
      .filter((r) => {
        const slot = s.timeslots[r.index];
        return !slot.conditions?.length && slot.actions.some((x) => x.entity_id === entityId);
      })
      // Un déclenchement ponctuel occupe sa minute.
      .map((r) => [r.start, r.stop ?? r.start + 1] as const);
  const other = spans(b);
  return spans(a).some(([s1, e1]) => other.some(([s2, e2]) => s1 < e2 && s2 < e1));
}
