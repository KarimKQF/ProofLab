# Matières, objectifs, scènes guidées, guides, notes privées

Refonte du 22 décembre 2026. Ce document décrit ce qui aide à se repérer et à comprendre une figure ; le moteur de preuve n'a pas changé.

## 1. Matières (`src/content/matieres/`, page `/matieres`)

Deux niveaux : **5 familles** (analyse, algèbre, géométrie et topologie, probabilités et statistique, logique et méthodes) et **26 cours** (théorie de la mesure, espaces de Hilbert, groupes et algèbres de Lie, géométrie spinorielle…).

Une notion peut appartenir à plusieurs cours, et un cours à plusieurs familles : la transformation de Fourier relève de l'analyse de Fourier et des probabilités (fonction caractéristique), l'espérance conditionnelle des probabilités, des espaces de Hilbert, de la mesure et de la statistique. Sur les 428 notions du dictionnaire, 308 figurent dans au moins deux cours. La fiche n'est jamais dupliquée.

| Fichier | Contenu |
| --- | --- |
| `cours.ts` | familles et cours (titre, description, familles) |
| `classement-notions.ts` | notion → cours, le cours principal en premier |
| `classement-jeu.ts` | résultats, planches, laboratoires → cours |
| `index.ts` | `contenuDuCours(id)`, `coursVoisins(id)`, `famillesDe(cours)`, `profondeur(id)` |

La page d'un cours range ses notions de la plus élémentaire à la plus élaborée (profondeur dans le graphe des notions préalables), puis ses résultats, scènes, planches et laboratoires. Le dictionnaire (`?cours=…`) et l'atlas (`?matiere=…`) se filtrent de la même façon.

`src/tests/content/matieres.test.ts` refuse une notion sans cours, un cours vide ou un identifiant inconnu.

## 2. Objectifs et chemins (`src/content/objectifs.ts`, `src/core/parcours/chemin.ts`)

L'accueil propose cinq objectifs, par exemple « Lire un article sur les spineurs au bord ». Le chemin d'un objectif n'est pas écrit à la main : il se déduit du graphe de dépendances. Le bouton « Continuer » mène au prochain exercice : on avance d'abord (un exercice validé suffit à ouvrir la suite), on approfondit ensuite.

## 3. Scènes guidées (`src/content/scenes.ts`, `src/scenes/`)

Onze figures neuves, chacune racontée dans le même ordre :

1. **Prédire** : une question à choix ; la réponse est gardée, pas corrigée ;
2. **Manipuler** : un seul geste à la fois ; l'étape se valide par l'état de la figure, jamais à l'arrivée ;
3. **Comprendre** : la formule, dans les couleurs de la figure, et le retour sur la prédiction ;
4. **Démontrer** : ce qui est démontré, où le démontrer dans le jeu, et **ce que la figure ne prouve pas**.

Le mode libre donne ensuite tous les réglages.

Une couleur garde le même sens partout : bleu pour l'objet étudié, orange pour le résultat, sarcelle pour la donnée qui aide, violet pour le bord ou le repère.

Une scène n'écrit qu'un repère de lecture (`seenScenes`) dans la sauvegarde : elle ne valide aucun exercice.

**Ajouter une scène** : une entrée dans `scenes.ts`, une figure dans `src/scenes/figures/<id>.tsx` (composant `GuidedScene`), une ligne dans `registry.ts`. Le test `src/tests/scenes` joue toute la scène, réglages poussés à leurs bornes, et vérifie que rien n'est validé avant un geste, que la formule se lit et que les limites de la figure sont dites ; `e2e/scenes.spec.ts` parcourt chaque scène dans Chrome jusqu'à la dernière étape.

## 4. Guides des autres figures

- **Planches de l'atlas** : les observations se font une par une, un geste après l'autre (`src/atlas-interactif/gestes.ts`). Une observation déjà vraie à l'ouverture n'est plus cochée d'avance.
- **Laboratoires** : trois gestes par laboratoire et par scène du laboratoire G (`src/content/guides-labos.ts`) ; le laboratoire H garde son guide de preuve.
- **Atlas des opérateurs** : trois gestes par planche (`src/content/guides-operateurs.ts`).

Un guide propose ; il ne valide rien, ne bloque rien, se ferme et se rouvre. Les noms de boutons cités sont contrôlés par un test.

## 5. Figures lisibles sur tous les écrans (`src/labs/kit.tsx`)

- **Textes** : ils grandissent quand la figure rétrécit ; un texte de 12 unités fait toujours au moins 9,6 pixels.
- **Proportions** : les marges s'adaptent sans changer le rapport des axes : un cercle reste un cercle.
- **Graduations** : leur nombre dépend de la place disponible.
- **Doigt** (`src/components/doigt.ts`) : glisser sur une figure fait défiler la page ; saisir un point le déplace ; une vue 3D tourne quand on glisse de côté.

`e2e/telephone.spec.ts` vérifie ces règles dans Chrome, à 390 pixels de large.

## 6. Typographie (`src/components/Math.tsx`)

`typographie()` pose au rendu l'apostrophe courbe et les espaces insécables du français, hors des formules et du code. Une ponctuation qui suit une formule, ou une parenthèse qui la précède, ne s'en sépare plus en fin de ligne (classe `colle`). Les nombres affichés portent un vrai signe moins (`fr()` dans `src/labs/kit.tsx`).

## 7. Notes privées (`src/prive/`)

Un fichier `src/prive/<nom>.tsx` dont l'export par défaut est une `NotePrivee` (`src/content/notes-privees.ts`) apparaît dans la page « Mes notes ». Le dossier est **ignoré par git** : une note n'est jamais publiée avec le jeu, et sans ce dossier la page et son entrée de menu disparaissent. Le statut de relecture reste affiché en permanence, et une note ne valide rien.

Attention : `npm run build` inclut les notes présentes sur la machine. Pour publier `dist/`, construire depuis un clone du dépôt.
