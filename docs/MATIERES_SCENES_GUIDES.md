# Matières, objectifs, scènes guidées, formes, guides, notes privées

Refonte du 22 décembre 2026. Ce document décrit ce qui aide à se repérer et à comprendre une figure ; le moteur de preuve n'a pas changé.

## 1. Matières (`src/content/matieres/`, page `/matieres`)

Deux niveaux : **5 familles** (analyse, algèbre, géométrie et topologie, probabilités et statistique, logique et méthodes) et **26 cours** (théorie de la mesure, espaces de Hilbert, groupes et algèbres de Lie, géométrie spinorielle…).

Une notion peut appartenir à plusieurs cours, et un cours à plusieurs familles : la transformation de Fourier relève de l'analyse de Fourier et des probabilités (fonction caractéristique), l'espérance conditionnelle des probabilités, des espaces de Hilbert, de la mesure et de la statistique. Sur les 438 notions du dictionnaire, 315 figurent dans au moins deux cours. La fiche n'est jamais dupliquée.

| Fichier | Contenu |
| --- | --- |
| `cours.ts` | familles et cours (titre, description, familles) |
| `classement-notions.ts` | notion → cours, le cours principal en premier |
| `classement-jeu.ts` | résultats, planches, laboratoires → cours |
| `index.ts` | `contenuDuCours(id)`, `coursVoisins(id)`, `famillesDe(cours)`, `profondeur(id)` |

La page d'un cours range ses notions de la plus élémentaire à la plus élaborée (profondeur dans le graphe des notions préalables), puis ses résultats, scènes, planches et laboratoires. Le dictionnaire (`?cours=…`) et l'atlas (`?matiere=…`) se filtrent de la même façon.

`src/tests/content/matieres.test.ts` refuse une notion sans cours, un cours vide ou un identifiant inconnu.

## 2. Objectifs et chemins (`src/content/objectifs.ts`, `src/core/parcours/chemin.ts`)

L'accueil propose sept objectifs, par exemple « Lire un article sur les spineurs au bord », « Calculer avec le mouvement brownien » ou « Voir et mesurer une variété ». Le chemin d'un objectif n'est pas écrit à la main : il se déduit du graphe de dépendances. Le bouton « Continuer » mène au prochain exercice : on avance d'abord (un exercice validé suffit à ouvrir la suite), on approfondit ensuite.

## 3. Scènes guidées (`src/content/scenes.ts`, `src/scenes/`)

Vingt-trois figures, chacune racontée dans le même ordre :

1. **Prédire** : une question à choix ; la réponse est gardée, pas corrigée ;
2. **Manipuler** : un seul geste à la fois ; l'étape se valide par l'état de la figure, jamais à l'arrivée ;
3. **Comprendre** : la formule, dans les couleurs de la figure, et le retour sur la prédiction ;
4. **Démontrer** : ce qui est démontré, où le démontrer dans le jeu, et **ce que la figure ne prouve pas**.

Le mode libre donne ensuite tous les réglages. Sur un téléphone, pendant un geste, les réglages restent collés au bas de l'écran et la figure reste visible au-dessus.

Une couleur garde le même sens partout : bleu pour l'objet étudié, orange pour le résultat, sarcelle pour la donnée qui aide, violet pour le bord ou le repère.

Une scène n'écrit qu'un repère de lecture (`seenScenes`) dans la sauvegarde : elle ne valide aucun exercice.

**Ajouter une scène** : une entrée dans `scenes.ts`, une figure dans `src/scenes/figures/<id>.tsx` (composant `GuidedScene`), une ligne dans `registry.ts`. Le test `src/tests/scenes` joue toute la scène, réglages poussés à leurs bornes, et vérifie que rien n'est validé avant un geste, que la formule se lit et que les limites de la figure sont dites ; `e2e/scenes.spec.ts` parcourt chaque scène dans Chrome jusqu'à la dernière étape.

## 4. Galerie de formes (`src/formes/`, page `/formes`)

Vingt formes en relief : six surfaces fermées, huit surfaces ouvertes ou à bord, et six pièges qui ne sont pas des variétés lisses (cube, cône, double cône, deux plans qui se croisent, sphère et son fil, parapluie de Whitney). La question est toujours la même : *est-ce une variété, et est-elle lisse ?* La réponse vient ensuite, avec la raison, et elle suit le curseur qui déforme la forme : le ballon cesse d'être lisse quand il devient un cube.

Cinq outils se posent en un point : **courbure** (directions principales, $K$, $H$), **plan tangent**, **normale** que l'on promène le long d'un chemin, **géodésiques** (deux voisines, et le cercle géodésique), **tout près** (le voisinage : un disque, un demi-disque, ou autre chose). Ils se calculent dans `geometrie.ts` et `mesures.ts`, sans aucun affichage. Une forme donnée par une équation $F=0$ n'a pas besoin de carte.

`src/tests/formes/` recalcule ce que la galerie affirme : signe et valeur de la courbure, courbure totale $2\pi\chi$ des surfaces fermées, longueur des cercles géodésiques, retour de la normale, nombre de nappes au voisinage de chaque point annoncé. Rien n'est écrit dans la progression.

**Ajouter une forme** : sa fiche (nom, notions, liens) dans `src/content/formes.ts`, sa géométrie dans `src/formes/galerie.ts`.

## 5. Guides des autres figures

- **Planches de l'atlas** : les observations se font une par une, un geste après l'autre (`src/atlas-interactif/gestes.ts`). Une observation déjà vraie à l'ouverture n'est plus cochée d'avance.
- **Laboratoires** : trois gestes par laboratoire et par scène du laboratoire G (`src/content/guides-labos.ts`) ; le laboratoire H garde son guide de preuve.
- **Atlas des opérateurs** : trois gestes par planche (`src/content/guides-operateurs.ts`).

Un guide propose ; il ne valide rien, ne bloque rien, se ferme et se rouvre. Les noms de boutons cités sont contrôlés par un test.

## 6. Figures lisibles sur tous les écrans (`src/labs/kit.tsx`)

- **Textes** : ils grandissent quand la figure rétrécit ; un texte de 12 unités fait toujours au moins 9,6 pixels.
- **Proportions** : les marges s'adaptent sans changer le rapport des axes : un cercle reste un cercle.
- **Graduations** : leur nombre dépend de la place disponible.
- **Étiquettes** : un liseré de la couleur du fond, dessiné d'un seul coup sous le texte (`TexteCerne`), les détache des traits. `_x`, `^x` et les petits caractères Unicode (« uₙ », « x₀ », « eᵗᴬ ») y deviennent de vrais indices et exposants ; une lettre seule s'écrit en italique, et « ℝ », « 𝒟 », « 𝔤 » prennent le dessin des formules (`src/components/Math.tsx`).
- **Doigt** (`src/components/doigt.ts`) : glisser sur une figure fait défiler la page ; saisir un point le déplace ; une vue 3D tourne quand on glisse de côté.

`e2e/telephone.spec.ts` vérifie ces règles dans Chrome, à 390 pixels de large.

## 7. Typographie (`src/components/Math.tsx`)

`typographie()` pose au rendu l'apostrophe courbe et les espaces insécables du français, hors des formules et du code. Une ponctuation qui suit une formule, ou une parenthèse qui la précède, ne s'en sépare plus en fin de ligne (classe `colle`). Les nombres affichés portent un vrai signe moins (`fr()` dans `src/labs/kit.tsx`).

Dans les formules :

- **intervalles à la française** : KaTeX prend le crochet de $]0,1[$ pour une relation et l'espace mal ; `intervalles()` rend à chaque crochet son rôle d'ouvrant ou de fermant ;
- **coupures** : une relation courte ($x\in K$), une parenthèse courte ou un intervalle ne se coupe pas en fin de ligne ; une formule longue passe à la ligne après une relation ou une virgule ;
- **formules centrées** : sur un écran étroit, elles se coupent entre deux propositions (`morceaux()`), et ne défilent de côté qu'en dernier recours ;
- **lettres dans le texte** : une lettre isolée au milieu du français se compose comme dans une formule.

`src/tests/math-rendu.test.tsx` rejoue ces règles, puis toutes les formules du contenu.

## 8. Notes privées (`src/prive/`)

Un fichier `src/prive/<nom>.tsx` dont l'export par défaut est une `NotePrivee` (`src/content/notes-privees.ts`) apparaît dans la page « Mes notes ». Le dossier est **ignoré par git** : une note n'est jamais publiée avec le jeu, et sans ce dossier la page et son entrée de menu disparaissent. Le statut de relecture reste affiché en permanence, et une note ne valide rien.

Attention : `npm run build` inclut les notes présentes sur la machine. Pour publier `dist/`, construire depuis un clone du dépôt.
