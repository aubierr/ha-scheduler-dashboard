import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr, Key } from './fr';
import { it } from './it';
import { nl } from './nl';

export type { Key };

export const LANGUAGES: Record<string, Record<Key, string>> = { en, fr, de, es, it, nl };

export type Translate = (key: Key) => string;

export const languageOf = (hass?: { locale?: { language: string }; language?: string }) =>
  hass?.locale?.language ?? hass?.language ?? 'en';

/** « de-CH » utilise l'allemand ; une langue non traduite retombe sur l'anglais. */
export function translator(language: string): Translate {
  const table = LANGUAGES[language.toLowerCase().split('-')[0]] ?? en;
  return (key) => table[key] ?? en[key] ?? key;
}
