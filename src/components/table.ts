import { css, html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import type { Translate } from '../i18n';
import { runsOn } from '../model/schedule';
import { SunTimes } from '../model/time';
import type { Hass, Schedule } from '../types';
import { domainStyle, icon, toneColor, zonedNow } from '../view';
import { dayBar } from './day-bar';
import { Insight, Item, daysLabel, markOf, groupOf, runningSlot, statusText } from './items';
import { liveInfo } from './live';

export interface TableOptions {
  hass: Hass;
  items: Item[];
  /** analyse de tous les plannings (voir insights) */
  insights: Map<string, Insight>;
  sun: SunTimes;
  t: Translate;
  language: string;
  /** ordre des plannings à l'intérieur d'une pièce */
  compare(a: Item, b: Item): number;
  onOpen(schedule: Schedule): void;
  onToggle(item: Item, event: Event): void;
}

/**
 * Plannings regroupés par pièce, ou à défaut par premier tag (« Salon » et « #salon » vont ensemble).
 * Groupes par ordre alphabétique, plannings sans pièce ni tag à la fin.
 */
export function groupByRoom(items: Item[], compare: (a: Item, b: Item) => number): Array<[string, Item[]]> {
  const groups = new Map<string, { label: string; items: Item[] }>();
  for (const item of items) {
    const label = groupOf(item);
    const key = label.toLocaleLowerCase();
    const group = groups.get(key);
    if (!group) groups.set(key, { label, items: [item] });
    else {
      group.items.push(item);
      // Le nom de la pièce l'emporte sur l'écriture du tag.
      if (item.rooms[0]) group.label = item.rooms[0];
    }
  }
  return [...groups.values()]
    .sort((a, b) => (a.label === '' ? 1 : b.label === '' ? -1 : a.label.localeCompare(b.label)))
    .map(({ label, items: list }): [string, Item[]] => [label, list.sort(compare)]);
}

function row(item: Item, o: TableOptions) {
  const { path, color } = domainStyle(item.domain);
  const now = zonedNow(o.hass);
  const current = runningSlot(o.hass, item, o.sun);
  const main = item.enabled ? color : '#8a94a3';
  const badge = item.enabled ? (toneColor(current ?? undefined) ?? color) : main;
  const minute = runsOn(item.schedule, now) || current ? now.getHours() * 60 + now.getMinutes() : null;
  const insight = o.insights.get(item.schedule.schedule_id);
  const mark = markOf(insight) ?? '';
  return html`<div class="trow ${item.enabled ? '' : 'off'} ${mark}" style="--c:${main};--b:${badge}">
    <button class="open" aria-label="${o.t('edit')} ${item.name}" @click=${() => o.onOpen(item.schedule)}></button>
    <div class="tname">
      <span class="tbadge">${icon(path)}</span>
      <span class="ttext">
        <strong>${item.name}</strong>
        ${item.schedule.tags.length || item.schedule.timeslots.some((s) => s.conditions?.length)
          ? html`<small class="muted">
              ${item.schedule.timeslots.some((s) => s.conditions?.length) ? html`<span>${o.t('conditions')}</span>` : nothing}
              ${item.schedule.tags.map((tag) => html`<span>#${tag}</span>`)}
            </small>`
          : nothing}
      </span>
    </div>
    <span class="tdays">${daysLabel(item.schedule.weekdays, o.t, o.language)}</span>
    <span class="tstatus">${liveInfo(insight, item, o.hass, o.t)}<span>${statusText(o.hass, item, o.sun, o.t, o.language)}</span></span>
    <div class="tbar">${dayBar(item.schedule.timeslots, o.sun, minute, main, o.t, item.enabled, true)}</div>
    <label class="switch">
      <input type="checkbox" role="switch" .checked=${live(item.enabled)} aria-label=${item.name} @change=${(e: Event) => o.onToggle(item, e)} />
      <span></span>
    </label>
  </div>`;
}

export function scheduleTable(o: TableOptions) {
  const hours = [0, 3, 6, 9, 12, 15, 18, 21, 24];
  return html`<div class="table">
    <div class="thead" aria-hidden="true">
      <span>${o.t('name')}</span><span>${o.t('days')}</span><span>${o.t('state')}</span>
      <div class="tscale">${hours.map((h) => html`<span class=${h % 6 ? 'minor' : ''} style="left:${(h / 24) * 100}%">${h}h</span>`)}</div>
      <span></span>
    </div>
    ${repeat(groupByRoom(o.items, o.compare), ([room]) => room, ([room, items]) => html`<section class="tgroup">
      <h3>${room || o.t('noRoom')} <span class="muted">${items.length}</span></h3>
      ${repeat(items, (i) => i.schedule.schedule_id, (i) => row(i, o))}
    </section>`)}
  </div>`;
}

export const tableStyles = css`
  .tgroup h3 { display: flex; align-items: center; gap: 6px; }
  .table {
    --cols: minmax(220px, 1.4fr) 120px minmax(170px, 1fr) minmax(260px, 2.2fr) 48px;
    background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 18px; padding: 4px 0 8px;
  }
  .thead, .trow { display: grid; grid-template-columns: var(--cols); gap: 16px; align-items: center; padding: 0 16px; }
  .thead { position: sticky; top: 0; z-index: 2; height: 36px; font-size: 0.78rem; color: var(--sp-muted); background: var(--sp-card); border-bottom: 1px solid var(--sp-line); border-radius: 18px 18px 0 0; }
  .tscale { position: relative; height: 100%; }
  .tscale span { position: absolute; top: 50%; translate: -50% -50%; }
  .tscale span:first-child { translate: 0 -50%; }
  .tscale span:last-child { translate: -100% -50%; }
  .tgroup h3 { margin: 0; padding: 14px 16px 6px; font-size: 0.85rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--sp-muted); }
  .tgroup h3 .muted { font-weight: 400; margin-left: 4px; }
  .trow { position: relative; min-height: 52px; padding-top: 6px; padding-bottom: 6px; }
  .trow:hover { background: var(--sp-soft); }
  .trow + .trow::before { content: ''; position: absolute; top: 0; left: 16px; right: 16px; border-top: 1px solid var(--sp-line); }
  .trow:hover::before, .trow:hover + .trow::before { display: none; }
  .trow .open { position: absolute; inset: 0; width: 100%; border-radius: 0; }
  .trow .switch { justify-self: end; }
  .tname { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .tbadge { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 50%; color: var(--b); background: color-mix(in srgb, var(--b) 18%, transparent); }
  .ttext { display: flex; flex-direction: column; min-width: 0; }
  .ttext strong { font-weight: 500; line-height: 1.25; overflow-wrap: anywhere; }
  .ttext small { display: flex; flex-wrap: wrap; gap: 0 8px; font-size: 0.75rem; }
  .tdays, .tstatus { font-size: 0.85rem; }
  .tstatus { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; }
  /* Plannings en marche : liseré vert ; conditions non remplies : liseré orange. */
  .trow.running { box-shadow: inset 4px 0 0 #3fb25a; background: color-mix(in srgb, #3fb25a 6%, transparent); }
  .trow.blocked { box-shadow: inset 4px 0 0 #e0a100; }
  .trow.waiting { box-shadow: inset 4px 0 0 #8a94a3; }
  .trow.drift { box-shadow: inset 4px 0 0 #4f9ee8; }
  .trow.conflict { box-shadow: inset 4px 0 0 #e74c3c; }
  .tdays { color: var(--sp-muted); }
  .tbar .bar { height: 24px; margin: 0; border-radius: 6px; }
  .tbar .bar .seg span { display: block; font-style: normal; text-align: center; padding: 0 5px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 0.72rem; font-weight: 600; line-height: 24px; color: #16181c; }
  .tbar .bar .passive span { color: var(--sp-text); font-weight: 400; }
  .tbar .bar b { top: -3px; bottom: -3px; }
  .tbar .bar .seg { border-radius: 4px; }
  .tbar .bar .dot { width: 12px; height: 12px; top: 6px; }
  .trow.off .tname, .trow.off .tstatus { opacity: 0.6; }
  @container (max-width: 1100px) {
    .table { --cols: minmax(200px, 1.3fr) minmax(160px, 1fr) minmax(220px, 1.8fr) 48px; }
    .tdays, .thead > span:nth-child(2) { display: none; }
  }
  @container (max-width: 760px) {
    .thead { display: none; }
    .trow { grid-template-columns: minmax(0, 1fr) auto; gap: 6px 10px; padding-top: 10px; padding-bottom: 10px; }
    .tname { grid-column: 1; grid-row: 1; }
    .trow .switch { grid-column: 2; grid-row: 1; }
    .tstatus, .tbar { grid-column: 1 / -1; }
    .tstatus { padding-left: 44px; color: var(--sp-muted); }
    .tbar .bar { height: 12px; }
    .tbar .bar .seg span { display: none; }
  }
`;
