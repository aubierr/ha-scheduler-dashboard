import { describe, expect, it } from 'vitest';
import { LANGUAGES, translator } from '../src/i18n';

const reference = Object.keys(LANGUAGES.fr).sort();

describe('traductions', () => {
  it.each(Object.entries(LANGUAGES))('%s est complète, sans valeur vide', (_code, table) => {
    expect(Object.keys(table).sort()).toEqual(reference);
    expect(Object.values(table).filter((v) => !v.trim())).toEqual([]);
  });
  it('gère les variantes régionales et retombe sur l’anglais', () => {
    expect(translator('de-CH')('save')).toBe('Speichern');
    expect(translator('NL')('save')).toBe('Opslaan');
    expect(translator('pt-PT')('save')).toBe('Guardar');
    expect(translator('pt-BR')('save')).toBe('Salvar');
    expect(translator('zh-Hant')('save')).toBe('保存');
    expect(translator('no')('save')).toBe('Lagre');
    expect(translator('ja')('save')).toBe('Save');
  });
});
