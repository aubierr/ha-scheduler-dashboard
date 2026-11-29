import type { Draft, Hass, Schedule } from './types';
import { addPayload, editPayload } from './model/schedule';

/** Adresse du panneau créé par l'intégration (PANEL_URL dans const.py, vérifié par les tests). */
export const PANEL_PATH = '/scheduler-dashboard';

export const fetchSchedules = (hass: Hass) => hass.callWS<Schedule[]>({ type: 'scheduler' });

/** Le composant envoie un événement à chaque création, modification ou suppression. */
export const subscribeSchedules = (hass: Hass, onChange: () => void) =>
  hass.connection.subscribeMessage(() => onChange(), { type: 'scheduler_updated' });

export const createSchedule = (hass: Hass, draft: Draft) => hass.callService('scheduler', 'add', addPayload(draft));

export const saveSchedule = (hass: Hass, original: Schedule, draft: Draft) =>
  hass.callService('scheduler', 'edit', editPayload(original, draft));

export const removeSchedule = (hass: Hass, entity_id: string) =>
  hass.callService('scheduler', 'remove', { entity_id });

export const copySchedule = (hass: Hass, entity_id: string, name: string) =>
  hass.callService('scheduler', 'copy', { entity_id, name });

export const runSchedule = (hass: Hass, entity_id: string) =>
  hass.callService('scheduler', 'run_action', { entity_id });

export const setEnabled = (hass: Hass, entity_id: string, enabled: boolean) =>
  hass.callService('switch', enabled ? 'turn_on' : 'turn_off', { entity_id });
