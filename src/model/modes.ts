/** Reconnaît les modes courants (chauffage, fil pilote, ventilation) pour les traduire et les colorer. */
export type Tone = 'off' | 'eco' | 'comfort' | 'comfort_low' | 'heat' | 'cool' | 'frost' | 'air';

const PATTERNS: Array<[RegExp, Tone]> = [
  [/^(off|arr[eê]t|arr[eê]té|stop|[eé]teint)$/, 'off'],
  [/^[eé]co/, 'eco'],
  [/^(comfort|confort)[ _]?-/, 'comfort_low'],
  [/^(comfort|confort)/, 'comfort'],
  [/^(frost|hors[ _-]?gel|away|absent)/, 'frost'],
  [/^(cool|froid|clim)/, 'cool'],
  [/^(heat(?!_cool)|chauff)/, 'heat'],
  [/^(fan|ventil|souffl|dry)/, 'air'],
];

export function toneOf(value: unknown): Tone | null {
  if (typeof value !== 'string') return null;
  const text = value.trim().toLowerCase();
  return PATTERNS.find(([pattern]) => pattern.test(text))?.[1] ?? null;
}

/** Valeurs standard de Home Assistant : elles seules sont traduites, les libellés personnels restent tels quels. */
export const KNOWN_VALUES = {
  off: 'm_off', heat: 'm_heat', cool: 'm_cool', heat_cool: 'm_heat_cool', auto: 'm_auto', dry: 'm_dry', fan_only: 'm_fan_only',
  comfort: 'm_comfort', 'comfort_-1': 'm_comfort_1', 'comfort_-2': 'm_comfort_2', eco: 'm_eco',
  frost_protection: 'm_frost', away: 'm_away',
} as const;
