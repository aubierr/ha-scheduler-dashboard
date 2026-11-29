import { LitElement, PropertyDeclarations } from 'lit';
import { fetchSchedules, subscribeSchedules } from '../api';
import type { Hass, Schedule } from '../types';

/** Lit les plannings du composant Scheduler et suit leurs changements. Base du tableau de bord et de la carte. */
export class ScheduleSource extends LitElement {
  static properties: PropertyDeclarations = {
    hass: { attribute: false },
    schedules: { state: true },
    failed: { state: true },
  };

  declare hass?: Hass;
  declare schedules: Schedule[] | null;
  declare failed: boolean;

  private unsubscribe?: Promise<() => unknown>;
  /** L'abonnement aux changements a échoué : « Réessayer » le refait. */
  private subscribeFailed = false;
  private timer?: number;
  private request = 0;

  constructor() {
    super();
    this.schedules = null;
    this.failed = false;
  }

  connectedCallback() {
    super.connectedCallback();
    // L'heure courante fait avancer les plages « en cours » et le trait rouge.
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
    this.subscribeFailed = false;
    this.unsubscribe = subscribeSchedules(this.hass, () => this.load());
    this.unsubscribe.catch(() => {
      this.subscribeFailed = true;
      this.failed = true;
    });
    this.load();
  }

  /** Relit les plannings, et refait l'abonnement s'il avait échoué (composant installé entre-temps…). */
  protected retry() {
    if (this.subscribeFailed) {
      this.unsubscribe = undefined;
      this.connect();
    } else this.load();
  }

  protected async load() {
    const request = ++this.request;
    try {
      const schedules = await fetchSchedules(this.hass!);
      if (request !== this.request) return;
      this.schedules = schedules;
      // Sans abonnement, la liste ne suivrait plus les changements : l'erreur et « Réessayer » restent affichés.
      this.failed = this.subscribeFailed;
    } catch {
      if (request === this.request) this.failed = true;
    }
  }
}
