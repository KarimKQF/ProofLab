# La figure à côté de la preuve

Ajoutée fin décembre 2026. Pendant qu'on construit une démonstration, une figure concrète la suit : on la déforme, on lui retire une hypothèse, et chaque ligne dit si elle est vraie ou fausse **sur ce qu'on a sous les yeux**, y compris quand la ligne est fausse ou que les hypothèses ne suffisent pas.

## 1. La règle d'or

Elle n'est pas symétrique :

- une situation où les prémisses sont vraies et l'affirmation fausse **réfute** l'étape ;
- une situation où tout est vrai ne **démontre** rien.

Le moteur de preuve reste seul juge de ce qui est établi. La figure n'écrit rien dans la progression, et un essai sur la figure ne compte ni comme une vérification, ni comme un refus.

## 2. Ce que l'on peut faire

| Geste | Ce qui se passe |
| --- | --- |
| Déplacer un point, un curseur | les mesures et les marques « vrai ici » / « faux ici » suivent, sur toutes les lignes |
| Choisir une **situation** | la première (✓) vérifie toutes les hypothèses ; les autres (✗) en violent une, et le panneau dit laquelle |
| « Un autre exemple » | un nouvel état tiré au hasard, avec les mêmes hypothèses vraies et les mêmes fausses |
| Cliquer une ligne, ou ← → | la partie de la figure dont parle la ligne reste nette, le reste s'estompe |
| « Chercher un contre-exemple », avant de vérifier une étape | la figure cherche une situation où les prémisses choisies sont vraies et l'affirmation fausse, et répond de nouveau à chaque prémisse ajoutée |
| Se tromper | après un refus, la figure ouvre le cas qui contredit l'étape et nomme l'hypothèse qui manquait ; si elle n'en a pas, elle dit pourquoi elle se tait |
| Retirer une hypothèse de la preuve | la figure prend une situation qui ne la vérifie pas |
| « Agrandir » (touche F) | plein écran, avec toutes les lignes de la preuve à côté |

Raccourcis, en grand ou quand le clavier est sur la figure : ← → pour les lignes, 1 à 9 pour les situations, R pour un autre exemple, Échap pour fermer. Ils se taisent pendant qu'on écrit.

Sur un écran étroit, la figure est au-dessus de la preuve. Quand elle sort de l'écran, une pastille « Figure » la rouvre dans un tiroir au bas de l'écran.

## 3. Où elle apparaît

- **Exercices** (vue en blocs et vue en graphe) et **laboratoire de démonstration**. Jamais en examen.
- **« Retire une hypothèse et regarde »**, sur la fiche d'un résultat : les hypothèses se retirent une à une, on voit ce qui lâche, puis à quelle étape la preuve s'en servait. Quand la conclusion reste vraie malgré tout, le panneau le dit : l'hypothèse n'est pas nécessaire dans ce cas, mais la démonstration ne tient plus.
- **Trouver l'erreur** : une fois la réponse donnée, la figure s'ouvre sur un cas où l'étape fautive se casse. Si l'affirmation est vraie et que seule sa raison est mauvaise, elle le dit. Un raisonnement circulaire n'a pas de figure : il ne se voit pas.
- **Preuve libre** : l'énoncé sur la figure, sans rien dire des étapes de la preuve modèle.

87 figures suivent 91 preuves ligne à ligne ; chacun des 66 résultats en a au moins une. Les 190 autres preuves reçoivent la **« Figure du résultat »** : celle d'une autre preuve du même résultat (celle de l'exercice pour une variante, sinon la plus proche en difficulté). Elle montre l'énoncé, elle ne lit pas les lignes en cours, et c'est écrit dessus. Elle s'ouvre d'elle-même sur un écran large, à la demande sur un téléphone.

## 4. Le code (`src/panneau/`)

| Fichier | Rôle |
| --- | --- |
| `types.ts` | ce qu'est un panneau : `DefinitionPanneau`, `Situation`, `Lecture`, `Constat` |
| `registre.ts` | quelle figure accompagne quelle preuve (`PANNEAUX`) ; `cleVoisine` choisit la figure du résultat |
| `moteur.ts` | fonctions pures : `constatsDe`, `refuter`, `sansHypotheses`, `interroger`, `etapeRompue` |
| `preuves.ts` | les preuves où l'on peut retirer une hypothèse, et celles qui n'en ont aucune (`SANS_RETRAIT`) |
| `contexte.tsx` | état partagé entre la preuve et sa figure, en quatre contextes : bouger un point ne redessine que la figure et les marques |
| `PanneauGeometrique.tsx`, `Messages.tsx`, `essai.tsx`, `cadre.ts`, `raccourcis.ts` | l'affichage, les réponses, le tiroir et le plein écran, le clavier |
| `SansHypothese.tsx`, `ErreurSurFigure.tsx`, `FigureVoisine.tsx` | les trois autres emplacements |
| `figures/<nom>.tsx` | une figure par fichier, chargée seulement à l'ouverture d'une preuve concernée |
| `outils.tsx`, `outils3d.tsx`, `communs.tsx`, `geometrie.ts` | couleurs, graphes gradués, toile en relief, tracés partagés, géométrie élémentaire |

Une couleur garde le sens qu'elle a dans les scènes : bleu pour l'objet, orange pour le résultat, sarcelle pour la donnée d'appui, violet pour le repère ou le bord, rouge pour ce qui est faux.

## 5. Ajouter une figure

1. **Une ligne dans `PANNEAUX`** : le fichier, et la clé de la preuve (`<exercice>`, `<exercice>:variante` ou `demonstration:<résultat>`).
2. **Un fichier `figures/<nom>.tsx`** qui exporte `definir<Etat>({ … })` :
   - `titre` et `portee` : ce que la figure représente, et ce qu'elle ne peut pas montrer ;
   - `situations` : la première vérifie toutes les hypothèses, chacune des suivantes en retire une ; `voir` dit ce qu'il y a à regarder ;
   - `lectures` : pour **chaque ligne** de la preuve, distracteurs compris, un `constat` (vrai ou faux dans l'état affiché, avec la mesure), ou `horsFigure` avec la raison ;
   - `Figure`, `Reglages`, et si possible `hasard`.
3. **Vérifier** : `npx vitest run src/tests/panneau -t "Figure <nom>"`, puis regarder la page à 1 440 et à 360 pixels.

À savoir :

- le `constat` se calcule sur l'état, sans tricher : une ligne vraie par chance reste « vraie ici » ;
- quand l'état sort du cadre où la ligne a un sens, `constat` renvoie `null` : la figure se tait ;
- une valeur que le joueur doit calculer (`check`, `masked`) n'apparaît dans aucun texte de la figure ;
- `nb()` écrit un nombre pour une formule LaTeX, `f2()` pour un texte de figure ;
- dans `Graphe`, l'axe s'éloigne du bord quand ses étiquettes n'ont pas la place, et `Nom` pose les étiquettes avec un liseré : aucune ne cache un point.

## 6. Ce que les tests vérifient

Pour chaque figure (`src/tests/panneau/verifier.ts`), dans ses situations et dans 40 variantes au hasard de chacune :

- la première situation vérifie les hypothèses, et toutes les lignes démontrables y sont vraies ;
- **aucune règle de la preuve ne mène du vrai au faux** : une règle dont les prémisses sont vraies a une conclusion vraie ;
- une variante au hasard garde les mêmes hypothèses vraies et fausses ;
- chaque hypothèse déclarée nécessaire a une situation qui la viole et fait tomber le but ;
- chaque affirmation fausse proposée au joueur est contredite par une situation ;
- ou bien la figure explique pourquoi elle ne peut pas le montrer.

S'y ajoutent : chaque ligne a une lecture, les formules compilent, le vocabulaire est admis, chacune des 281 preuves du jeu a une figure à elle ou celle de son résultat, et aucune ne laisse lire une valeur à calculer.

## 7. Limites

- Une figure est un exemple. En dimension infinie, elle montre une troncature, un cas diagonal ou une suite de termes, et sa portée l'indique.
- « Aucune situation ne contredit cette étape » ne veut pas dire que l'étape est vraie, seulement que cette figure n'a pas de contre-exemple.
- Les constats sont des calculs en virgule flottante, avec une tolérance. Les décisions exactes restent celles du moteur de preuve.
