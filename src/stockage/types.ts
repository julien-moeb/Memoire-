/** Modèle de données local. Toutes ces données restent sur l'appareil. */
import type { DateLocale } from '../moteur/dates';
import type { EtatCarte } from '../moteur/sm2';
import type { EtatEscalier } from '../moteur/escalier';

export const DOMAINES = [
  'acces-lexical',
  'vitesse',
  'memoire-travail',
  'memoire-episodique',
  'attention',
  'attention-divisee',
  'flexibilite',
] as const;
export type Domaine = (typeof DOMAINES)[number];

export const NOMS_DOMAINES: Record<Domaine, string> = {
  'acces-lexical': 'Accès lexical',
  vitesse: 'Vitesse de traitement',
  'memoire-travail': 'Mémoire de travail',
  'memoire-episodique': 'Mémoire épisodique',
  attention: 'Attention soutenue',
  'attention-divisee': 'Attention divisée',
  flexibilite: 'Flexibilité et inhibition',
};

export type Theme = 'auto' | 'clair' | 'sombre';

export interface Reglages {
  id: 'reglages';
  theme: Theme;
  /** Échelle de police en pourcentage (90 à 130). */
  taillePolice: number;
  /** Jour de repos : 0 = dimanche … 6 = samedi. */
  jourRepos: number;
  domainePrioritaire: Domaine;
  ponderations: Record<Domaine, number>;
  ignorerAccents: boolean;
  /** Mode oral : le mot est dit à voix haute puis autoévalué, au lieu d'être tapé. */
  modeOral: boolean;
  derniereSauvegarde: string | null;
  /**
   * Profil de programme saisi par la personne (par exemple à partir d'un bilan réalisé ailleurs).
   * Il reste sur l'appareil ; lorsqu'il est renseigné, il remplace le domaine prioritaire unique.
   */
  profil: ProfilProgramme | null;
}

/** Niveau indiqué pour une fonction : il détermine la part de temps qui lui est consacrée. */
export type NiveauFonction = 'preservee' | 'fragile' | 'deficit-leger';

export interface ProfilProgramme {
  niveaux: Record<Domaine, NiveauFonction>;
  /** Origine du profil, en clair (« bilan du … »), facultative. */
  source: string;
  modifieLe: string;
}

export interface Appareil {
  id: string;
  creeLe: string;
  userAgent: string;
  largeurEcran: number;
  hauteurEcran: number;
  ratioPixels: number;
  frequenceHz: number;
  periodeMs: number;
  /** Écart-type des intervalles entre images, en ms. */
  gigueMs: number;
}

export interface ContexteSeance {
  sommeilHeures: number | null;
  fatigue: 1 | 2 | 3 | 4 | 5 | null;
}

export interface Seance {
  id: string;
  date: DateLocale;
  debut: string;
  fin: string | null;
  contexte: ContexteSeance;
  plan: string[];
  blocsRealises: string[];
  appareilId: string | null;
}

export interface Bilan {
  /** `${groupe}-p${partie}` */
  id: string;
  /** Identifiant commun aux deux parties d'un même bilan. */
  groupe: string;
  date: DateLocale;
  debut: string;
  fin: string;
  forme: 'A' | 'B' | 'C' | 'D';
  partie: 1 | 2;
  metriques: Record<string, number>;
  scoresDomaines: Partial<Record<Domaine, number>>;
  appareilId: string | null;
}

export interface Essai {
  id?: number;
  seanceId: string | null;
  bilanId: string | null;
  exerciceId: string;
  itemId: string | null;
  date: DateLocale;
  horodatage: string;
  niveau: number | null;
  stimulus: string;
  reponse: string;
  correcte: boolean | null;
  tempsReponseMs: number | null;
  ecartAffichageMs: number | null;
  indice: 'aucun' | 'semantique' | 'syllabe' | null;
}

export interface Resultat {
  id?: number;
  seanceId: string | null;
  bilanId: string | null;
  exerciceId: string;
  domaine: Domaine;
  date: DateLocale;
  metrique: string;
  unite: string;
  valeur: number;
  niveauDepart: number | null;
  niveauArrivee: number | null;
}

export interface EscalierEnregistre {
  exerciceId: string;
  etat: EtatEscalier;
}

export interface Carte {
  id: string;
  paquet: string;
  itemId: string;
  etat: EtatCarte;
  /** Carte personnelle issue du journal : le mot cherché et ce qui permettra de le retrouver. */
  perso?: MotPersonnel;
}

/** Mot cherché consigné dans le journal, devenu carte de révision. */
export interface MotPersonnel {
  mot: string;
  /** Définition ou contexte que vous avez noté pour vous le faire retrouver. */
  indice: string | null;
  /** Mot employé à la place, le cas échéant. */
  motProduit: string | null;
  episodeId: string;
}

export interface Confusion {
  /** « attendu→choisi » */
  id: string;
  attendu: string;
  choisi: string;
  erreurs: number;
  derniere: DateLocale;
}

export interface Episode {
  id: string;
  dateHeure: string;
  situation: 'reunion' | 'ecrit' | 'telephone' | 'echange-informel' | 'presentation' | 'autre';
  interlocuteur: 'hierarchie' | 'pairs' | 'partenaires' | 'public' | 'proches' | 'autre';
  enjeu: 1 | 2 | 3 | 4 | 5;
  fatigue: 1 | 2 | 3 | 4 | 5;
  motCherche: string | null;
  motProduit: string | null;
  strategie: string | null;
  issue: 'immediate' | 'differee' | 'non-retrouve';
  notes: string;
  /** Repères facultatifs : vous meniez plusieurs choses de front ; qualité de la nuit précédente (1 à 5). */
  doubleTache?: boolean | null;
  qualiteNuit?: 1 | 2 | 3 | 4 | 5 | null;
}

export interface Lieu {
  id: string;
  nom: string;
  etapes: string[];
}

export interface RappelDiffere {
  id: string;
  listeId: string;
  apprisLe: DateLocale;
  echeance: DateLocale;
  statut: 'en-attente' | 'fait' | 'expire';
  /** `seance` : rappel en fin de séance, le jour même ; absent ou `lendemain` : rappel à la séance suivante. */
  moment?: 'lendemain' | 'seance';
  /** Indices que vous vous êtes donnés à l'encodage, dans l'ordre des mots. */
  indices?: string[];
}

export interface Annotation {
  id: string;
  date: DateLocale;
  texte: string;
}

export interface Meta {
  cle: string;
  valeur: string | number;
}
