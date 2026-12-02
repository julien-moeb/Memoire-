import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { composerSeance, doubleDecisionHebdomadaire, repartitionDuProfil, type Bloc, type SeancePassee } from '../src/seance/composer';
import { EXERCICES, EXERCICES_PROGRAMME } from '../src/seance/catalogue';
import { exercicesDuProfil, poidsRotation, profilNeutre, sequenceDomaines } from '../src/seance/programme';
import * as G from '../src/seance/generateurs';
import * as N from '../src/seance/niveaux';
import { creerAlea } from '../src/moteur/alea';
import { ajouterJours } from '../src/moteur/dates';
import { DOMAINES, type Domaine, type NiveauFonction, type ProfilProgramme } from '../src/stockage/types';
import { ouvrirBase } from '../src/stockage/db';
import * as P from '../src/seance/persistance';
import { resultatVide } from '../src/seance/types';

/** Profil fictif de test : vitesse et accès lexical préservés ; mémoire de travail et flexibilité en déficit léger. */
const profil = (niveaux: Partial<Record<Domaine, NiveauFonction>> = {}): ProfilProgramme => ({
  ...profilNeutre(new Date('2026-01-01')),
  niveaux: {
    ...(Object.fromEntries(DOMAINES.map((d) => [d, 'fragile'])) as Record<Domaine, NiveauFonction>),
    vitesse: 'preservee', 'acces-lexical': 'preservee', 'memoire-travail': 'deficit-leger', flexibilite: 'deficit-leger',
    ...niveaux,
  },
});

function simuler(p: ProfilProgramme, n: number, depart = '2026-11-23') {
  const historique: SeancePassee[] = [];
  const toutes: Bloc[][] = [];
  let date = depart;
  while (historique.length < n) {
    const c = composerSeance({ date, jourRepos: 0, domainePrioritaire: 'acces-lexical', historique, rappelsDus: [], profil: p });
    if (c.disponible) {
      toutes.push(c.blocs);
      historique.push({
        date,
        exercices: c.blocs.flatMap((b) => (b.type === 'exercice' ? [b.exercice] : [])),
        comportemental: c.blocs.some((b) => b.type === 'comportemental'),
      });
    }
    date = ajouterJours(date, 1);
  }
  return { historique, toutes };
}

describe('tourniquet pondéré', () => {
  it('attribue les créneaux en proportion des poids, en entrelaçant les domaines', () => {
    const seq = sequenceDomaines([['a', 3], ['b', 2], ['c', 1]] as const, 60);
    expect(seq.filter((x) => x === 'a')).toHaveLength(30);
    expect(seq.filter((x) => x === 'b')).toHaveLength(20);
    expect(seq.filter((x) => x === 'c')).toHaveLength(10);
    // jamais trois fois de suite le même domaine
    for (let i = 2; i < seq.length; i++) expect(seq[i] === seq[i - 1] && seq[i] === seq[i - 2]).toBe(false);
  });

  it('exclut les fonctions préservées de la rotation, sauf si toutes le sont', () => {
    const domaines = poidsRotation(profil()).map(([d]) => d);
    expect(domaines).not.toContain('vitesse');
    expect(domaines).not.toContain('acces-lexical');
    const tout = profil(Object.fromEntries(DOMAINES.map((d) => [d, 'preservee'])) as Record<Domaine, NiveauFonction>);
    expect(poidsRotation(tout).length).toBeGreaterThan(0);
    expect(poidsRotation(tout).map(([d]) => d)).not.toContain('vitesse');
  });

  it('propose trois exercices distincts par séance, issus des domaines à travailler', () => {
    const p = profil();
    const permis = new Set(poidsRotation(p).flatMap(([d]) => EXERCICES_PROGRAMME[d]));
    for (let r = 0; r < 40; r++) {
      const e = exercicesDuProfil(p, r);
      expect(e).toHaveLength(3);
      expect(new Set(e).size).toBe(3);
      for (const x of e) expect(permis.has(x)).toBe(true);
    }
  });

  it('fournit des exercices différents même quand un seul domaine est à travailler', () => {
    const seul = profil(Object.fromEntries(DOMAINES.map((d) => [d, d === 'memoire-travail' ? 'fragile' : 'preservee'])) as Record<Domaine, NiveauFonction>);
    const e = exercicesDuProfil(seul, 0);
    expect(new Set(e).size).toBe(3);
    for (const x of e) expect(EXERCICES[x].domaine).toBe('memoire-travail');
  });
});

describe('séance pilotée par le profil', () => {
  it('ouvre sur les rappels, encode, travaille, révise, puis rappelle l’encodage', () => {
    const c = composerSeance({ date: '2026-11-23', jourRepos: 0, domainePrioritaire: 'acces-lexical', historique: [], rappelsDus: [{ id: 'r', listeId: 'l:8' }], profil: profil() });
    if (!c.disponible) throw new Error('séance attendue');
    const types = c.blocs.map((b) => (b.type === 'exercice' ? `${b.role}` : b.type));
    expect(types[0]).toBe('rappel-differe');
    expect(c.blocs[1]).toMatchObject({ type: 'exercice', exercice: 'liste-strategies', role: 'encodage' });
    expect(types).not.toContain('echauffement');
    expect(types.at(-2)).toBe('repetition-espacee');
    expect(types.at(-1)).toBe('rappel-fin');
  });

  it('ne prévoit pas de rappel de fin de séance après la méthode des lieux, ni d’encodage si la mémoire épisodique est préservée', () => {
    const { toutes } = simuler(profil(), 10);
    for (const blocs of toutes) {
      const enc = blocs.find((b) => b.type === 'exercice' && b.role === 'encodage');
      const rappel = blocs.some((b) => b.type === 'rappel-fin');
      expect(rappel).toBe(enc?.type === 'exercice' && (enc.exercice === 'liste-strategies' || enc.exercice === 'paragraphe'));
    }
    const sans = simuler(profil({ 'memoire-episodique': 'preservee' }), 6).toutes;
    for (const blocs of sans) {
      expect(blocs.some((b) => b.type === 'exercice' && b.role === 'encodage')).toBe(false);
      expect(blocs.some((b) => b.type === 'rappel-fin')).toBe(false);
    }
  });

  it('entretient la vitesse préservée par une double décision par semaine, et garde le volet comportemental hebdomadaire', () => {
    const { historique } = simuler(profil(), 24);
    const avecDD = historique.filter((s) => s.exercices.includes('double-decision'));
    expect(avecDD.length).toBeGreaterThanOrEqual(3);
    expect(avecDD.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < avecDD.length; i++) {
      expect(new Date(avecDD[i]!.date).getTime() - new Date(avecDD[i - 1]!.date).getTime()).toBeGreaterThanOrEqual(7 * 86_400_000);
    }
    expect(historique.filter((s) => s.comportemental).length).toBeGreaterThanOrEqual(3);
    expect(doubleDecisionHebdomadaire([{ date: '2026-11-23', exercices: ['double-decision'] }], '2026-11-29')).toBe(false);
    expect(doubleDecisionHebdomadaire([{ date: '2026-11-23', exercices: ['double-decision'] }], '2026-11-30')).toBe(true);
  });

  it('donne davantage de temps à un déficit léger qu’à une fragilité, et presque rien aux fonctions préservées', () => {
    const r = repartitionDuProfil(profil());
    const part = (d: string) => r.find((x) => x.domaine === d)?.part ?? 0;
    expect(part('memoire-travail')).toBeGreaterThan(part('attention'));
    expect(part('flexibilite')).toBeGreaterThan(part('attention-divisee'));
    expect(part('acces-lexical')).toBe(0);
    expect(part('vitesse')).toBeLessThanOrEqual(6);
    expect(part('strategies')).toBeGreaterThan(0);
    expect(r.reduce((s, x) => s + x.part, 0)).toBeGreaterThanOrEqual(98);
  });

  it('laisse inchangée la séance sans profil', () => {
    const c = composerSeance({ date: '2026-11-23', jourRepos: 0, domainePrioritaire: 'acces-lexical', historique: [], rappelsDus: [], profil: null });
    if (!c.disponible) throw new Error('séance attendue');
    expect(c.blocs[0]!.type).toBe('echauffement');
    expect(c.blocs.some((b) => b.type === 'rappel-fin')).toBe(false);
  });
});

describe('générateurs des nouveaux exercices', () => {
  it('remise en ordre : chiffres croissants puis lettres alphabétiques', () => {
    expect(G.attenduRemiseEnOrdre(['K', '7', 'B', '2'])).toBe('27BK');
    const a = creerAlea(3);
    for (let n = 3; n <= 9; n++) {
      const s = G.serieRemiseEnOrdre(n, a);
      expect(s).toHaveLength(n);
      expect(new Set(s).size).toBe(n);
      expect(s.some((c) => /\d/.test(c))).toBe(true);
      expect(s.some((c) => /[A-Z]/.test(c))).toBe(true);
    }
  });

  it('empan complexe : calculs justes ou faux, mots distincts, rappel dans l’ordre', () => {
    const a = creerAlea(5);
    for (let i = 0; i < 50; i++) {
      const j = G.jugementCalcul(a);
      const [x, op, y, , z] = j.texte.split(' ');
      const vrai = op === '+' ? Number(x) + Number(y) : Number(x) - Number(y);
      expect(Number(z) === vrai).toBe(j.juste);
    }
    const s = G.serieEmpanComplexe(5, a, ['un', 'deux', 'trois', 'quatre', 'cinq', 'six']);
    expect(new Set(s.map((x) => x.mot)).size).toBe(5);
    expect(G.motsDansLOrdre('Café, tôle  pain', ['cafe', 'tole', 'pain'])).toEqual({ positionsJustes: 3, toutJuste: true });
    expect(G.motsDansLOrdre('pain cafe', ['cafe', 'pain'])).toEqual({ positionsJustes: 0, toutJuste: false });
  });

  it('repérage : une case sur cinq est une cible ; tolérance d’une omission et d’une fausse alarme', () => {
    const a = creerAlea(9);
    for (let n = 1; n <= 9; n++) {
      const g = G.grilleReperage(n, a);
      const p = N.reperage(n);
      expect(g.cases).toHaveLength(p.cases);
      expect(g.cibles).toHaveLength(p.cibles);
      expect(g.cases.filter((c) => g.cibles.includes(c))).toHaveLength(Math.round(p.cases * 0.2));
    }
    const g = G.grilleReperage(4, a);
    const cibles = new Set(g.cases.flatMap((c, i) => (g.cibles.includes(c) ? [i] : [])));
    expect(G.corrigerReperage(g, cibles)).toMatchObject({ omissions: 0, fausses: 0, reussite: true });
    const moinsDeux = new Set([...cibles].slice(2));
    expect(G.corrigerReperage(g, moinsDeux)).toMatchObject({ omissions: 2, reussite: false });
  });

  it('indice de double tâche : 100 sans perte, pertes bornées, moyenne des deux tâches', () => {
    expect(G.indiceDoubleTache(0.9, 0.9, 0.8, 0.8).indice).toBe(100);
    expect(G.indiceDoubleTache(1, 0.8, 1, 1.2)).toMatchObject({ perteA: expect.closeTo(0.2, 5), perteB: 0, indice: 90 });
    expect(N.niveauApresDoubleTache(4, 90, 8)).toBe(5);
    expect(N.niveauApresDoubleTache(4, 60, 8)).toBe(3);
    expect(N.niveauApresDoubleTache(8, 95, 8)).toBe(8);
  });

  it('vigilance : environ une lettre sur neuf à ignorer', () => {
    const a = creerAlea(1);
    const essais = Array.from({ length: 2000 }, () => G.essaiVigilance(5, a));
    const nogo = essais.filter((e) => e.attendue === null).length / essais.length;
    expect(nogo).toBeGreaterThan(0.08);
    expect(nogo).toBeLessThan(0.14);
  });
});

describe('rappel de fin de séance', () => {
  it('est enregistré avec vos indices, ne se reporte pas au lendemain et est marqué fait', async () => {
    const db = await ouvrirBase('programme-rappel');
    const s = await P.ouvrirSeance(db, '2026-11-24', { sommeilHeures: null, fatigue: null }, [], null);
    await P.enregistrerBloc(db, s, '0:liste-strategies', {
      ...resultatVide('liste-strategies'), rappelListe: 'lis-s01-001:8', rappelSeance: { listeId: 'lis-s01-001:8', indices: ['repas'] },
    }, '2026-11-24');
    const r = await P.rappelDeSeance(db, s.id);
    expect(r).toMatchObject({ moment: 'seance', indices: ['repas'], echeance: '2026-11-24' });
    // le rappel du lendemain reste distinct ; celui de la séance n'en fait pas partie
    expect(await P.rappelsDus(db, '2026-11-24')).toEqual([]);
    expect(await P.rappelsDus(db, '2026-11-25')).toHaveLength(1);
    await P.enregistrerBloc(db, s, '5:rappel-fin', resultatVide('liste-strategies'), '2026-11-24');
    expect(await P.rappelDeSeance(db, s.id)).toBeNull();
  });
});
