# Parcours « Géométrie spinorielle » et « Probabilités »

Ajoutés le 22 décembre 2026 : quatorze résultats (46 à 59), quarante-deux exercices, cinq mondes. Ce document dit d'où vient chaque contenu, ce qui est démontré dans le jeu, ce qui est vérifié et ce qui est seulement admis.

## 1. Géométrie spinorielle (mondes XII à XV)

But du parcours : pouvoir lire l'article de prépublication arXiv 2609.08720 (version 1), qui minore la première valeur propre de l'opérateur de Dirac du bord d'un jeu de données initiales.

| N° | Résultat | Monde | Ce que le jeu en fait |
| --- | --- | --- | --- |
| 46 | Formule de Stokes | XII | énoncé général admis ; démonstration sur le demi-plan, puis sur une surface à bord |
| 47 | Connexion de Levi-Civita | XII | existence et unicité par la formule de Koszul, symboles de Christoffel, transport parallèle |
| 48 | Courbure moyenne et variation de l'aire | XII | première variation de l'aire dans $\mathbb R^n$ ; sphère, caténoïde, cylindre |
| 49 | Algèbre de Clifford et groupe spin | XIII | matrices de Pauli, relations, deux réflexions font une rotation ; revêtement général en idée |
| 50 | Opérateur de Dirac du cercle | XIII | démonstration complète : caractère auto-adjoint et spectre, pour les deux structures spin |
| 51 | Formule de Lichnerowicz | XIII | démonstration à partir de la courbure des spineurs, théorème d'annulation |
| 52 | Conditions au bord pour l'opérateur de Dirac | XIV | formule de Green ; condition chirale (symétrie), condition MIT (unicité) |
| 53 | Formule de Reilly spinorielle | XIV | démonstration à partir de Lichnerowicz et de la formule de Gauss spinorielle |
| 54 | Borne de Hijazi–Montiel–Zhang | XIV | démonstration et cas d'égalité, l'existence d'une solution du problème MIT étant admise |
| 55 | Données initiales et condition dominante | XV | cas $K=cg$, algèbre de la condition dominante, formule de type Witten |
| 56 | Bord d'un jeu de données initiales (Raulot, 2026) | XV | **le jeu ne démontre que le cas compact du théorème 4** ; l'équation de Jang et le cas complet sont admis |

Conventions, tenues partout :

- $\nu$ est la normale sortante, $S(X)=\nabla_X\nu$, $H=\operatorname{tr}S$ : la sphère unité a $H=n-1$ ;
- multiplication de Clifford : $v\cdot v=-|v|^2$ ;
- $D^2=\nabla^*\nabla+\frac R4$ ;
- opérateur de Dirac du bord : $\mathcal D\psi=\nu\cdot D\psi+\nabla_\nu\psi+\frac H2\psi$ ;
- condition dominante écrite $\mu\ge|J|$, sans vocabulaire physique.

L'article prend la normale intérieure dans la condition MIT : les rôles de $P_+$ et $P_-$ y sont échangés, et la fiche 56 le signale.

## 2. Probabilités (monde XVI)

| N° | Résultat | Ce que le jeu en fait |
| --- | --- | --- |
| 57 | Espérance conditionnelle | projection orthogonale dans $L^2$, règle de la tour |
| 58 | Loi des grands nombres | Tchebychev, loi forte sous un moment d'ordre 4 ; loi forte générale en idée |
| 59 | Conditionnement gaussien | démonstration complète |

Le fil conducteur est la mesure : une tribu dit ce que l'on observe, conditionner revient à projeter. Le résultat 57 s'appuie donc sur le résultat 1 (projection sur un convexe fermé).

## 3. Sources

- `lie(page, …)` : cours de géométrie de Lie (Stokes, connexion de Levi-Civita) ;
- `article(page, …)` : l'article arXiv 2609.08720v1, cité par numéro d'énoncé et de page ;
- `proba(page, …)` : cours de probabilités ;
- `complement(…)` : démonstration classique rédigée pour le jeu.

Aucun de ces documents n'est copié dans le projet.

## 4. Ce qui est vérifié

- **Validateur de contenu**, comme pour tous les résultats : schéma, KaTeX, vocabulaire, but dérivable, distracteurs réfutés, hypothèses nécessaires, aucun résultat employé avant d'être disponible.
- **Recalcul indépendant** (`src/tests/content/spin-proba-calculs.test.ts`) : chaque contrôle fermé des quatorze modules est recalculé par une autre méthode que celle du texte (matrices complexes explicites, plongements et différences finies, tir sur une équation différentielle, quadrature d'une densité, énumération). Un contrôle sans recalcul fait échouer le test.
- **Identités employées par les démonstrations**, testées numériquement : formule de Green, anticommutation de $\mathcal D$ avec $\nu$, formule de Reilly sur le disque et sur la boule, identité modifiée par un champ $X$, formule de Lichnerowicz avec un tenseur $K$ variable.

Un test numérique ne démontre rien : il repère une erreur de signe ou de coefficient. La démonstration est dans le graphe de preuve, et sa relecture reste humaine.

## 5. Ce qui n'est pas couvert

- la théorie elliptique des problèmes au bord (existence pour la condition MIT), utilisée comme outil admis ;
- l'équation de Jang ;
- le cas non compact du théorème 4 et le cas d'égalité général de l'article ;
- en probabilités : martingales, chaînes de Markov et théorème central limite n'ont que des fiches du dictionnaire.
