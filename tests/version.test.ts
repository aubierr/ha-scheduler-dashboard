import { describe, expect, it } from 'vitest';
import { VERSION, isOutdated } from '../src/version';

describe('version', () => {
  it('signale une page plus ancienne que l’intégration installée', () => {
    expect(isOutdated(VERSION)).toBe(false);
    expect(isOutdated(undefined)).toBe(false);
    expect(isOutdated('9.9.9')).toBe(true);
  });
});
