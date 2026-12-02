# Méthode, niveau de preuve et limites

> **Avertissement.** Lexique n'est ni un dispositif médical, ni un outil diagnostique. Ses scores ne sont pas des
> normes cliniques : ils ne se comparent qu'à la ligne de base de la personne qui l'utilise. L'application ne remplace
> pas une évaluation neuropsychologique, dont les tests standardisés restent la référence.

Ce document est repris dans la page « Méthode » de l'application (`src/pages/methode-donnees.ts`).

## Principes

1. **Privilégier les approches étayées.** L'entraînement de la vitesse de traitement et l'approche comportementale de
   type MAAT (Memory and Attention Adaptation Training) disposent d'essais contrôlés randomisés auprès de personnes
   traitées pour un cancer. Les jeux d'entraînement généralistes, dont le transfert à la vie quotidienne est faible, ne
   sont pas reproduits.
2. **Entraîner le vocabulaire réellement utile.** En rééducation du manque du mot, les gains sont largement
   spécifiques aux items travaillés. Le lexique professionnel et les mots manqués consignés dans le journal sont donc
   prioritaires.
3. **Ne jamais dramatiser un résultat.** Le modèle cognitivo-comportemental qui fonde MAAT postule que l'anxiété de
   performance interfère avec l'attention et l'encodage. C'est une hypothèse plausible, non un fait établi ; elle
   justifie un escalier visant environ 80 % de réussite et des messages neutres.
4. **Une séance par jour au plus, un jour de repos par semaine.**
5. **Adapter le programme à un profil connu.** Lorsqu'une évaluation externe a déjà situé chaque fonction (préservée,
   fragile, déficit léger), ce profil peut être saisi dans l'application : le temps d'entraînement se déplace alors des
   fonctions préservées, entretenues seulement, vers les fonctions fragiles ou déficitaires. Ce profil reste sur
   l'appareil et n'est jamais exporté en clair.

## Niveaux de preuve

| Niveau | Définition |
| --- | --- |
| A | Au moins un essai contrôlé randomisé auprès de personnes traitées pour un cancer, même de petite taille. |
| B | Efficacité établie dans une autre population (personnes âgées, aphasie, adultes sains), donc transposée. |
| C | Paradigme de mesure validé ou fondement théorique, sans démonstration d'un effet d'entraînement qui se transfère à la vie quotidienne. |

## Familles d'exercices

| Famille | Niveau | Rôle | Fondement principal |
| --- | --- | --- | --- |
| Vitesse de traitement (double décision, paradigme dérivé du Useful Field of View) | A | Entraînement prioritaire, au moins quatre séances sur six | Von Ah et al. 2012 ; Meneses et al. 2018 ; ACTIVE chez les personnes âgées |
| Volet comportemental (journal, stratégies de compensation, régulation de l'activation) | A | Une séance courte par semaine | Ferguson et al. 2016 (programme complet, non ses composantes isolées) |
| Stratégies d'encodage en mémoire épisodique | A | Entraînement | Bras « mémoire » de Von Ah et al. 2012 |
| Accès lexical : définition vers mot avec indiçage, analyse des traits sémantiques | B | Entraînement central | Rééducation de l'anomie (aphasie) ; Efstratiadou et al. 2018 |
| Répétition espacée et pratique de récupération | B | Consolidation | Roediger et Karpicke 2006 ; Cepeda et al. 2006 |
| Méthode des lieux | B | Stratégie | Adultes sains et âgés |
| Fluences, décision lexicale, quasi-synonymes et paronymes, intrus, reformulation de registre | C | Mesure, échauffement, entraînement écologique | Paradigmes de mesure ; validité écologique |
| Mémoire de travail et fonctions exécutives (n-back, empans, Stroop, alternance, go/no-go) | C | Mesure et maintien, faible poids | Transfert lointain non démontré (Melby-Lervåg et al. 2016) |
| Double tâche à priorité variable (mots et cases) | B | Attention divisée | Bherer et al. 2005, adultes jeunes et âgés |
| Mémoire de travail avec traitement (juger et retenir, remise en ordre) | C | Mémoire de travail, avec stratégies explicites | Paradigmes d'empan complexe ; transfert lointain non démontré |
| Attention soutenue (repérage de cibles, vigilance) | C | Attention soutenue | Paradigmes de barrage et de réponse soutenue |
| Mot juste sous charge, prise de parole chronométrée | C | Accès lexical en situation proche du quotidien | Validité écologique |

## Bilan

Le bilan comprend treize épreuves réparties en deux parties d'environ 13 minutes, à réaliser sur deux jours pour
limiter la fatigue, qui fausserait surtout les épreuves de vitesse placées en fin de séance.

- **Partie 1** : apprentissage d'une liste de 15 mots en trois essais, fluences sémantique et phonémique (60 s),
  dénomination sur définition avec indices, décision lexicale, double décision, puis rappel différé de la liste.
- **Partie 2** : empan de chiffres inverse, mise à jour en mémoire de travail, go/no-go, double tâche, Stroop,
  alternance de tâches, puis questionnaire de gêne ressentie (une question par domaine, de 1 à 5).

Quatre formes parallèles (A à D) sont utilisées à tour de rôle ; l'intervalle conseillé entre deux bilans est de trois
mois. Chaque score est ramené en pourcentage du maximum possible de l'épreuve (POMP), puis moyenné par domaine. Le
radar qui en résulte compare des domaines entre eux chez la même personne : c'est un repère indicatif, non une norme,
et il ne permet aucun diagnostic. Les épreuves sont inspirées de paradigmes classiques, mais elles n'en sont pas des
versions étalonnées.

## Séance quotidienne

Une séance par jour au plus, environ 18 minutes (22 avec un profil de programme), jamais le jour de repos choisi.
Cette section décrit la séance sans profil ; la séance pilotée par un profil est décrite plus bas.

1. **Contexte** (20 s) : heures de sommeil et fatigue, saisies avant l'effort pour ne pas être influencées par la
   performance du jour.
2. **Rappel différé** de la liste apprise la veille, s'il y a lieu.
3. **Échauffement** (90 s) : fluence sur une catégorie ou une lettre distincte de celles du bilan.
4. **Deux exercices ciblés** (2 × 4 min) du domaine prioritaire, en rotation d'une séance à l'autre.
5. **Double décision** (4 min) ; si quatre des cinq dernières séances l'ont comportée, dont la précédente, elle cède la
   place à un exercice de maintien d'un autre domaine. La règle garantit au moins quatre séances sur six (vérifié par
   simulation sur soixante séances dans les tests).
6. **Révisions espacées** : cartes arrivées à échéance (15 au plus), complétées par quatre cartes nouvelles du lexique
   professionnel au plus ; une définition trouvée seulement avec un indice, ou manquée, devient une carte révisée dès
   le lendemain.
7. **Clôture** : un épisode de manque du mot depuis la veille, en trois touches si vous le souhaitez.

**Volet comportemental hebdomadaire** (environ 10 min). Une fois par semaine, à partir de la cinquième séance, il
remplace les deux exercices ciblés : relecture des épisodes des sept derniers jours, une fiche de stratégie à essayer
dans une situation que vous choisissez, puis trois minutes de respiration lente. La double décision et les révisions
sont maintenues ce jour-là.

Une séance interrompue peut être reprise le jour même : les blocs terminés sont conservés.

### Séance pilotée par un profil de programme

Le bilan intégré devient alors facultatif : un profil actif suffit à ouvrir les séances, la ligne de base de chaque
exercice étant constituée de ses sept premières séances.

Le profil (Réglages › Profil de programme) attribue à chaque fonction un niveau : préservée (poids 0), fragile
(poids 2) ou déficit léger (poids 3). Il est saisi par la personne, par exemple d'après une évaluation externe, et n'est
stocké que dans le navigateur de l'appareil. Quand il est actif, la séance devient :

1. **Contexte**, puis **rappel différé** de la veille s'il y a lieu.
2. **Encodage** (3 min) si la mémoire épisodique n'est pas indiquée comme préservée : liste avec stratégies et un indice
   personnel par mot, note à retenir ou méthode des lieux, en rotation.
3. **Trois créneaux ciblés** (3 × 4 min). Les fonctions de poids non nul se partagent les créneaux par un tourniquet
   pondéré lissé : sur toute fenêtre, chacune reçoit une part proportionnelle à son poids, et les fonctions sont
   entrelacées plutôt que groupées. Dans une fonction, les exercices se succèdent d'une occurrence à l'autre.
4. **Entretien de la vitesse** : si la vitesse est indiquée comme préservée, la double décision revient une fois par
   semaine, à la place de l'exercice de la fonction de plus faible poids.
5. **Révisions espacées**, dont les noms propres que vous avez ajoutés (page « Noms à retenir »).
6. **Rappel de fin de séance** de ce qui a été encodé au début : rappel libre, puis rappel indicé par vos propres
   indices pour les mots manquants. Ce délai d'une quinzaine de minutes, rempli d'autres tâches, s'ajoute au rappel du
   lendemain.
7. **Clôture**.

Le volet comportemental hebdomadaire remplace les créneaux ciblés comme dans la séance sans profil ; il propose alors
en priorité les fiches de stratégies relatives à l'attention et à l'encodage. La page du profil affiche la
répartition du temps qui en résulte, calculée par simulation de 24 séances. Retirer le profil rétablit la séance
décrite plus haut.

### Adaptation de la difficulté

Le niveau de chaque exercice est conservé d'un jour à l'autre et reculé d'un cran au début de la séance, pour que les
premiers essais réussissent. Il évolue ensuite selon la règle 3 réussites / 1 échec, sauf pour le n-back, ajusté entre
deux blocs de 20 lettres (au moins 85 % : niveau supérieur ; moins de 65 % : niveau inférieur), car changer de règle au
milieu d'une séquence n'aurait pas de sens.

| Exercice | Ce que le niveau fait varier |
| --- | --- |
| Double décision | Durée d'affichage, de 500 ms à 17 ms (une image à 60 Hz) |
| Mot ou pas mot | Délai de réponse, de 2 000 à 800 ms |
| Pareil ou différent | Suites de 3 à 7 symboles ; délai de 3 500 à 1 800 ms |
| Agir ou se retenir | Délai de 900 à 450 ms ; intervalle de 900 à 500 ms |
| Couleurs et mots | Délai de 2 500 à 1 100 ms ; part d'essais en conflit de 40 à 75 % |
| Alternance de règles | Délai de 3 000 à 1 300 ms |
| N-back verbal | 2-back puis 3-back ; cadence de 2,5 à 1,9 s |
| Chiffres à rebours | Suites de 3 à 9 chiffres |
| Les dernières lettres | De 3 à 7 lettres à restituer |
| Liste et stratégies | De 8 à 15 mots |
| Méthode des lieux | De 5 à 10 éléments |
| Le mot juste, paronymes, intrus | Difficulté des items (1 à 5) |
| Juger et retenir | De 2 à 6 mots, chacun précédé d'un calcul à juger |
| Remise en ordre | De 3 à 7 éléments (chiffres et lettres) à restituer triés |
| Repérage | De 1 à 3 symboles cibles ; grilles de 36 à 60 cases |
| Vigilance | Délai de 1 100 à 600 ms ; intervalle de 1 200 à 750 ms |
| Double tâche | Ajustée entre deux blocs (au moins 85 % : niveau supérieur ; moins de 70 % : niveau inférieur) |
| Le mot juste sous charge | Difficulté des items (1 à 5), comme « Le mot juste » ; éclairs à compter à cadence fixe |

Ces bornes sont des choix de conception destinés à offrir une progression régulière, non des normes.

### Exercices sans escalier

Les traits sémantiques, la reformulation de registre, la note à retenir et la prise de parole chronométrée (20 s de
préparation, 60 s de parole, puis autoévaluation des stratégies employées) se font à votre rythme. Pour la
reformulation, une grille de trois critères (sens conservé, vocabulaire précis, phrase fluide) sert d'autoévaluation.
Dans les exercices de mots, le **mode oral** (Réglages) remplace la saisie : vous dites le mot à voix haute, puis
indiquez si vous l'aviez trouvé. Aucune reconnaissance vocale n'est utilisée, faute de solution entièrement locale.

## Suivi

**Écart à la ligne de base.** Pour chaque exercice, la ligne de base réunit les sept premières séances et, quand
l'épreuve mesure exactement la même grandeur, la valeur du bilan (seuil de double décision, temps de décision
lexicale, empan inverse). L'écart vaut (moyenne lissée − moyenne de référence) ÷ écart-type de référence, orienté
pour que « plus haut » signifie toujours « mieux » (un temps qui baisse donne un écart positif). Un plancher sur
l'écart-type (20 ms, 5 points de pourcentage, un demi-niveau) évite des valeurs démesurées quand les premières séances
sont très régulières. Aucun écart n'est calculé sur moins de trois valeurs de référence.

**Lissage et score de domaine.** Les valeurs sont lissées sur sept jours calendaires. Le score d'un domaine est la
moyenne des écarts de ses exercices, chacun pris à sa dernière valeur lissée de moins de sept jours : les exercices
tournant d'une séance à l'autre, ce report évite que la courbe ne saute d'un exercice à l'autre. Les volumes de travail
(mots travaillés en traits sémantiques) et les autoévaluations (reformulation) sont affichés mais n'entrent pas dans le
score, car ils ne mesurent pas une performance.

**Ton.** La tendance compare la dernière valeur à celle d'environ deux semaines plus tôt. Une baisse est accompagnée
d'un rappel de la variabilité normale d'un jour à l'autre et n'est jamais présentée en rouge. Une série interrompue
produit seulement « Reprise à votre rythme. » ; les jours de repos ne l'interrompent pas.

**Contexte.** Les médianes par moment de la journée, fatigue et sommeil n'apparaissent qu'après 30 séances, avec trois
séances au moins par tranche, et sont formulées comme des associations.

**Annotations et appareils.** Un événement daté que vous saisissez et chaque changement d'appareil sont portés sur
l'axe du temps des courbes, sans interprétation.

**Journal et cartes personnelles.** Chaque mot cherché consigné dans le journal devient une carte de révision, revue dès
le lendemain, avec l'indice que vous avez noté ; le même mot consigné deux fois ne crée qu'une carte et ne la
réinitialise pas. Les deux mots du journal les moins récemment travaillés ouvrent aussi l'exercice des traits
sémantiques. Ces choix répondent au constat que les gains lexicaux portent surtout sur les mots entraînés.

## Export

**Archive CSV.** Un fichier par type de données (séances, essais, résultats, bilans, journal, cartes…), deux fichiers
calculés (séries lissées et écarts par exercice, scores de domaine), un dictionnaire des variables et une notice.
Chaque colonne est déclarée une seule fois dans le code, avec son type, son unité et sa description ; le dictionnaire
est produit à partir de ces déclarations et ne peut donc pas diverger des fichiers. Le format suit la norme RFC 4180
(virgule, point décimal), lisible sans réglage par R, Python ou les logiciels de statistiques ; la notice indique comment
l'ouvrir dans un tableur réglé en français. L'archive ZIP est écrite sans compression ni bibliothèque : les fichiers
pèsent quelques centaines de kilo-octets, et une dépendance alourdirait l'application pour un gain négligeable.

**Synthèse de deux pages.** Page 1 : période, séances, minutes, assiduité, profil aux bilans, écart actuel et tendance
par domaine, exercices pratiqués. Page 2 : courbes lissées par domaine avec annotations et changements d'appareil,
synthèse du journal (situations, moments de la journée, issues, stratégies). Elle est produite par une page
d'impression au format A4 que le navigateur enregistre en PDF : texte et graphiques restent vectoriels, hors ligne.
La ligne de base est toujours calculée sur l'ensemble des données, même lorsque la période affichée est limitée aux
90 derniers jours. Les deux pages rappellent que l'outil n'est pas un dispositif médical.

**Sauvegarde.** Fichier JSON complet, réimportable sur un autre appareil. Avant de remplacer les données, l'application
vérifie le format et la version du schéma, puis affiche la date de la sauvegarde et son contenu.

## Choix techniques justifiés

- **Escalier adaptatif 3 réussites / 1 échec.** Il converge vers 79,4 % de réussite (Levitt 1971). La règle
  2 réussites / 1 échec, souvent citée, converge vers 70,7 %.
- **Répétition espacée SM-2** (Wozniak 1990), retenue pour sa transparence. Après un échec, l'item recommence à un jour
  et sa facilité est conservée.
- **Écart à la ligne de base personnelle** : (moyenne lissée − moyenne de référence) ÷ écart-type de référence, avec
  un plancher sur l'écart-type ; la référence est constituée du bilan et des sept premières séances de chaque
  exercice. Aucun percentile de population n'est calculé.
- **Lissage sur 7 jours calendaires**, la variabilité d'un jour à l'autre étant élevée.
- **Corrélations avec le contexte** (heure, sommeil, fatigue) affichées seulement après 30 séances, en corrélation de
  rangs de Spearman et avec la formulation « associé à », jamais « cause ».
- **Chronométrage synchronisé sur les images d'écran** : durées de présentation exprimées en nombre d'images, écart
  entre durée prévue et mesurée enregistré, profil d'appareil associé à chaque séance.

## Limites

- Les essais disponibles sont de petite taille (47 à 88 participantes) et portent presque exclusivement sur des femmes
  traitées pour un cancer du sein. Leur transposition à d'autres situations est une extrapolation.
- Les composantes du programme MAAT n'ont pas été testées isolément ; Lexique s'en inspire sans reproduire ce
  protocole, conduit par un thérapeute en huit séances.
- Une progression dans l'application reflète en partie l'apprentissage de ses propres tâches, et non nécessairement une
  amélioration cognitive générale. Les formes parallèles du bilan et l'exclusion de leurs items de l'entraînement
  réduisent ce biais sans le supprimer.
- Le chronométrage est enregistré au millième de seconde, mais la latence du clavier ou de l'écran tactile (10 à 50 ms)
  n'est pas mesurable depuis une page web. Seules les comparaisons sur un même appareil sont fiables.
- Le domaine le plus faible ne peut pas être désigné rigoureusement sans normes, puisque des mots, des millisecondes et
  des empans ne sont pas commensurables. Le premier bilan fournit un classement indicatif ; seule l'évolution par
  rapport à la ligne de base est interprétable.

## Références

Le statut indique si la source a été consultée lors de la conception (novembre 2026) ou citée de mémoire, auquel cas
elle reste à vérifier.

| Référence | Apport | Statut |
| --- | --- | --- |
| Von Ah D, Carpenter JS, Saykin A, et al. Advanced cognitive training for breast cancer survivors: a randomized controlled trial. *Breast Cancer Res Treat.* 2012;135(3):799-809. | Essai pilote, 82 participantes analysées. Vitesse de traitement : transfert vers la mémoire immédiate (d = 0,75 en fin d'intervention, 0,82 à 2 mois). Mémoire : d = 0,59 et 0,70 à 2 mois. Pas de correction pour comparaisons multiples. | [Consultée](https://pmc.ncbi.nlm.nih.gov/articles/PMC3677054) |
| Meneses K, Benz R, Bail JR, et al. Speed of processing training in middle-aged and older breast cancer survivors (SOAR): results of a randomized controlled pilot. *Breast Cancer Res Treat.* 2018;168:259-267. | 60 participantes, entraînement à domicile de type double décision. Effets sur la mémoire épisodique (d = 0,55) et les fonctions exécutives (d = 0,55) ; pas d'effet significatif sur la vitesse NIH Toolbox. Lien d'intérêt déclaré d'un coauteur avec l'éditeur du logiciel. | [Consultée](https://link.springer.com/article/10.1007/s10549-017-4564-2) |
| Ferguson RJ, Sigmon ST, Pritchard AJ, et al. A randomized trial of videoconference-delivered cognitive behavioral therapy for survivors of breast cancer with self-reported cognitive dysfunction. *Cancer.* 2016;122(11):1782-1791. | 47 participantes, 8 séances de MAAT en visioconférence contre un contrôle actif : moins de plainte mnésique, meilleure vitesse de traitement ; baisse de l'anxiété non significative. | Consultée (communiqué de l'éditeur) ; volume et pages de mémoire |
| Kucherer S, Ferguson RJ. Cognitive behavioral therapy for cancer-related cognitive dysfunction. *Curr Opin Support Palliat Care.* 2017;11(1):46-51. | Revue : MAAT « peut être » efficace ; essais plus larges nécessaires. | Consultée |
| Ball K, Berch DB, Helmers KF, et al. Effects of cognitive training interventions with older adults: a randomized controlled trial. *JAMA.* 2002;288(18):2271-2281. | Essai ACTIVE, personnes âgées sans cancer ; effets à 2 ans. | De mémoire |
| Rebok GW, Ball K, Guey LT, et al. Ten-year effects of the ACTIVE cognitive training trial on cognition and everyday functioning in older adults. *J Am Geriatr Soc.* 2014;62(1):16-24. | Effets à 10 ans de l'entraînement de la vitesse et du raisonnement. | De mémoire |
| Levitt H. Transformed up-down methods in psychoacoustics. *J Acoust Soc Am.* 1971;49:467-477. | Taux de convergence des escaliers adaptatifs. | De mémoire, résultat classique |
| Wozniak PA. Optimization of learning (algorithme SM-2). 1990. | Répétition espacée. | De mémoire |
| Roediger HL, Karpicke JD. Test-enhanced learning. *Psychol Sci.* 2006;17(3):249-255. | Effet de test. | De mémoire |
| Cepeda NJ, Pashler H, Vul E, et al. Distributed practice in verbal recall tasks. *Psychol Bull.* 2006;132(3):354-380. | Effet d'espacement. | De mémoire |
| Efstratiadou EA, Papathanasiou I, Holland R, et al. A systematic review of semantic feature analysis therapy studies for aphasia. *J Speech Lang Hear Res.* 2018;61(5):1261-1278. | Analyse des traits sémantiques. | De mémoire |
| James LE, Burke DM. Phonological priming effects on word retrieval and tip-of-the-tongue experiences in young and older adults. *J Exp Psychol Learn Mem Cogn.* 2000;26(6):1378-1391. | L'amorce phonologique aide à résoudre le mot sur le bout de la langue. | De mémoire |
| Troyer AK, Moscovitch M, Winocur G. Clustering and switching as two components of verbal fluency. *Neuropsychology.* 1997;11(1):138-146. | Analyse des fluences. | De mémoire |
| Melby-Lervåg M, Redick TS, Hulme C. Working memory training does not improve performance on measures of intelligence or other measures of "far transfer". *Perspect Psychol Sci.* 2016;11(4):512-534. | Absence de transfert lointain de l'entraînement de la mémoire de travail. | De mémoire |
| Bherer L, Kramer AF, Peterson MS, et al. Training effects on dual-task performance: are there age-related differences in plasticity of attentional control? *Psychol Aging.* 2005;20(4):695-709. | L'entraînement à priorité variable améliore la conduite de deux tâches simultanées, chez les jeunes comme chez les âgés. | De mémoire |
| Ferrand L, New B, Brysbaert M, et al. The French Lexicon Project. *Behav Res Methods.* 2010;42(2):488-496. | Référence pour la décision lexicale en français. | De mémoire |
