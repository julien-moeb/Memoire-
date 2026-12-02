/** Générateurs d'essais des exercices à choix rapide. Fonctions pures, testées. */
import { choisir, entier, melanger, type Alea } from '../moteur/alea';
import { COULEURS } from '../bilan/generateurs';
import type { EssaiChoixGenere, OptionChoix } from './composants/BlocChoix';
import * as N from './niveaux';
import type { ItemDiscrimination, ItemIntrus } from '../contenu/schemas';

const OPTIONS_MOT: OptionChoix[] = [
  { valeur: 'mot', libelle: 'Mot', touche: 'f' },
  { valeur: 'non-mot', libelle: 'Pas un mot', touche: 'j' },
];

export function essaiDecisionLexicale(niveau: number, alea: Alea, mots: readonly string[], pseudo: readonly string[]): EssaiChoixGenere {
  const estMot = alea() < 0.5;
  const texte = choisir(estMot ? mots : pseudo, alea);
  return { itemId: null, texte, options: OPTIONS_MOT, attendue: estMot ? 'mot' : 'non-mot', delaiMaxMs: N.decisionLexicale(niveau).delaiMaxMs };
}

export const SYMBOLES = ['◆', '●', '▲', '■', '★', '✚', '◗', '◖', '▼', '◉'];

/** Deux suites de symboles identiques ou différant d'un seul symbole (à position quelconque). */
export function essaiAppariement(niveau: number, alea: Alea): EssaiChoixGenere {
  const { longueur, delaiMaxMs } = N.appariement(niveau);
  const a = Array.from({ length: longueur }, () => choisir(SYMBOLES, alea));
  const b = [...a];
  const pareil = alea() < 0.5;
  if (!pareil) {
    const k = entier(alea, 0, longueur - 1);
    b[k] = choisir(SYMBOLES.filter((s) => s !== a[k]), alea);
  }
  return {
    texte: `${a.join(' ')}\n${b.join(' ')}`,
    taille: '2rem',
    options: [
      { valeur: 'pareil', libelle: 'Pareil', touche: 'f' },
      { valeur: 'different', libelle: 'Différent', touche: 'j' },
    ],
    attendue: pareil ? 'pareil' : 'different',
    delaiMaxMs,
  };
}

const LETTRES_GO = ['A', 'B', 'D', 'E', 'H', 'K', 'M', 'P', 'R', 'S', 'T', 'V'];

export function essaiGoNogo(niveau: number, alea: Alea): EssaiChoixGenere {
  const { delaiMaxMs, intervalleMs } = N.goNogo(niveau);
  const nogo = alea() < 0.2;
  return {
    texte: nogo ? 'X' : choisir(LETTRES_GO, alea),
    options: [{ valeur: 'go', libelle: 'Appuyer', touche: 'espace' }],
    attendue: nogo ? null : 'go',
    delaiMaxMs,
    intervalleMs,
  };
}

export function essaiStroop(niveau: number, alea: Alea): EssaiChoixGenere {
  const { delaiMaxMs, partConflit } = N.stroop(niveau);
  const encre = choisir(COULEURS, alea);
  const conflit = alea() < partConflit;
  const mot = conflit ? choisir(COULEURS.filter((c) => c.nom !== encre.nom), alea) : encre;
  return {
    texte: mot.nom.toUpperCase(),
    couleur: encre.valeur,
    options: COULEURS.map((c) => ({ valeur: c.nom, libelle: c.nom[0]!.toUpperCase() + c.nom.slice(1), touche: c.cle })),
    attendue: encre.nom,
    delaiMaxMs,
  };
}

const VOYELLES = ['A', 'E', 'I', 'U'];
const CONSONNES = ['G', 'K', 'M', 'R'];

/**
 * Alternance indicée en séquences AABB : la règle change tous les deux essais.
 * Règle « chiffre » : pair ou impair ; règle « lettre » : voyelle ou consonne.
 * Une même touche sert pour « pair » et « voyelle », l'autre pour « impair » et « consonne ».
 */
export function essaiAlternance(niveau: number, alea: Alea, index: number): EssaiChoixGenere {
  const regle = Math.floor(index / 2) % 2 === 0 ? 'chiffre' : 'lettre';
  const lettre = alea() < 0.5 ? choisir(VOYELLES, alea) : choisir(CONSONNES, alea);
  const chiffre = entier(alea, 2, 9);
  const gauche = regle === 'chiffre' ? chiffre % 2 === 0 : VOYELLES.includes(lettre);
  return {
    contexte: regle === 'chiffre' ? 'Le chiffre : pair ou impair ?' : 'La lettre : voyelle ou consonne ?',
    texte: `${chiffre}${lettre}`,
    options: [
      { valeur: 'gauche', libelle: 'Pair / voyelle', touche: 'f' },
      { valeur: 'droite', libelle: 'Impair / consonne', touche: 'j' },
    ],
    attendue: gauche ? 'gauche' : 'droite',
    delaiMaxMs: N.alternance(niveau).delaiMaxMs,
  };
}

/** Délai généreux des exercices lexicaux : la précision prime, pas la vitesse. */
export const DELAI_LEXICAL_MS = 20_000;

export function essaiDiscrimination(item: ItemDiscrimination, alea: Alea): EssaiChoixGenere {
  const options = melanger(item.options, alea).map((o, k) => ({ valeur: o, libelle: o, touche: String(k + 1) }));
  return {
    itemId: item.id,
    contexte: item.phrase.replace('___', '…'),
    texte: '',
    options,
    attendue: item.reponse,
    delaiMaxMs: DELAI_LEXICAL_MS,
    explication: item.explication,
  };
}

export function essaiIntrus(item: ItemIntrus, alea: Alea): EssaiChoixGenere {
  const options = melanger(item.mots, alea).map((o, k) => ({ valeur: o, libelle: o, touche: String(k + 1) }));
  return {
    itemId: item.id,
    contexte: 'Quel mot ne va pas avec les autres ?',
    texte: '',
    options,
    attendue: item.intrus,
    delaiMaxMs: DELAI_LEXICAL_MS,
    explication: item.explication,
  };
}

/** Flux n-back : environ 30 % de cibles, et quelques leurres à n − 1 pour éviter la simple familiarité. */
export function fluxNBack(n: number, longueur: number, alea: Alea): { lettre: string; cible: boolean }[] {
  const lettres = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V'];
  const r: { lettre: string; cible: boolean }[] = [];
  for (let i = 0; i < longueur; i++) {
    if (i >= n && alea() < 0.3) {
      r.push({ lettre: r[i - n]!.lettre, cible: true });
      continue;
    }
    let l = choisir(lettres, alea);
    // un leurre n − 1 de temps en temps, mais jamais de cible involontaire
    if (i >= n - 1 && n > 1 && alea() < 0.1) l = r[i - (n - 1)]!.lettre;
    while (i >= n && l === r[i - n]!.lettre) l = choisir(lettres, alea);
    r.push({ lettre: l, cible: false });
  }
  return r;
}

/** Vigilance : réponse à chaque lettre, sauf à la lettre X, rare (environ une sur neuf). */
export function essaiVigilance(niveau: number, alea: Alea): EssaiChoixGenere {
  const { delaiMaxMs, intervalleMs, partNogo } = N.vigilance(niveau);
  const nogo = alea() < partNogo;
  return {
    texte: nogo ? 'X' : choisir(LETTRES_GO, alea),
    options: [{ valeur: 'go', libelle: 'Appuyer', touche: 'espace' }],
    attendue: nogo ? null : 'go',
    delaiMaxMs,
    intervalleMs,
  };
}

const LETTRES_ORDRE = ['B', 'D', 'F', 'H', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T'];

/** Suite de chiffres (1 à 9) et de lettres mêlés, sans répétition, avec au moins un chiffre et une lettre. */
export function serieRemiseEnOrdre(longueur: number, alea: Alea): string[] {
  const nChiffres = Math.max(1, Math.min(longueur - 1, Math.round(longueur / 2 + (alea() - 0.5))));
  const chiffres = melanger(['1', '2', '3', '4', '5', '6', '7', '8', '9'], alea).slice(0, nChiffres);
  const lettres = melanger(LETTRES_ORDRE, alea).slice(0, longueur - nChiffres);
  return melanger([...chiffres, ...lettres], alea);
}

/** Réponse attendue : les chiffres en ordre croissant, puis les lettres en ordre alphabétique. */
export function attenduRemiseEnOrdre(serie: readonly string[]): string {
  const chiffres = serie.filter((c) => /\d/.test(c)).sort();
  const lettres = serie.filter((c) => !/\d/.test(c)).sort((a, b) => a.localeCompare(b));
  return [...chiffres, ...lettres].join('');
}

export interface JugementCalcul {
  texte: string;
  juste: boolean;
}

/** Calcul simple à juger : addition ou soustraction à deux chiffres, juste une fois sur deux. */
export function jugementCalcul(alea: Alea): JugementCalcul {
  const addition = alea() < 0.6;
  const a = entier(alea, addition ? 3 : 11, addition ? 9 : 19);
  const b = entier(alea, 2, 9);
  const vrai = addition ? a + b : a - b;
  const juste = alea() < 0.5;
  const ecart = choisir([-2, -1, 1, 2], alea);
  return { texte: `${a} ${addition ? '+' : '−'} ${b} = ${juste ? vrai : vrai + ecart}`, juste };
}

/** Série de l'empan complexe : k calculs à juger, chacun suivi d'un mot à retenir (sans doublon). */
export function serieEmpanComplexe(k: number, alea: Alea, mots: readonly string[]): { jugement: JugementCalcul; mot: string }[] {
  const choisis = melanger(mots, alea).slice(0, k);
  return choisis.map((mot) => ({ jugement: jugementCalcul(alea), mot }));
}

/** Les mots rappelés sont-ils exactement ceux de la série, dans l'ordre ? */
export function motsDansLOrdre(saisie: string, attendus: readonly string[]): { positionsJustes: number; toutJuste: boolean } {
  const donnes = saisie.split(/[\s,;]+/).map((m) => m.trim()).filter(Boolean);
  const norm = (m: string) => m.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const positionsJustes = attendus.filter((m, i) => donnes[i] !== undefined && norm(donnes[i]!) === norm(m)).length;
  return { positionsJustes, toutJuste: positionsJustes === attendus.length && donnes.length === attendus.length };
}

/** Symboles du repérage : formes distinctes, sans chiffres, pour ne reproduire aucune épreuve clinique. */
export const SYMBOLES_REPERAGE = ['◆', '●', '▲', '■', '★', '✚', '▼', '◉', '✕'];

export interface GrilleReperage {
  cases: string[];
  cibles: string[];
  colonnes: number;
}

/** Grille du repérage : une part fixe de cibles réparties au hasard parmi des distracteurs. */
export function grilleReperage(niveau: number, alea: Alea): GrilleReperage {
  const { cibles: nCibles, cases: nCases, colonnes, partCibles } = N.reperage(niveau);
  const cibles = melanger(SYMBOLES_REPERAGE, alea).slice(0, nCibles);
  const distracteurs = SYMBOLES_REPERAGE.filter((s) => !cibles.includes(s));
  const nbCibles = Math.round(nCases * partCibles);
  const cases = [
    ...Array.from({ length: nbCibles }, (_, i) => cibles[i % nCibles]!),
    ...Array.from({ length: nCases - nbCibles }, () => choisir(distracteurs, alea)),
  ];
  return { cases: melanger(cases, alea), cibles, colonnes };
}

/** Bilan d'une grille : cibles omises, cases touchées à tort ; réussite si au plus une de chaque. */
export function corrigerReperage(g: GrilleReperage, touchees: ReadonlySet<number>): { omissions: number; fausses: number; cibles: number; reussite: boolean } {
  let omissions = 0;
  let fausses = 0;
  let cibles = 0;
  g.cases.forEach((s, i) => {
    const estCible = g.cibles.includes(s);
    if (estCible) cibles++;
    if (estCible && !touchees.has(i)) omissions++;
    if (!estCible && touchees.has(i)) fausses++;
  });
  return { omissions, fausses, cibles, reussite: omissions <= 1 && fausses <= 1 };
}

/**
 * Indice d'efficience en double tâche, sur le modèle de l'indice μ : 100 × (1 − moyenne des pertes relatives),
 * chaque perte étant bornée entre 0 et 1. 100 signifie aucune perte en double tâche.
 */
export function indiceDoubleTache(simpleA: number, doubleA: number, simpleB: number, doubleB: number): { perteA: number; perteB: number; indice: number } {
  const perte = (s: number, d: number) => (s > 0 ? Math.min(1, Math.max(0, (s - d) / s)) : 0);
  const perteA = perte(simpleA, doubleA);
  const perteB = perte(simpleB, doubleB);
  return { perteA, perteB, indice: Math.round(100 * (1 - (perteA + perteB) / 2) * 10) / 10 };
}
