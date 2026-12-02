/**
 * Exercices d'attention sous charge : repérage de cibles (attention sélective, exactitude avant vitesse),
 * deux tâches à priorité variable et le mot juste sous charge (attention divisée).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { enregistrerReponse, estimationSeuil, type EtatEscalier } from '../../moteur/escalier';
import { choisir, entier } from '../../moteur/alea';
import { Bouton } from '../../ui/composants';
import { haptique } from '../../ui/haptique';
import { Cadre, MotJuste } from './Lexicaux';
import { useTempsRestant } from '../composants/temps';
import { corrigerReperage, grilleReperage, indiceDoubleTache, type GrilleReperage } from '../generateurs';
import * as C from '../contenu';
import * as N from '../niveaux';
import { EXERCICES } from '../catalogue';
import { resultatVide, type EssaiExercice, type PropsExercice, type ResultatExercice } from '../types';

/* ---------- Exercice 27 : repérage de cibles ---------- */

export function Reperage({ dureeMs, escalier, alea, onTerminer }: PropsExercice) {
  const etat = useRef<EtatEscalier>(escalier!);
  const essais = useRef<EssaiExercice[]>([]);
  const [grille, setGrille] = useState<GrilleReperage | null>(null);
  const [touchees, setTouchees] = useState<Set<number>>(new Set());
  const [bilan, setBilan] = useState<ReturnType<typeof corrigerReperage> | null>(null);
  const [resteGrille, setResteGrille] = useState(0);
  const debutGrille = useRef(0);
  const { reste, ecoule } = useTempsRestant(dureeMs);
  const touchRef = useRef(touchees);
  touchRef.current = touchees;

  const nouvelle = () => {
    setGrille(grilleReperage(etat.current.niveau, alea));
    setTouchees(new Set());
    setBilan(null);
    debutGrille.current = performance.now();
  };

  const valider = (g: GrilleReperage, t: ReadonlySet<number>) => {
    const r = corrigerReperage(g, t);
    essais.current.push({
      itemId: null, niveau: etat.current.niveau, stimulus: `${g.cibles.join('')}|${g.cases.length} cases|${r.cibles} cibles`,
      reponse: `omissions ${r.omissions}, fausses ${r.fausses}`, correcte: r.reussite,
      tempsReponseMs: Math.round(performance.now() - debutGrille.current), ecartAffichageMs: null, indice: null,
    });
    etat.current = enregistrerReponse(etat.current, r.reussite);
    setBilan(r);
  };

  useEffect(() => {
    if (!grille || bilan) return;
    const max = N.reperage(etat.current.niveau).tempsMaxMs;
    const id = setInterval(() => {
      const r = max - (performance.now() - debutGrille.current);
      setResteGrille(Math.max(0, r));
      if (r <= 0) {
        clearInterval(id);
        valider(grille, touchRef.current);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grille, bilan]);

  const terminer = () => {
    const e = etat.current;
    // Le détail des omissions et des fausses alarmes reste dans les essais ; le niveau atteint est la métrique principale.
    onTerminer({
      ...resultatVide('reperage'), essais: essais.current, metrique: 'seuil', unite: 'niveau',
      valeur: Math.round((estimationSeuil(e, 6) ?? e.niveau) * 10) / 10,
      niveauDepart: escalier!.niveau, niveauArrivee: e.niveau, escalier: e,
    });
  };

  if (!grille) {
    return (
      <Cadre reste={reste} total={dureeMs}>
        <p className="text-center text-[1.0625rem] leading-relaxed">
          Balayez chaque grille ligne par ligne, de gauche à droite, comme on lit. Touchez chaque cible, puis relisez avant de valider.
        </p>
        <Bouton onClick={nouvelle}>Première grille</Bouton>
      </Cadre>
    );
  }
  const max = N.reperage(etat.current.niveau).tempsMaxMs;
  return (
    <Cadre reste={reste} total={dureeMs}>
      <div className="flex items-center justify-between">
        <p className="text-[1.0625rem]">
          Touchez tous les <span className="text-[1.5rem] font-semibold">{grille.cibles.join(' ')}</span>
        </p>
        {!bilan && <span className="text-[0.875rem] text-texte-2 tabular-nums">{Math.ceil(resteGrille / 1000)} s</span>}
      </div>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${grille.colonnes}, minmax(0, 1fr))` }} role="grid" aria-label="Grille de repérage">
        {grille.cases.map((s, i) => {
          const marquee = touchees.has(i);
          const estCible = grille.cibles.includes(s);
          const omise = bilan && estCible && !marquee;
          const fausse = bilan && !estCible && marquee;
          return (
            <button
              key={i}
              type="button"
              disabled={!!bilan}
              aria-pressed={marquee}
              aria-label={`${s}${marquee ? ', touché' : ''}`}
              onPointerDown={(e) => {
                e.preventDefault();
                haptique(4);
                setTouchees((t) => {
                  const u = new Set(t);
                  if (u.has(i)) u.delete(i);
                  else u.add(i);
                  return u;
                });
              }}
              className={`aspect-square rounded-[8px] text-[1.25rem] select-none ${
                omise ? 'bg-[#ff9f0a]/40' : fausse ? 'bg-[#ff3b30]/30' : marquee ? 'bg-accent text-sur-accent' : 'bg-surface shadow-sm'
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
      {!bilan && (
        <>
          <div className="h-1 overflow-hidden rounded bg-surface-2" aria-hidden="true">
            <div className="h-full bg-texte-2/40" style={{ width: `${(resteGrille / max) * 100}%` }} />
          </div>
          <Bouton onClick={() => valider(grille, touchees)}>J'ai vérifié, je valide</Bouton>
        </>
      )}
      {bilan && (
        <>
          <p role="status" className="text-center text-[1.0625rem]">
            {bilan.omissions === 0 && bilan.fausses === 0
              ? 'Toutes les cibles, sans erreur.'
              : `${bilan.omissions} cible${bilan.omissions > 1 ? 's' : ''} omise${bilan.omissions > 1 ? 's' : ''} (en orange), ${bilan.fausses} case${bilan.fausses > 1 ? 's' : ''} touchée${bilan.fausses > 1 ? 's' : ''} à tort (en rouge).`}
          </p>
          <Bouton onClick={() => (ecoule() ? terminer() : nouvelle())}>{ecoule() ? 'Terminer' : 'Grille suivante'}</Bouton>
        </>
      )}
    </Cadre>
  );
}

/* ---------- Exercice 29 : deux tâches, une priorité ---------- */

type Priorite = 'mots' | 'cases' | 'egale';
interface PhaseDT {
  type: 'mots' | 'cases' | 'double';
  priorite?: Priorite;
  dureeMs: number;
}
interface StatPhase {
  mots: { n: number; justes: number };
  cases: { n: number; touchees: number; fausses: number };
}

const LIBELLE_PRIORITE: Record<Priorite, string> = {
  mots: 'Priorité aux mots : ne laissez passer aucun mot ; les cases viennent ensuite.',
  cases: 'Priorité aux cases : touchez chaque case allumée ; les mots viennent ensuite.',
  egale: 'Priorité égale : partagez votre attention entre les deux.',
};

/** Plan d'un bloc : chaque tâche seule (référence), puis trois blocs doubles à priorité changeante. */
export function planDoubleTache(dureeMs: number): PhaseDT[] {
  const u = Math.max(20_000, Math.round((dureeMs - 30_000) / 6.5));
  return [
    { type: 'mots', dureeMs: u },
    { type: 'cases', dureeMs: u },
    { type: 'double', priorite: 'mots', dureeMs: Math.round(u * 1.5) },
    { type: 'double', priorite: 'cases', dureeMs: Math.round(u * 1.5) },
    { type: 'double', priorite: 'egale', dureeMs: Math.round(u * 1.5) },
  ];
}

const tauxMots = (s: StatPhase) => (s.mots.n ? s.mots.justes / s.mots.n : NaN);
const tauxCases = (s: StatPhase) => (s.cases.n ? Math.max(0, s.cases.touchees - s.cases.fausses) / s.cases.n : NaN);
const pct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)} %` : 'non mesuré');

export function DoubleTachePV({ dureeMs, escalier, alea, onTerminer }: PropsExercice) {
  const plan = useMemo(() => planDoubleTache(dureeMs), [dureeMs]);
  const niveau = escalier!.niveau;
  const p = N.doubleTachePV(niveau);
  const { mots: listeMots, pseudoMots } = useMemo(() => C.motsDecision(), []);
  const [index, setIndex] = useState(0);
  const [ecran, setEcran] = useState<'consigne' | 'actif' | 'retour'>('consigne');
  const [stimulus, setStimulus] = useState<string>('');
  const [caseAllumee, setCaseAllumee] = useState<number | null>(null);
  const stats = useRef<StatPhase[]>([]);
  const courant = useRef<StatPhase>({ mots: { n: 0, justes: 0 }, cases: { n: 0, touchees: 0, fausses: 0 } });
  const motAttendu = useRef<{ attendue: 'mot' | 'non-mot'; repondu: boolean } | null>(null);
  const caseRef = useRef<{ i: number; touchee: boolean } | null>(null);
  const phase = plan[index]!;

  const repondreMot = (v: 'mot' | 'non-mot') => {
    const m = motAttendu.current;
    if (!m || m.repondu) return;
    m.repondu = true;
    if (v === m.attendue) courant.current.mots.justes++;
    haptique(4);
    setStimulus('');
  };
  const toucherCase = (i: number) => {
    const c = caseRef.current;
    if (c && c.i === i && !c.touchee) {
      c.touchee = true;
      courant.current.cases.touchees++;
      setCaseAllumee(null);
    } else courant.current.cases.fausses++;
    haptique(4);
  };

  useEffect(() => {
    const clavier = (e: KeyboardEvent) => {
      if (ecran !== 'actif') return;
      const k = e.key.toLowerCase();
      if (k === 'f') repondreMot('mot');
      else if (k === 'j') repondreMot('non-mot');
      else if (['1', '2', '3', '4'].includes(k)) toucherCase(Number(k) - 1);
    };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  });

  useEffect(() => {
    if (ecran !== 'actif') return;
    courant.current = { mots: { n: 0, justes: 0 }, cases: { n: 0, touchees: 0, fausses: 0 } };
    const minuteries: ReturnType<typeof setTimeout>[] = [];
    let actif = true;
    const avecMots = phase.type !== 'cases';
    const avecCases = phase.type !== 'mots';
    if (avecMots) {
      const tic = () => {
        if (!actif) return;
        const estMot = alea() < 0.5;
        motAttendu.current = { attendue: estMot ? 'mot' : 'non-mot', repondu: false };
        courant.current.mots.n++;
        setStimulus(choisir(estMot ? listeMots : pseudoMots, alea));
        minuteries.push(setTimeout(tic, p.intervalleMotMs));
      };
      minuteries.push(setTimeout(tic, 600));
    }
    if (avecCases) {
      const allumer = () => {
        if (!actif) return;
        const i = entier(alea, 0, 3);
        caseRef.current = { i, touchee: false };
        courant.current.cases.n++;
        setCaseAllumee(i);
        minuteries.push(setTimeout(() => setCaseAllumee((c) => (c === i ? null : c)), p.dureeCaseMs));
        const ecart = Math.max(p.dureeCaseMs + 200, Math.round(p.intervalleCaseMs * (0.6 + alea() * 0.8)));
        minuteries.push(setTimeout(allumer, ecart));
      };
      minuteries.push(setTimeout(allumer, 1200));
    }
    minuteries.push(
      setTimeout(() => {
        actif = false;
        stats.current[index] = { mots: { ...courant.current.mots }, cases: { ...courant.current.cases } };
        setStimulus('');
        setCaseAllumee(null);
        setEcran('retour');
      }, phase.dureeMs),
    );
    return () => {
      actif = false;
      minuteries.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran, index]);

  const terminer = () => {
    const s = stats.current;
    const simpleMots = tauxMots(s[0]!);
    const simpleCases = tauxCases(s[1]!);
    const doubles = s.slice(2);
    const moy = (f: (x: StatPhase) => number) => doubles.map(f).filter(Number.isFinite).reduce((a, b, _, t) => a + b / t.length, 0);
    const r = indiceDoubleTache(simpleMots, moy(tauxMots), simpleCases, moy(tauxCases));
    const nouveau = N.niveauApresDoubleTache(niveau, r.indice, EXERCICES['double-tache-pv'].niveauMax);
    const essais: EssaiExercice[] = plan.map((ph, i) => ({
      itemId: null, niveau, stimulus: `${ph.type}${ph.priorite ? `|${ph.priorite}` : ''}`,
      reponse: `mots ${s[i]?.mots.justes ?? 0}/${s[i]?.mots.n ?? 0}; cases ${s[i]?.cases.touchees ?? 0}/${s[i]?.cases.n ?? 0} (${s[i]?.cases.fausses ?? 0} à tort)`,
      correcte: null, tempsReponseMs: null, ecartAffichageMs: null, indice: null,
    }));
    const res: ResultatExercice = {
      ...resultatVide('double-tache-pv'), essais, metrique: 'indice-double-tache', unite: '%', valeur: r.indice,
      niveauDepart: niveau, niveauArrivee: nouveau, escalier: { ...escalier!, niveau: nouveau },
    };
    onTerminer(res);
  };

  if (ecran === 'consigne') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col justify-center gap-5 px-4">
        <p className="text-[0.875rem] text-texte-2">Bloc {index + 1} sur {plan.length} · niveau {niveau}</p>
        <h2 className="text-[1.5rem] font-semibold">
          {phase.type === 'mots' ? 'Les mots seuls' : phase.type === 'cases' ? 'Les cases seules' : 'Les deux à la fois'}
        </h2>
        <p className="text-[1.0625rem] leading-relaxed">
          {phase.type === 'mots' && "Pour chaque suite de lettres, indiquez s'il s'agit d'un mot (touche F) ou non (touche J)."}
          {phase.type === 'cases' && "Touchez la case dès qu'elle s'allume (touches 1 à 4 au clavier)."}
          {phase.type === 'double' && LIBELLE_PRIORITE[phase.priorite!]}
        </p>
        <Bouton onClick={() => setEcran('actif')}>Commencer</Bouton>
      </div>
    );
  }

  if (ecran === 'retour') {
    const s = stats.current[index]!;
    const ref0 = stats.current[0];
    const ref1 = stats.current[1];
    const dernier = index + 1 >= plan.length;
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col justify-center gap-4 px-4">
        <h2 className="text-[1.375rem] font-semibold">Bloc {index + 1} terminé</h2>
        <div className="space-y-2 rounded-[16px] bg-surface p-4 text-[1.0625rem] shadow-sm" role="status">
          {phase.type !== 'cases' && <p>Mots : {pct(tauxMots(s))}{phase.type === 'double' && ref0 ? ` (seuls : ${pct(tauxMots(ref0))})` : ''}</p>}
          {phase.type !== 'mots' && <p>Cases : {pct(tauxCases(s))}{phase.type === 'double' && ref1 ? ` (seules : ${pct(tauxCases(ref1))})` : ''}</p>}
          {phase.type === 'double' && phase.priorite !== 'egale' && (
            <p className="text-[0.9375rem] text-texte-2">
              Priorité demandée : {phase.priorite === 'mots' ? 'les mots' : 'les cases'}. L'objectif est que la tâche prioritaire reste proche de son
              niveau seule, quitte à céder sur l'autre.
            </p>
          )}
        </div>
        <Bouton onClick={() => (dernier ? terminer() : (setIndex(index + 1), setEcran('consigne')))}>{dernier ? 'Terminer' : 'Bloc suivant'}</Bouton>
      </div>
    );
  }

  const avecMots = phase.type !== 'cases';
  const avecCases = phase.type !== 'mots';
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col gap-6 px-4 py-6">
      {phase.priorite && <p className="text-center text-[0.875rem] text-texte-2">{phase.priorite === 'egale' ? 'Priorité égale' : phase.priorite === 'mots' ? 'Priorité aux mots' : 'Priorité aux cases'}</p>}
      <div className={`grid grid-cols-4 gap-3 ${avecCases ? '' : 'invisible'}`}>
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={`Case ${i + 1}${caseAllumee === i ? ', allumée' : ''}`}
            onPointerDown={(e) => { e.preventDefault(); toucherCase(i); }}
            className={`h-20 rounded-[14px] shadow-sm transition-colors duration-75 ${caseAllumee === i ? 'bg-accent' : 'bg-surface'}`}
          />
        ))}
      </div>
      <div className="flex min-h-32 items-center justify-center">
        {avecMots && <span className="text-[2.5rem] font-semibold select-none" aria-live="off">{stimulus}</span>}
      </div>
      <div className={`grid grid-cols-2 gap-3 ${avecMots ? '' : 'invisible'}`}>
        <button type="button" onPointerDown={(e) => { e.preventDefault(); repondreMot('mot'); }} className="min-h-[64px] rounded-[16px] bg-surface text-[1.0625rem] font-semibold shadow-sm active:bg-surface-2">
          Mot<span className="mt-1 block text-[0.75rem] font-normal text-texte-2">touche F</span>
        </button>
        <button type="button" onPointerDown={(e) => { e.preventDefault(); repondreMot('non-mot'); }} className="min-h-[64px] rounded-[16px] bg-surface text-[1.0625rem] font-semibold shadow-sm active:bg-surface-2">
          Pas un mot<span className="mt-1 block text-[0.75rem] font-normal text-texte-2">touche J</span>
        </button>
      </div>
    </div>
  );
}

/* ---------- Exercice 30 : le mot juste sous charge ---------- */

const INTERVALLE_QUESTION_MS = 40_000;
const COTES = ['top-0 left-0 right-0 h-3', 'bottom-0 left-0 right-0 h-3', 'top-0 bottom-0 left-0 w-3', 'top-0 bottom-0 right-0 w-3'];

/**
 * « Le mot juste », avec en tâche secondaire le comptage d'éclairs périphériques. Toutes les
 * 40 secondes environ, puis à la fin, le nombre d'éclairs vus depuis la dernière question est demandé.
 * Un comptage est juste à un éclair près.
 */
export function MotJusteCharge(props: PropsExercice) {
  const eclair = useRef<HTMLDivElement>(null);
  const presentes = useRef(0);
  const [question, setQuestion] = useState<null | 'periodique' | 'finale'>(null);
  const questionRef = useRef(question);
  questionRef.current = question;
  const [compte, setCompte] = useState('');
  const comptages = useRef<EssaiExercice[]>([]);
  const resultatFinal = useRef<ResultatExercice | null>(null);
  const derniereQuestion = useRef(performance.now());

  useEffect(() => {
    let actif = true;
    let minuterie: ReturnType<typeof setTimeout>;
    const planifier = () => {
      minuterie = setTimeout(() => {
        if (!actif) return;
        if (questionRef.current === null) {
          const el = eclair.current;
          if (el) {
            el.className = `fixed z-40 bg-accent ${COTES[Math.floor(Math.random() * 4)]}`;
            el.style.visibility = 'visible';
            setTimeout(() => (el.style.visibility = 'hidden'), 160);
            presentes.current++;
          }
          if (performance.now() - derniereQuestion.current > INTERVALLE_QUESTION_MS) setQuestion('periodique');
        }
        planifier();
      }, 5000 + Math.random() * 7000);
    };
    planifier();
    return () => {
      actif = false;
      clearTimeout(minuterie);
    };
  }, []);

  const enregistrerComptage = () => {
    const rapportes = Number(compte) || 0;
    comptages.current.push({
      itemId: null, niveau: null, stimulus: `eclairs:${presentes.current}`, reponse: String(rapportes),
      correcte: Math.abs(rapportes - presentes.current) <= 1, tempsReponseMs: null, ecartAffichageMs: null, indice: null,
    });
    presentes.current = 0;
    setCompte('');
    derniereQuestion.current = performance.now();
  };

  /** Résultat de « Le mot juste » (métrique, escalier, cartes à réviser), complété par les comptages d'éclairs. */
  const finir = () => {
    const r = resultatFinal.current!;
    props.onTerminer({ ...r, exercice: 'mot-juste-charge', essais: [...r.essais, ...comptages.current] });
  };

  return (
    <>
      <div ref={eclair} style={{ visibility: 'hidden' }} aria-hidden="true" />
      <div className={question ? 'pointer-events-none opacity-30' : ''} aria-hidden={question ? true : undefined}>
        <MotJuste
          {...props}
          onTerminer={(r) => {
            resultatFinal.current = r;
            setQuestion('finale');
          }}
        />
      </div>
      {question && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-fond/80 px-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enregistrerComptage();
              if (question === 'finale') finir();
              else setQuestion(null);
            }}
            className="ombre-carte flex w-full max-w-md flex-col gap-4 rounded-[18px] bg-surface p-5"
          >
            <label htmlFor="compte-eclairs" className="text-[1.25rem] font-semibold">
              Combien d'éclairs depuis {comptages.current.length ? 'la dernière question' : 'le début'} ?
            </label>
            <input
              id="compte-eclairs"
              autoFocus
              inputMode="numeric"
              value={compte}
              onChange={(e) => setCompte(e.target.value.replace(/\D/g, ''))}
              className="min-h-[56px] rounded-[14px] bg-surface-2 px-4 text-center text-[1.5rem]"
            />
            <Bouton type="submit">{question === 'finale' ? 'Terminer' : 'Reprendre'}</Bouton>
          </form>
        </div>
      )}
    </>
  );
}
