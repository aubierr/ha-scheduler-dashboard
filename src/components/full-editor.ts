import { LitElement, css, html } from 'lit';
import { languageOf, translator } from '../i18n';
import { base } from '../styles';
import type { Hass } from '../types';

type View = 'today' | 'week' | 'all';

/** Éditeur visuel de la carte complète : la vue affichée à l'ouverture. */
export class SchedulerPlannerFullEditor extends LitElement {
  static properties = { hass: { attribute: false }, config: { state: true } };

  declare hass?: Hass;
  declare config: { view?: View };

  constructor() {
    super();
    this.config = {};
  }

  setConfig(config: { view?: View }) {
    this.config = { ...config };
  }

  private change(view: View) {
    this.config = { ...this.config, view };
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this.config }, bubbles: true, composed: true }));
  }

  render() {
    const t = translator(languageOf(this.hass));
    const labels: Record<View, string> = { today: t('today'), week: t('week'), all: t('all') };
    return html`<label><span>${t('defaultView')}</span>
        <select @change=${(e: Event) => this.change((e.target as HTMLSelectElement).value as View)}>
          ${(['today', 'week', 'all'] as const).map((v) => html`<option value=${v} ?selected=${(this.config.view ?? 'today') === v}>${labels[v]}</option>`)}
        </select>
      </label>
      <p class="muted small">${t('fullHelp')}</p>`;
  }

  static styles = [
    base,
    css`
      label { display: grid; gap: 4px; }
      label > span { font-size: 0.85rem; color: var(--sp-muted); }
    `,
  ];
}

if (!customElements.get('scheduler-planner-full-editor')) customElements.define('scheduler-planner-full-editor', SchedulerPlannerFullEditor);
