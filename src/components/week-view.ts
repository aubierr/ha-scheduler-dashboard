import { mdiChevronLeft, mdiChevronRight } from '@mdi/js';
import { css, html, nothing } from 'lit';
import type { Translate } from '../i18n';
import { ranges } from '../model/schedule';
import { SunTimes, clock, isoDate, parseTime } from '../model/time';
import { DayPiece, planWeek, weekDates } from '../model/week';
import type { Schedule, Slot } from '../types';
import { actionLabel, domainStyle, icon, isPassive, toneStyle } from '../view';
import type { Mark } from './items';
import { percent } from './day-bar';

export interface WeekItem {
  schedule: Schedule;
  name: string;
  domain: string;
  enabled: boolean;
  /** pièce ou tag, pour regrouper les lignes */
  group?: string;
  /** état du planning maintenant, et son explication au survol */
  live?: Mark;
  note?: string;
}

export interface WeekOptions {
  items: WeekItem[];
  sun: SunTimes;
  /** Date et heure vues par Home Assistant. */
  now: Date;
  language: string;
  t: Translate;
  offset: number;
  /** 0 (lundi) à 6, ou null pour toute la semaine. */
  day: number | null;
  showDisabled: boolean;
  onOffset(offset: number): void;
  onDay(day: number | null): void;
  onShowDisabled(show: boolean): void;
  onOpen(schedule: Schedule, slot?: number): void;
}

const usesSun = (slot: Slot) => [slot.start, slot.stop].some((v) => !!v && parseTime(v).type === 'sun');

function lane(item: WeekItem & { pieces: DayPiece[] }, o: WeekOptions, isToday = false) {
  const { path, color } = domainStyle(item.domain);
  const slots = item.schedule.timeslots;
  const full = new Map(ranges(slots, o.sun).map((r) => [r.index, r]));
  const live = isToday ? item.live : null;
  return html`<div class="lane ${item.enabled ? '' : 'off'} ${live ?? ''}" title=${live && item.note ? item.note : ''} style="--c:${item.enabled ? color : '#8a94a3'}">
    <button class="lane-name" title=${item.enabled ? [item.name, live ? item.note : ''].filter(Boolean).join('\n') : `${item.name} (${o.t('disabled')})`} @click=${() => o.onOpen(item.schedule)}>
      ${icon(path)}<span>${item.name}</span>
    </button>
    <div class="lane-track">
      ${item.pieces.map((piece) => {
        const r = full.get(piece.index)!;
        const slot = slots[r.index];
        const label = actionLabel(slot.actions[0], o.t);
        const approx = usesSun(slot) ? '≈ ' : '';
        const title = `${item.name} · ${approx}${clock(r.start)}${r.stop === null ? '' : ` – ${clock(r.stop)}`} · ${label}`;
        const classes = isPassive(slot, slots) ? 'passive' : '';
        const open = () => o.onOpen(item.schedule, r.index);
        const tone = item.enabled ? toneStyle(slot) : '';
        if (piece.length === null)
          // Le libellé d'un point tardif passe à gauche pour rester dans la frise.
          return html`<button class="mark ${classes} ${r.start > 1200 ? 'flip' : ''}" style="left:${percent(r.start)};${tone}" title=${title} aria-label=${title} @click=${open}>
            <span>${clock(r.start)} ${label}</span>
          </button>`;
        // Le matin d'une plage commencée la veille : même plage, bord gauche ouvert.
        return html`<button class="block ${classes} ${piece.continued ? 'continued' : ''}" style="left:${percent(piece.start)};width:${percent(piece.length)};${tone}"
          title=${title} aria-label=${title} @click=${open}><span>${label}</span></button>`;
      })}
    </div>
  </div>`;
}

/** Lignes du jour avec un intertitre à chaque changement de pièce. */
function grouped(items: Array<WeekItem & { pieces: DayPiece[] }>, o: WeekOptions, isToday: boolean) {
  let last: string | undefined;
  return items.map((i) => {
    const group = (i.group ?? '').toLocaleLowerCase();
    const head = group !== last ? html`<h3 class="lane-group">${i.group || o.t('noRoom')}</h3>` : nothing;
    last = group;
    return [head, lane(i, o, isToday)];
  });
}

export function weekView(o: WeekOptions) {
  const dates = weekDates(o.now, o.offset);
  const today = isoDate(o.now);
  const minute = o.now.getHours() * 60 + o.now.getMinutes();
  const visible = o.items
    .filter((i) => o.showDisabled || i.enabled)
    .sort((a, b) => {
      const ga = (a.group ?? '').toLocaleLowerCase();
      const gb = (b.group ?? '').toLocaleLowerCase();
      return (ga === gb ? 0 : ga === '' ? 1 : gb === '' ? -1 : ga.localeCompare(gb)) || a.name.localeCompare(b.name);
    });
  const planned = planWeek(visible, dates, o.sun);
  const short = (date: Date) => date.toLocaleDateString(o.language, { day: 'numeric', month: 'short' });
  const shown = planned.map((d, index) => ({ ...d, index })).filter((d) => o.day === null || d.index === o.day);

  return html`
    <div class="week-bar">
      <button class="btn" aria-label=${o.t('previousWeek')} title=${o.t('previousWeek')} @click=${() => o.onOffset(o.offset - 1)}>${icon(mdiChevronLeft)}</button>
      <strong>${short(dates[0])} – ${short(dates[6])} ${dates[6].getFullYear()}</strong>
      <button class="btn" aria-label=${o.t('nextWeek')} title=${o.t('nextWeek')} @click=${() => o.onOffset(o.offset + 1)}>${icon(mdiChevronRight)}</button>
      ${o.offset ? html`<button class="btn" @click=${() => o.onOffset(0)}>${o.t('thisWeek')}</button>` : nothing}
      <label class="week-check"><input type="checkbox" .checked=${o.showDisabled}
        @change=${(e: Event) => o.onShowDisabled((e.target as HTMLInputElement).checked)} /> ${o.t('showDisabled')}</label>
    </div>
    <div class="day-picker">
      <button class=${o.day === null ? 'on' : ''} aria-pressed=${o.day === null} @click=${() => o.onDay(null)}>${o.t('wholeWeek')}</button>
      ${planned.map((d, i) => html`<button class="${o.day === i ? 'on' : ''} ${isoDate(d.date) === today ? 'is-today' : ''}" aria-pressed=${o.day === i}
        @click=${() => o.onDay(i)}>
        <span>${d.date.toLocaleDateString(o.language, { weekday: 'short' })}</span><b>${d.date.getDate()}</b>
      </button>`)}
    </div>
    <div class="week-grid">
      <div class="week-hours" aria-hidden="true"><div>${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => html`<span class=${h % 6 ? 'minor' : ''} style="left:${(h / 24) * 100}%">${h}h</span>`)}</div></div>
      ${shown.map((d) => {
        const isToday = isoDate(d.date) === today;
        return html`<section class="week-day ${isToday ? 'is-today' : ''}" data-date=${isoDate(d.date)}>
          <h2>${d.date.toLocaleDateString(o.language, { weekday: 'long', day: 'numeric', month: 'long' })}
            ${isToday ? html`<span class="chip">${o.t('today')}</span>` : nothing}</h2>
          <div class="lanes">
            ${d.items.length ? grouped(d.items, o, isToday) : html`<p class="muted small">${o.t('emptyDay')}</p>`}
            ${isToday && d.items.length ? html`<div class="now-layer" aria-hidden="true"><i style="left:${percent(minute)}"></i></div>` : nothing}
          </div>
        </section>`;
      })}
    </div>
    ${shown.some((d) => d.items.some((i) => i.schedule.timeslots.some(usesSun)))
      ? html`<p class="muted small">${o.t('sunApprox')}</p>`
      : nothing}
  `;
}

export const weekStyles = css`
  @container (max-width: 1100px) { .week-grid { --name: 220px; } }
  .week-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 10px; }
  .week-bar strong { min-width: 190px; text-align: center; }
  .week-check { display: flex; align-items: center; gap: 6px; margin-left: auto; font-size: 0.85rem; }
  .day-picker { display: grid; grid-template-columns: 1.6fr repeat(7, 1fr); gap: 5px; margin-bottom: 12px; }
  .day-picker button { display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0; padding: 6px 2px; border-radius: 12px; border: 1px solid var(--sp-line); background: var(--sp-card); font-size: 0.8rem; }
  .day-picker button.is-today { border-color: var(--sp-accent); }
  .day-picker button.on { background: var(--sp-accent); border-color: var(--sp-accent); color: var(--text-primary-color, #fff); }
  .day-picker b { font-size: 1rem; }
  .week-grid { --name: 300px; background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 18px; padding: 6px 14px 10px; }
  .week-hours { margin-left: calc(var(--name) + 10px); padding: 4px 8px 0; }
  .week-hours div { position: relative; height: 18px; font-size: 0.72rem; color: var(--sp-muted); }
  .week-hours span { position: absolute; translate: -50%; }
  .week-day { border-top: 1px solid var(--sp-line); padding: 8px 0; }
  .week-day h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; font-size: 1rem; }
  .week-day h2::first-letter { text-transform: uppercase; }
  .week-day.is-today h2 { color: var(--sp-accent); }
  .week-hours span:last-child { translate: -100%; }
  .lanes { position: relative; display: flex; flex-direction: column; gap: 4px; }
  .lanes p { margin: 0; }
  .lane { display: grid; grid-template-columns: var(--name) minmax(0, 1fr); gap: 10px; align-items: center; }
  .lane-name { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 3px 6px; text-align: left; font-size: 0.9rem; border-radius: 6px; }
  .lane-group { margin: 8px 0 2px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--sp-muted); }
  .lane-group:first-child { margin-top: 0; }
  .lane.running .lane-name { box-shadow: inset 3px 0 0 #3fb25a; }
  .lane.blocked .lane-name { box-shadow: inset 3px 0 0 #e0a100; }
  .lane.waiting .lane-name { box-shadow: inset 3px 0 0 #8a94a3; }
  .lane.drift .lane-name { box-shadow: inset 3px 0 0 #4f9ee8; }
  .lane.conflict .lane-name { box-shadow: inset 3px 0 0 #e74c3c; }
  .lane-name:hover { background: var(--sp-soft); }
  .lane-name svg { width: 16px; height: 16px; color: var(--c); }
  .lane-name span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .lane.off .lane-name span { color: var(--sp-muted); text-decoration: line-through; }
  .lane-track {
    position: relative; height: 30px; margin: 0 8px; border-radius: 7px;
    background: repeating-linear-gradient(90deg, transparent 0 calc(12.5% - 1px), var(--sp-line) calc(12.5% - 1px) 12.5%), var(--sp-soft);
  }
  .block { position: absolute; top: 0; bottom: 0; padding: 0; overflow: hidden; border-radius: 7px; background: var(--c); color: #16181c; font-size: 0.8rem; font-weight: 600; box-shadow: inset 0 0 0 1px var(--sp-card); }
  .block span { display: block; padding: 0 3px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .block.continued { border-top-left-radius: 0; border-bottom-left-radius: 0; }
  .block.passive { background: color-mix(in srgb, var(--c) 28%, var(--sp-card)); color: var(--sp-text); font-weight: 400; }
  .block:hover { filter: brightness(1.08); }
  .block:focus-visible, .mark:focus-visible { z-index: 3; }
  .mark { position: absolute; top: 6px; width: 14px; height: 14px; padding: 0; translate: -50%; border-radius: 50%; background: var(--c); border: 2px solid var(--sp-card); z-index: 1; }
  .mark.passive { background: var(--sp-card); border: 3px solid var(--c); }
  .mark span { position: absolute; left: 15px; top: 50%; translate: 0 -50%; white-space: nowrap; font-size: 0.7rem; color: var(--sp-muted); pointer-events: none; }
  .mark.flip span { left: auto; right: 15px; }
  .now-layer { position: absolute; top: -2px; bottom: -2px; left: calc(var(--name) + 18px); right: 8px; pointer-events: none; z-index: 2; }
  .now-layer i { position: absolute; top: 0; bottom: 0; width: 2px; translate: -50%; background: var(--sp-danger); }
  @container (max-width: 640px) {
    .week-bar strong { flex: 1; min-width: 0; }
    .week-check { margin-left: 0; width: 100%; }
    .day-picker { grid-template-columns: repeat(7, 1fr); }
    .day-picker button:first-child { grid-column: 1 / -1; }
    .week-grid { --name: 0px; padding: 6px 8px 10px; }
    .lane-group { margin-top: 6px; }
    .week-hours { margin-left: 0; }
    .week-hours .minor { display: none; }
    .lane { grid-template-columns: minmax(0, 1fr); gap: 2px; margin-bottom: 4px; }
    .lane-track { height: 30px; }
    .mark { top: 8px; }
    .mark span { display: none; }
    /* Le trait « maintenant » traverse aussi les noms : il est atténué. */
    .now-layer { left: 8px; opacity: 0.55; }
  }
`;
