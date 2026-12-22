/**
 * Résultat 57 — Espérance conditionnelle : projection dans L² (cours de probabilités,
 * chapitre 2, p. PDF 14–16).
 */
import { t, rubric, proba, FROM_PROBA, complement } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'esperance-conditionnelle.facile',
  theoremId: 'esperance-conditionnelle',
  level: 'facile',
  title: 'Un dé dont on ne connaît que la parité',
  statement: t`On lance un dé équilibré de résultat $X$, et $\mathcal G$ est la tribu engendrée par la parité de $X$. Décrire les variables $\mathcal G$-mesurables, calculer $\mathbb E[X\mid\mathcal G]$, puis vérifier que sa moyenne est $\mathbb E[X]$.`,
  source: complement('Exemple fini de la définition 2.3'),
  prerequisites: [],
  concepts: ['proba-conditionnement', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`$X$ est uniforme sur $\{1,\dots,6\}$, et $\mathcal G$ est la tribu engendrée par l'événement « $X$ est pair ».` },
      { id: 'mesurable', kind: 'consequence', text: t`Une variable $\mathcal G$-mesurable prend une valeur $a$ sur « impair » et une valeur $b$ sur « pair ».` },
      { id: 'carac', kind: 'application-theoreme', text: t`$Z=\mathbb E[X\mid\mathcal G]$ vérifie $\mathbb E[Z\mathbf 1_A]=\mathbb E[X\mathbf 1_A]$ pour $A$ = « impair » et $A$ = « pair ».` },
      {
        id: 'valeurs',
        kind: 'egalite',
        text: t`$a=\frac{1+3+5}3=3$ et $b=\frac{2+4+6}3=4$.`,
        masked: t`Valeurs $a$ sur « impair » et $b$ sur « pair » : à calculer.`,
        check: { kind: 'rational-vector', prompt: t`Valeur de $\mathbb E[X\mid\mathcal G]$ sur « impair », puis sur « pair »`, expected: ['3', '4'], labels: [t`impair`, t`pair`] },
      },
      { id: 'moyenne', kind: 'egalite', text: t`$\mathbb E[Z]=\frac12\cdot3+\frac12\cdot4=\frac72=\mathbb E[X]$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\mathbb E[X\mid\mathcal G]$ est une variable aléatoire : elle vaut $3$ ou $4$ selon la parité observée.` },
      { id: 'x-nombre', kind: 'egalite', distractor: true, text: t`$\mathbb E[X\mid\mathcal G]=\frac72$ : c'est un nombre.` },
      { id: 'x-X', kind: 'egalite', distractor: true, after: ['mesurable'], text: t`$\mathbb E[X\mid\mathcal G]=X$.` },
    ],
    justifications: [
      { id: 'j-mes', label: t`$\mathcal G=\{\varnothing,\text{pair},\text{impair},\Omega\}$ : une fonction mesurable est constante sur chacun des deux événements.` },
      { id: 'j-carac', label: t`Caractérisation de l'espérance conditionnelle, avec les indicatrices des événements de $\mathcal G$.`, theorem: 'esperance-conditionnelle' },
      { id: 'j-moy', label: 'Moyenne de X sur chaque événement.' },
      { id: 'j-tot', label: 'Chaque parité a pour probabilité un demi.' },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-X'], to: 'mesurable', by: 'j-mes' },
      { from: ['h-X'], to: 'carac', by: 'j-carac' },
      { from: ['mesurable', 'carac'], to: 'valeurs', by: 'j-moy' },
      { from: ['valeurs', 'h-X'], to: 'moyenne', by: 'j-tot' },
      { from: ['valeurs', 'moyenne'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-nombre',
        verdict: 'incorrect',
        concept: 'proba-conditionnement',
        message: t`$\frac72$ est $\mathbb E[X]$, l'espérance sans information. Avec l'information $\mathcal G$, la meilleure prédiction dépend de ce que l'on observe.`,
      },
      {
        conclusion: 'x-X',
        verdict: 'incorrect',
        concept: 'proba-conditionnement',
        message: t`$X$ n'est pas $\mathcal G$-mesurable : connaître la parité ne donne pas le résultat du dé.`,
      },
    ],
    removable: [],
  },
  solution: t`$\mathcal G$ ne contient que « pair », « impair », $\varnothing$ et $\Omega$ : $Z=\mathbb E[X\mid\mathcal G]$ est constante sur chaque parité. La caractérisation avec $A$ = « impair » donne $\frac12a=\frac{1+3+5}6$, donc $a=3$ ; de même $b=4$. Enfin $\mathbb E[Z]=\frac{3+4}2=\frac72=\mathbb E[X]$.`,
  steps: ['Décrire les variables mesurables pour la parité.', 'Utiliser la caractérisation sur chaque événement.', 'Vérifier la moyenne.'],
  commonErrors: [
    { id: 'e-nombre', description: 'Donner un nombre au lieu d’une variable aléatoire.', concept: 'proba-conditionnement' },
    { id: 'e-poids', description: 'Diviser par 6 au lieu de 3.', concept: 'calcul-exact' },
  ],
  hints: ['Quelles fonctions du résultat ne dépendent que de la parité ?', t`Écris $\mathbb E[Z\mathbf 1_A]=\mathbb E[X\mathbf 1_A]$ pour $A$ = « impair ».`, 'C’est la moyenne des résultats encore possibles.'],
  rubric: rubric({
    hypotheses: 'La tribu de la parité est bien décrite.',
    methode: 'Caractérisation par les indicatrices.',
    validite: 'Les deux moyennes sont exactes.',
    justifications: 'La mesurabilité est utilisée.',
    conclusion: 'Le résultat est une variable aléatoire.',
  }),
  variant: {
    statement: t`Même dé, avec $\mathcal G$ engendrée par l'événement « $X\le2$ ». Calculer $\mathbb E[X\mid\mathcal G]$ sur « $X\le2$ », puis sur « $X\ge3$ ».`,
    solution: t`Sur « $X\le2$ » : $\frac{1+2}2=\frac32$. Sur « $X\ge3$ » : $\frac{3+4+5+6}4=\frac92$. La moyenne est $\frac13\cdot\frac32+\frac23\cdot\frac92=\frac72$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$X$ est uniforme sur $\{1,\dots,6\}$, et $\mathcal G$ est engendrée par « $X\le2$ ».` },
        { id: 'carac', kind: 'application-theoreme', text: t`$\mathbb E[X\mid\mathcal G]$ est constante sur chacun des deux événements, égale à la moyenne de $X$ sur cet événement.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`Elle vaut $\frac32$ sur « $X\le2$ » et $\frac92$ sur « $X\ge3$ ».`,
          masked: 'Ses deux valeurs : à calculer.',
          check: { kind: 'rational-vector', prompt: t`Valeur sur « $X\le2$ », puis sur « $X\ge3$ »`, expected: ['3/2', '9/2'] },
        },
        { id: 'x-moyenne', kind: 'consequence', distractor: true, after: ['carac'], text: t`Son espérance est la moyenne simple de ces deux valeurs.` },
      ],
      justifications: [
        { id: 'j-carac', label: 'Caractérisation de l’espérance conditionnelle.', theorem: 'esperance-conditionnelle' },
        { id: 'j-calc', label: 'Moyennes de 1, 2 et de 3, 4, 5, 6.' },
      ],
      rules: [
        { from: ['h'], to: 'carac', by: 'j-carac' },
        { from: ['carac', 'h'], to: 'fin', by: 'j-calc' },
      ],
      traps: [
        {
          conclusion: 'x-moyenne',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`Les événements ont pour probabilités $\frac13$ et $\frac23$ : il faut pondérer.`,
          counterexample: t`La moyenne simple vaut $3$, alors que $\mathbb E[X]=\frac72$.`,
        },
      ],
      removable: [],
    },
  },
  verification: FROM_PROBA,
};

const intermediaire: Exercise = {
  id: 'esperance-conditionnelle.intermediaire',
  theoremId: 'esperance-conditionnelle',
  level: 'intermediaire',
  title: 'La variance totale, c’est Pythagore',
  statement: t`Soit $X\in L^2$ et $m=\mathbb E[X\mid\mathcal G]$, projection orthogonale de $X$ sur $L^2(\mathcal G)$. On pose $\operatorname{Var}(X\mid\mathcal G)=\mathbb E[(X-m)^2\mid\mathcal G]$. Montrer que $\operatorname{Var}(X)=\mathbb E[\operatorname{Var}(X\mid\mathcal G)]+\operatorname{Var}(m)$. Donner les deux termes pour un dé équilibré et l'information « parité ».`,
  source: proba(15, 'Théorème 2.6'),
  prerequisites: [],
  concepts: ['proba-conditionnement', 'calcul-exact', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`$X\in L^2$, et $\mathcal G$ est une sous-tribu.` },
      { id: 'h-m', kind: 'hypothese', text: t`$m=\mathbb E[X\mid\mathcal G]$ : $m\in L^2(\mathcal G)$ et $\mathbb E[(X-m)Y]=0$ pour tout $Y\in L^2(\mathcal G)$.` },
      { id: 'moy', kind: 'egalite', text: t`$\mathbb E[m]=\mathbb E[X]$.` },
      { id: 'decomp', kind: 'egalite', text: t`$X-\mathbb E[X]=(X-m)+(m-\mathbb E[X])$.` },
      { id: 'orth', kind: 'egalite', text: t`$\mathbb E\big[(X-m)(m-\mathbb E[X])\big]=0$.` },
      { id: 'pyth', kind: 'egalite', text: t`$\operatorname{Var}(X)=\mathbb E[(X-m)^2]+\mathbb E[(m-\mathbb E[X])^2]$.` },
      { id: 'termes', kind: 'egalite', text: t`$\mathbb E[(X-m)^2]=\mathbb E[\operatorname{Var}(X\mid\mathcal G)]$ et $\mathbb E[(m-\mathbb E[X])^2]=\operatorname{Var}(m)$.` },
      {
        id: 'de',
        kind: 'egalite',
        text: t`Dé et parité : $\mathbb E[\operatorname{Var}(X\mid\mathcal G)]=\frac83$ et $\operatorname{Var}(m)=\frac14$, de somme $\frac{35}{12}=\operatorname{Var}(X)$.`,
        masked: t`Dé et parité : valeurs de $\mathbb E[\operatorname{Var}(X\mid\mathcal G)]$ et de $\operatorname{Var}(m)$ à calculer.`,
        check: { kind: 'rational-vector', prompt: t`$\mathbb E[\operatorname{Var}(X\mid\mathcal G)]$, puis $\operatorname{Var}(m)$`, expected: ['8/3', '1/4'] },
      },
      { id: 'fin', kind: 'conclusion', text: t`$\operatorname{Var}(X)=\mathbb E[\operatorname{Var}(X\mid\mathcal G)]+\operatorname{Var}(\mathbb E[X\mid\mathcal G])$ : ce qui reste inconnu, plus ce que l'information explique.` },
      { id: 'x-indep', kind: 'consequence', distractor: true, after: ['decomp'], text: t`$X-m$ et $m$ sont indépendantes, donc les variances s'ajoutent.` },
      { id: 'x-var', kind: 'egalite', distractor: true, after: ['moy'], text: t`$\operatorname{Var}(m)=\operatorname{Var}(X)$, car $m$ et $X$ ont la même moyenne.` },
    ],
    justifications: [
      { id: 'j-moy', label: t`Prendre $Y=1$.` },
      { id: 'j-decomp', label: t`Ajouter et retrancher $m$.` },
      { id: 'j-orth', label: t`$m-\mathbb E[X]$ est dans $L^2(\mathcal G)$, donc orthogonale à $X-m$.` },
      { id: 'j-pyth', label: 'Développer le carré et utiliser l’orthogonalité.' },
      { id: 'j-termes', label: 'Moyenne d’une espérance conditionnelle, et définition de la variance.' },
      { id: 'j-de', label: t`Sur chaque parité, l'écart-type est celui de trois valeurs espacées de $2$ : variance $\frac83$ ; $m$ vaut $3$ ou $4$.` },
      { id: 'j-syn', label: 'Assembler.' },
      { id: 'j-thm', label: 'Propriétés de l’espérance conditionnelle.', theorem: 'esperance-conditionnelle' },
    ],
    rules: [
      { from: ['h-m'], to: 'moy', by: 'j-moy' },
      { from: ['h-X', 'h-m'], to: 'decomp', by: 'j-decomp' },
      { from: ['h-m'], to: 'orth', by: 'j-orth' },
      { from: ['decomp', 'orth'], to: 'pyth', by: 'j-pyth' },
      { from: ['moy', 'h-m'], to: 'termes', by: 'j-termes' },
      { from: ['termes'], to: 'de', by: 'j-de' },
      { from: ['pyth', 'termes', 'de'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-indep',
        verdict: 'incorrect',
        concept: 'proba-correlation',
        message: t`$X-m$ est orthogonale à $L^2(\mathcal G)$, ce qui est plus faible que l'indépendance. L'orthogonalité suffit pour additionner les carrés.`,
        counterexample: t`$X=Y\varepsilon$ avec $Y\in\{1,2\}$ et $\varepsilon=\pm1$ indépendants, $\mathcal G=\sigma(Y)$ : $m=0$, mais $|X-m|=Y$ dépend de $Y$. (Remplacer $X$ par $X+Y$ donne $m=Y$ et le même résidu.)`,
      },
      {
        conclusion: 'x-var',
        verdict: 'incorrect',
        concept: 'proba-conditionnement',
        message: t`Une projection raccourcit : $\operatorname{Var}(m)\le\operatorname{Var}(X)$, avec égalité seulement si $X=m$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-m',
        label: t`Prendre pour $m$ une variable $\mathcal G$-mesurable quelconque`,
        necessary: true,
        explanation: 'Sans l’orthogonalité, le produit croisé ne disparaît pas.',
        counterexample: t`$X=1$ et $m=0$ : $\operatorname{Var}(X)=0$, alors que $\mathbb E[(X-m)^2]+\mathbb E[(m-\mathbb E[X])^2]=2$.`,
      },
    ],
  },
  solution: t`Avec $Y=1$, $\mathbb E[m]=\mathbb E[X]$. On écrit $X-\mathbb E[X]=(X-m)+(m-\mathbb E[X])$. La seconde variable est dans $L^2(\mathcal G)$, donc orthogonale à $X-m$ : le produit croisé a une espérance nulle et $\operatorname{Var}(X)=\mathbb E[(X-m)^2]+\mathbb E[(m-\mathbb E[X])^2]$. Le premier terme est $\mathbb E[\operatorname{Var}(X\mid\mathcal G)]$, le second est $\operatorname{Var}(m)$. Pour le dé : la variance de $\{1,3,5\}$ et celle de $\{2,4,6\}$ valent $\frac83$, et $m\in\{3,4\}$ a pour variance $\frac14$ ; la somme est $\frac{35}{12}$.`,
  steps: ['Vérifier que m et X ont la même moyenne.', 'Décomposer X − E[X].', 'Annuler le produit croisé par orthogonalité.', 'Reconnaître les deux termes.'],
  commonErrors: [
    { id: 'e-indep', description: 'Invoquer l’indépendance au lieu de l’orthogonalité.', concept: 'proba-correlation' },
    { id: 'e-croise', description: 'Oublier de justifier l’annulation du produit croisé.', concept: 'justification-absente' },
  ],
  hints: [t`Introduis $m$ entre $X$ et $\mathbb E[X]$.`, t`$m-\mathbb E[X]$ appartient à quel espace ?`, 'C’est le théorème de Pythagore dans L².'],
  rubric: rubric({
    hypotheses: 'La définition par projection est utilisée.',
    methode: 'Décomposition orthogonale.',
    validite: 'Le produit croisé est nul.',
    justifications: 'L’orthogonalité est citée, pas l’indépendance.',
    conclusion: 'Les deux termes sont interprétés.',
  }),
  variant: {
    statement: t`Soit $X=Y+\varepsilon$ avec $\varepsilon$ centrée, de carré intégrable, indépendante de $Y\in L^2$. Calculer $\mathbb E[X\mid Y]$ et vérifier la formule de la variance totale.`,
    solution: t`$\mathbb E[X\mid Y]=Y$ et $\operatorname{Var}(X\mid Y)=\operatorname{Var}(\varepsilon)$. La formule donne $\operatorname{Var}(X)=\operatorname{Var}(\varepsilon)+\operatorname{Var}(Y)$, ce que l'indépendance donne aussi directement.`,
  },
  verification: FROM_PROBA,
};

const difficile: Exercise = {
  id: 'esperance-conditionnelle.difficile',
  theoremId: 'esperance-conditionnelle',
  level: 'difficile',
  title: 'Construire l’espérance conditionnelle, puis la règle de la tour',
  statement: t`Soit $X\in L^2(\Omega,\mathcal F,\mathbb P)$ et $\mathcal G\subset\mathcal F$ une sous-tribu. Montrer qu'il existe une unique variable $Z\in L^2(\mathcal G)$, à égalité presque sûre près, telle que $\mathbb E[Z\mathbf 1_A]=\mathbb E[X\mathbf 1_A]$ pour tout $A\in\mathcal G$. Si $\mathcal H\subset\mathcal G$ est une autre sous-tribu, montrer que $\mathbb E\big[\mathbb E[X\mid\mathcal G]\mid\mathcal H\big]=\mathbb E[X\mid\mathcal H]$.`,
  source: proba(14, 'Théorème 2.2, définition 2.3 et proposition 2.4'),
  prerequisites: [],
  concepts: ['proba-conditionnement', 'fermeture-espace', 'existence-unicite'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`$X\in L^2(\Omega,\mathcal F,\mathbb P)$ et $\mathcal G\subset\mathcal F$ est une sous-tribu.` },
      { id: 'h-H', kind: 'hypothese', text: t`$\mathcal H\subset\mathcal G$ est une sous-tribu.` },
      { id: 'ferme', kind: 'consequence', text: t`$L^2(\mathcal G)$ est un sous-espace fermé de $L^2(\mathcal F)$.` },
      { id: 'proj', kind: 'application-theoreme', text: t`Il existe un unique $Z\in L^2(\mathcal G)$ avec $\mathbb E[(X-Z)Y]=0$ pour tout $Y\in L^2(\mathcal G)$ : c'est la projection de $X$.` },
      { id: 'carac', kind: 'egalite', text: t`$\mathbb E[Z\mathbf 1_A]=\mathbb E[X\mathbf 1_A]$ pour tout $A\in\mathcal G$.` },
      { id: 'recip', kind: 'consequence', text: t`Réciproquement, si $Z\in L^2(\mathcal G)$ vérifie ces égalités, alors $\mathbb E[(X-Z)Y]=0$ pour tout $Y\in L^2(\mathcal G)$ : $Z$ est la projection.` },
      { id: 'tour1', kind: 'egalite', text: t`Pour $A\in\mathcal H$ : $\mathbb E\big[\mathbb E[Z\mid\mathcal H]\mathbf 1_A\big]=\mathbb E[Z\mathbf 1_A]=\mathbb E[X\mathbf 1_A]$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\mathbb E[X\mid\mathcal G]$ existe, elle est unique, et $\mathbb E\big[\mathbb E[X\mid\mathcal G]\mid\mathcal H\big]=\mathbb E[X\mid\mathcal H]$.` },
      { id: 'x-affine', kind: 'consequence', distractor: true, after: ['proj'], text: t`Si $\mathcal G=\sigma(Y)$, alors $Z$ est la meilleure fonction affine $aY+b$.` },
      { id: 'x-inverse', kind: 'egalite', distractor: true, after: ['carac'], text: t`$\mathbb E\big[\mathbb E[X\mid\mathcal H]\mid\mathcal G\big]=\mathbb E[X\mid\mathcal G]$.` },
    ],
    justifications: [
      { id: 'j-ferme', label: t`Si $Y_n\to Y$ dans $L^2$, une sous-suite converge presque sûrement ; la limite a une version $\mathcal G$-mesurable.` },
      { id: 'j-proj', label: t`Projection sur un sous-espace fermé de l'espace de Hilbert $L^2(\mathcal F)$.`, theorem: 'projection' },
      { id: 'j-ind', label: t`Prendre $Y=\mathbf 1_A$.` },
      { id: 'j-dense', label: t`Par linéarité pour les fonctions étagées, qui sont denses dans $L^2(\mathcal G)$.`, theorem: 'cauchy-schwarz' },
      { id: 'j-tour', label: t`$A\in\mathcal H\subset\mathcal G$ : on applique deux fois la caractérisation.` },
      { id: 'j-syn', label: 'Unicité de la variable qui vérifie la caractérisation.' },
      { id: 'j-thm', label: 'Existence et propriétés de l’espérance conditionnelle.', theorem: 'esperance-conditionnelle' },
    ],
    rules: [
      { from: ['h-X'], to: 'ferme', by: 'j-ferme' },
      { from: ['ferme', 'h-X'], to: 'proj', by: 'j-proj' },
      { from: ['proj'], to: 'carac', by: 'j-ind' },
      { from: ['proj'], to: 'recip', by: 'j-dense' },
      { from: ['carac', 'h-H'], to: 'tour1', by: 'j-tour' },
      { from: ['proj', 'recip', 'tour1'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-affine',
        verdict: 'incorrect',
        concept: 'proba-conditionnement',
        message: t`On projette sur toutes les fonctions de $Y$ de carré intégrable, pas seulement sur les fonctions affines.`,
        counterexample: t`$X=Y^2+\varepsilon$ avec $\varepsilon$ centrée indépendante de $Y$ : $\mathbb E[X\mid Y]=Y^2$.`,
      },
      {
        conclusion: 'x-inverse',
        verdict: 'incorrect',
        concept: 'proba-conditionnement',
        message: t`$\mathbb E[X\mid\mathcal H]$ est déjà $\mathcal G$-mesurable : conditionner par $\mathcal G$ ne la change pas. On obtient $\mathbb E[X\mid\mathcal H]$ : la plus petite tribu l'emporte toujours.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est l’énoncé à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-H',
        label: t`Prendre deux tribus sans inclusion`,
        necessary: true,
        explanation: 'La règle de la tour n’a plus de raison d’être vraie.',
        counterexample: t`Deux tirages $X_1,X_2=\pm1$ de loi $\mathbb P(X_1=X_2)=\frac34$, chacun équilibré, avec $X=X_2$, $\mathcal G=\sigma(X_1)$, $\mathcal H=\sigma(X_2)$ : $\mathbb E[X\mid\mathcal H]=X_2$, mais $\mathbb E\big[\mathbb E[X\mid\mathcal G]\mid\mathcal H\big]=\frac14X_2$.`,
      },
    ],
  },
  solution: t`**Existence et unicité.** Si $Y_n\in L^2(\mathcal G)$ converge vers $Y$ dans $L^2$, une sous-suite converge presque sûrement, donc $Y$ a une version $\mathcal G$-mesurable : $L^2(\mathcal G)$ est fermé. Le théorème de projection donne un unique $Z\in L^2(\mathcal G)$ avec $X-Z\perp L^2(\mathcal G)$. En prenant $Y=\mathbf 1_A$, on obtient la caractérisation ; réciproquement, elle s'étend aux fonctions étagées par linéarité, puis à $L^2(\mathcal G)$ par densité et Cauchy–Schwarz.

**Tour.** Pour $A\in\mathcal H\subset\mathcal G$, $\mathbb E\big[\mathbb E[Z\mid\mathcal H]\mathbf 1_A\big]=\mathbb E[Z\mathbf 1_A]=\mathbb E[X\mathbf 1_A]$. La variable $\mathbb E[Z\mid\mathcal H]$ est $\mathcal H$-mesurable et vérifie la caractérisation de $\mathbb E[X\mid\mathcal H]$ : elles sont égales presque sûrement.`,
  steps: ['Montrer que L²(𝒢) est fermé.', 'Appliquer le théorème de projection.', 'Passer des fonctions aux événements.', 'En déduire la règle de la tour.'],
  commonErrors: [
    { id: 'e-ferme', description: 'Oublier de vérifier que le sous-espace est fermé.', concept: 'fermeture-espace' },
    { id: 'e-affine', description: 'Confondre espérance conditionnelle et régression affine.', concept: 'proba-conditionnement' },
  ],
  hints: ['Quel théorème donne le point d’un sous-espace fermé le plus proche de X ?', t`Choisis $Y=\mathbf 1_A$ dans la relation d'orthogonalité.`, t`Pour la tour, vérifie que $\mathbb E[Z\mid\mathcal H]$ satisfait la caractérisation de $\mathbb E[X\mid\mathcal H]$.`],
  rubric: rubric({
    hypotheses: 'Le caractère fermé de L²(𝒢) et l’inclusion des tribus sont utilisés.',
    methode: 'Projection, puis caractérisation par les événements.',
    validite: 'Les deux sens de la caractérisation sont traités.',
    justifications: 'La densité des fonctions étagées est citée.',
    conclusion: 'Existence, unicité et tour sont énoncées.',
  }),
  variant: {
    statement: t`Si $Y$ est $\mathcal G$-mesurable et bornée, montrer que $\mathbb E[YX\mid\mathcal G]=Y\,\mathbb E[X\mid\mathcal G]$.`,
    solution: t`Soit $Z=\mathbb E[X\mid\mathcal G]$. $YZ$ est dans $L^2(\mathcal G)$. Pour $A\in\mathcal G$, $Y\mathbf 1_A\in L^2(\mathcal G)$, donc $\mathbb E[(X-Z)Y\mathbf 1_A]=0$, c'est-à-dire $\mathbb E[YZ\mathbf 1_A]=\mathbb E[YX\mathbf 1_A]$ : c'est la caractérisation.`,
  },
  verification: FROM_PROBA,
};

const mod: TheoremModule = {
  theorem: {
    id: 'esperance-conditionnelle',
    spaces: [t`$(\Omega,\mathcal F,\mathbb P)$ espace de probabilité ; $L^2(\mathcal F)$ avec $\langle X,Y\rangle=\mathbb E[XY]$ ; $\mathcal G\subset\mathcal F$ une sous-tribu.`],
    hypotheses: [
      { id: 'L2', text: t`$X\in L^2(\mathcal F)$.`, whenRemoved: t`Pour $X\in L^1$, l'espérance conditionnelle existe encore, par le théorème de Radon–Nikodym, mais ce n'est plus une projection hilbertienne.` },
      { id: 'tribu', text: t`$\mathcal G$ est une sous-tribu de $\mathcal F$ : elle représente l'information disponible.`, whenRemoved: t`Si $\mathcal G$ n'est pas contenue dans $\mathcal F$, $\mathbb E[X\mathbf 1_A]$ n'a pas de sens pour tout $A\in\mathcal G$.` },
    ],
    statement: t`Il existe une unique variable $\mathbb E[X\mid\mathcal G]\in L^2(\mathcal G)$, à égalité presque sûre près, telle que $\mathbb E\big[\mathbb E[X\mid\mathcal G]\,\mathbf 1_A\big]=\mathbb E[X\mathbf 1_A]$ pour tout $A\in\mathcal G$. C'est la projection orthogonale de $X$ sur $L^2(\mathcal G)$ : la meilleure prédiction de $X$ avec l'information $\mathcal G$.`,
    conclusions: { existence: 'Elle existe.', unicite: 'Elle est unique, à égalité presque sûre près.', autre: t`Règle de la tour, et $\operatorname{Var}(X)=\mathbb E[\operatorname{Var}(X\mid\mathcal G)]+\operatorname{Var}(\mathbb E[X\mid\mathcal G])$.` },
    sourceProof: 'complete',
    proofOutline: ['L²(𝒢) est fermé dans L²(ℱ).', 'Appliquer le théorème de projection.', 'Tester l’orthogonalité sur les indicatrices.'],
    warnings: ['C’est une variable aléatoire, pas un nombre.', t`$\mathbb E[X\mid Y=y]$ n'est défini que pour presque tout $y$.`],
    usefulFor: 'Prédire, filtrer, estimer : toute mise à jour d’information est une projection.',
    verification: FROM_PROBA,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-conditionnelle-affine',
      theoremId: 'esperance-conditionnelle',
      title: 'Meilleure prédiction, pas meilleure droite',
      claim: t`$\mathbb E[X\mid Y]$ est la meilleure fonction affine de $Y$ pour prédire $X$.`,
      correctStatement: t`$\mathbb E[X\mid Y]$ est la meilleure fonction de $Y$, affine ou non.`,
      task: t`$Y$ vaut $-1$, $0$ ou $1$ avec probabilité $\frac13$ et $X=Y^2$. La meilleure fonction affine est la constante $\frac23$. Calculer son erreur quadratique moyenne $\mathbb E\big[(X-\frac23)^2\big]$, sachant que celle de $\mathbb E[X\mid Y]=Y^2$ est $0$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\mathbb E\big[(X-\frac23)^2\big]$`, expected: '2/9' },
      explanation: t`$X$ vaut $1$ avec probabilité $\frac23$ et $0$ sinon : sa variance est $\frac23\cdot\frac13=\frac29$. Comme $\operatorname{Cov}(X,Y)=0$, la régression affine n'apporte rien, alors que $Y$ détermine $X$.`,
      concept: 'proba-conditionnement',
      source: proba(16, 'Exemple 2.7'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
