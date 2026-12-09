import { mdiAlertCircle, mdiArrowRight, mdiPlus } from '@mdi/js';
import { css, html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { Translate, languageOf, translator } from '../i18n';
import { PANEL_PATH } from '../api';
import { runsOn } from '../model/schedule';
import { SunTimes } from '../model/time';
import { controls, base } from '../styles';
import type { Schedule } from '../types';
import { domainStyle, icon, sunTimes, toneColor, zonedNow } from '../view';
import { dayBar } from './day-bar';
import './editor';
import { CardConfig, Insight, Item, buildItems, byNext, insights, matchesCard, runningSlot, statusText, toggleItem } from './items';
import { liveInfo, liveStyles } from './live';
import { ScheduleSource } from './source';


/**
 * Carte compacte : les plannings d'une pièce, d'un tag ou d'un type, avec leur mode en cours.
 *   type: custom:scheduler-planner-card
 *   area: salon   # facultatif
 *   tag: chauffage
 */
export class SchedulerPlannerCard extends ScheduleSource {
  static properties = {
    config: { state: true },
    editing: { state: true },
    error: { state: true },
  };

  declare config: CardConfig;
  /** undefined : fermé ; null : nouveau planning */
  declare editing: Schedule | null | undefined;
  declare error: string;

  protected get editorOpen() {
    return this.editing !== undefined;
  }

  constructor() {
    super();
    this.config = {};
    this.error = '';
  }

  setConfig(config: CardConfig) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    this.config = { ...config };
  }

  static getConfigElement() {
    return document.createElement('scheduler-planner-card-editor');
  }

  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 1 + 2 * Math.max(1, this.shown().length);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6 };
  }

  private all(): Item[] {
    return this.hass && this.schedules ? buildItems(this.hass, this.schedules) : [];
  }

  private shown(all = this.all()): Item[] {
    return all.filter((i) => matchesCard(i, this.config)).sort(byNext);
  }

  private heading(t: Translate) {
    const { title, area } = this.config;
    if (title !== undefined) return title;
    return (area && this.hass?.areas?.[area]?.name) || t('title');
  }

  private openPanel() {
    history.pushState(null, '', PANEL_PATH);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  }

  private row(item: Item, sun: SunTimes, t: Translate, language: string, found: Map<string, Insight>) {
    const hass = this.hass!;
    const { path, color } = domainStyle(item.domain);
    const now = zonedNow(hass);
    const current = runningSlot(hass, item, sun);
    // La pastille prend la couleur du mode en cours (éco, confort, arrêt…).
    const badge = item.enabled ? (toneColor(current ?? undefined) ?? color) : '#8a94a3';
    const minute = runsOn(item.schedule, now) || current ? now.getHours() * 60 + now.getMinutes() : null;
    return html`<li class="item ${item.enabled ? '' : 'off'}" style="--c:${item.enabled ? color : '#8a94a3'};--b:${badge}">
      <button class="open" aria-label="${t('edit')} ${item.name}" @click=${() => (this.editing = item.schedule)}></button>
      <span class="badge">${icon(path)}</span>
      <div class="info">
        <span class="name">${item.name}</span>
        ${liveInfo(found.get(item.schedule.schedule_id), item, hass, t)}
        <span class="muted small">${statusText(hass, item, sun, t, language)}</span>
      </div>
      <label class="switch">
        <input type="checkbox" role="switch" .checked=${live(item.enabled)} aria-label=${item.name}
          @change=${async (e: Event) => (this.error = await toggleItem(hass, item, e))} />
        <span></span>
      </label>
      <div class="wide">${dayBar(item.schedule.timeslots, sun, minute, item.enabled ? color : '#8a94a3', t, item.enabled)}</div>
    </li>`;
  }

  render() {
    if (!this.hass) return nothing;
    const language = languageOf(this.hass);
    const t = translator(language);
    const sun = sunTimes(this.hass);
    const all = this.all();
    const items = this.shown(all);
    // Analyse sur tous les plannings : un conflit peut venir d'un planning hors du filtre.
    const found: Map<string, Insight> = insights(this.hass, all, sun);
    const title = this.heading(t);
    return html`<ha-card>
      <div class="head">
        ${title ? html`<h2>${title}</h2>` : nothing}
        <span class="spacer"></span>
        <button class="icon" title=${t('new')} aria-label=${t('new')} ?disabled=${!this.schedules} @click=${() => (this.editing = null)}>${icon(mdiPlus)}</button>
        <button class="icon" title=${t('openPanel')} aria-label=${t('openPanel')} @click=${() => this.openPanel()}>${icon(mdiArrowRight)}</button>
      </div>
      ${this.error ? html`<p class="alert" role="alert">${icon(mdiAlertCircle)} ${this.error}</p>` : nothing}
      ${this.failed
        ? html`<p class="alert" role="alert">${icon(mdiAlertCircle)} ${t('loadError')}
            <button class="btn" @click=${() => this.retry()}>${t('retry')}</button></p>`
        : !this.schedules
          ? html`<p class="empty">${t('loading')}</p>`
          : items.length
            ? html`<ul>${repeat(items, (i) => i.schedule.schedule_id, (i) => this.row(i, sun, t, language, found))}</ul>`
            : html`<p class="empty">${this.schedules.length ? t('emptyFiltered') : t('empty')}</p>`}
      ${this.editing === undefined
        ? nothing
        : html`<scheduler-planner-editor .hass=${this.hass} .schedule=${this.editing} .others=${this.schedules} @editor-close=${() => (this.editing = undefined)}></scheduler-planner-editor>`}
    </ha-card>`;
  }

  static styles = [
    base,
    controls,
    liveStyles,
    css`
      :host { display: block; }
      /* Hors de Home Assistant (démo), ha-card n'existe pas : on imite son apparence. */
      ha-card:not(:defined) {
        display: block; background: var(--sp-card); border: 1px solid var(--sp-line); border-radius: 12px;
      }
      ha-card { padding: 6px 0 8px; overflow: hidden; }
      .head { display: flex; align-items: center; gap: 2px; padding: 4px 8px 4px 16px; }
      h2 { margin: 0; font-size: 1.15rem; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .spacer { flex: 1; }
      .icon { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; color: var(--sp-muted); }
      .icon:hover { background: var(--sp-soft); color: var(--sp-text); }
      ul { list-style: none; margin: 0; padding: 0 8px; }
      .item {
        position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 4px 12px; align-items: center;
        padding: 8px; border-radius: 12px;
      }
      .item:hover { background: var(--sp-soft); }
      .item + .item::before { content: ''; position: absolute; top: 0; left: 8px; right: 8px; border-top: 1px solid var(--sp-line); }
      .item:hover::before, .item:hover + .item::before { display: none; }
      .open { position: absolute; inset: 0; border-radius: inherit; }
      .badge { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; color: var(--b); background: color-mix(in srgb, var(--b) 18%, transparent); }
      .badge svg { width: 22px; height: 22px; }
      .info { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; }
      /* Les noms passent sur deux lignes plutôt que d'être coupés. */
      .name { font-weight: 500; line-height: 1.25; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
      .item.off .info { opacity: 0.65; }
      .wide { grid-column: 2 / -1; }
      .wide .bar { height: 6px; margin: 2px 0 0; }
      .wide .bar b { top: -3px; bottom: -3px; }
      .empty { margin: 0; padding: 16px; text-align: center; color: var(--sp-muted); }
      .alert { display: flex; gap: 8px; align-items: center; margin: 0; padding: 4px 16px; color: var(--sp-danger); }
    `,
  ];
}

if (!customElements.get('scheduler-planner-card')) customElements.define('scheduler-planner-card', SchedulerPlannerCard);
