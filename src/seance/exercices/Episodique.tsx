/** Exercices de mémoire épisodique : liste avec stratégies, rappel différé, note à retenir, méthode des lieux. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { enregistrerReponse, type EtatEscalier } from '../../moteur/escalier';
import { correspond } from '../../moteur/saisie-libre';
import { melanger } from '../../moteur/alea';
import { corrigerRappel } from '../../bilan/scoring';
import { Rappel } from '../../bilan/composants/Rappel';
import { BarreTemps, useCompteARebours } from '../../bilan/composants/commun';
import { Bouton, Carte } from '../../ui/composants';
import { useApp } from '../../etat/contexte';
import type { Lieu, RappelDiffere as RappelDiffereEnreg } from '../../stockage/types';
import { rappelDeSeance } from '../persistance';
import * as C from '../contenu';
import * as N from '../niveaux';
import { ordonnerItems } from '../selection';
import { codeListe, decoderListe, strategieDuJour, unitesRetrouvees } from '../scoring';
import { resultatVide, type EssaiExercice, type PropsExercice, type ResultatExercice } from '../types';
import { FinContenu } from './Lexicaux';

const Ecran = ({ children }: { children: React.ReactNode }) => <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-6">{children}</div>;

/**
 * Exercice 19 : apprendre une liste avec une stratégie d'encodage ; rappel immédiat, puis le lendemain.
 * En créneau d'encodage (profil de programme), chaque mot reçoit un indice que vous choisissez vous-même,
 * et la liste est redemandée en fin de séance : d'abord librement, puis avec vos indices.
 */
export function ListeStrategies({ escalier, vus, onTerminer, rang, encodage = false }: PropsExercice & { rang: number; encodage?: boolean }) {
  const item = useMemo(() => ordonnerItems(C.listes().map((l) => ({ ...l, difficulte: 3 })), vus, 3)[0], [vus]);
  const longueur = N.listeStrategies(escalier!.niveau).longueur;
  const mots = useMemo(() => item?.mots.slice(0, longueur) ?? [], [item, longueur]);
  const strategie = strategieDuJour(rang);
  const etude = longueur * 4000;
  const [phase, setPhase] = useState<'strategie' | 'etude' | 'indices' | 'rappel' | 'bilan'>('strategie');
  const [resultat, setResultat] = useState<ReturnType<typeof corrigerRappel> | null>(null);
  const [indices, setIndices] = useState<string[]>([]);
  const [saisieIndice, setSaisieIndice] = useState('');
  const reste = useCompteARebours(etude, phase === 'etude', () => setPhase('rappel'));

  if (!item) return <FinContenu onContinuer={() => onTerminer(resultatVide('liste-strategies'))} />;

  if (phase === 'strategie') {
    return (
      <Ecran>
        <p className="text-[0.875rem] text-texte-2">Stratégie du jour</p>
        <h2 className="text-[1.5rem] font-semibold">{strategie.titre}</h2>
        <p className="text-[1.0625rem] leading-relaxed">{strategie.texte}</p>
        {encodage ? (
          <p className="text-texte-2">
            Vous allez voir {longueur} mots ({item.theme}), un à un. Pour chacun, notez en quelques lettres l'indice qui vous le fera
            retrouver : une catégorie, une image, un lien avec le mot précédent. Vous rappellerez la liste tout de suite, en fin de
            séance, puis lors de votre prochaine séance.
          </p>
        ) : (
          <p className="text-texte-2">
            Vous allez voir {longueur} mots ({item.theme}) pendant {Math.round(etude / 1000)} secondes. Vous les rappellerez tout de suite, puis lors de
            votre prochaine séance.
          </p>
        )}
        <Bouton onClick={() => setPhase(encodage ? 'indices' : 'etude')}>Voir la liste</Bouton>
      </Ecran>
    );
  }
  if (phase === 'etude') {
    return (
      <Ecran>
        <BarreTemps resteMs={reste} totalMs={etude} />
        <p className="text-texte-2">{strategie.titre}</p>
        <ul className="grid grid-cols-2 gap-2">
          {mots.map((m) => <li key={m} className="rounded-[12px] bg-surface px-4 py-3 text-center text-[1.125rem] shadow-sm">{m}</li>)}
        </ul>
        <Bouton variante="teinte" onClick={() => setPhase('rappel')}>J'ai mémorisé</Bouton>
      </Ecran>
    );
  }
  if (phase === 'indices') {
    const k = indices.length;
    const suivant = () => {
      const t = [...indices, saisieIndice.trim()];
      setIndices(t);
      setSaisieIndice('');
      if (t.length >= mots.length) setPhase('rappel');
    };
    return (
      <Ecran>
        <p className="text-[0.875rem] text-texte-2">Mot {k + 1} sur {mots.length} · {strategie.titre}</p>
        <Carte><p className="text-center text-[2rem] font-semibold">{mots[k]}</p></Carte>
        <form onSubmit={(e) => { e.preventDefault(); suivant(); }} className="flex flex-col gap-3">
          <label htmlFor="indice" className="text-[1.0625rem]">Votre indice pour ce mot</label>
          <input
            id="indice"
            value={saisieIndice}
            onChange={(e) => setSaisieIndice(e.target.value)}
            autoFocus
            autoComplete="off"
            placeholder="catégorie, image, lien…"
            className="min-h-[50px] rounded-[14px] bg-surface px-4 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
          />
          <Bouton type="submit">{k + 1 < mots.length ? 'Mot suivant' : 'Passer au rappel'}</Bouton>
        </form>
      </Ecran>
    );
  }
  if (phase === 'rappel') {
    return (
      <Rappel
        titre="Rappel immédiat"
        onTerminer={(saisies) => {
          setResultat(corrigerRappel(saisies, mots));
          setPhase('bilan');
        }}
      />
    );
  }
  const r = resultat!;
  const oublies = mots.filter((m) => !r.corrects.some((c) => c.toLowerCase() === m.toLowerCase()));
  return (
    <Ecran>
      <h2 className="text-[1.375rem] font-semibold">{r.corrects.length} mots sur {longueur}</h2>
      {oublies.length > 0 && <p className="text-texte-2">Non rappelés : {oublies.join(', ')}.</p>}
      <p className="text-texte-2">
        {encodage ? 'Cette liste vous sera redemandée en fin de séance, puis en ouverture de votre prochaine séance.' : 'Cette liste vous sera redemandée en ouverture de votre prochaine séance.'}
      </p>
      <Bouton
        onClick={() => {
          const reussite = r.corrects.length / longueur >= 0.8;
          const fin: EtatEscalier = enregistrerReponse(escalier!, reussite);
          onTerminer({
            ...resultatVide('liste-strategies'),
            essais: [{ itemId: item.id, niveau: escalier!.niveau, stimulus: `${strategie.id}|${mots.join(',')}`, reponse: r.corrects.join(','), correcte: reussite, tempsReponseMs: null, ecartAffichageMs: null, indice: null }],
            metrique: 'rappel-immediat', unite: '%', valeur: Math.round((r.corrects.length / longueur) * 100),
            niveauDepart: escalier!.niveau, niveauArrivee: fin.niveau, escalier: fin, rappelListe: codeListe(item.id, longueur),
            rappelSeance: encodage ? { listeId: codeListe(item.id, longueur), indices } : null,
          });
        }}
      >
        Continuer
      </Bouton>
    </Ecran>
  );
}

/** Rappel différé, en ouverture de la séance suivante (exercice 19). */
export function RappelDiffere({ listeId, onTerminer }: { listeId: string; onTerminer: (r: ResultatExercice) => void }) {
  const { itemId, longueur } = decoderListe(listeId);
  const liste = C.listes().find((l) => l.id === itemId);
  const mots = liste?.mots.slice(0, longueur) ?? [];
  const [resultat, setResultat] = useState<ReturnType<typeof corrigerRappel> | null>(null);
  if (!liste) return <FinContenu onContinuer={() => onTerminer(resultatVide('liste-strategies'))} />;
  if (!resultat) {
    return <Rappel titre={`Rappel différé : la liste « ${liste.theme} »`} onTerminer={(s) => setResultat(corrigerRappel(s, mots))} />;
  }
  return (
    <Ecran>
      <h2 className="text-[1.375rem] font-semibold">{resultat.corrects.length} mots sur {longueur} après un délai</h2>
      <p className="text-texte-2">La liste complète : {mots.join(', ')}.</p>
      <Bouton
        onClick={() =>
          onTerminer({
            ...resultatVide('liste-strategies'),
            essais: [{ itemId, niveau: null, stimulus: `differe|${mots.join(',')}`, reponse: resultat.corrects.join(','), correcte: null, tempsReponseMs: null, ecartAffichageMs: null, indice: null }],
            metrique: 'rappel-differe', unite: '%', valeur: Math.round((resultat.corrects.length / longueur) * 100),
          })
        }
      >
        Continuer
      </Bouton>
    </Ecran>
  );
}

/** Exercice 20 : lire une note administrative, la rappeler librement, puis répondre à des questions. */
export function Paragraphe({ vus, onTerminer, encodage = false }: PropsExercice & { encodage?: boolean }) {
  const item = useMemo(() => ordonnerItems(C.paragraphes(), vus, 3)[0], [vus]);
  const lecture = item ? Math.max(60_000, Math.round(item.texte.split(/\s+/).length * 400)) : 60_000;
  const [phase, setPhase] = useState<'lecture' | 'libre' | 'questions' | 'bilan'>('lecture');
  const [libre, setLibre] = useState('');
  const [q, setQ] = useState(0);
  const [reponse, setReponse] = useState('');
  const reponses = useRef<{ question: string; reponse: string; correcte: boolean }[]>([]);
  const reste = useCompteARebours(lecture, phase === 'lecture', () => setPhase('libre'));

  if (!item) return <FinContenu onContinuer={() => onTerminer(resultatVide('paragraphe'))} />;
  const unites = unitesRetrouvees(libre, item.unites);

  if (phase === 'lecture') {
    return (
      <Ecran>
        <BarreTemps resteMs={reste} totalMs={lecture} />
        <h2 className="text-[1.25rem] font-semibold">{item.titre}</h2>
        <p className="text-[1.0625rem] leading-relaxed whitespace-pre-line">{item.texte}</p>
        <Bouton variante="teinte" onClick={() => setPhase('libre')}>J'ai lu et retenu</Bouton>
      </Ecran>
    );
  }
  if (phase === 'libre') {
    return (
      <Ecran>
        <h2 className="text-[1.25rem] font-semibold">Que retenez-vous de cette note ?</h2>
        <p className="text-texte-2">Restituez-en l'essentiel avec vos mots : faits, chiffres, acteurs, décisions.</p>
        <textarea
          value={libre}
          onChange={(e) => setLibre(e.target.value)}
          rows={7}
          autoFocus
          aria-label="Rappel libre"
          className="w-full rounded-[14px] bg-surface p-3 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <Bouton onClick={() => setPhase('questions')}>Passer aux questions</Bouton>
      </Ecran>
    );
  }
  if (phase === 'questions') {
    const question = item.questions[q]!;
    return (
      <Ecran>
        <p className="text-[0.875rem] text-texte-2">Question {q + 1} sur {item.questions.length}</p>
        <p className="text-[1.125rem] font-medium">{question.question}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            reponses.current.push({ question: question.question, reponse, correcte: correspond(reponse, [question.reponse, ...question.variantes], { ignorerAccents: true }) });
            setReponse('');
            if (q + 1 < item.questions.length) setQ(q + 1);
            else setPhase('bilan');
          }}
          className="flex flex-col gap-3"
        >
          <input
            value={reponse}
            onChange={(e) => setReponse(e.target.value)}
            autoFocus
            autoComplete="off"
            aria-label="Votre réponse"
            className="min-h-[50px] rounded-[14px] bg-surface px-4 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
          />
          <Bouton type="submit">Valider</Bouton>
        </form>
      </Ecran>
    );
  }
  const justes = reponses.current.filter((r) => r.correcte).length;
  return (
    <Ecran>
      <h2 className="text-[1.375rem] font-semibold">Bilan de la note</h2>
      <Carte>
        <p>Idées clés restituées : {unites.retrouvees.length} sur {item.unites.length}.</p>
        {unites.manquees.length > 0 && <p className="mt-2 text-texte-2">Non mentionnées : {unites.manquees.join(', ')}.</p>}
        <p className="mt-3">Questions : {justes} sur {item.questions.length}.</p>
        {encodage && <p className="mt-3 text-texte-2">Vous restituerez de nouveau cette note en fin de séance.</p>}
        <ul className="mt-2 space-y-1 text-[0.9375rem] text-texte-2">
          {item.questions.map((qq, k) => (
            <li key={qq.question}>{reponses.current[k]?.correcte ? '✓' : '✗'} {qq.question} {qq.reponse}</li>
          ))}
        </ul>
      </Carte>
      <Bouton
        onClick={() => {
          const essais: EssaiExercice[] = [
            { itemId: item.id, niveau: null, stimulus: 'rappel-libre', reponse: libre, correcte: null, tempsReponseMs: null, ecartAffichageMs: null, indice: null },
            ...reponses.current.map((r) => ({ itemId: item.id, niveau: null, stimulus: r.question, reponse: r.reponse, correcte: r.correcte, tempsReponseMs: null, ecartAffichageMs: null, indice: null })),
          ];
          onTerminer({
            ...resultatVide('paragraphe'), essais, metrique: 'idees-cles', unite: '%',
            valeur: Math.round((unites.retrouvees.length / item.unites.length) * 100),
            rappelSeance: encodage ? { listeId: `${PREFIXE_NOTE}${item.id}`, indices: [] } : null,
          });
        }}
      >
        Continuer
      </Bouton>
    </Ecran>
  );
}

const ETAPES_SUGGEREES = ["Porte d'entrée", 'Paillasson', 'Couloir', 'Porte-manteau', 'Salon', 'Canapé', 'Fenêtre', 'Cuisine', 'Réfrigérateur', 'Évier'];

/** Exercice 21 : méthode des lieux, sur un parcours personnel réutilisable. */
export function MethodeLieux({ escalier, alea, vus, onTerminer }: PropsExercice) {
  const { db } = useApp();
  const [lieu, setLieu] = useState<Lieu | null | undefined>(undefined);
  const [saisie, setSaisie] = useState<string[]>(ETAPES_SUGGEREES);
  const n = N.methodeLieux(escalier!.niveau).elements;
  const elements = useMemo(() => {
    const listes = ordonnerItems(C.listes().map((l) => ({ ...l, difficulte: 3 })), vus, 3);
    const source = listes.at(-1) ?? listes[0];
    return source ? melanger(source.mots, alea).slice(0, n) : [];
  }, [vus, alea, n]);
  const [phase, setPhase] = useState<'encodage' | 'rappel' | 'bilan'>('encodage');
  const [k, setK] = useState(0);
  const [reponses, setReponses] = useState<string[]>([]);

  useEffect(() => {
    if (!db) return setLieu(null);
    void db.get('lieux', 'parcours-1').then((l) => setLieu(l ?? null));
  }, [db]);

  if (lieu === undefined) return null;
  if (lieu === null) {
    return (
      <Ecran>
        <h2 className="text-[1.375rem] font-semibold">Votre parcours</h2>
        <p className="text-[1.0625rem] leading-relaxed">
          La méthode des lieux consiste à déposer mentalement chaque élément à retenir le long d'un trajet que vous connaissez par cœur.
          Décrivez une fois pour toutes dix étapes successives de ce trajet (votre logement, votre trajet vers le bureau…).
        </p>
        <ol className="space-y-2">
          {saisie.map((e, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="w-6 text-right text-texte-2">{i + 1}</span>
              <input
                value={e}
                onChange={(ev) => setSaisie(saisie.map((x, j) => (j === i ? ev.target.value : x)))}
                aria-label={`Étape ${i + 1}`}
                className="min-h-[44px] flex-1 rounded-[12px] bg-surface px-3 shadow-sm outline-none focus:ring-2 focus:ring-accent"
              />
            </li>
          ))}
        </ol>
        <Bouton
          desactive={saisie.some((e) => !e.trim())}
          onClick={async () => {
            const l: Lieu = { id: 'parcours-1', nom: 'Parcours principal', etapes: saisie.map((e) => e.trim()) };
            await db?.put('lieux', l);
            setLieu(l);
          }}
        >
          Enregistrer ce parcours
        </Bouton>
      </Ecran>
    );
  }

  const etapes = lieu.etapes.slice(0, elements.length);
  if (phase === 'encodage') {
    return (
      <Ecran>
        <p className="text-[0.875rem] text-texte-2">Étape {k + 1} sur {etapes.length} : imaginez la scène</p>
        <Carte>
          <p className="text-texte-2">{etapes[k]}</p>
          <p className="mt-2 text-[1.75rem] font-semibold">{elements[k]}</p>
        </Carte>
        <p className="text-texte-2">Faites interagir l'élément avec ce lieu dans une image vive, exagérée, en mouvement.</p>
        <Bouton onClick={() => (k + 1 < etapes.length ? setK(k + 1) : (setK(0), setPhase('rappel')))}>
          {k + 1 < etapes.length ? 'Étape suivante' : 'Passer au rappel'}
        </Bouton>
      </Ecran>
    );
  }
  if (phase === 'rappel') {
    return (
      <Ecran>
        <p className="text-texte-2">Parcourez mentalement votre trajet et retrouvez l'élément déposé à chaque étape.</p>
        <ol className="space-y-2">
          {etapes.map((e, i) => (
            <li key={e} className="space-y-1">
              <label htmlFor={`lieu-${i}`} className="text-[0.9375rem] text-texte-2">{i + 1}. {e}</label>
              <input
                id={`lieu-${i}`}
                value={reponses[i] ?? ''}
                onChange={(ev) => { const r = [...reponses]; r[i] = ev.target.value; setReponses(r); }}
                autoComplete="off"
                className="min-h-[44px] w-full rounded-[12px] bg-surface px-3 shadow-sm outline-none focus:ring-2 focus:ring-accent"
              />
            </li>
          ))}
        </ol>
        <Bouton onClick={() => setPhase('bilan')}>Vérifier</Bouton>
      </Ecran>
    );
  }
  const justes = etapes.map((_, i) => correspond(reponses[i] ?? '', [elements[i]!], { ignorerAccents: true }));
  const score = justes.filter(Boolean).length;
  return (
    <Ecran>
      <h2 className="text-[1.375rem] font-semibold">{score} éléments sur {etapes.length} à leur place</h2>
      <ul className="space-y-1">
        {etapes.map((e, i) => <li key={e}>{justes[i] ? '✓' : '✗'} {e} : {elements[i]}</li>)}
      </ul>
      <Bouton
        onClick={() => {
          const reussite = score / etapes.length >= 0.8;
          const fin = enregistrerReponse(escalier!, reussite);
          onTerminer({
            ...resultatVide('methode-lieux'),
            essais: etapes.map((e, i) => ({ itemId: null, niveau: escalier!.niveau, stimulus: `${e}|${elements[i]}`, reponse: reponses[i] ?? '', correcte: justes[i]!, tempsReponseMs: null, ecartAffichageMs: null, indice: null })),
            metrique: 'elements-places', unite: '%', valeur: Math.round((score / etapes.length) * 100),
            niveauDepart: escalier!.niveau, niveauArrivee: fin.niveau, escalier: fin,
          });
        }}
      >
        Continuer
      </Bouton>
    </Ecran>
  );
}

/** Préfixe du code d'une note à rappeler en fin de séance (les listes sont codées `<item>:<longueur>`). */
export const PREFIXE_NOTE = 'note:';

/**
 * Rappel de fin de séance : ce qui a été appris au début est redemandé une quinzaine de minutes plus tard.
 * Pour une liste, le rappel est d'abord libre ; les mots manqués sont ensuite redemandés avec l'indice que
 * vous vous étiez donné (à défaut, leur première lettre). L'écart entre les deux montre ce que l'indice apporte.
 */
export function RappelFin({ seanceId, ignorerAccents, onTerminer }: { seanceId: string; ignorerAccents: boolean; onTerminer: (r: ResultatExercice | null) => void }) {
  const { db } = useApp();
  const [rappel, setRappel] = useState<RappelDiffereEnreg | null | undefined>(undefined);
  useEffect(() => {
    if (!db) return setRappel(null);
    void rappelDeSeance(db, seanceId).then(setRappel);
  }, [db, seanceId]);

  if (rappel === undefined) return <p className="p-8 text-center text-texte-2" role="status">Chargement…</p>;
  if (rappel === null) {
    return (
      <Ecran>
        <p className="text-[1.0625rem]">Aucun apprentissage de début de séance n'est à rappeler aujourd'hui.</p>
        <Bouton onClick={() => onTerminer(null)}>Continuer</Bouton>
      </Ecran>
    );
  }
  if (rappel.listeId.startsWith(PREFIXE_NOTE)) return <RappelFinNote itemId={rappel.listeId.slice(PREFIXE_NOTE.length)} onTerminer={onTerminer} />;
  return <RappelFinListe listeId={rappel.listeId} indices={rappel.indices ?? []} ignorerAccents={ignorerAccents} onTerminer={onTerminer} />;
}

function RappelFinListe({ listeId, indices, ignorerAccents, onTerminer }: { listeId: string; indices: readonly string[]; ignorerAccents: boolean; onTerminer: (r: ResultatExercice) => void }) {
  const { itemId, longueur } = decoderListe(listeId);
  const liste = C.listes().find((l) => l.id === itemId);
  const mots = useMemo(() => liste?.mots.slice(0, longueur) ?? [], [liste, longueur]);
  const [libre, setLibre] = useState<ReturnType<typeof corrigerRappel> | null>(null);
  const [k, setK] = useState(0);
  const [saisie, setSaisie] = useState('');
  const [indices2, setIndices2] = useState<{ mot: string; indice: string; reponse: string; correcte: boolean }[]>([]);
  const manques = useMemo(
    () => (libre ? mots.map((m, i) => ({ mot: m, i })).filter(({ mot }) => !libre.corrects.some((c) => c.toLowerCase() === mot.toLowerCase())) : []),
    [libre, mots],
  );
  if (!liste) return <FinContenu onContinuer={() => onTerminer(resultatVide('liste-strategies'))} />;
  if (!libre) {
    return <Rappel titre={`Rappel de fin de séance : la liste « ${liste.theme} »`} onTerminer={(s) => setLibre(corrigerRappel(s, mots))} />;
  }
  const indiceDe = (m: { mot: string; i: number }) => indices[m.i]?.trim() || `Commence par « ${m.mot[0]!.toUpperCase()} »`;
  if (k < manques.length) {
    const m = manques[k]!;
    return (
      <Ecran>
        <p className="text-[0.875rem] text-texte-2">Avec vos indices · mot {k + 1} sur {manques.length} non rappelés</p>
        <Carte><p className="text-[1.25rem]">{indiceDe(m)}</p></Carte>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setIndices2((t) => [...t, { mot: m.mot, indice: indiceDe(m), reponse: saisie, correcte: correspond(saisie, [m.mot], { ignorerAccents }) }]);
            setSaisie('');
            setK(k + 1);
          }}
          className="flex flex-col gap-3"
        >
          <input
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
            autoFocus
            autoComplete="off"
            aria-label="Le mot"
            className="min-h-[50px] rounded-[14px] bg-surface px-4 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
          />
          <Bouton type="submit">{saisie.trim() ? 'Valider' : 'Je ne le retrouve pas'}</Bouton>
        </form>
      </Ecran>
    );
  }
  const avecIndice = indices2.filter((x) => x.correcte).length;
  return (
    <Ecran>
      <h2 className="text-[1.375rem] font-semibold">{libre.corrects.length} mots sur {longueur} retrouvés seul</h2>
      {manques.length > 0 && (
        <p className="text-[1.0625rem]">
          Avec vos indices, {avecIndice} de plus, soit {libre.corrects.length + avecIndice} sur {longueur}.
        </p>
      )}
      <p className="text-texte-2">
        {avecIndice > 0
          ? 'Les mots étaient bien en mémoire : c’est la clé pour les retrouver qui manquait. Prendre l’habitude de se donner un indice au moment d’apprendre, c’est se préparer cette clé.'
          : 'La liste complète : ' + mots.join(', ') + '.'}
      </p>
      <Bouton
        onClick={() =>
          onTerminer({
            ...resultatVide('liste-strategies'),
            essais: [
              { itemId, niveau: null, stimulus: `fin-libre|${mots.join(',')}`, reponse: libre.corrects.join(','), correcte: null, tempsReponseMs: null, ecartAffichageMs: null, indice: null },
              ...indices2.map((x) => ({ itemId, niveau: null, stimulus: `fin-indice|${x.mot}|${x.indice}`, reponse: x.reponse, correcte: x.correcte, tempsReponseMs: null, ecartAffichageMs: null, indice: 'semantique' as const })),
            ],
            metrique: 'rappel-fin-libre', unite: '%', valeur: Math.round((libre.corrects.length / longueur) * 100),
          })
        }
      >
        Continuer
      </Bouton>
    </Ecran>
  );
}

function RappelFinNote({ itemId, onTerminer }: { itemId: string; onTerminer: (r: ResultatExercice) => void }) {
  const item = C.paragraphes().find((p) => p.id === itemId);
  const [libre, setLibre] = useState('');
  const [fini, setFini] = useState(false);
  if (!item) return <FinContenu onContinuer={() => onTerminer(resultatVide('paragraphe'))} />;
  const unites = unitesRetrouvees(libre, item.unites);
  if (!fini) {
    return (
      <Ecran>
        <h2 className="text-[1.25rem] font-semibold">Rappel de fin de séance : « {item.titre} »</h2>
        <p className="text-texte-2">Restituez de nouveau l'essentiel de la note lue en début de séance : faits, chiffres, acteurs, décisions.</p>
        <textarea
          value={libre}
          onChange={(e) => setLibre(e.target.value)}
          rows={7}
          autoFocus
          aria-label="Rappel libre"
          className="w-full rounded-[14px] bg-surface p-3 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <Bouton onClick={() => setFini(true)}>Vérifier</Bouton>
      </Ecran>
    );
  }
  return (
    <Ecran>
      <h2 className="text-[1.375rem] font-semibold">{unites.retrouvees.length} idées clés sur {item.unites.length}</h2>
      {unites.manquees.length > 0 && <p className="text-texte-2">Non mentionnées : {unites.manquees.join(', ')}.</p>}
      <Bouton
        onClick={() =>
          onTerminer({
            ...resultatVide('paragraphe'),
            essais: [{ itemId: item.id, niveau: null, stimulus: 'rappel-fin', reponse: libre, correcte: null, tempsReponseMs: null, ecartAffichageMs: null, indice: null }],
            metrique: 'idees-cles-fin', unite: '%', valeur: Math.round((unites.retrouvees.length / item.unites.length) * 100),
          })
        }
      >
        Continuer
      </Bouton>
    </Ecran>
  );
}
