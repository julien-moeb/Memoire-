import { useMemo, useState } from 'react';
import { Bandeau, Bouton, ControleSegmente, GrandTitre, ListeGroupee, Ligne, Page } from '../ui/composants';
import { useApp } from '../etat/contexte';
import { lien } from '../etat/routeur';
import { DOMAINES, NOMS_DOMAINES, type Domaine, type NiveauFonction, type ProfilProgramme } from '../stockage/types';
import { LIBELLES_NIVEAU, profilNeutre } from '../seance/programme';
import { repartitionDuProfil } from '../seance/composer';

const NIVEAUX: NiveauFonction[] = ['preservee', 'fragile', 'deficit-leger'];

const AIDE: Record<Domaine, string> = {
  'acces-lexical': 'Trouver le mot ou le nom juste, à l’oral comme à l’écrit.',
  vitesse: 'Rapidité de traitement de l’information.',
  'memoire-travail': 'Garder une information en tête tout en la manipulant.',
  'memoire-episodique': 'Retrouver, après un délai, ce que l’on a appris.',
  attention: 'Rester précis et concentré sur une tâche longue ou chargée.',
  'attention-divisee': 'Mener deux activités de front.',
  flexibilite: 'Passer d’une règle à une autre, résister à une interférence.',
};

/**
 * Profil de programme : pour chaque fonction, un niveau qui détermine la part du temps d'entraînement.
 * Le profil reste sur l'appareil (réglages locaux et sauvegarde JSON) ; il n'est jamais transmis.
 */
export function Programme() {
  const { reglages, modifierReglages } = useApp();
  const [brouillon, setBrouillon] = useState<ProfilProgramme>(() => reglages.profil ?? profilNeutre());
  const [message, setMessage] = useState<string | null>(null);
  const repartition = useMemo(() => repartitionDuProfil(brouillon), [brouillon]);
  const modifie = JSON.stringify(brouillon) !== JSON.stringify(reglages.profil);

  const enregistrer = async () => {
    await modifierReglages({ profil: { ...brouillon, modifieLe: new Date().toISOString() } });
    setMessage('Profil enregistré. Il s’appliquera dès votre prochaine séance.');
  };

  return (
    <Page>
      <GrandTitre sousTitre={reglages.profil ? 'Profil actif' : 'Aucun profil : le programme suit le domaine prioritaire du bilan'}>Profil de programme</GrandTitre>
      <p className="mb-4 text-[1.0625rem] leading-relaxed">
        Indiquez pour chaque fonction son niveau, par exemple à partir d'un bilan réalisé par un professionnel. Une fonction
        préservée n'est plus travaillée qu'en entretien ; le temps libéré va aux fonctions fragiles, et davantage encore à
        celles qui présentent un déficit léger.
      </p>
      <Bandeau>Ce profil reste sur cet appareil. Il figure dans votre sauvegarde, mais jamais dans l'archive ni dans la synthèse destinées à un professionnel.</Bandeau>

      <ListeGroupee titre="Fonctions">
        {DOMAINES.map((d) => (
          <li key={d} className="space-y-2 px-4 py-3">
            <p className="text-[1.0625rem]">{NOMS_DOMAINES[d]}</p>
            <p className="text-[0.875rem] text-texte-2">{AIDE[d]}</p>
            <ControleSegmente<NiveauFonction>
              libelle={NOMS_DOMAINES[d]}
              valeur={brouillon.niveaux[d] ?? 'fragile'}
              onChange={(v) => setBrouillon({ ...brouillon, niveaux: { ...brouillon.niveaux, [d]: v } })}
              options={NIVEAUX.map((n) => ({ valeur: n, texte: LIBELLES_NIVEAU[n] }))}
            />
          </li>
        ))}
        <li className="space-y-2 px-4 py-3">
          <label htmlFor="source" className="text-[1.0625rem]">Origine du profil (facultatif)</label>
          <input
            id="source"
            value={brouillon.source}
            onChange={(e) => setBrouillon({ ...brouillon, source: e.target.value })}
            placeholder="Ex. : bilan du …"
            className="min-h-[44px] w-full rounded-[12px] bg-surface-2 px-3 text-[1.0625rem] outline-none focus:ring-2 focus:ring-accent"
          />
        </li>
      </ListeGroupee>

      <ListeGroupee
        titre="Répartition qui en résulte"
        pied="Calculée sur quatre semaines de séances. L'encodage du début de séance et son rappel en fin de séance comptent pour la mémoire épisodique ; le volet comportemental hebdomadaire pour les stratégies."
      >
        {repartition.map((r) => (
          <Ligne key={r.domaine} libelle={r.domaine === 'strategies' ? 'Stratégies et régulation' : NOMS_DOMAINES[r.domaine]} valeur={`${r.part} %`} />
        ))}
      </ListeGroupee>

      <div className="mt-6 space-y-3">
        <Bouton onClick={enregistrer} desactive={!modifie && reglages.profil !== null} className="w-full">
          {reglages.profil ? 'Enregistrer les modifications' : 'Activer ce profil'}
        </Bouton>
        {reglages.profil && (
          <Bouton
            variante="teinte"
            className="w-full"
            onClick={async () => {
              await modifierReglages({ profil: null });
              setBrouillon(profilNeutre());
              setMessage('Profil retiré. Le programme suit de nouveau le domaine prioritaire issu du bilan.');
            }}
          >
            Retirer le profil
          </Bouton>
        )}
      </div>
      {message && <div className="mt-4"><Bandeau>{message}</Bandeau></div>}

      <ListeGroupee titre="Voir aussi">
        <Ligne libelle="Noms à retenir" detail="Cartes de noms propres, révisées à intervalles croissants" href={lien('/noms')} />
      </ListeGroupee>
    </Page>
  );
}
