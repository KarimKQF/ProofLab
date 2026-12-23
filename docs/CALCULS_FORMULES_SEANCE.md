# Écrire, calculer, revenir chaque jour

Trois ajouts de décembre 2026 : des formules que l'on tape au clavier, des calculs dont les nombres changent, et une séance quotidienne d'un quart d'heure.

## 1. Les formules tapées (`src/core/math/formule.ts`)

Le joueur écrit `1/2*||u||^2`, `exp(-pi*n^2)`, `a(u,v)` ; l'aperçu LaTeX se met à jour à chaque touche, et la réponse est décidée **exactement**.

- Une formule est ramenée à une forme normale : quotient de sommes de monômes à coefficients et exposants rationnels. Racines, exponentielles, logarithmes, normes, produits scalaires, formes bilinéaires et opérateurs y sont des atomes, avec leurs règles de calcul (linéarité, symétrie, positivité des variables déclarées positives).
- Deux formules sont égales **si ces règles le prouvent**, et seulement dans ce cas.
- Les valeurs numériques ne servent qu'à refuser : elles donnent un cas concret où la formule saisie échoue. Si deux formules coïncident sur tous les essais sans que les règles le prouvent, le jeu répond qu'il ne sait pas décider, et propose d'écrire autrement.

Un contrôle `kind: 'formule'` (`src/content/schema.ts`) déclare :

| Champ | Sens |
| --- | --- |
| `vars`, `positifs`, `vecteurs`, `formes` | les noms admis, et ce qu'on en sait |
| `gauche` | membre de gauche affiché, en LaTeX |
| `expected` | la réponse, dans la syntaxe du clavier |
| `pieges` | les réponses fausses classiques, avec ce qu'elles oublient ; `juste: true` pour une réponse vraie mais qui n'est pas celle que la preuve utilise |
| `evite` | les écritures qui ne font que recopier l'énoncé |
| `noms`, `complexe` | écriture LaTeX d'un nom ; `i` unité imaginaire |

`src/tests/formule.test.ts` vérifie qu'une identité développée au hasard est toujours acceptée, qu'une identité perturbée est toujours refusée, et qu'un refus donne un contre-exemple.

## 2. « Écrire les formules », dans le laboratoire de démonstration

Cinquième étape de l'effacement progressif, entre « Reconstruire les étapes effacées » et « Page blanche » : la preuve modèle est là, mais une à trois formules clés ont disparu et se tapent. 87 lignes dans 66 démonstrations (`src/content/ecriture/`).

**Ajouter une ligne** : dans `ECRITURE`, sous la clé de la démonstration, donner le nœud, l'affirmation avec sa case vide (`TROU`) et le contrôle. Le but ne s'efface pas : il reste affiché en haut de la page. `src/tests/content/ecriture.test.ts` refuse une ligne absente de la preuve modèle, une réponse de référence refusée, ou un piège égal à la bonne réponse.

## 3. Calculs à nombres nouveaux (`/entrainement`)

Un exercice par résultat (66), de deux ou trois questions. Les nombres changent à chaque tirage ; le numéro du tirage est dans l'adresse (`?n=…`), et le même numéro redonne le même exercice.

- **La figure trace ce qu'on tape**, en doré tant que ce n'est pas vérifié, en orange si c'est juste, en rouge si c'est faux : on voit pourquoi une valeur ne convient pas. Elle n'affiche jamais la bonne réponse avant.
- Beaucoup de questions ont un coup de pouce, qui ne donne pas la réponse. Une réussite sans aide et sans erreur est comptée à part.
- La sauvegarde ne garde que des compteurs (`calculs`). Rien n'est ajouté aux preuves résolues.

**Ajouter un exercice** (`src/content/entrainement/`) : un objet `{ theoremId, titre, tirer(alea) }` qui renvoie l'énoncé, les questions avec leur correction, le bilan et les nombres tirés (`donnees`). Les calculs se font en rationnels exacts, avec les outils de `outils.ts`. Il faut aussi :

1. sa figure dans `src/components/entrainement/figures-*.tsx` ;
2. son **recalcul indépendant** dans `src/tests/content/entrainement.test.ts` (table `CONTROLE`) : intégration numérique, recherche directe ou dénombrement, jamais la formule de l'exercice.

Les tests tirent chaque exercice quarante fois : textes, réponses de référence, recalcul, puis la figure avec la bonne réponse, zéro, un nombre négatif, une valeur démesurée ou une saisie à moitié écrite.

## 4. Séance du jour (`/seance`)

Quatre étapes, un quart d'heure, du concret à l'abstrait (`src/core/parcours/seance.ts`) :

| Étape | Minutes | Choix |
| --- | --- | --- |
| Se souvenir | 3 | trois notions au plus : celles qui sont dues, puis celles dont la preuve du jour a besoin |
| Voir | 3 | une scène sur le même sujet, ou « Retire une hypothèse » sur la figure du résultat |
| Calculer | 3 | le résultat du jour avec des nombres, sinon un résultat déjà prouvé et peu pratiqué |
| Démontrer | 6 | une preuve commencée, sinon une reprise due, sinon la suite de l'objectif |

La preuve est choisie **en premier** : elle donne le sujet du jour, et les trois autres étapes s'en rapprochent. « Autre chose » change une étape. Le programme est fixé au moment où l'on commence, et chaque étape se coche quand elle aboutit vraiment (la preuve validée, la scène finie, le calcul terminé, les notions notées), pas à l'arrivée sur la page.

Le programme ne dépend que de la sauvegarde et de la date : `src/tests/parcours/seance.test.tsx` suit les séances jour après jour et vérifie que chaque étape proposée existe et que sa preuve est ouverte.
