/**
 * Situations de prise de parole : des demandes ordinaires de la vie professionnelle, formulées de façon
 * générale pour convenir à la plupart des métiers d'encadrement ou de relation au public.
 */
export const SITUATIONS_PAROLE: readonly { id: string; situation: string; aide: string }[] = [
  { id: 'pp-01', situation: 'Présentez à un partenaire un projet que vous portez en ce moment.', aide: 'Objectif, public concerné, calendrier, ce que vous attendez de lui.' },
  { id: 'pp-02', situation: 'Expliquez à une personne nouvellement arrivée comment fonctionne votre service.', aide: 'Missions, organisation, interlocuteurs, règles à connaître.' },
  { id: 'pp-03', situation: 'Annoncez à votre équipe une décision qui ne fait pas l’unanimité.', aide: 'La décision, ses raisons, ce qui change, la suite.' },
  { id: 'pp-04', situation: 'Résumez la dernière réunion importante à laquelle vous avez participé.', aide: 'Qui, quoi, ce qui a été décidé, ce qui reste en suspens.' },
  { id: 'pp-05', situation: 'Défendez une demande de budget devant votre hiérarchie.', aide: 'Le besoin, le montant, ce qu’il permettra, ce qui se passe sans lui.' },
  { id: 'pp-06', situation: 'Répondez à un usager mécontent d’un délai.', aide: 'Reconnaître, expliquer, proposer une solution, fixer une échéance.' },
  { id: 'pp-07', situation: 'Expliquez une procédure administrative à quelqu’un qui ne la connaît pas.', aide: 'Les étapes, les pièces, les délais, à qui s’adresser.' },
  { id: 'pp-08', situation: 'Présentez le bilan d’une action menée l’an dernier.', aide: 'Ce qui était prévu, ce qui a été fait, les chiffres, les enseignements.' },
  { id: 'pp-09', situation: 'Proposez à un collègue de répartir autrement une charge de travail.', aide: 'Le constat, votre proposition, les avantages pour chacun.' },
  { id: 'pp-10', situation: 'Décrivez votre parcours professionnel à quelqu’un qui ne vous connaît pas.', aide: 'Les grandes étapes, ce que chacune vous a apporté.' },
  { id: 'pp-11', situation: 'Expliquez un sujet d’actualité qui vous intéresse.', aide: 'Les faits, les enjeux, votre point de vue.' },
  { id: 'pp-12', situation: 'Ouvrez une réunion : accueil, objet, ordre du jour, règles.', aide: 'Phrases d’accueil, l’objectif de la réunion, les points, la durée.' },
  { id: 'pp-13', situation: 'Clôturez une réunion : synthèse et prochaines étapes.', aide: 'Ce qui a été dit, ce qui a été décidé, qui fait quoi, pour quand.' },
  { id: 'pp-14', situation: 'Présentez un événement à venir à un public large.', aide: 'Quoi, quand, où, pour qui, comment s’inscrire.' },
  { id: 'pp-15', situation: 'Expliquez à un élu ou à un directeur un problème de terrain.', aide: 'Les faits, les conséquences, les solutions possibles, votre recommandation.' },
  { id: 'pp-16', situation: 'Racontez la règle d’un sport ou d’un jeu que vous pratiquez.', aide: 'Le but, le déroulement, les règles principales, une astuce.' },
  { id: 'pp-17', situation: 'Expliquez comment préparer un plat que vous aimez.', aide: 'Les ingrédients, les étapes, les erreurs à éviter.' },
  { id: 'pp-18', situation: 'Décrivez votre trajet quotidien comme si vous le guidiez au téléphone.', aide: 'Points de repère, directions, durées.' },
  { id: 'pp-19', situation: 'Faites le point avec un partenaire sur une convention qui arrive à échéance.', aide: 'Ce qui a été réalisé, ce qui reste, la suite envisagée.' },
  { id: 'pp-20', situation: 'Donnez un retour constructif à un collaborateur sur un travail rendu.', aide: 'Ce qui est réussi, ce qui peut progresser, comment.' },
];

export const STRATEGIES_PAROLE: readonly { id: string; libelle: string }[] = [
  { id: 'decrire', libelle: 'J’ai décrit le mot' },
  { id: 'synonyme', libelle: 'J’ai pris un mot voisin' },
  { id: 'reformuler', libelle: 'J’ai reformulé la phrase' },
  { id: 'temps', libelle: 'J’ai pris un temps' },
  { id: 'aucune', libelle: 'Je me suis arrêté' },
];
