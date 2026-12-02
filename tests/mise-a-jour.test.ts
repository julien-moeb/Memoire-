import { describe, expect, it } from 'vitest';
import { ecranProtege } from '../src/etat/mise-a-jour';

describe('mise à jour de l’application', () => {
  it('reporte le rechargement pendant une séance ou un bilan seulement', () => {
    expect(ecranProtege('#/seance')).toBe(true);
    expect(ecranProtege('#/bilan/partie-1')).toBe(true);
    expect(ecranProtege('#/')).toBe(false);
    expect(ecranProtege('#/synthese')).toBe(false);
    expect(ecranProtege('#/seances-passees')).toBe(false);
    expect(ecranProtege('')).toBe(false);
  });
});
