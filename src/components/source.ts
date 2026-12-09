import { LitElement, PropertyDeclarations, PropertyValues } from 'lit';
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
  private onVisible = () => {
    if (!document.hidden) this.requestUpdate();
  };

  constructor() {
    super();
    this.schedules = null;
    this.failed = false;
  }

  connectedCallback() {
    super.connectedCallback();
    // L'heure courante fait avancer les plages « en cours » et le trait rouge.
    // Un onglet caché n'a rien à redessiner : le rendu reprend dès qu'il redevient visible.
    this.timer = window.setInterval(() => !document.hidden && this.requestUpdate(), 30_000);
    document.addEventListener('visibilitychange', this.onVisible);
    if (this.hass) this.connect();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    document.removeEventListener('visibilitychange', this.onVisible);
    this.unsubscribe?.then((stop) => stop()).catch(() => {});
    this.unsubscribe = undefined;
  }

  /** Vrai quand l'éditeur est ouvert : il reçoit `hass` par ce composant et doit le suivre en continu. */
  protected get editorOpen(): boolean {
    return false;
  }

  /**
   * Home Assistant remplace `hass` à chaque changement d'état, de n'importe quelle entité (plusieurs par seconde
   * sur une grosse installation). Quand seul `hass` change, on n'affiche de nouveau que si une entité utilisée
   * par un planning (le planning, ses appareils, ses conditions, le soleil) ou un réglage d'affichage a changé.
   */
  protected shouldUpdate(changed: PropertyValues): boolean {
    const before = changed.get('hass') as Hass | undefined;
    const hass = this.hass;
    if (changed.size !== 1 || !before || !hass || !this.schedules || this.editorOpen) return true;
    if (
      before.language !== hass.language || before.locale !== hass.locale || before.config !== hass.config ||
      before.entities !== hass.entities || before.devices !== hass.devices || before.areas !== hass.areas ||
      before.dockedSidebar !== hass.dockedSidebar
    ) return true;
    return this.watched().some((id) => before.states[id] !== hass.states[id]);
  }

  private watchedFor?: Schedule[];
  private watchedIds: string[] = [];

  /** Entités dont dépend l'affichage, recalculées seulement quand la liste des plannings change. */
  private watched(): string[] {
    if (this.watchedFor !== this.schedules) {
      const ids = new Set(['sun.sun']);
      for (const schedule of this.schedules ?? []) {
        ids.add(schedule.entity_id);
        for (const slot of schedule.timeslots) {
          for (const action of slot.actions) if (action.entity_id) ids.add(action.entity_id);
          for (const condition of slot.conditions ?? []) ids.add(condition.entity_id);
        }
      }
      this.watchedIds = [...ids];
      this.watchedFor = this.schedules ?? undefined;
    }
    return this.watchedIds;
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
