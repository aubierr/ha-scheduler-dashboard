import { translator } from './i18n';

/**
 * Stratégie de tableau de bord :
 *   strategy:
 *     type: custom:scheduler-planner
 */
class SchedulerPlannerStrategy extends HTMLElement {
  static async generate(config: { title?: string }, hass: { language?: string }) {
    const title = config.title ?? translator(hass?.language ?? 'en')('title');
    return {
      title,
      views: [
        { title, path: 'plannings', icon: 'mdi:calendar-clock', panel: true, cards: [{ type: 'custom:scheduler-planner' }] },
      ],
    };
  }
}

if (!customElements.get('ll-strategy-dashboard-scheduler-planner'))
  customElements.define('ll-strategy-dashboard-scheduler-planner', SchedulerPlannerStrategy);
