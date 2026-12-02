import { useEffect, useState } from 'react';
import { Bandeau, Bouton, GrandTitre, ListeGroupee, Ligne, Page } from '../ui/composants';
import { useApp } from '../etat/contexte';
import { dateLocale, formatDate } from '../moteur/dates';
import type { Carte } from '../stockage/types';
import { ajouterNom, carteNom, lireNoms, supprimerNom } from '../suivi/noms';

/** Saisie des noms à retenir, révisés ensuite avec les autres cartes. */
export function Noms() {
  const { db } = useApp();
  const [noms, setNoms] = useState<Carte[]>([]);
  const [nom, setNom] = useState('');
  const [indice, setIndice] = useState('');
  const [aSupprimer, setASupprimer] = useState<string | null>(null);

  const recharger = async () => {
    if (db) setNoms(await lireNoms(db));
  };
  useEffect(() => {
    void recharger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  if (!db) return <Page><GrandTitre>Noms à retenir</GrandTitre><Bandeau ton="attention">Le stockage local est indisponible.</Bandeau></Page>;

  return (
    <Page>
      <GrandTitre sousTitre="Révisés avec vos cartes, à intervalles croissants">Noms à retenir</GrandTitre>
      <p className="mb-4 text-[1.0625rem] leading-relaxed">
        Notez les noms qui vous échappent ou que vous devez retenir : une personne, un lieu, une structure. L'indice est ce qui
        s'affichera pour vous le faire retrouver ; décrivez le contexte plutôt que le nom lui-même.
      </p>
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!nom.trim() || !indice.trim()) return;
          await ajouterNom(db, carteNom(nom, indice, dateLocale()));
          setNom('');
          setIndice('');
          await recharger();
        }}
      >
        <label className="block">
          <span className="mb-1 block text-[0.9375rem] text-texte-2">Le nom à retrouver</span>
          <input value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="off" className="min-h-[50px] w-full rounded-[14px] bg-surface px-4 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[0.9375rem] text-texte-2">L'indice (qui, où, dans quel contexte)</span>
          <input
            value={indice}
            onChange={(e) => setIndice(e.target.value)}
            autoComplete="off"
            placeholder="Ex. : présidente de l'association rencontrée au forum de septembre"
            className="min-h-[50px] w-full rounded-[14px] bg-surface px-4 text-[1.0625rem] shadow-sm outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <Bouton type="submit" desactive={!nom.trim() || !indice.trim()} className="w-full">Ajouter</Bouton>
      </form>

      <ListeGroupee
        titre={`${noms.length} nom${noms.length > 1 ? 's' : ''}`}
        pied="Ces noms restent sur cet appareil. Ils figurent dans votre sauvegarde, mais pas dans l'archive destinée à un professionnel."
      >
        {noms.length === 0 && <Ligne libelle={<span className="text-texte-2">Aucun nom pour l'instant.</span>} />}
        {noms.map((c) => (
          <Ligne
            key={c.id}
            libelle={c.perso?.mot}
            detail={`${c.perso?.indice ?? ''} · prochaine révision le ${formatDate(c.etat.echeance)}`}
            droite={
              aSupprimer === c.id ? (
                <span className="ml-3 flex gap-3">
                  <button type="button" className="min-h-[44px] font-semibold text-[#d70015]" onClick={async () => { await supprimerNom(db, c.id); setASupprimer(null); await recharger(); }}>Supprimer</button>
                  <button type="button" className="min-h-[44px] text-texte-2" onClick={() => setASupprimer(null)}>Annuler</button>
                </span>
              ) : (
                <button type="button" className="ml-3 min-h-[44px] text-[0.9375rem] text-texte-2" aria-label={`Supprimer ${c.perso?.mot}`} onClick={() => setASupprimer(c.id)}>Retirer</button>
              )
            }
          />
        ))}
      </ListeGroupee>
    </Page>
  );
}
