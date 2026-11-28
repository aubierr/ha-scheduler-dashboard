export interface Action {
  service: string;
  entity_id?: string | null;
  service_data?: Record<string, unknown>;
}

export type MatchType = 'is' | 'not' | 'below' | 'above';

export interface Condition {
  entity_id: string;
  attribute?: string | null;
  value: string | number;
  match_type: MatchType;
}

export interface Slot {
  start: string;
  stop?: string | null;
  actions: Action[];
  conditions?: Condition[];
  condition_type?: 'and' | 'or' | null;
  track_conditions?: boolean;
}

export type RepeatType = 'repeat' | 'single' | 'pause';

/** Forme renvoyée par la commande websocket `scheduler`. */
export interface Schedule {
  schedule_id: string;
  entity_id: string;
  name: string | null;
  weekdays: string[];
  start_date: string | null;
  end_date: string | null;
  timeslots: Slot[];
  repeat_type: RepeatType;
  tags: string[];
  enabled: boolean;
}

export interface Draft {
  name: string;
  weekdays: string[];
  start_date: string | null;
  end_date: string | null;
  slots: Slot[];
  repeat_type: RepeatType;
  tags: string[];
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
}

/** Sous-ensemble de l'objet `hass` utilisé par le tableau de bord. */
export interface Hass {
  states: Record<string, HassEntity>;
  language?: string;
  dockedSidebar?: string;
  locale?: { language: string };
  config?: { time_zone?: string };
  entities?: Record<string, { area_id?: string | null; device_id?: string | null }>;
  devices?: Record<string, { area_id?: string | null }>;
  areas?: Record<string, { name: string }>;
  /** formatage traduit de Home Assistant (2023.9 et plus) */
  formatEntityState?(state: HassEntity, value?: string): string;
  formatEntityAttributeValue?(state: HassEntity, attribute: string, value?: unknown): string;
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  connection: {
    subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>): Promise<() => unknown>;
  };
}
