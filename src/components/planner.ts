import { mdiAlertCircle, mdiCalendarClock, mdiCalendarWeek, mdiFormatListBulleted, mdiMagnify, mdiMenu, mdiPlus } from '@mdi/js';
import { LitElement, css, html, nothing } from 'lit';
import { fetchSchedules, setEnabled, subscribeSchedules } from '../api';
import { Key, Translate, languageOf, translator } from '../i18n';
import { targetsOf } from '../model/actions';
import { currentSlot, ranges, runsOn } from '../model/schedule';
import { SunTimes, clock } from '../model/time';
import { base } from '../styles';
import type { Hass, Schedule } from '../types';
import {
  actionLabel, domainLabel, domainStyle, friendly, icon, roomOf, scheduleDomain, scheduleName, sunTimes, toneColor, zonedMinutes, zonedNow,
} from '../view';
import { dayBar } from './day-bar';
import './editor';
import { weekStyles, weekView } from './week-view';

type View = 'today' | 'week' | 'all';

interface Item {
  schedule: Schedule;
  name: string;
  domain: string;
  rooms: string[];
  enabled: boolean;
  state: string;
  next: Date | null;
  nextSlot: number | null;
}

export class SchedulerPlanner extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    schedules: { state: true },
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
    failed: { state: true },
    error: { state: true },
  };

  declare hass?: Hass;
  /** Fourni par Home Assistant au panneau : écran étroit, barre latérale repliée. */
  declare narrow: boolean;
  declare schedules: Schedule[] | null;
  declare view: View;
  declare search: string;
  declare room: string;
  declare type: string;
  declare tag: string;
  declare sort: 'next' | 'name';
  /** undefined : fermé ; null : nouveau planning */
  declare editing: Schedule | null | undefined;
  declare failed: boolean;
  declare weekOffset: number;
  /** undefined : choix automatique selon la largeur ; null : toute la semaine */
  declare weekDay: number | null | undefined;
  declare showDisabled: boolean;
  private editingSlot = 0;
  declare error: string;

  private unsubscribe?: Promise<() => unknown>;
  private timer?: number;
  private request = 0;

  constructor() {
    super();
    this.narrow = false;
    this.schedules = null;
    this.view = 'today';
    this.search = this.room = this.type = this.tag = this.error = '';
    this.sort = 'next';
    this.failed = false;
    this.weekOffset = 0;
    this.showDisabled = false;
  }

  private open(schedule: Schedule | null, slot = 0) {
    this.editingSlot = slot;
    this.editing = schedule;
  }

  /** Requis par Home Assistant pour une carte Lovelace. */
  setConfig(config: { view?: View }) {
    if (config.view) this.view = config.view;
  }

  getCardSize() {
    return 12;
  }

  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => this.requestUpdate(), 30_000);
    if (this.hass) this.connect();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.unsubscribe?.then((stop) => stop()).catch(() => {});
    this.unsubscribe = undefined;
  }

  protected updated() {
    if (this.hass && !this.unsubscribe && this.isConnected) this.connect();
  }

  private connect() {
    if (this.unsubscribe || !this.hass) return;
    this.unsubscribe = subscribeSchedules(this.hass, () => this.load());
    this.unsubscribe.catch(() => (this.failed = true));
    this.load();
  }

  private async load() {
    const request = ++this.request;
    try {
      const schedules = await fetchSchedules(this.hass!);
      if (request !== this.request) return;
      this.schedules = schedules;
      this.failed = false;
    } catch {
      if (request === this.request) this.failed = true;
    }
  }

  private items(): Item[] {
    const hass = this.hass!;
    return (this.schedules ?? []).map((schedule) => {
      const state = hass.states[schedule.entity_id];
      const next = state?.attributes.next_trigger ? new Date(state.attributes.next_trigger) : null;
      const enabled = state ? state.state !== 'off' : schedule.enabled;
      return {
        schedule,
        name: scheduleName(hass, schedule),
        domain: scheduleDomain(schedule),
        rooms: [...new Set(targetsOf(schedule.timeslots).map((e) => roomOf(hass, e)).filter((r): r is string => !!r))],
        enabled,
        state: state?.state ?? '',
        next: enabled && next && !Number.isNaN(next.getTime()) ? next : null,
        nextSlot: state?.attributes.next_slot ?? null,
      };
    });
  }

  private when(date: Date, language: string): string {
    const hass = this.hass!;
    const time = clock(zonedMinutes(hass, date));
    if (zonedNow(hass, date).toDateString() === zonedNow(hass).toDateString()) return time;
    const day = date.toLocaleDateString(language, { weekday: 'short', timeZone: hass.config?.time_zone });
    return `${day} ${time}`;
  }

  private status(item: Item, sun: SunTimes, t: Translate, language: string): string {
    if (!item.enabled) return t('disabled');
    if (item.state === 'unavailable') return t('unavailable');
    if (item.state === 'completed') return t('completed');
    const now = zonedNow(this.hass!);
    const parts: string[] = [];
    const current = runsOn(item.schedule, now)
      ? currentSlot(item.schedule.timeslots, sun, now.getHours() * 60 + now.getMinutes())
      : null;
    if (current) parts.push(`${actionLabel(current.actions[0], t)} (${t('now').toLowerCase()})`);
    const upcoming = item.nextSlot === null ? undefined : item.schedule.timeslots[item.nextSlot];
    if (item.next && upcoming) {
      const verb = actionLabel(upcoming.actions[0], t);
      parts.push(`${current ? `${t('then')} ` : ''}${verb} · ${this.when(item.next, language)}`);
    }
    return parts.join(' · ') || t('nothing');
  }

  private async toggle(item: Item, event: Event) {
    const input = event.target as HTMLInputElement;
    try {
      await setEnabled(this.hass!, item.schedule.entity_id, input.checked);
      this.error = '';
    } catch (err) {
      input.checked = item.enabled;
      this.error = (err as Error)?.message ?? String(err);
    }
  }

  private tile(item: Item, sun: SunTimes, t: Translate, language: string) {
    const { schedule } = item;
    const { path, color } = domainStyle(item.domain);
    const today = zonedNow(this.hass!);
    const devices = targetsOf(schedule.timeslots).map((e) => friendly(this.hass!, e)).join(', ');
    return html`<article class="tile ${item.enabled ? '' : 'off'}" style="--c:${color}">
      <button class="open" @click=${() => this.open(schedule)} aria-label="${t('edit')} ${item.name}"></button>
      <span class="badge">${icon(path)}</span>
      <div class="info">
        <h3>${item.name}</h3>
        <p class="muted small">${this.status(item, sun, t, language)}</p>
      </div>
      <label class="switch">
        <input type="checkbox" role="switch" .checked=${item.enabled} @change=${(e: Event) => this.toggle(item, e)} aria-label=${item.name} />
        <span></span>
      </label>
      <div class="wide" title=${devices}>
        ${dayBar(schedule.timeslots, sun, runsOn(schedule, today) ? today.getHours() * 60 + today.getMinutes() : null, color, t, item.enabled)}
        <div class="chips">
          <span class="chip">${this.dayLabel(schedule.weekdays, t, language)}</span>
          ${item.rooms.map((r) => html`<span class="chip">${r}</span>`)}
          ${schedule.timeslots.some((s) => s.conditions?.length) ? html`<span class="chip">${t('conditions')}</span>` : nothing}
          ${schedule.end_date ? html`<span class="chip">→ ${schedule.end_date}</span>` : nothing}
          ${schedule.tags.map((tag) => html`<span class="chip">#${tag}</span>`)}
        </div>
      </div>
    </article>`;
  }

  private dayLabel(weekdays: string[], t: Translate, language: string) {
    for (const key of ['daily', 'workday', 'weekend'] as const) if (weekdays.includes(key)) return t(key);
    const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    // Le 1er janvier 2024 était un lundi.
    return order
      .filter((d) => weekdays.includes(d))
      .map((d) => new Date(2024, 0, 1 + order.indexOf(d)).toLocaleDateString(language, { weekday: 'short' }))
      .join(' ');
  }

  private todayView(items: Item[], sun: SunTimes, t: Translate, language: string) {
    const now = zonedNow(this.hass!);
    const minute = now.getHours() * 60 + now.getMinutes();
    const todays = items.filter((i) => i.enabled && runsOn(i.schedule, now));
    const running = todays.filter((i) => currentSlot(i.schedule.timeslots, sun, minute));
    const upcoming = items.filter((i) => i.next).sort((a, b) => a.next!.getTime() - b.next!.getTime());
    const first = (i: Item) => ranges(i.schedule.timeslots, sun)[0]?.start ?? 0;
    return html`
      <div class="stats">
        <div><strong>${items.filter((i) => i.enabled).length}</strong><span>${t('statEnabled')}</span></div>
        <div><strong>${running.length}</strong><span>${t('statRunning')}</span></div>
        <div><strong>${upcoming[0] ? this.when(upcoming[0].next!, language) : '—'}</strong><span>${t('statNext')}</span></div>
      </div>
      <div class="today">
        <section>
          <h2>${t('runningToday')}</h2>
          ${todays.length
            ? html`<div class="grid">${[...todays].sort((a, b) => first(a) - first(b)).map((i) => this.tile(i, sun, t, language))}</div>`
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

  private filtered(items: Item[]): Item[] {
    const needle = this.search.trim().toLowerCase();
    return items
      .filter((i) => !this.room || i.rooms.includes(this.room))
      .filter((i) => !this.type || i.domain === this.type)
      .filter((i) => !this.tag || i.schedule.tags.includes(this.tag))
      .filter((i) =>
        !needle ||
        [i.name, ...targetsOf(i.schedule.timeslots).map((e) => friendly(this.hass!, e))].join(' ').toLowerCase().includes(needle),
      );
  }

  private filterBar(items: Item[], t: Translate, extra: unknown = nothing) {
    const unique = (list: string[]) => [...new Set(list)].sort((a, b) => a.localeCompare(b));
    const asOptions = (list: string[]) => unique(list).map((v): [string, string] => [v, v]);
    return html`<div class="filters">
        <label class="search">${icon(mdiMagnify)}
          <input type="search" placeholder=${t('search')} .value=${this.search} @input=${(e: Event) => (this.search = (e.target as HTMLInputElement).value)} />
        </label>
        ${this.filterSelect(t('room'), t('anyRoom'), this.room, asOptions(items.flatMap((i) => i.rooms)), (v) => (this.room = v))}
        ${this.filterSelect(t('type'), t('anyType'), this.type,
          unique(items.map((i) => i.domain)).map((d): [string, string] => [d, domainLabel(d, t)]), (v) => (this.type = v))}
        ${this.filterSelect(t('tag'), t('anyTag'), this.tag, asOptions(items.flatMap((i) => i.schedule.tags)), (v) => (this.tag = v))}
        ${extra}
      </div>`;
  }

  private allView(items: Item[], sun: SunTimes, t: Translate, language: string) {
    const shown = this.filtered(items).sort((a, b) =>
      this.sort === 'next'
        ? (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity) || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name),
    );
    const sorter = html`<select aria-label=${t('sort')} @change=${(e: Event) => (this.sort = (e.target as HTMLSelectElement).value as 'next' | 'name')}>
      ${(['next', 'name'] as const).map((s) =>
        html`<option value=${s} ?selected=${s === this.sort}>${t((s === 'next' ? 'sortNext' : 'sortName') as Key)}</option>`)}
    </select>`;
    return html`
      ${this.filterBar(items, t, sorter)}
      ${shown.length
        ? html`<div class="grid">${shown.map((i) => this.tile(i, sun, t, language))}</div>`
        : html`<p class="empty">${items.length ? t('emptyFiltered') : t('empty')}</p>`}
    `;
  }

  private weekPage(items: Item[], sun: SunTimes, t: Translate, language: string) {
    const now = zonedNow(this.hass!);
    // Sur un écran étroit, on commence par le jour courant plutôt que par les 7 jours.
    const day = this.weekDay !== undefined ? this.weekDay : this.offsetWidth <= 640 ? (now.getDay() + 6) % 7 : null;
    return html`
      ${this.filterBar(items, t)}
      ${weekView({
        items: this.filtered(items), sun, now, language, t, day,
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
    const tab = (view: View, path: string, label: string) =>
      html`<button class=${this.view === view ? 'active' : ''} aria-current=${this.view === view ? 'page' : 'false'} @click=${() => (this.view = view)}>
        ${icon(path)}<span>${label}</span>
      </button>`;
    return html`<div class="shell">
      <header>
        ${this.hasAttribute('data-panel') && (this.narrow || this.hass.dockedSidebar === 'always_hidden')
          ? html`<button class="btn menu" aria-label=${t('menu')}
              @click=${() => this.dispatchEvent(new Event('hass-toggle-menu', { bubbles: true, composed: true }))}>${icon(mdiMenu)}</button>`
          : nothing}
        <h1>${t('title')}</h1>
        <nav>${tab('today', mdiCalendarClock, t('today'))}${tab('week', mdiCalendarWeek, t('week'))}${tab('all', mdiFormatListBulleted, t('all'))}</nav>
        <button class="btn primary new" aria-label=${t('new')} ?disabled=${!this.schedules} @click=${() => this.open(null)}>${icon(mdiPlus)}<span>${t('new')}</span></button>
      </header>
      <main>
        ${this.error ? html`<p class="alert" role="alert">${icon(mdiAlertCircle)} ${this.error}</p>` : nothing}
        ${this.failed
          ? html`<p class="alert" role="alert">${icon(mdiAlertCircle)} ${t('loadError')}</p>
              <button class="btn" @click=${() => this.load()}>${t('retry')}</button>`
          : !this.schedules
            ? html`<p class="empty">${t('loading')}</p>`
            : this.view === 'today'
              ? this.todayView(items, sun, t, language)
              : this.view === 'week'
                ? this.weekPage(items, sun, t, language)
                : this.allView(items, sun, t, language)}
      </main>
      ${this.editing === undefined
        ? nothing
        : html`<scheduler-planner-editor .hass=${this.hass} .schedule=${this.editing} .initialSlot=${this.editingSlot} @editor-close=${() => (this.editing = undefined)}></scheduler-planner-editor>`}
    </div>`;
  }

  static styles = [
    base,
    weekStyles,
    css`
      :host { display: block; background: var(--sp-bg); min-height: 100%; container-type: inline-size; }
      /* En panneau latéral, l'élément gère lui-même le défilement et les marges de sécurité du téléphone. */
      :host([data-panel]) { height: 100vh; height: 100dvh; overflow-y: auto; padding-top: var(--safe-area-inset-top, 0px); padding-bottom: var(--safe-area-inset-bottom, 0px); }
      .shell { max-width: 1500px; margin: 0 auto; padding: 16px; }
      .menu { padding: 8px 10px; }
      header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
      h1 { margin: 0; font-size: 1.6rem; font-weight: 600; margin-right: auto; }
      h2 { margin: 0 0 10px; font-size: 1rem; font-weight: 600; }
      nav { display: flex; gap: 4px; padding: 4px; background: var(--sp-soft); border-radius: 14px; }
      nav button { display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 10px; color: var(--sp-muted); }
      nav button.active { background: var(--sp-card); color: var(--sp-text); box-shadow: 0 1px 4px #0002; font-weight: 500; }
      .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }
      .stats div { background: var(--sp-card); border-radius: 16px; padding: 14px 16px; border: 1px solid var(--sp-line); }
      .stats strong { display: block; font-size: 1.6rem; font-weight: 600; font-variant-numeric: tabular-nums; }
      .stats span { color: var(--sp-muted); font-size: 0.82rem; }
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
      .switch { position: relative; width: 44px; height: 26px; z-index: 1; }
      .switch input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; }
      .switch span { position: absolute; inset: 0; border-radius: 99px; background: #9aa4b266; pointer-events: none; transition: background 0.15s; }
      .switch span::after { content: ''; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px #0005; transition: translate 0.15s; }
      .switch input:checked + span { background: var(--sp-accent); }
      .switch input:checked + span::after { translate: 18px; }
      .switch input:focus-visible + span { outline: 2px solid var(--sp-accent); outline-offset: 2px; }
      .bar { position: relative; height: 10px; margin: 2px 0 10px; border-radius: 99px; background: var(--sp-soft); }
      .bar i { position: absolute; top: 0; bottom: 0; background: var(--c); }
      .bar .seg { border-radius: 5px; box-shadow: inset 0 0 0 1px var(--sp-card); }
      .bar .passive { background: color-mix(in srgb, var(--c) 28%, var(--sp-soft)); }
      .bar .dot { width: 10px; border-radius: 50%; translate: -50%; }
      .bar b { position: absolute; top: -4px; bottom: -4px; width: 2px; translate: -50%; border-radius: 2px; background: var(--sp-danger); }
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
      @container (min-width: 1000px) {
        .today { grid-template-columns: minmax(0, 1fr) 320px; align-items: start; }
      }
      @container (max-width: 640px) {
        .shell { padding: 12px; }
        nav { order: 3; width: 100%; }
        nav button { flex: 1; justify-content: center; gap: 4px; padding: 8px 4px; font-size: 0.85rem; }
        nav button svg { display: none; }
        .new span { display: none; }
        .stats strong { font-size: 1.2rem; }
        .stats div { padding: 10px; }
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
