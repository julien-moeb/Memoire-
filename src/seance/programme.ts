/**
 * Profil de programme : passage des niveaux indiqués par la personne (fonction préservée, fragile,
 * déficit léger) à une répartition du temps d'entraînement. Fonctions pures, testées.
 *
 * Principe : une fonction préservée n'est plus entraînée qu'en entretien ; le temps libéré va aux
 * fonctions fragiles, et davantage encore à celles qui présentent un déficit léger.
 */
import { DOMAINES, type Domaine, type NiveauFonction, type ProfilProgramme } from '../stockage/types';
import { EXERCICES, EXERCICES_PROGRAMME, ROTATION_ENCODAGE, type IdExercice } from './catalogue';

export const POIDS_NIVEAU: Record<NiveauFonction, number> = { preservee: 0, fragile: 2, 'deficit-leger': 3 };

export const LIBELLES_NIVEAU: Record<NiveauFonction, string> = {
  preservee: 'Préservée',
  fragile: 'Fragile',
  'deficit-leger': 'Déficit léger',
};

/** Nombre de créneaux ciblés par séance (hors encodage et rappel de la mémoire épisodique). */
export const CRENEAUX_CIBLES = 3;

export function profilNeutre(maintenant = new Date()): ProfilProgramme {
  return {
    niveaux: Object.fromEntries(DOMAINES.map((d) => [d, 'fragile'])) as Record<Domaine, NiveauFonction>,
    source: '',
    modifieLe: maintenant.toISOString(),
  };
}

/** Domaines tournant dans les créneaux ciblés, avec leur poids. La mémoire épisodique a son créneau propre. */
export function poidsRotation(profil: ProfilProgramme): [Exclude<Domaine, 'memoire-episodique'>, number][] {
  const domaines = DOMAINES.filter((d): d is Exclude<Domaine, 'memoire-episodique'> => d !== 'memoire-episodique');
  const poids = domaines.map((d) => [d, POIDS_NIVEAU[profil.niveaux[d] ?? 'fragile']] as [Exclude<Domaine, 'memoire-episodique'>, number]);
  if (poids.some(([, p]) => p > 0)) return poids.filter(([, p]) => p > 0);
  // Tout est indiqué comme préservé : rotation équilibrée, hors vitesse (entretenue à part).
  return domaines.filter((d) => d !== 'vitesse').map((d) => [d, 1]);
}

export const encodageActif = (profil: ProfilProgramme) => POIDS_NIVEAU[profil.niveaux['memoire-episodique'] ?? 'fragile'] > 0;
export const vitesseEnEntretien = (profil: ProfilProgramme) => (profil.niveaux.vitesse ?? 'fragile') === 'preservee';

/**
 * Tourniquet pondéré lissé (smooth weighted round-robin) : sur toute fenêtre, chaque domaine reçoit
 * une part de créneaux proportionnelle à son poids, et les domaines sont entrelacés plutôt que groupés.
 * La séquence ne dépend que des poids : la séance de rang r utilise les créneaux r × 3 à r × 3 + 2.
 */
export function sequenceDomaines<D extends string>(poids: readonly (readonly [D, number])[], n: number): D[] {
  const total = poids.reduce((s, [, p]) => s + p, 0);
  if (total <= 0 || poids.length === 0) return [];
  const courant = poids.map(() => 0);
  const r: D[] = [];
  for (let i = 0; i < n; i++) {
    let meilleur = 0;
    for (let k = 0; k < poids.length; k++) {
      courant[k]! += poids[k]![1];
      if (courant[k]! > courant[meilleur]!) meilleur = k;
    }
    courant[meilleur]! -= total;
    r.push(poids[meilleur]![0]);
  }
  return r;
}

/**
 * Exercices des créneaux ciblés de la séance de rang `rang`. Dans chaque domaine, les exercices se
 * succèdent dans l'ordre de leur liste, à chaque nouvelle occurrence du domaine. Si un domaine revient
 * deux fois dans la même séance, il fournit deux exercices différents.
 */
export function exercicesDuProfil(profil: ProfilProgramme, rang: number): IdExercice[] {
  const seq = sequenceDomaines(poidsRotation(profil), (rang + 1) * CRENEAUX_CIBLES);
  const occurrences = new Map<string, number>();
  const res: IdExercice[] = [];
  seq.forEach((d, i) => {
    const k = occurrences.get(d) ?? 0;
    occurrences.set(d, k + 1);
    if (i < rang * CRENEAUX_CIBLES) return;
    const pool = EXERCICES_PROGRAMME[d];
    let e = pool[k % pool.length]!;
    for (let j = 1; res.includes(e) && j < pool.length; j++) e = pool[(k + j) % pool.length]!;
    res.push(e);
  });
  return res;
}

/** Exercice d'encodage du début de séance (liste, note ou méthode des lieux), en rotation. */
export const encodageDuJour = (rang: number): IdExercice => ROTATION_ENCODAGE[rang % ROTATION_ENCODAGE.length]!;

/** Un rappel en fin de séance n'a de sens que pour ce qui a été appris en début de séance. */
export const avecRappelFin = (e: IdExercice) => e === 'liste-strategies' || e === 'paragraphe';

export interface PartDomaine {
  domaine: Domaine | 'strategies';
  minutes: number;
  part: number;
}

/** Répartition du temps entre domaines, à partir des durées des blocs (en minutes par semaine type). */
export function repartitionDesBlocs(
  blocs: readonly { type: string; exercice?: IdExercice; dureeMs?: number }[],
): PartDomaine[] {
  const minutes = new Map<Domaine | 'strategies', number>();
  const ajouter = (d: Domaine | 'strategies', ms: number) => minutes.set(d, (minutes.get(d) ?? 0) + ms / 60_000);
  for (const b of blocs) {
    if (b.type === 'exercice' && b.exercice) ajouter(EXERCICES[b.exercice].domaine, b.dureeMs ?? 0);
    else if (b.type === 'comportemental') ajouter('strategies', b.dureeMs ?? 0);
    else if (b.type === 'rappel-fin') ajouter('memoire-episodique', 90_000);
  }
  const total = [...minutes.values()].reduce((s, v) => s + v, 0);
  return [...minutes.entries()]
    .map(([domaine, m]) => ({ domaine, minutes: Math.round(m), part: total ? Math.round((m / total) * 100) : 0 }))
    .sort((a, b) => b.part - a.part);
}
