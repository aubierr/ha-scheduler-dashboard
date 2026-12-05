import { cs } from './cs';
import { da } from './da';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr, Key } from './fr';
import { it } from './it';
import { nb } from './nb';
import { nl } from './nl';
import { pl } from './pl';
import { pt } from './pt';
import { ptBR } from './pt-BR';
import { ru } from './ru';
import { sv } from './sv';
import { uk } from './uk';
import { zhHans } from './zh-Hans';

export type { Key };

/** Codes de langue de Home Assistant. */
export const LANGUAGES: Record<string, Record<Key, string>> = {
  en, fr, de, es, it, nl, pl, pt, 'pt-BR': ptBR, sv, da, nb, cs, ru, uk, 'zh-Hans': zhHans,
};

/**
 * Langues voisines sans traduction propre : le norvégien arrive aussi en « no » (navigateurs) ou « nn » (nynorsk),
 * le chinois en « zh-CN », « zh-TW » ou « zh-Hant » : le bokmål et le chinois simplifié sont les plus proches.
 */
const ALIASES: Record<string, string> = { no: 'nb', nn: 'nb', zh: 'zh-Hans' };

/** Code de langue traduite pour une étiquette comme « pt-BR », « de-CH » ou « no », sinon undefined. */
export function supportedLanguage(tag: string): string | undefined {
  const lower = tag.toLowerCase();
  const exact = Object.keys(LANGUAGES).find((code) => code.toLowerCase() === lower);
  if (exact) return exact;
  const base = lower.split('-')[0];
  const code = ALIASES[base] ?? base;
  return code in LANGUAGES ? code : undefined;
}

export type Translate = (key: Key) => string;

export const languageOf = (hass?: { locale?: { language: string }; language?: string }) =>
  hass?.locale?.language ?? hass?.language ?? 'en';

/** « de-CH » utilise l'allemand ; une langue non traduite retombe sur l'anglais. */
export function translator(language: string): Translate {
  const table = LANGUAGES[supportedLanguage(language) ?? 'en'];
  return (key) => table[key] ?? en[key] ?? key;
}
