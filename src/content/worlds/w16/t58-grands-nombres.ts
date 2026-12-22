/**
 * Résultat 58 — Loi des grands nombres (cours de probabilités, chapitre 3, p. PDF 17–19).
 * La loi forte est démontrée ici sous l'hypothèse d'un moment d'ordre 4.
 */
import { t, rubric, proba, FROM_PROBA, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'grands-nombres.facile',
  theoremId: 'grands-nombres',
  level: 'facile',
  title: 'Combien de tirages faut-il ?',
  statement: t`On estime la probabilité $p$ d'un événement par la fréquence $\bar X_n$ observée sur $n$ essais indépendants. On sait que la variance d'un essai est au plus $\frac14$. Avec l'inégalité de Tchebychev, trouver un entier $n$ tel que $\mathbb P(|\bar X_n-p|\ge\frac1{10})\le\frac1{20}$.`,
  source: proba(17, 'Proposition 3.1 et § 3.2'),
  prerequisites: [],
  concepts: ['calcul-exact', 'hypotheses-theoreme'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`$X_1,\dots,X_n$ sont indépendantes, de même loi de Bernoulli de paramètre $p$ ; $\operatorname{Var}(X_i)=p(1-p)\le\frac14$.` },
      { id: 'var', kind: 'egalite', text: t`$\operatorname{Var}(\bar X_n)=\frac{p(1-p)}n\le\frac1{4n}$.` },
      { id: 'tcheb', kind: 'inegalite', text: t`$\mathbb P\big(|\bar X_n-p|\ge\frac1{10}\big)\le100\operatorname{Var}(\bar X_n)\le\frac{25}n$.` },
      {
        id: 'n',
        kind: 'inegalite',
        text: t`$\frac{25}n\le\frac1{20}$ dès que $n\ge500$.`,
        masked: t`$\frac{25}n\le\frac1{20}$ dès que $n\ge n_0$ : valeur de $n_0$ à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur de $n_0$`, expected: '500' },
      },
      { id: 'fin', kind: 'conclusion', text: t`Avec $500$ essais, l'erreur dépasse $\frac1{10}$ avec probabilité au plus $\frac1{20}$, quel que soit $p$.` },
      { id: 'x-exact', kind: 'egalite', distractor: true, after: ['tcheb'], text: t`Pour $n=500$, cette probabilité vaut exactement $\frac1{20}$.` },
      { id: 'x-sans', kind: 'egalite', distractor: true, text: t`$\operatorname{Var}(\bar X_n)=\operatorname{Var}(X_1)$, car une moyenne garde la même dispersion.` },
    ],
    justifications: [
      { id: 'j-var', label: t`Variance d'une moyenne de variables indépendantes : diviser par $n$.`, theorem: 'grands-nombres' },
      { id: 'j-tcheb', label: t`Inégalité de Tchebychev avec $\varepsilon=\frac1{10}$.` },
      { id: 'j-n', label: t`$25\times20=500$.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-X'], to: 'var', by: 'j-var' },
      { from: ['var'], to: 'tcheb', by: 'j-tcheb' },
      { from: ['tcheb'], to: 'n', by: 'j-n' },
      { from: ['tcheb', 'n'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-exact',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: 'Tchebychev donne une majoration, souvent très large. La vraie probabilité est bien plus petite.',
      },
      {
        conclusion: 'x-sans',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`La moyenne se concentre : sa variance est divisée par $n$, et son écart-type par $\sqrt n$.`,
      },
    ],
    removable: [],
  },
  solution: t`$\operatorname{Var}(\bar X_n)=\frac{p(1-p)}n\le\frac1{4n}$. Tchebychev : $\mathbb P(|\bar X_n-p|\ge\frac1{10})\le\frac{1/(4n)}{1/100}=\frac{25}n$. C'est au plus $\frac1{20}$ si $n\ge500$.`,
  steps: ['Majorer la variance de la moyenne.', 'Appliquer Tchebychev.', 'Résoudre en n.'],
  commonErrors: [
    { id: 'e-carre', description: t`Diviser par $\varepsilon$ au lieu de $\varepsilon^2$.`, concept: 'calcul-exact' },
    { id: 'e-exact', description: 'Prendre une majoration pour une égalité.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Quelle est la variance de $\bar X_n$ ?`, t`Tchebychev : $\mathbb P(|Z-\mathbb E[Z]|\ge a)\le\frac{\operatorname{Var}Z}{a^2}$.`, t`Résous $\frac{25}n\le\frac1{20}$.`],
  rubric: rubric({
    hypotheses: 'L’indépendance et la borne sur la variance sont utilisées.',
    methode: 'Variance de la moyenne, puis Tchebychev.',
    validite: 'Le carré de la tolérance est présent.',
    justifications: 'L’inégalité est citée.',
    conclusion: 'Un entier explicite est donné.',
  }),
  variant: {
    statement: t`Même question avec une tolérance de $\frac1{20}$ au lieu de $\frac1{10}$.`,
    solution: t`$\mathbb P(|\bar X_n-p|\ge\frac1{20})\le\frac{400}{4n}=\frac{100}n\le\frac1{20}$ si $n\ge2000$ : pour diviser l'erreur par $2$, il faut $4$ fois plus d'essais.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$\operatorname{Var}(\bar X_n)\le\frac1{4n}$.` },
        { id: 'tcheb', kind: 'inegalite', text: t`$\mathbb P\big(|\bar X_n-p|\ge\frac1{20}\big)\le\frac{100}n$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`C'est au plus $\frac1{20}$ dès que $n\ge2000$.`,
          masked: t`C'est au plus $\frac1{20}$ dès que $n\ge n_0$ : valeur de $n_0$ à calculer.`,
          check: { kind: 'rational', prompt: t`Valeur de $n_0$`, expected: '2000' },
        },
        { id: 'x-double', kind: 'consequence', distractor: true, text: t`Pour une tolérance deux fois plus petite, il suffit de doubler $n$.` },
      ],
      justifications: [
        { id: 'j-tcheb', label: t`Tchebychev avec $\varepsilon=\frac1{20}$.` },
        { id: 'j-n', label: t`$100\times20=2000$.` },
      ],
      rules: [
        { from: ['h'], to: 'tcheb', by: 'j-tcheb' },
        { from: ['tcheb'], to: 'fin', by: 'j-n' },
      ],
      traps: [
        {
          conclusion: 'x-double',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`L'écart-type décroît comme $\frac1{\sqrt n}$ : il faut multiplier $n$ par $4$.`,
          counterexample: t`De $\frac1{10}$ à $\frac1{20}$, la borne passe de $n=500$ à $n=2000$.`,
        },
      ],
      removable: [],
    },
  },
  verification: FROM_PROBA,
};

const intermediaire: Exercise = {
  id: 'grands-nombres.intermediaire',
  theoremId: 'grands-nombres',
  level: 'intermediaire',
  title: 'La loi faible, par la variance',
  statement: t`Soit $(X_i)$ des variables indépendantes de même loi, de carré intégrable, d'espérance $\mu$ et de variance $\sigma^2$. Montrer que $\operatorname{Var}(\bar X_n)=\frac{\sigma^2}n$, puis que $\bar X_n\to\mu$ en probabilité.`,
  source: proba(17, 'Proposition 3.1 et § 3.2'),
  prerequisites: [],
  concepts: ['proba-convergences', 'proba-correlation', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-loi', kind: 'hypothese', text: t`Les $X_i$ ont toutes la même loi, d'espérance $\mu$ et de variance $\sigma^2<\infty$.` },
      { id: 'h-ind', kind: 'hypothese', text: t`Les $X_i$ sont indépendantes.` },
      { id: 'esp', kind: 'egalite', text: t`$\mathbb E[\bar X_n]=\mu$.` },
      { id: 'cov', kind: 'egalite', text: t`$\operatorname{Cov}(X_i,X_j)=0$ pour $i\ne j$.` },
      { id: 'var', kind: 'egalite', text: t`$\operatorname{Var}(\bar X_n)=\frac1{n^2}\sum_i\operatorname{Var}(X_i)=\frac{\sigma^2}n$.` },
      { id: 'tcheb', kind: 'inegalite', text: t`$\mathbb P(|\bar X_n-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}$ pour tout $\varepsilon>0$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\bar X_n\to\mu$ en probabilité : c'est la loi faible des grands nombres.` },
      { id: 'x-toujours', kind: 'egalite', distractor: true, text: t`$\operatorname{Var}(X_1+\dots+X_n)=n\sigma^2$ dès que les $X_i$ ont la même loi.` },
      { id: 'x-ps', kind: 'consequence', distractor: true, after: ['tcheb'], text: t`$\bar X_n\to\mu$ presque sûrement, car la borne tend vers $0$.` },
    ],
    justifications: [
      { id: 'j-esp', label: 'Linéarité de l’espérance.' },
      { id: 'j-cov', label: t`Indépendance : $\mathbb E[X_iX_j]=\mathbb E[X_i]\mathbb E[X_j]$.` },
      { id: 'j-var', label: 'Développer la variance d’une somme ; les covariances sont nulles.' },
      { id: 'j-tcheb', label: t`Inégalité de Markov appliquée à $(\bar X_n-\mu)^2$.` },
      { id: 'j-lim', label: t`À $\varepsilon$ fixé, le majorant tend vers $0$.` },
      { id: 'j-thm', label: 'Loi des grands nombres.', theorem: 'grands-nombres' },
    ],
    rules: [
      { from: ['h-loi'], to: 'esp', by: 'j-esp' },
      { from: ['h-ind', 'h-loi'], to: 'cov', by: 'j-cov' },
      { from: ['cov', 'h-loi'], to: 'var', by: 'j-var' },
      { from: ['var', 'esp'], to: 'tcheb', by: 'j-tcheb' },
      { from: ['tcheb'], to: 'fin', by: 'j-lim' },
    ],
    traps: [
      {
        conclusion: 'x-toujours',
        verdict: 'incorrect',
        concept: 'proba-correlation',
        message: 'Avoir la même loi ne suffit pas : il faut que les covariances soient nulles.',
        counterexample: t`$X_i=X_1$ pour tout $i$ : la variance de la somme vaut $n^2\sigma^2$.`,
      },
      {
        conclusion: 'x-ps',
        verdict: 'a-justifier',
        concept: 'proba-convergences',
        message: t`La borne en $\frac1n$ montre la convergence en probabilité. Pour la convergence presque sûre, il faut une borne sommable en $n$, ou un autre argument.`,
        counterexample: t`Des événements indépendants de probabilité $\frac1n$ se produisent presque sûrement une infinité de fois.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-ind',
        label: 'Ne plus supposer l’indépendance',
        necessary: true,
        explanation: 'Les covariances peuvent empêcher la moyenne de se concentrer.',
        counterexample: t`$X_i=X_1$ pour tout $i$ : $\bar X_n=X_1$ ne converge pas vers $\mu$, sauf si $X_1$ est constante.`,
      },
    ],
  },
  solution: t`$\mathbb E[\bar X_n]=\mu$ par linéarité. L'indépendance annule les covariances : $\operatorname{Var}(\sum X_i)=n\sigma^2$, donc $\operatorname{Var}(\bar X_n)=\frac{\sigma^2}n$. En appliquant l'inégalité de Markov à $(\bar X_n-\mu)^2$, $\mathbb P(|\bar X_n-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}\to0$.`,
  steps: ['Calculer la moyenne.', 'Annuler les covariances.', 'Calculer la variance.', 'Appliquer Tchebychev.'],
  commonErrors: [
    { id: 'e-ind', description: 'Additionner les variances sans indépendance.', concept: 'proba-correlation' },
    { id: 'e-ps', description: 'Conclure à la convergence presque sûre.', concept: 'proba-convergences' },
  ],
  hints: [t`Développe $\operatorname{Var}(X_1+\dots+X_n)$.`, 'Où l’indépendance intervient-elle ?', t`Applique l'inégalité de Markov à $(\bar X_n-\mu)^2$.`],
  rubric: rubric({
    hypotheses: 'L’indépendance est utilisée pour les covariances.',
    methode: 'Moyenne et variance, puis Tchebychev.',
    validite: 'Le facteur 1/n² est correct.',
    justifications: 'L’inégalité de Markov est citée.',
    conclusion: 'Le mode de convergence est précisé.',
  }),
  variant: {
    statement: t`Montrer que la conclusion reste vraie si l'on suppose seulement les $X_i$ deux à deux non corrélées, de même espérance et de variance au plus $\sigma^2$.`,
    solution: t`Le calcul de la variance n'utilise que $\operatorname{Cov}(X_i,X_j)=0$ : $\operatorname{Var}(\bar X_n)\le\frac{\sigma^2}n$, et Tchebychev conclut de la même façon.`,
  },
  verification: FROM_PROBA,
};

const difficile: Exercise = {
  id: 'grands-nombres.difficile',
  theoremId: 'grands-nombres',
  level: 'difficile',
  title: 'La loi forte, avec un moment d’ordre 4',
  statement: t`Soit $(X_i)$ des variables indépendantes, de même loi, centrées, avec $m_4=\mathbb E[X_1^4]<\infty$, et $S_n=X_1+\dots+X_n$. Montrer que $\mathbb E[S_n^4]=n\,m_4+3n(n-1)\sigma^4\le3n^2m_4$, puis que $\frac{S_n}n\to0$ presque sûrement.`,
  source: complement('Démonstration classique de la loi forte sous un moment d’ordre 4'),
  prerequisites: [],
  concepts: ['proba-convergences', 'calcul-exact', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`Les $X_i$ sont indépendantes, de même loi, centrées, avec $\sigma^2=\mathbb E[X_1^2]$.` },
      { id: 'h-m4', kind: 'hypothese', text: t`$m_4=\mathbb E[X_1^4]<\infty$.` },
      { id: 'dev', kind: 'egalite', text: t`$\mathbb E[S_n^4]=n\,m_4+3n(n-1)\,\sigma^4$.` },
      { id: 'cs', kind: 'inegalite', text: t`$\sigma^4\le m_4$.` },
      { id: 'borne', kind: 'inegalite', text: t`$\mathbb E\big[(S_n/n)^4\big]\le\frac{3m_4}{n^2}$.` },
      { id: 'serie', kind: 'inegalite', text: t`$\mathbb E\Big[\sum_n(S_n/n)^4\Big]=\sum_n\mathbb E\big[(S_n/n)^4\big]<\infty$.` },
      { id: 'finie', kind: 'consequence', text: t`Presque sûrement, $\sum_n(S_n/n)^4<\infty$.` },
      { id: 'fin', kind: 'conclusion', text: t`Presque sûrement, $\frac{S_n}n\to0$ : c'est la loi forte des grands nombres, sous un moment d'ordre $4$.` },
      { id: 'x-prob', kind: 'consequence', distractor: true, text: t`$\frac{S_n}n\to0$ en probabilité, donc presque sûrement.` },
      { id: 'x-m4', kind: 'egalite', distractor: true, text: t`$\mathbb E[S_n^4]=n\,m_4$, car tous les produits croisés ont une espérance nulle.` },
    ],
    justifications: [
      { id: 'j-dev', label: t`Développer : un produit contenant un $X_i$ à la puissance $1$ a une espérance nulle ; restent les $X_i^4$ et les $X_i^2X_j^2$, chacun avec le coefficient $6$ pour $i<j$.` },
      { id: 'j-cs', label: t`$\mathbb E[X_1^2\cdot1]^2\le\mathbb E[X_1^4]$.`, theorem: 'cauchy-schwarz' },
      { id: 'j-borne', label: t`$n+3n(n-1)\le3n^2$, puis diviser par $n^4$.` },
      { id: 'j-tonelli', label: t`Termes positifs : on échange somme et espérance ; $\sum\frac1{n^2}<\infty$.`, theorem: 'tonelli' },
      { id: 'j-ps', label: 'Une variable positive d’espérance finie est finie presque sûrement.' },
      { id: 'j-terme', label: 'Le terme général d’une série convergente tend vers 0.' },
      { id: 'j-thm', label: 'Loi des grands nombres.', theorem: 'grands-nombres' },
    ],
    rules: [
      { from: ['h-X', 'h-m4'], to: 'dev', by: 'j-dev' },
      { from: ['h-m4', 'h-X'], to: 'cs', by: 'j-cs' },
      { from: ['dev', 'cs'], to: 'borne', by: 'j-borne' },
      { from: ['borne'], to: 'serie', by: 'j-tonelli' },
      { from: ['serie'], to: 'finie', by: 'j-ps' },
      { from: ['finie'], to: 'fin', by: 'j-terme' },
    ],
    traps: [
      {
        conclusion: 'x-prob',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: 'La convergence en probabilité n’entraîne la convergence presque sûre que pour une sous-suite.',
        counterexample: t`Sur $[0,1]$, des indicatrices d'intervalles de longueur $\frac12,\frac12,\frac13,\frac13,\frac13,\dots$ qui balaient $[0,1]$ : elles tendent vers $0$ en probabilité, mais en aucun point.`,
      },
      {
        conclusion: 'x-m4',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`Les produits $X_i^2X_j^2$ ont pour espérance $\sigma^4\neq0$ : ils sont $3n(n-1)$ une fois comptés avec leur coefficient.`,
        counterexample: t`$X_i=\pm1$ et $n=2$ : $S_2\in\{-2,0,2\}$ et $\mathbb E[S_2^4]=8$, pas $2$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [],
  },
  solution: t`On développe $S_n^4$. Tout produit où un indice apparaît une seule fois, ou trois fois avec un autre, contient un facteur centré indépendant du reste : son espérance est nulle. Restent $n$ termes $X_i^4$ et, pour chaque paire $i<j$, $6$ termes $X_i^2X_j^2$ : $\mathbb E[S_n^4]=n\,m_4+6\binom n2\sigma^4$. Cauchy–Schwarz donne $\sigma^4\le m_4$, donc $\mathbb E[S_n^4]\le3n^2m_4$ et $\mathbb E[(S_n/n)^4]\le\frac{3m_4}{n^2}$.

La série de ces espérances converge. Par Tonelli, $\mathbb E[\sum_n(S_n/n)^4]<\infty$, donc $\sum_n(S_n/n)^4<\infty$ presque sûrement, et son terme général tend vers $0$.`,
  steps: ['Développer la puissance quatrième.', 'Majorer avec Cauchy–Schwarz.', 'Sommer en n et utiliser Tonelli.', 'Conclure sur le terme général.'],
  commonErrors: [
    { id: 'e-prob', description: 'Déduire la convergence presque sûre de la convergence en probabilité.', concept: 'proba-convergences' },
    { id: 'e-croise', description: 'Oublier les produits de deux carrés.', concept: 'calcul-exact' },
  ],
  hints: ['Dans le développement de la puissance quatrième, quels termes ont une espérance non nulle ?', t`Majore $\sigma^4$ par $m_4$.`, t`Calcule l'espérance de $\sum_n(S_n/n)^4$.`],
  rubric: rubric({
    hypotheses: 'Le moment d’ordre 4 et l’indépendance sont utilisés.',
    methode: 'Moment d’ordre 4, puis série.',
    validite: 'Le nombre de termes est exact.',
    justifications: 'Tonelli est cité pour l’échange.',
    conclusion: 'La convergence presque sûre est bien celle annoncée.',
  }),
  variant: {
    statement: t`Pour $X_i=\pm1$ avec probabilité $\frac12$, calculer $\mathbb E[S_4^4]$ par la formule, puis le vérifier en listant les valeurs de $S_4$.`,
    solution: t`$m_4=\sigma^4=1$ : $\mathbb E[S_4^4]=4+3\cdot4\cdot3=40$. Directement : $S_4=\pm4$ avec probabilité $\frac18$ au total, $S_4=\pm2$ avec probabilité $\frac12$ : $256\cdot\frac18+16\cdot\frac12=40$.`,
    closedChecks: [{ kind: 'rational', prompt: t`Valeur de $\mathbb E[S_4^4]$`, expected: '40' }],
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'grands-nombres',
    spaces: [t`$(X_i)_{i\ge1}$ variables aléatoires réelles sur un même espace de probabilité ; $\bar X_n=\frac1n\sum_{i=1}^nX_i$.`],
    hypotheses: [
      { id: 'iid', text: t`Les $X_i$ sont indépendantes et de même loi.`, whenRemoved: t`Si $X_i=X_1$ pour tout $i$, alors $\bar X_n=X_1$ ne se rapproche pas de la moyenne.` },
      { id: 'moment', text: t`$X_1$ est intégrable, d'espérance $\mu$ ; pour la borne sur la variance, $X_1$ est de carré intégrable.`, whenRemoved: 'Pour des variables de Cauchy, la moyenne empirique a la même loi que chaque terme : elle ne converge pas.' },
    ],
    statement: t`$\bar X_n\to\mu$ presque sûrement, donc aussi en probabilité (loi forte et loi faible des grands nombres). Si la variance $\sigma^2$ est finie, $\operatorname{Var}(\bar X_n)=\frac{\sigma^2}n$ et $\mathbb P(|\bar X_n-\mu|\ge\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}$.`,
    conclusions: { autre: t`L'erreur typique est de l'ordre de $\frac\sigma{\sqrt n}$ : pour la diviser par $2$, il faut $4$ fois plus de données.` },
    sourceProof: 'idee',
    proofOutline: ['Loi faible : variance de la moyenne, puis Tchebychev.', 'Loi forte sous un moment d’ordre 4 : série des moments, puis Tonelli.', 'Cas général (seulement intégrable) : admis.'],
    warnings: ['La convergence en probabilité n’entraîne pas la convergence presque sûre.', 'La loi des grands nombres ne dit rien d’un tirage isolé.'],
    usefulFor: 'Estimer une espérance par une moyenne : statistique, méthodes de Monte-Carlo, apprentissage.',
    verification: { ...FROM_PROBA, notes: 'La loi forte pour des variables seulement intégrables est admise ; le jeu démontre le cas d’un moment d’ordre 4.' },
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-grands-nombres-dependance',
      theoremId: 'grands-nombres',
      title: 'Même loi, mais recopiées',
      claim: t`Si les $X_i$ ont toutes la même loi de variance $\sigma^2$, alors $\operatorname{Var}(\bar X_n)=\frac{\sigma^2}n$.`,
      correctStatement: 'Il faut que les variables soient non corrélées, par exemple indépendantes.',
      task: t`$X_1=\dots=X_{10}$, de variance $4$. Calculer $\operatorname{Var}(\bar X_{10})$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\operatorname{Var}(\bar X_{10})$`, expected: '4' },
      explanation: t`$\bar X_{10}=X_1$ : la moyenne ne réduit rien, sa variance reste $4$ et non $\frac4{10}$.`,
      concept: 'proba-correlation',
      source: proba(17, '§ 3.2'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
