import { LitElement, css, html } from 'lit';
import { fetchSchedules } from '../api';
import { languageOf, translator } from '../i18n';
import { base } from '../styles';
import type { Hass, Schedule } from '../types';
import { domainLabel } from '../view';
import { CardConfig, buildItems } from './items';

/** Éditeur visuel de la carte compacte, affiché par Home Assistant. */
export class SchedulerPlannerCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    schedules: { state: true },
  };

  declare hass?: Hass;
  declare config: CardConfig;
  declare schedules: Schedule[] | null;
  private fetching = false;

  constructor() {
    super();
    this.config = {};
    this.schedules = null;
  }

  setConfig(config: CardConfig) {
    this.config = { ...config };
  }

  protected updated() {
    if (!this.hass || this.fetching) return;
    this.fetching = true;
    // En cas d'échec, une nouvelle tentative aura lieu au prochain rendu.
    fetchSchedules(this.hass).then((s) => (this.schedules = s)).catch(() => (this.fetching = false));
  }

  private set(key: keyof CardConfig, value: string | boolean) {
    const config = { ...this.config } as Record<string, unknown>;
    if (value === '' || value === false) delete config[key];
    else config[key] = value;
    this.config = config as CardConfig;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
  }

  private select(key: 'area' | 'tag' | 'domain', label: string, any: string, options: Array<[string, string]>) {
    const value = this.config[key] ?? '';
    // Une valeur configurée qui n'existe plus reste visible.
    if (value && !options.some(([v]) => v === value)) options.push([value, value]);
    return html`<label><span>${label}</span>
      <select @change=${(e: Event) => this.set(key, (e.target as HTMLSelectElement).value)}>
        <option value="" ?selected=${!value}>${any}</option>
        ${options.map(([v, text]) => html`<option value=${v} ?selected=${v === value}>${text}</option>`)}
      </select>
    </label>`;
  }

  render() {
    if (!this.hass) return html``;
    const t = translator(languageOf(this.hass));
    const items = this.schedules ? buildItems(this.hass, this.schedules) : [];
    const sorted = (pairs: Array<[string, string]>) =>
      [...new Map(pairs).entries()].sort((a, b) => a[1].localeCompare(b[1]));
    // Seules les pièces, tags et types utilisés par des plannings sont proposés.
    const areas = sorted(items.flatMap((i) => i.areas.map((a): [string, string] => [a, this.hass!.areas?.[a]?.name ?? a])));
    const tags = sorted(items.flatMap((i) => i.schedule.tags.map((g): [string, string] => [g, g])));
    const domains = sorted(items.map((i): [string, string] => [i.domain, domainLabel(i.domain, t)]));
    return html`<div class="form">
      <label><span>${t('cardTitle')}</span>
        <input .value=${this.config.title ?? ''} placeholder=${t('cardTitleHelp')}
          @change=${(e: Event) => this.set('title', (e.target as HTMLInputElement).value)} />
      </label>
      ${this.select('area', t('room'), t('anyRoom'), areas)}
      ${this.select('tag', t('tag'), t('anyTag'), tags)}
      ${this.select('domain', t('type'), t('anyType'), domains)}
      <label class="check">
        <input type="checkbox" .checked=${!!this.config.hide_disabled}
          @change=${(e: Event) => this.set('hide_disabled', (e.target as HTMLInputElement).checked)} />
        ${t('hideDisabled')}
      </label>
    </div>`;
  }

  static styles = [
    base,
    css`
      .form { display: grid; gap: 12px; }
      label { display: grid; gap: 4px; }
      label > span { font-size: 0.85rem; color: var(--sp-muted); }
      .check { display: flex; align-items: center; gap: 8px; }
    `,
  ];
}

if (!customElements.get('scheduler-planner-card-editor'))
  customElements.define('scheduler-planner-card-editor', SchedulerPlannerCardEditor);
