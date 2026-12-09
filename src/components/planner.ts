import {
  mdiAlertCircle, mdiCalendarClock, mdiCalendarWeek, mdiFormatListBulleted, mdiMagnify, mdiMenu, mdiPlus, mdiRefresh,
} from '@mdi/js';
import { css, html, nothing } from 'lit';
import { Key, Translate, languageOf, translator } from '../i18n';
import { targetsOf } from '../model/actions';
import { ranges, runsOn } from '../model/schedule';
import { SunTimes } from '../model/time';
import { base, controls } from '../styles';
import type { Schedule } from '../types';
import {
  actionLabel, domainLabel, domainStyle, friendly, icon, sunTimes, toneColor, zonedNow,
} from '../view';
import './editor';
import { scheduleTable, tableStyles } from './table';
import { Insight, Item, buildItems, groupOf, insightNote, insights, markOf, toggleItem, when } from './items';
import { liveStyles } from './live';
import { ScheduleSource } from './source';
import { isOutdated } from '../version';
import { weekStyles, weekView } from './week-view';

type View = 'today' | 'week' | 'all';
const VIEWS: readonly View[] = ['today', 'week', 'all'];

export class SchedulerPlanner extends ScheduleSource {
  static properties = {
    narrow: { type: Boolean },
    panel: { attribute: false },
    view: { state: true },
    search: { state: true },
    room: { state: true },
    type: { state: true },
    tag: { state: true },
    sort: { state: true },
    editing: { state: true },
    weekOffset: { state: true },
    weekDay: { state: true },
    showDisabled: { state: true },
    spotlight: { state: true },
    error: { state: true },
    compact: { state: true },
  };

  /** Fourni par Home Assistant au panneau : écran étroit, barre latérale repliée. */
  declare narrow: boolean;
  /** Fourni par Home Assistant au panneau : son titre (réglable dans les options) et la version installée. */
  declare panel?: { title?: string; config?: { version?: string } };
  declare view: View;
  declare search: string;
  declare room: string;
  declare type: string;
  declare tag: string;
  declare sort: 'next' | 'name';
  /** undefined : fermé ; null : nouveau planning */
  declare editing: Schedule | null | undefined;
  declare weekOffset: number;
  /** undefined : choix automatique selon la largeur ; null : toute la semaine */
  declare weekDay: number | null | undefined;
  declare showDisabled: boolean;
  /** filtre de la vue Aujourd'hui choisi depuis les compteurs */
  declare spotlight: '' | 'running' | 'attention';
  private editingSlot = 0;
  declare error: string;
  /** analyse recalculée à chaque rendu, sur tous les plannings */
  private found = new Map<string, Insight>();
  /** largeur de 640 px ou moins : la vue Semaine commence par le jour courant */
  declare compact: boolean;
  private resize = new ResizeObserver(([entry]) => {
    const compact = entry.contentRect.width <= 640;
    if (compact !== this.compact) this.compact = compact;
  });

  protected get editorOpen() {
    return this.editing !== undefined;
  }

  constructor() {
    super();
    this.narrow = false;
    this.view = 'today';
    this.search = this.room = this.type = this.tag = this.error = '';
    this.sort = 'next';
    this.weekOffset = 0;
    this.showDisabled = false;
    this.spotlight = '';
    this.compact = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.resize.disconnect();
  }

  private open(schedule: Schedule | null, slot = 0) {
    this.editingSlot = slot;
    this.editing = schedule;
  }

  /** Requis par Home Assistant pour une carte Lovelace. */
  setConfig(config: { view?: View }) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    // Une vue inconnue (faute de frappe en YAML) est ignorée : la vue Aujourd'hui reste affichée.
    if (config.view && VIEWS.includes(config.view)) this.view = config.view;
  }

  getCardSize() {
    return 12;
  }

  /** Dans une vue en sections, la carte prend toute la largeur. */
  getGridOptions() {
    return { columns: 'full' };
  }

  static getConfigElement() {
    return document.createElement('scheduler-planner-full-editor');
  }

  static getStubConfig() {
    return { view: 'today' };
  }

  private items(): Item[] {
    return buildItems(this.hass!, this.schedules ?? []);
  }

  private when(date: Date, language: string): string {
    return when(this.hass!, date, language);
  }

  private async toggle(item: Item, event: Event) {
    this.error = await toggleItem(this.hass!, item, event);
  }

  private table(items: Item[], sun: SunTimes, t: Translate, language: string, compare: (a: Item, b: Item) => number) {
    return scheduleTable({
      hass: this.hass!, items, insights: this.found, sun, t, language, compare,
      onOpen: (schedule) => this.open(schedule),
      onToggle: (item, event) => this.toggle(item, event),
    });
  }

  private todayView(items: Item[], sun: SunTimes, t: Translate, language: string) {
    const now = zonedNow(this.hass!);
    const found = (i: Item) => this.found.get(i.schedule.schedule_id);
    // Une plage commencée hier soir et encore en cours compte aussi.
    const todays = items.filter((i) => i.enabled && (runsOn(i.schedule, now) || found(i)?.live));
    const running = todays.filter((i) => found(i)?.live === 'running');
    // À vérifier : bloqués par leurs conditions, en écart avec l'appareil ou en conflit.
    const marks = todays.map((i) => markOf(found(i)));
    const count = (m: string) => marks.filter((x) => x === m).length;
    const attention = todays.filter((_, n) => marks[n] === 'blocked' || marks[n] === 'drift' || marks[n] === 'conflict');
    const detail = ([['blocked', 'statBlocked'], ['drift', 'statDrift'], ['conflict', 'statConflict']] as const)
      .filter(([m]) => count(m)).map(([m, key]) => `${t(key)} ${count(m)}`).join(' · ');
    const shown = this.spotlight === 'running' ? running : this.spotlight === 'attention' ? attention : todays;
    const upcoming = items.filter((i) => i.next).sort((a, b) => a.next!.getTime() - b.next!.getTime());
    const first = (i: Item) => ranges(i.schedule.timeslots, sun)[0]?.start ?? 0;
    const stat = (key: 'running' | 'attention', value: number, label: string, extra = '') =>
      html`<button class="stat ${this.spotlight === key ? 'on' : ''} ${key === 'attention' && value ? 'warn' : ''}"
        aria-pressed=${this.spotlight === key} title=${t('statFilter')} @click=${() => (this.spotlight = this.spotlight === key ? '' : key)}>
        <strong>${value}</strong><span>${label}</span>${extra ? html`<small>${extra}</small>` : nothing}
      </button>`;
    return html`
      <div class="stats">
        <div><strong>${items.filter((i) => i.enabled).length}</strong><span>${t('statEnabled')}</span></div>
        ${stat('running', running.length, t('statRunning'))}
        ${stat('attention', attention.length, t('statAttention'), detail)}
        <div><strong>${upcoming[0] ? this.when(upcoming[0].next!, language) : '—'}</strong><span>${t('statNext')}</span></div>
      </div>
      <div class="today">
        <section>
          <h2>${t('runningToday')}${this.spotlight ? html` <button class="chip" @click=${() => (this.spotlight = '')}>${this.spotlight === 'running' ? t('statRunning') : t('statAttention')} ✕</button>` : nothing}</h2>
          ${shown.length
            ? this.table(shown, sun, t, language, (a, b) => first(a) - first(b) || a.name.localeCompare(b.name))
            : html`<p class="empty">${t('emptyToday')}</p>`}
        </section>
        ${upcoming.length
          ? html`<aside>
              <h2>${t('upcoming')}</h2>
              <ol>
                ${upcoming.slice(0, 8).map((i) => {
                  const slot = i.nextSlot === null ? undefined : i.schedule.timeslots[i.nextSlot];
                  const { color } = domainStyle(i.domain);
                  return html`<li style="--c:${toneColor(slot) ?? color}">
                    <button @click=${() => this.open(i.schedule)}>
                      <time>${this.when(i.next!, language)}</time>
                      <span>${i.name}<small class="muted">${actionLabel(slot?.actions[0], t)}</small></span>
                    </button>
                  </li>`;
                })}
              </ol>
            </aside>`
          : nothing}
      </div>
    `;
  }

  private filterSelect(label: string, anyLabel: string, value: string, options: Array<[string, string]>, set: (v: string) => void) {
    if (!options.length) return nothing;
    return html`<select aria-label=${label} @change=${(e: Event) => set((e.target as HTMLSelectElement).value)}>
      <option value="" ?selected=${!value}>${anyLabel}</option>
      ${options.map(([v, text]) => html`<option value=${v} ?selected=${v === value}>${text}</option>`)}
    </select>`;
  }

  /**
   * Filtres en vigueur. Un choix qui n'existe plus (dernier planning de ce tag supprimé…) est ignoré :
   * sinon il viderait la liste sans apparaître dans les menus.
   */
  private filters(items: Item[]) {
    const keep = (value: string, list: string[]) => (list.includes(value) ? value : '');
    return {
      room: keep(this.room, items.flatMap((i) => i.rooms)),
      type: keep(this.type, items.map((i) => i.domain)),
      tag: keep(this.tag, items.flatMap((i) => i.schedule.tags)),
    };
  }

  private filtered(items: Item[]): Item[] {
    const needle = this.search.trim().toLowerCase();
    const { room, type, tag } = this.filters(items);
    return items
      .filter((i) => !room || i.rooms.includes(room))
      .filter((i) => !type || i.domain === type)
      .filter((i) => !tag || i.schedule.tags.includes(tag))
      .filter((i) =>
        !needle ||
        [i.name, ...targetsOf(i.schedule.timeslots).map((e) => friendly(this.hass!, e))].join(' ').toLowerCase().includes(needle),
      );
  }

  private filterBar(items: Item[], t: Translate, extra: unknown = nothing) {
    const unique = (list: string[]) => [...new Set(list)].sort((a, b) => a.localeCompare(b));
    const asOptions = (list: string[]) => unique(list).map((v): [string, string] => [v, v]);
    const { room, type, tag } = this.filters(items);
    return html`<div class="filters">
        <label class="search">${icon(mdiMagnify)}
          <input type="search" placeholder=${t('search')} .value=${this.search} @input=${(e: Event) => (this.search = (e.target as HTMLInputElement).value)} />
        </label>
        ${this.filterSelect(t('room'), t('anyRoom'), room, asOptions(items.flatMap((i) => i.rooms)), (v) => (this.room = v))}
        ${this.filterSelect(t('type'), t('anyType'), type,
          unique(items.map((i) => i.domain)).map((d): [string, string] => [d, domainLabel(d, t)]), (v) => (this.type = v))}
        ${this.filterSelect(t('tag'), t('anyTag'), tag, asOptions(items.flatMap((i) => i.schedule.tags)), (v) => (this.tag = v))}
        ${extra}
      </div>`;
  }

  private allView(items: Item[], sun: SunTimes, t: Translate, language: string) {
    const shown = this.filtered(items);
    const compare = (a: Item, b: Item) =>
      this.sort === 'next'
        ? (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity) || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name);
    const sorter = html`<select aria-label=${t('sort')} @change=${(e: Event) => (this.sort = (e.target as HTMLSelectElement).value as 'next' | 'name')}>
      ${(['next', 'name'] as const).map((s) =>
        html`<option value=${s} ?selected=${s === this.sort}>${t((s === 'next' ? 'sortNext' : 'sortName') as Key)}</option>`)}
    </select>`;
    return html`
      ${this.filterBar(items, t, sorter)}
      ${shown.length
        ? this.table(shown, sun, t, language, compare)
        : html`<p class="empty">${items.length ? t('emptyFiltered') : t('empty')}</p>`}
    `;
  }

  private weekPage(items: Item[], sun: SunTimes, t: Translate, language: string) {
    const now = zonedNow(this.hass!);
    // Sur un écran étroit, on commence par le jour courant plutôt que par les 7 jours.
    const day = this.weekDay !== undefined ? this.weekDay : this.compact ? (now.getDay() + 6) % 7 : null;
    return html`
      ${this.filterBar(items, t)}
      ${weekView({
        items: this.filtered(items).map((i) => {
          const found = this.found.get(i.schedule.schedule_id);
          return { ...i, group: groupOf(i), live: markOf(found), note: insightNote(found, i, this.hass!, t) };
        }), sun, now, language, t, day,
        offset: this.weekOffset, showDisabled: this.showDisabled,
        onOffset: (offset) => (this.weekOffset = offset),
        onDay: (next) => (this.weekDay = next),
        onShowDisabled: (show) => (this.showDisabled = show),
        onOpen: (schedule, slot) => this.open(schedule, slot),
      })}
    `;
  }

  render() {
    if (!this.hass) return nothing;
    const language = languageOf(this.hass);
    const t = translator(language);
    const sun = sunTimes(this.hass);
    const items = this.schedules ? this.items() : [];
    this.found = insights(this.hass, items, sun);
    const tab = (view: View, path: string, label: string) =>
      html`<button class=${this.view === view ? 'active' : ''} aria-current=${this.view === view ? 'page' : 'false'} @click=${() => (this.view = view)}>
        ${icon(path)}<span>${label}</span>
      </button>`;
    if (this.editing !== undefined)
      return html`<div class="shell">
        <scheduler-planner-editor page .hass=${this.hass} .schedule=${this.editing} .others=${this.schedules} .initialSlot=${this.editingSlot}
          @editor-close=${() => (this.editing = undefined)}></scheduler-planner-editor>
      </div>`;
    return html`<div class="shell">
      <header>
        ${this.hasAttribute('data-panel') && (this.narrow || this.hass.dockedSidebar === 'always_hidden')
          ? html`<button class="btn menu" aria-label=${t('menu')}
              @click=${() => this.dispatchEvent(new Event('hass-toggle-menu', { bubbles: true, composed: true }))}>${icon(mdiMenu)}</button>`
          : nothing}
        <h1>${this.panel?.title || t('title')}</h1>
        <nav>${tab('today', mdiCalendarClock, t('today'))}${tab('week', mdiCalendarWeek, t('week'))}${tab('all', mdiFormatListBulleted, t('all'))}</nav>
        <button class="btn primary new" aria-label=${t('new')} ?disabled=${!this.schedules} @click=${() => this.open(null)}>${icon(mdiPlus)}<span>${t('new')}</span></button>
      </header>
      <main>
        ${isOutdated(this.panel?.config?.version)
          ? html`<p class="update" role="alert">${t('outdated')}
              <button class="btn primary" @click=${() => location.reload()}>${icon(mdiRefresh)} ${t('reload')}</button></p>`
          : nothing}
        ${this.error ? html`<p class="alert" role="alert">${icon(mdiAlertCircle)} ${this.error}</p>` : nothing}
        ${this.failed
          ? html`<p class="alert" role="alert">${icon(mdiAlertCircle)} ${t('loadError')}</p>
              <button class="btn" @click=${() => this.retry()}>${t('retry')}</button>`
          : !this.schedules
            ? html`<p class="empty">${t('loading')}</p>`
            : this.view === 'today'
              ? this.todayView(items, sun, t, language)
              : this.view === 'week'
                ? this.weekPage(items, sun, t, language)
                : this.allView(items, sun, t, language)}
      </main>
    </div>`;
  }

  static styles = [
    base,
    controls,
    weekStyles,
    tableStyles,
    liveStyles,
    css`
      :host { display: block; background: var(--sp-bg); min-height: 100%; container-type: inline-size; }
      .update { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin: 0 0 14px; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--sp-accent) 14%, var(--sp-card)); }
      .update .btn { margin-left: auto; }
      /* En panneau latéral, l'élément gère lui-même le défilement et les marges de sécurité du téléphone. */
      /* La marge reste fixe et seul .shell défile : les en-têtes collants (tableau, éditeur) s'arrêtent sous la barre d'état. */
      :host([data-panel]) {
        box-sizing: border-box; height: 100vh; height: 100dvh; display: flex; flex-direction: column; overflow: hidden;
        padding: var(--safe-area-inset-top, 0px) var(--safe-area-content-inset-right, var(--safe-area-inset-right, 0px))
          var(--safe-area-inset-bottom, 0px) var(--safe-area-content-inset-left, var(--safe-area-inset-left, 0px));
      }
      :host([data-panel]) .shell { flex: 1; min-height: 0; width: 100%; box-sizing: border-box; overflow-y: auto; }
      .shell { --sp-shell-pad: 16px; max-width: none; margin: 0 auto; padding: var(--sp-shell-pad); }
      .menu { padding: 8px 10px; }
      header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
      h1 { margin: 0; font-size: 1.6rem; font-weight: 600; margin-right: auto; }
      h2 { margin: 0 0 10px; font-size: 1rem; font-weight: 600; }
      nav { display: flex; gap: 4px; padding: 4px; background: var(--sp-soft); border-radius: 14px; }
      nav button { display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 10px; color: var(--sp-muted); }
      nav button.active { background: var(--sp-card); color: var(--sp-text); box-shadow: 0 1px 4px #0002; font-weight: 500; }
      .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
      .stats .stat { display: flex; flex-direction: column; justify-content: flex-start; align-items: flex-start; text-align: left; font: inherit; color: inherit; cursor: pointer; }
      .stats .stat:hover { border-color: var(--sp-muted); }
      .stats .stat.on { border-color: var(--primary-color, #2d9cf0); box-shadow: inset 0 0 0 1px var(--primary-color, #2d9cf0); }
      .stats .stat.warn strong { color: color-mix(in srgb, #a86400 75%, var(--sp-text)); }
      .stats small { display: block; margin-top: 2px; font-size: 0.78rem; color: var(--sp-muted); }
      h2 .chip { margin-left: 8px; padding: 2px 10px; border-radius: 99px; font-size: 0.78rem; font-weight: 500; background: var(--sp-soft); color: var(--sp-text); }
      .stats div, .stats .stat { background: var(--sp-card); border-radius: 16px; padding: 14px 16px; border: 1px solid var(--sp-line); }
      .stats strong { display: block; font-size: 1.6rem; font-weight: 600; font-variant-numeric: tabular-nums; }
      .stats span { color: var(--sp-text); opacity: 0.72; font-size: 0.9rem; }
      .today { display: grid; gap: 20px; }
      .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); align-items: start; }
      .tile {
        position: relative; display: grid; grid-template-columns: auto 1fr auto; gap: 10px 12px; align-items: center;
        background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 18px; padding: 14px;
      }
      .tile:hover { border-color: color-mix(in srgb, var(--c) 55%, var(--sp-line)); }
      .tile.off { --c: #8a94a3 !important; }
      .tile.off .info { opacity: 0.65; }
      .open { position: absolute; inset: 0; border-radius: inherit; }
      .badge { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 13px; color: var(--c); background: color-mix(in srgb, var(--c) 16%, transparent); }
      .badge svg { width: 24px; height: 24px; }
      .info { min-width: 0; }
      .info h3 { margin: 0; font-size: 1rem; font-weight: 600; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .info p { margin: 2px 0 0; }
      .wide { grid-column: 1 / -1; }
      .chips { display: flex; flex-wrap: wrap; gap: 5px; }
      aside ol { list-style: none; margin: 0; padding: 6px; background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 18px; }
      aside li button { display: flex; gap: 12px; width: 100%; text-align: left; padding: 9px 10px; border-radius: 12px; }
      aside li button:hover { background: var(--sp-soft); }
      aside time { min-width: 76px; font-weight: 600; font-variant-numeric: tabular-nums; border-left: 3px solid var(--c); padding-left: 8px; }
      aside span { display: flex; flex-direction: column; min-width: 0; }
      .filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
      .search { flex: 1 1 220px; position: relative; display: flex; align-items: center; }
      .search svg { position: absolute; left: 11px; color: var(--sp-muted); }
      .search input { width: 100%; padding-left: 38px; }
      .empty { text-align: center; color: var(--sp-muted); padding: 32px 12px; }
      .alert { display: flex; gap: 8px; align-items: center; color: var(--sp-danger); }
      @container (min-width: 1200px) {
        .today { grid-template-columns: minmax(0, 1fr) 340px; align-items: start; }
      }
      @container (max-width: 640px) {
        .shell { --sp-shell-pad: 12px; }
        nav { order: 3; width: 100%; }
        nav button { flex: 1; justify-content: center; gap: 4px; padding: 8px 4px; font-size: 0.85rem; }
        nav button svg { display: none; }
        .new span { display: none; }
        .stats { grid-template-columns: repeat(2, 1fr); }
        .stats strong { font-size: 1.2rem; }
        .stats div, .stats .stat { padding: 10px; }
        .filters select { flex: 1 1 140px; }
      }
    `,
  ];
}

// Le script peut être chargé deux fois (ancienne ressource restée en place) : on ne redéfinit rien.
if (!customElements.get('scheduler-planner')) customElements.define('scheduler-planner', SchedulerPlanner);

/** Même interface, affichée comme panneau de la barre latérale. */
class SchedulerPlannerPanel extends SchedulerPlanner {
  connectedCallback() {
    this.setAttribute('data-panel', '');
    super.connectedCallback();
  }
}

if (!customElements.get('scheduler-planner-panel')) customElements.define('scheduler-planner-panel', SchedulerPlannerPanel);
