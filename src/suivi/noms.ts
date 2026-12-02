/**
 * Noms à retenir : personnes, lieux ou structures que vous saisissez vous-même, révisés par répétition
 * espacée. Ces cartes restent sur l'appareil ; elles figurent dans la sauvegarde JSON (pour changer
 * d'appareil) mais sont exclues de l'archive destinée à un professionnel, car elles concernent des tiers.
 */
import type { Base } from '../stockage/db';
import type { Carte } from '../stockage/types';
import { nouvelleCarte } from '../moteur/sm2';
import type { DateLocale } from '../moteur/dates';

export const PAQUET_NOMS = 'noms-propres';

export function carteNom(nom: string, indice: string, aujourdhui: DateLocale, maintenant = Date.now()): Carte {
  const id = `nom-${maintenant.toString(36)}`;
  return {
    id, paquet: PAQUET_NOMS, itemId: id,
    perso: { mot: nom.trim(), indice: indice.trim(), motProduit: null, episodeId: '' },
    etat: nouvelleCarte(aujourdhui),
  };
}

export async function lireNoms(db: Base): Promise<Carte[]> {
  const cartes = await db.getAllFromIndex('cartes', 'paquet', PAQUET_NOMS);
  return cartes.sort((a, b) => (a.perso?.mot ?? '').localeCompare(b.perso?.mot ?? '', 'fr'));
}

export const ajouterNom = (db: Base, c: Carte) => db.put('cartes', c);
export const supprimerNom = (db: Base, id: string) => db.delete('cartes', id);
