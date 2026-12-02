/** Exercices de mémoire de travail : n-back verbal, chiffres à rebours, dernières lettres. */
import { useEffect, useRef, useState } from 'react';
import { enregistrerReponse, estimationSeuil, type EtatEscalier } from '../../moteur/escalier';
import { attendre } from '../../bilan/composants/commun';
import { Reponse, useSerie } from '../../bilan/composants/Empan';
import { inverse, scoreMiseAJour } from '../../bilan/scoring';
import { fluxMiseAJour, sequenceChiffres } from '../../bilan/generateurs';
import { entier } from '../../moteur/alea';
import { haptique } from '../../ui/haptique';
import { Cadre } from './Lexicaux';
import { useTempsRestant } from '../composants/temps';
import { attenduRemiseEnOrdre, fluxNBack, motsDansLOrdre, serieEmpanComplexe, serieRemiseEnOrdre, type JugementCalcul } from '../generateurs';
import * as C from '../contenu';
import { Bouton } from '../../ui/composants';
import * as N from '../niveaux';
import { EXERCICES } from '../catalogue';
import { resultatVide, type EssaiExercice, type PropsExercice } from '../types';

const LONGUEUR_BLOC = 20;

/**
 * Exercice 13 : n-back verbal. Appuyer quand la lettre est identique à celle vue n rangs plus tôt.
 * Le niveau (rang et cadence) change entre deux blocs de 20 lettres, selon l'exactitude du bloc.
 */
export function NBack({ dureeMs, escalier, alea, onTerminer }: PropsExercice) {
  const zone = useRef<HTMLDivElement>(null);
  const appui = useRef<number | null>(null);
  const [niveau, setNiveau] = useState(escalier!.niveau);
  const [pause, setPause] = useState<string | null>(null);
  const { reste } = useTempsRestant(dureeMs);
  const fin = useRef(onTerminer);
  fin.current = onTerminer;

  const appuyer = (t: number) => {
    if (appui.current === null) {
      appui.current = t;
      haptique(5);
    }
  };

  useEffect(() => {
    const clavier = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        appuyer(e.timeStamp);
      }
    };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, []);

  useEffect(() => {
    let annule = false;
    const debut = performance.now();
    (async () => {
      let n = escalier!.niveau;
      const essais: EssaiExercice[] = [];
      const exactitudes: number[] = [];
      const max = EXERCICES['n-back'].niveauMax;
      while (!annule && performance.now() - debut < dureeMs - 20_000) {
        const p = N.nBack(n);
        setNiveau(n);
        setPause(`${p.n}-back : appuyez quand la lettre est la même que celle vue ${p.n} lettres plus tôt.`);
        await attendre(2500);
        setPause(null);
        const flux = fluxNBack(p.n, LONGUEUR_BLOC + p.n, alea);
        let justes = 0;
        for (const [k, item] of flux.entries()) {
          if (annule || !zone.current) return;
          appui.current = null;
          const apparition = await new Promise<number>((r) => requestAnimationFrame((t) => {
            zone.current!.textContent = item.lettre;
            r(t);
          }));
          await attendre(p.dureeStimulusMs);
          requestAnimationFrame(() => zone.current && (zone.current.textContent = ''));
          await attendre(p.intervalleMs - p.dureeStimulusMs);
          if (k < p.n) continue;
          const repondu = appui.current !== null;
          const correcte = repondu === item.cible;
          if (correcte) justes++;
          essais.push({
            itemId: null, niveau: n, stimulus: `${item.lettre}${item.cible ? '*' : ''}`, reponse: repondu ? 'appui' : '',
            correcte, tempsReponseMs: repondu ? Math.round(appui.current! - apparition) : null, ecartAffichageMs: null, indice: null,
          });
        }
        const exactitude = justes / LONGUEUR_BLOC;
        exactitudes.push(exactitude);
        n = N.niveauApresBloc(n, exactitude, max);
      }
      if (annule) return;
      const moyenne = exactitudes.length ? exactitudes.reduce((a, b) => a + b, 0) / exactitudes.length : NaN;
      fin.current({
        ...resultatVide('n-back'), essais, metrique: 'exactitude', unite: '%', valeur: Math.round(moyenne * 100),
        niveauDepart: escalier!.niveau, niveauArrivee: n, escalier: { ...escalier!, niveau: n },
      });
    })();
    return () => {
      annule = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Cadre reste={reste} total={dureeMs}>
      <p className="text-center text-[0.875rem] text-texte-2">Niveau {niveau} · {N.nBack(niveau).n}-back</p>
      {pause && <p className="rounded-[12px] bg-accent-doux px-4 py-3 text-center" role="status">{pause}</p>}
      <div className="flex h-40 items-center justify-center">
        <div ref={zone} className="text-[3.5rem] font-semibold select-none" aria-live="off" />
      </div>
      <button
        type="button"
        onPointerDown={(e) => { e.preventDefault(); appuyer(e.timeStamp); }}
        className="min-h-[80px] rounded-[16px] bg-surface text-[1.125rem] font-semibold shadow-sm active:bg-surface-2"
      >
        Même lettre
        <span className="mt-1 block text-[0.75rem] font-normal text-texte-2">touche Espace</span>
      </button>
    </Cadre>
  );
}

/** Exercices 14, 15 et 26 : séries présentées une à une, réponse tapée, escalier 3/1 sur la longueur. */
export function SeriesMemoire({ id, dureeMs, escalier, alea, onTerminer }: PropsExercice & { id: 'empan-inverse' | 'mise-a-jour' | 'remise-en-ordre' }) {
  const etat = useRef<EtatEscalier>(escalier!);
  const essais = useRef<EssaiExercice[]>([]);
  const [serie, setSerie] = useState<string[] | null>(null);
  const [phase, setPhase] = useState<'pret' | 'presentation' | 'reponse' | 'retour'>('pret');
  const [retour, setRetour] = useState('');
  const { reste, ecoule } = useTempsRestant(dureeMs);
  const courant = useSerie(phase === 'presentation' ? serie : null, () => setPhase('reponse'));

  const nouvelle = () => {
    const n = etat.current.niveau;
    const s = id === 'empan-inverse'
      ? sequenceChiffres(N.empanInverse(n).longueur, alea)
      : id === 'remise-en-ordre'
      ? serieRemiseEnOrdre(N.remiseEnOrdre(n).longueur, alea)
      : (() => {
          // flux d'une longueur imprévisible, au moins égale au nombre de lettres à retenir + 2
          const a = N.miseAJour(n).aRetenir;
          let f = fluxMiseAJour(alea);
          while (f.length < a + 2) f = [...f, ...fluxMiseAJour(alea)].slice(0, a + entier(alea, 2, 6));
          return f;
        })();
    setSerie(s);
    setPhase('presentation');
  };

  const terminer = () => {
    const e = etat.current;
    onTerminer({
      ...resultatVide(id), essais: essais.current, metrique: 'seuil', unite: id === 'empan-inverse' ? 'chiffres' : id === 'remise-en-ordre' ? 'signes' : 'lettres',
      valeur: Math.round(((estimationSeuil(e, 6) ?? e.niveau) + 2) * 10) / 10,
      niveauDepart: escalier!.niveau, niveauArrivee: e.niveau, escalier: e,
    });
  };

  const valider = (v: string) => {
    const s = serie!;
    const n = etat.current.niveau;
    let correcte: boolean;
    let attendu: string;
    if (id === 'empan-inverse') {
      attendu = inverse(s);
      correcte = v.replace(/\D/g, '') === attendu;
    } else if (id === 'remise-en-ordre') {
      attendu = attenduRemiseEnOrdre(s);
      correcte = v.replace(/[\s,;-]/g, '').toUpperCase() === attendu;
    } else {
      const a = N.miseAJour(n).aRetenir;
      attendu = s.slice(-a).join('');
      correcte = scoreMiseAJour(s, v, a) === a;
    }
    essais.current.push({
      itemId: null, niveau: n, stimulus: s.join(''), reponse: v, correcte, tempsReponseMs: null, ecartAffichageMs: null, indice: null,
    });
    etat.current = enregistrerReponse(etat.current, correcte);
    setRetour(correcte ? 'Juste.' : `Réponse attendue : ${attendu}`);
    setPhase('retour');
  };

  const n = etat.current.niveau;
  const consigne = id === 'empan-inverse'
    ? `Retenez ${N.empanInverse(n).longueur} chiffres, puis tapez-les à rebours.`
    : id === 'remise-en-ordre'
    ? `Retenez ${N.remiseEnOrdre(n).longueur} signes, puis tapez les chiffres en ordre croissant, puis les lettres en ordre alphabétique.`
    : `Des lettres défilent ; tapez les ${N.miseAJour(n).aRetenir} dernières, dans l'ordre.`;
  return (
    <Cadre reste={reste} total={dureeMs}>
      <p className="text-center text-texte-2">{consigne}</p>
      {id === 'empan-inverse' && phase === 'pret' && (
        <p className="rounded-[12px] bg-accent-doux px-4 py-3 text-center text-[0.9375rem]">Regroupez par deux, visualisez la suite écrite, puis lisez-la de droite à gauche.</p>
      )}
      <div className="flex h-40 items-center justify-center">
        {phase === 'presentation' && <span className="text-[3.5rem] font-semibold" aria-live="off">{courant ?? ''}</span>}
        {phase === 'retour' && <p role="status" className="text-center text-[1.125rem]">{retour}</p>}
      </div>
      {phase === 'pret' && <button type="button" onClick={nouvelle} className="min-h-[50px] rounded-[14px] bg-accent font-semibold text-sur-accent">Commencer</button>}
      {phase === 'reponse' && (
        <Reponse
          invite={id === 'empan-inverse' ? 'Les chiffres à rebours :' : id === 'remise-en-ordre' ? 'Chiffres croissants, puis lettres :' : 'Les dernières lettres :'}
          numerique={id === 'empan-inverse'}
          onValider={valider}
        />
      )}
      {phase === 'retour' && (
        <button
          type="button"
          autoFocus
          onClick={() => (ecoule() ? terminer() : nouvelle())}
          className="min-h-[50px] rounded-[14px] bg-accent font-semibold text-sur-accent"
        >
          {ecoule() ? 'Terminer' : 'Suivante'}
        </button>
      )}
    </Cadre>
  );
}

/**
 * Exercice 25 : juger et retenir (empan complexe). Chaque calcul est jugé juste ou faux, puis un mot
 * s'affiche ; à la fin, les mots sont rappelés dans l'ordre. Traiter et retenir en même temps sollicite
 * l'administrateur central de la mémoire de travail. Un essai est réussi si tous les mots sont rappelés
 * dans l'ordre et si au plus un calcul a été mal jugé.
 */
export function EmpanComplexe({ dureeMs, escalier, alea, onTerminer }: PropsExercice) {
  const etat = useRef<EtatEscalier>(escalier!);
  const essais = useRef<EssaiExercice[]>([]);
  const mots = useRef<string[]>(C.listes().flatMap((l) => l.mots));
  const [serie, setSerie] = useState<{ jugement: JugementCalcul; mot: string }[] | null>(null);
  const [k, setK] = useState(0);
  const [etape, setEtape] = useState<'pret' | 'jugement' | 'mot' | 'rappel' | 'retour'>('pret');
  const jugements = useRef<boolean[]>([]);
  const [saisie, setSaisie] = useState('');
  const [retour, setRetour] = useState('');
  const { reste, ecoule } = useTempsRestant(dureeMs);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (minuterie.current) clearTimeout(minuterie.current); }, []);

  const montrerMot = (i: number) => {
    setEtape('mot');
    minuterie.current = setTimeout(() => {
      if (i + 1 < (serieRef.current?.length ?? 0)) {
        setK(i + 1);
        setEtape('jugement');
        lancerDelai(i + 1);
      } else setEtape('rappel');
    }, N.empanComplexe(etat.current.niveau).dureeMotMs);
  };
  const serieRef = useRef(serie);
  serieRef.current = serie;

  const lancerDelai = (i: number) => {
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => juger(i, null), N.empanComplexe(etat.current.niveau).delaiJugementMs);
  };

  const juger = (i: number, reponse: boolean | null) => {
    if (minuterie.current) clearTimeout(minuterie.current);
    const j = serieRef.current![i]!.jugement;
    jugements.current[i] = reponse === j.juste;
    haptique(5);
    montrerMot(i);
  };

  const nouvelle = () => {
    const s = serieEmpanComplexe(N.empanComplexe(etat.current.niveau).mots, alea, mots.current);
    jugements.current = [];
    setSerie(s);
    serieRef.current = s;
    setK(0);
    setSaisie('');
    setEtape('jugement');
    lancerDelai(0);
  };

  const valider = () => {
    const s = serie!;
    const attendus = s.map((x) => x.mot);
    const r = motsDansLOrdre(saisie, attendus);
    const erreursJugement = jugements.current.filter((x) => !x).length;
    const correcte = r.toutJuste && erreursJugement <= 1;
    essais.current.push({
      itemId: null, niveau: etat.current.niveau, stimulus: s.map((x) => `${x.jugement.texte}|${x.mot}`).join(';'), reponse: saisie,
      correcte, tempsReponseMs: null, ecartAffichageMs: null, indice: null,
    });
    etat.current = enregistrerReponse(etat.current, correcte);
    setRetour(
      `${r.positionsJustes} mot${r.positionsJustes > 1 ? 's' : ''} sur ${attendus.length} à leur place · ${attendus.length - erreursJugement} calcul${attendus.length - erreursJugement > 1 ? 's' : ''} bien jugé${attendus.length - erreursJugement > 1 ? 's' : ''}` +
        (correcte ? '.' : `. Attendu : ${attendus.join(' ')}`),
    );
    setEtape('retour');
  };

  const terminer = () => {
    const e = etat.current;
    onTerminer({
      ...resultatVide('empan-complexe'), essais: essais.current, metrique: 'seuil', unite: 'mots',
      valeur: Math.round(((estimationSeuil(e, 6) ?? e.niveau) + 1) * 10) / 10,
      niveauDepart: escalier!.niveau, niveauArrivee: e.niveau, escalier: e,
    });
  };

  const n = N.empanComplexe(etat.current.niveau).mots;
  return (
    <Cadre reste={reste} total={dureeMs}>
      <p className="text-center text-texte-2">Série de {n} : jugez chaque calcul, retenez chaque mot.</p>
      <div className="flex min-h-40 flex-col items-center justify-center gap-4">
        {etape === 'jugement' && serie && (
          <>
            <p className="text-[0.875rem] text-texte-2">Calcul {k + 1} sur {serie.length}</p>
            <p className="text-[2.5rem] font-semibold tabular-nums" aria-live="polite">{serie[k]!.jugement.texte}</p>
          </>
        )}
        {etape === 'mot' && serie && <p className="text-[2.5rem] font-semibold text-accent" aria-live="polite">{serie[k]!.mot}</p>}
        {etape === 'retour' && <p role="status" className="text-center text-[1.0625rem]">{retour}</p>}
      </div>
      {etape === 'pret' && <Bouton onClick={nouvelle}>Commencer</Bouton>}
      {etape === 'jugement' && serie && (
        <div className="grid grid-cols-2 gap-3">
          <Bouton variante="teinte" onClick={() => juger(k, true)}>Juste</Bouton>
          <Bouton variante="teinte" onClick={() => juger(k, false)}>Faux</Bouton>
        </div>
      )}
      {etape === 'rappel' && (
        <form onSubmit={(e) => { e.preventDefault(); valider(); }} className="flex flex-col gap-3">
          <label htmlFor="mots-ordre" className="text-center text-[1.0625rem]">Les {n} mots, dans l'ordre, séparés par des espaces :</label>
          <input
            id="mots-ordre"
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="min-h-[56px] rounded-[14px] bg-surface px-4 text-center text-[1.25rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
          />
          <Bouton type="submit">Valider</Bouton>
        </form>
      )}
      {etape === 'retour' && <Bouton onClick={() => (ecoule() ? terminer() : nouvelle())}>{ecoule() ? 'Terminer' : 'Série suivante'}</Bouton>}
    </Cadre>
  );
}
