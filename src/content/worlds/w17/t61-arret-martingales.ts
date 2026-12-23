/**
 * Résultat 61 — Théorème d'arrêt de Doob (complément rédigé pour ProofLab).
 * Temps discret. La version bornée est démontrée, puis la version dominée (variante) et
 * l'inégalité maximale, qui servira pour l'intégrale d'Itô.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'arret-martingales.facile',
  theoremId: 'arret-martingales',
  level: 'facile',
  title: 'Sortir d’un intervalle',
  statement: t`Une marche équilibrée $S$ part de $0$ et avance de $\pm1$ à chaque pas. On l'arrête au premier instant $\tau$ où elle vaut $-3$ ou $7$. Calculer $\mathbb P(S_\tau=7)$ et $\mathbb E[\tau]$.`,
  source: complement('Complément : théorème d’arrêt'),
  prerequisites: [],
  concepts: ['proba-martingales', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-S', kind: 'hypothese', text: t`$S_0=0$, les pas valent $\pm1$, sont équiprobables et indépendants ; $\tau$ est le premier instant où $S$ vaut $-3$ ou $7$.` },
      { id: 'h-fini', kind: 'hypothese', text: t`$\tau$ est fini presque sûrement.` },
      { id: 'mart', kind: 'consequence', text: t`$(S_n)$ et $(S_n^2-n)$ sont des martingales, et $|S_{n\wedge\tau}|\le7$ pour tout $n$.` },
      { id: 'arret', kind: 'application-theoreme', text: t`$\mathbb E[S_\tau]=\mathbb E[S_0]=0$.` },
      {
        id: 'p',
        kind: 'egalite',
        text: t`$\mathbb P(S_\tau=7)=\frac3{10}$.`,
        masked: t`$\mathbb P(S_\tau=7)$ : à calculer.`,
        check: { kind: 'rational', prompt: t`$\mathbb P(S_\tau=7)$`, expected: '3/10' },
      },
      {
        id: 'duree',
        kind: 'egalite',
        text: t`$\mathbb E[\tau]=\mathbb E[S_\tau^2]=21$.`,
        masked: t`$\mathbb E[\tau]=\mathbb E[S_\tau^2]$ : valeur à calculer.`,
        check: { kind: 'rational', prompt: t`$\mathbb E[\tau]$`, expected: '21' },
      },
      { id: 'fin', kind: 'conclusion', text: t`La marche sort en $7$ avec probabilité $\frac3{10}$, après $21$ pas en moyenne.` },
      { id: 'x-demi', kind: 'egalite', distractor: true, after: ['mart'], text: t`$\mathbb P(S_\tau=7)=\frac12$, car chaque pas est équilibré.` },
      { id: 'x-tout', kind: 'consequence', distractor: true, after: ['mart'], text: t`$\mathbb E[S_\sigma]=0$ pour tout temps d'arrêt $\sigma$ fini presque sûrement.` },
    ],
    justifications: [
      { id: 'j-mart', label: t`Les pas sont centrés, de variance $1$ et indépendants du passé ; avant la sortie, la marche reste entre $-3$ et $7$.` },
      { id: 'j-arret', label: t`Théorème d'arrêt, avec la domination par $7$.`, theorem: 'arret-martingales' },
      { id: 'j-p', label: t`$S_\tau$ ne prend que deux valeurs : $7p-3(1-p)=0$.` },
      { id: 'j-duree', label: t`Arrêter $S_n^2-n$ à l'instant $n\wedge\tau$, puis faire tendre $n$ vers l'infini.`, theorem: 'arret-martingales' },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-S'], to: 'mart', by: 'j-mart' },
      { from: ['mart', 'h-fini'], to: 'arret', by: 'j-arret' },
      { from: ['arret', 'h-S'], to: 'p', by: 'j-p' },
      { from: ['mart', 'h-fini', 'p'], to: 'duree', by: 'j-duree' },
      { from: ['p', 'duree'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-demi',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`Un pas équilibré ne rend pas les deux bords équiprobables : $-3$ est plus proche que $7$. C'est la moyenne $7p-3(1-p)$ qui doit être nulle.`,
      },
      {
        conclusion: 'x-tout',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`« Fini presque sûrement » ne suffit pas : il faut borner $\tau$, ou dominer le processus arrêté.`,
        counterexample: t`$\sigma$ = premier passage en $1$ : il est fini presque sûrement, et $S_\sigma=1$, donc $\mathbb E[S_\sigma]=1\ne0$.`,
      },
    ],
    removable: [],
  },
  solution: t`$S_n$ est une martingale et $|S_{n\wedge\tau}|\le7$ : le théorème d'arrêt donne $\mathbb E[S_\tau]=0$. Avec $p=\mathbb P(S_\tau=7)$, on a $7p-3(1-p)=0$, donc $p=\frac3{10}$.

$S_n^2-n$ est aussi une martingale. En l'arrêtant à $n\wedge\tau$ : $\mathbb E[n\wedge\tau]=\mathbb E[S_{n\wedge\tau}^2]$. Quand $n\to\infty$, le membre de gauche croît vers $\mathbb E[\tau]$ et celui de droite tend vers $\mathbb E[S_\tau^2]$ (domination par $49$). Donc $\mathbb E[\tau]=49\cdot\frac3{10}+9\cdot\frac7{10}=21$.`,
  steps: ['Trouver deux martingales.', 'Arrêter la première pour la probabilité.', 'Arrêter la seconde pour la durée moyenne.'],
  commonErrors: [
    { id: 'e-demi', description: 'Confondre pas équilibré et sorties équiprobables.', concept: 'proba-martingales' },
    { id: 'e-domination', description: 'Appliquer le théorème sans vérifier la borne sur le processus arrêté.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Que vaut $\mathbb E[S_\tau]$ ?`, t`$S_\tau$ vaut $7$ ou $-3$ : écris sa moyenne avec $p$.`, t`Pour la durée, utilise $S_n^2-n$.`],
  rubric: rubric({
    hypotheses: 'La marche est une martingale et la domination est vérifiée.',
    methode: 'Deux martingales, un même temps d’arrêt.',
    validite: 'Les deux valeurs sont exactes.',
    justifications: 'Le théorème est cité avec sa condition.',
    conclusion: 'Probabilité et durée moyenne sont données.',
  }),
  variant: {
    statement: t`Mêmes questions avec les bords $-4$ et $6$.`,
    solution: t`$6p-4(1-p)=0$ donne $p=\frac25$, puis $\mathbb E[\tau]=36\cdot\frac25+16\cdot\frac35=24$. En général, avec les bords $-a$ et $b$ : $p=\frac a{a+b}$ et $\mathbb E[\tau]=ab$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$S$ est la marche équilibrée issue de $0$, et $\tau$ le premier instant où elle vaut $-4$ ou $6$, fini presque sûrement.` },
        { id: 'arret', kind: 'application-theoreme', text: t`$\mathbb E[S_\tau]=0$ et $\mathbb E[\tau]=\mathbb E[S_\tau^2]$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\mathbb P(S_\tau=6)=\frac25$ et $\mathbb E[\tau]=24$.`,
          masked: t`$\mathbb P(S_\tau=6)$ et $\mathbb E[\tau]$ : à calculer.`,
          check: { kind: 'rational-vector', prompt: 'La probabilité, puis la durée moyenne', expected: ['2/5', '24'], labels: ['Probabilité', 'Durée moyenne'] },
        },
        { id: 'x-dix', kind: 'consequence', distractor: true, text: t`L'intervalle a pour longueur $10$, donc la sortie prend $10$ pas en moyenne.` },
      ],
      justifications: [
        { id: 'j-arret', label: t`Théorème d'arrêt pour $S_n$ et pour $S_n^2-n$.`, theorem: 'arret-martingales' },
        { id: 'j-calc', label: t`$6p-4(1-p)=0$, puis $\mathbb E[S_\tau^2]=36p+16(1-p)$.` },
      ],
      rules: [
        { from: ['h'], to: 'arret', by: 'j-arret' },
        { from: ['arret', 'h'], to: 'fin', by: 'j-calc' },
      ],
      traps: [
        {
          conclusion: 'x-dix',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`La marche revient souvent sur ses pas : en $n$ pas elle ne s'éloigne que d'environ $\sqrt n$. La durée moyenne est le produit $4\times6$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'arret-martingales.intermediaire',
  theoremId: 'arret-martingales',
  level: 'intermediaire',
  title: 'Arrêter une martingale donne une martingale',
  statement: t`Soit $(M_n)$ une martingale pour $(\mathcal F_n)$ et $\tau$ un temps d'arrêt borné par un entier $N$. Montrer que $(M_{n\wedge\tau})_n$ est une martingale et que $\mathbb E[M_\tau]=\mathbb E[M_0]$.`,
  source: complement('Complément : théorème d’arrêt'),
  prerequisites: [],
  concepts: ['proba-martingales', 'proba-conditionnement', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-M', kind: 'hypothese', text: t`$(M_n)$ est une martingale : adaptée, intégrable, et $\mathbb E[M_{n+1}\mid\mathcal F_n]=M_n$.` },
      { id: 'h-tau', kind: 'hypothese', text: t`$\tau$ est un temps d'arrêt : $\{\tau\le n\}\in\mathcal F_n$ pour tout $n$.` },
      { id: 'h-borne', kind: 'hypothese', text: t`$\tau\le N$, où $N$ est un entier fixé.` },
      { id: 'pas', kind: 'egalite', text: t`$M_{(n+1)\wedge\tau}-M_{n\wedge\tau}=\mathbf 1_{\tau>n}\,(M_{n+1}-M_n)$.` },
      { id: 'mes', kind: 'inclusion', text: t`$\{\tau>n\}=\{\tau\le n\}^c\in\mathcal F_n$ : à l'instant $n$, on sait si l'on a déjà arrêté.` },
      { id: 'sortir', kind: 'egalite', text: t`$\mathbb E\big[\mathbf 1_{\tau>n}(M_{n+1}-M_n)\mid\mathcal F_n\big]=\mathbf 1_{\tau>n}\,\mathbb E[M_{n+1}-M_n\mid\mathcal F_n]=0$.` },
      { id: 'mart', kind: 'consequence', text: t`$(M_{n\wedge\tau})_n$ est une martingale, donc $\mathbb E[M_{n\wedge\tau}]=\mathbb E[M_0]$ pour tout $n$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\mathbb E[M_\tau]=\mathbb E[M_{N\wedge\tau}]=\mathbb E[M_0]$.` },
      { id: 'x-futur', kind: 'consequence', distractor: true, after: ['pas'], text: t`$\mathbf 1_{\tau>n}$ dépend de ce qui se passe après $n$ : il ne sort pas de l'espérance conditionnelle.` },
      { id: 'x-fini', kind: 'consequence', distractor: true, after: ['mart'], text: t`$\mathbb E[M_\tau]=\mathbb E[M_0]$ dès que $\tau$ est fini presque sûrement.` },
    ],
    justifications: [
      { id: 'j-pas', label: t`Si $\tau\le n$, plus rien ne bouge ; sinon le processus avance d'un pas.` },
      { id: 'j-mes', label: t`Définition d'un temps d'arrêt, puis complémentaire.` },
      { id: 'j-cond', label: 'Un facteur connu à l’instant n sort de l’espérance conditionnelle.', theorem: 'esperance-conditionnelle' },
      { id: 'j-mart', label: 'Un accroissement de moyenne conditionnelle nulle : l’espérance ne change pas.' },
      { id: 'j-N', label: t`$N\wedge\tau=\tau$ quand $\tau\le N$.` },
      { id: 'j-thm', label: 'Théorème d’arrêt.', theorem: 'arret-martingales' },
    ],
    rules: [
      { from: ['h-M', 'h-tau'], to: 'pas', by: 'j-pas' },
      { from: ['h-tau'], to: 'mes', by: 'j-mes' },
      { from: ['mes', 'h-M'], to: 'sortir', by: 'j-cond' },
      { from: ['pas', 'sortir'], to: 'mart', by: 'j-mart' },
      { from: ['mart', 'h-borne'], to: 'fin', by: 'j-N' },
    ],
    traps: [
      {
        conclusion: 'x-futur',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`$\{\tau>n\}$ dit seulement « on n'a pas encore arrêté » : à l'instant $n$, c'est connu. C'est exactement la définition d'un temps d'arrêt.`,
      },
      {
        conclusion: 'x-fini',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`On sait $\mathbb E[M_{n\wedge\tau}]=\mathbb E[M_0]$ pour chaque $n$, mais passer à la limite demande une domination.`,
        counterexample: t`Marche équilibrée, $\tau$ = premier passage en $1$ : $\mathbb E[S_{n\wedge\tau}]=0$ pour tout $n$, et pourtant $S_\tau=1$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est l’énoncé à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-tau',
        label: t`Ne plus supposer que $\tau$ est un temps d'arrêt`,
        necessary: true,
        explanation: t`$\mathbf 1_{\tau>n}$ peut alors utiliser l'avenir : il ne sort plus de l'espérance conditionnelle.`,
        counterexample: t`Marche équilibrée, $\tau=1$ si le premier pas vaut $+1$ et $\tau=0$ sinon : $\tau$ est borné, mais $\mathbb E[S_\tau]=\frac12$. On a triché en regardant le pas avant de décider.`,
      },
      {
        hypothesis: 'h-borne',
        label: t`Ne plus supposer $\tau$ borné`,
        necessary: true,
        explanation: t`Aucun $N$ ne donne $N\wedge\tau=\tau$ : il faut passer à la limite, ce qui peut échouer.`,
        counterexample: t`Premier passage de la marche équilibrée en $1$ : $\mathbb E[S_\tau]=1$ alors que $\mathbb E[S_0]=0$.`,
      },
    ],
  },
  solution: t`Entre $n$ et $n+1$, le processus arrêté avance de $\mathbf 1_{\tau>n}(M_{n+1}-M_n)$. L'événement $\{\tau>n\}$ est le complémentaire de $\{\tau\le n\}$, donc il est dans $\mathcal F_n$ : son indicatrice sort de l'espérance conditionnelle, et il reste $\mathbb E[M_{n+1}-M_n\mid\mathcal F_n]=0$. Le processus arrêté est donc une martingale, d'espérance constante $\mathbb E[M_0]$. Avec $n=N$, $N\wedge\tau=\tau$, d'où $\mathbb E[M_\tau]=\mathbb E[M_0]$.`,
  steps: ['Écrire l’accroissement du processus arrêté.', 'Voir que la décision d’arrêter est connue à l’instant n.', 'Conditionner.', 'Prendre n = N.'],
  commonErrors: [
    { id: 'e-arret', description: 'Utiliser une règle d’arrêt qui regarde le futur.', concept: 'proba-martingales' },
    { id: 'e-limite', description: 'Passer à la limite sans domination.', concept: 'justification-absente' },
  ],
  hints: [t`Que vaut $M_{(n+1)\wedge\tau}-M_{n\wedge\tau}$ selon que $\tau\le n$ ou non ?`, t`L'événement $\{\tau>n\}$ est-il connu à l'instant $n$ ?`, t`Prends $n=N$ à la fin.`],
  rubric: rubric({
    hypotheses: 'La définition de temps d’arrêt et la borne N servent chacune une fois.',
    methode: 'Accroissement du processus arrêté.',
    validite: 'Le conditionnement est correct.',
    justifications: 'La mesurabilité de l’indicatrice est expliquée.',
    conclusion: 'Martingale arrêtée et égalité des espérances.',
  }),
  variant: {
    statement: t`On ne suppose plus $\tau$ borné, mais fini presque sûrement, avec $|M_{n\wedge\tau}|\le Y$ pour tout $n$, où $Y$ est intégrable. Montrer que $\mathbb E[M_\tau]=\mathbb E[M_0]$.`,
    solution: t`Le processus arrêté est encore une martingale : $\mathbb E[M_{n\wedge\tau}]=\mathbb E[M_0]$. Comme $\tau<\infty$ presque sûrement, $M_{n\wedge\tau}=M_\tau$ dès que $n\ge\tau$, donc $M_{n\wedge\tau}\to M_\tau$ presque sûrement. La domination par $Y$ permet de passer à la limite dans l'espérance.`,
    proof: {
      purpose: 'demonstration',
      goal: 'fin',
      nodes: [
        { id: 'h-mart', kind: 'hypothese', text: t`$(M_{n\wedge\tau})_n$ est une martingale (exercice précédent).` },
        { id: 'h-fini', kind: 'hypothese', text: t`$\tau<\infty$ presque sûrement.` },
        { id: 'h-dom', kind: 'hypothese', text: t`$|M_{n\wedge\tau}|\le Y$ pour tout $n$, avec $Y$ intégrable.` },
        { id: 'const', kind: 'egalite', text: t`$\mathbb E[M_{n\wedge\tau}]=\mathbb E[M_0]$ pour tout $n$.` },
        { id: 'ps', kind: 'consequence', text: t`$M_{n\wedge\tau}\to M_\tau$ presque sûrement.` },
        { id: 'fin', kind: 'conclusion', text: t`$\mathbb E[M_\tau]=\lim_n\mathbb E[M_{n\wedge\tau}]=\mathbb E[M_0]$.` },
        { id: 'x-suffit', kind: 'consequence', distractor: true, after: ['ps'], text: 'La convergence presque sûre suffit pour passer à la limite dans l’espérance.' },
      ],
      justifications: [
        { id: 'j-const', label: 'Une martingale a une espérance constante.' },
        { id: 'j-ps', label: t`Dès que $n\ge\tau$, $n\wedge\tau=\tau$.` },
        { id: 'j-dom', label: 'Convergence dominée.', theorem: 'convergence-dominee' },
      ],
      rules: [
        { from: ['h-mart'], to: 'const', by: 'j-const' },
        { from: ['h-fini'], to: 'ps', by: 'j-ps' },
        { from: ['const', 'ps', 'h-dom'], to: 'fin', by: 'j-dom' },
      ],
      traps: [
        {
          conclusion: 'x-suffit',
          verdict: 'incorrect',
          concept: 'justification-absente',
          message: 'De la probabilité peut partir vers des valeurs de plus en plus grandes : la limite des espérances n’est alors pas l’espérance de la limite.',
          counterexample: t`Premier passage de la marche équilibrée en $1$ : $S_{n\wedge\tau}\to1$ presque sûrement, mais $\mathbb E[S_{n\wedge\tau}]=0$ pour tout $n$.`,
        },
      ],
      removable: [
        {
          hypothesis: 'h-dom',
          label: 'Ne plus dominer le processus arrêté',
          necessary: true,
          explanation: 'On ne peut plus échanger limite et espérance.',
          counterexample: t`Premier passage en $1$ : avant d'y arriver, la marche peut descendre aussi bas que l'on veut, et $\mathbb E[S_\tau]=1\ne0$.`,
        },
      ],
    },
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'arret-martingales.difficile',
  theoremId: 'arret-martingales',
  level: 'difficile',
  title: 'L’inégalité maximale de Doob',
  statement: t`Soit $(M_k)_{0\le k\le n}$ une martingale avec $\mathbb E[M_n^2]<\infty$, et $a>0$. Montrer que $\mathbb P\big(\max_{k\le n}|M_k|\ge a\big)\le\frac{\mathbb E[M_n^2]}{a^2}$ : le maximum sur tout le trajet est contrôlé par la seule valeur finale.`,
  source: complement('Complément : inégalité maximale de Doob'),
  prerequisites: [],
  concepts: ['proba-martingales', 'proba-conditionnement', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-M', kind: 'hypothese', text: t`$(M_k)_{0\le k\le n}$ est une martingale, avec $\mathbb E[M_n^2]<\infty$.` },
      { id: 'def-tau', kind: 'definition', text: t`$\tau$ est le premier $k\le n$ tel que $|M_k|\ge a$, et $\tau=n$ s'il n'y en a pas. On note $A=\{\max_{k\le n}|M_k|\ge a\}$.` },
      { id: 'sous', kind: 'inegalite', text: t`$M_k^2\le\mathbb E[M_n^2\mid\mathcal F_k]$ pour $k\le n$.` },
      { id: 'evt', kind: 'inclusion', text: t`$\{\tau=k\}\in\mathcal F_k$ pour tout $k\le n$.` },
      { id: 'morceau', kind: 'inegalite', text: t`$\mathbb E\big[M_k^2\,\mathbf 1_{\tau=k}\big]\le\mathbb E\big[M_n^2\,\mathbf 1_{\tau=k}\big]$ pour tout $k\le n$.` },
      { id: 'somme', kind: 'inegalite', text: t`$\mathbb E[M_\tau^2]\le\mathbb E[M_n^2]$.` },
      { id: 'seuil', kind: 'inegalite', text: t`$M_\tau^2\ge a^2$ sur l'événement $A$.` },
      { id: 'fin', kind: 'conclusion', text: t`$a^2\,\mathbb P(A)\le\mathbb E[M_\tau^2]\le\mathbb E[M_n^2]$.` },
      { id: 'x-union', kind: 'inegalite', distractor: true, text: t`$\mathbb P(A)\le\sum_k\mathbb P(|M_k|\ge a)\le\frac{\mathbb E[M_n^2]}{a^2}$, par Tchebychev à chaque instant.` },
      { id: 'x-egal', kind: 'egalite', distractor: true, after: ['sous'], text: t`$\mathbb E[M_\tau^2]=\mathbb E[M_n^2]$, par le théorème d'arrêt appliqué à $M^2$.` },
    ],
    justifications: [
      { id: 'j-jensen', label: t`$M_k=\mathbb E[M_n\mid\mathcal F_k]$, et le carré est convexe (Jensen conditionnel).`, theorem: 'esperance-conditionnelle' },
      { id: 'j-evt', label: t`Pour savoir que $\tau=k$, il suffit d'avoir vu $M_0,\dots,M_k$.` },
      { id: 'j-cond', label: t`Multiplier par $\mathbf 1_{\tau=k}$, connue à l'instant $k$, et prendre l'espérance.`, theorem: 'esperance-conditionnelle' },
      { id: 'j-somme', label: t`Sommer sur $k$ : $\tau$ prend exactement une valeur entre $0$ et $n$.` },
      { id: 'j-seuil', label: t`Définition de $\tau$ : sur $A$, on s'arrête en un instant où $|M_\tau|\ge a$.` },
      { id: 'j-fin', label: t`$a^2\mathbf 1_A\le M_\tau^2$, puis espérance.` },
    ],
    rules: [
      { from: ['h-M'], to: 'sous', by: 'j-jensen' },
      { from: ['h-M', 'def-tau'], to: 'evt', by: 'j-evt' },
      { from: ['sous', 'evt'], to: 'morceau', by: 'j-cond' },
      { from: ['morceau', 'def-tau'], to: 'somme', by: 'j-somme' },
      { from: ['def-tau'], to: 'seuil', by: 'j-seuil' },
      { from: ['somme', 'seuil'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-union',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`La somme des probabilités donne $\sum_k\frac{\mathbb E[M_k^2]}{a^2}$, jusqu'à $n+1$ fois trop. Toute la force de l'inégalité est de n'avoir que le dernier terme.`,
      },
      {
        conclusion: 'x-egal',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`$M^2$ n'est pas une martingale : son espérance augmente avec le temps. On n'a qu'une inégalité.`,
        counterexample: t`Marche équilibrée à deux pas, $a=1$ : $\tau=1$, donc $\mathbb E[S_\tau^2]=1$, alors que $\mathbb E[S_2^2]=2$.`,
      },
    ],
    removable: [
      {
        hypothesis: 'h-M',
        label: 'Ne plus supposer que M est une martingale',
        necessary: true,
        explanation: t`La valeur finale ne dit alors plus rien des précédentes.`,
        counterexample: t`$M_0,\dots,M_n$ indépendantes de loi $\mathcal N(0,1)$ et $a=2$ : la borne vaudrait $\frac14$, mais $\mathbb P(\max|M_k|\ge2)\to1$ quand $n\to\infty$.`,
      },
    ],
  },
  solution: t`On arrête la martingale au premier instant $\tau\le n$ où $|M|$ atteint $a$, ou en $n$ sinon. Par l'inégalité de Jensen conditionnelle, $M_k^2=\mathbb E[M_n\mid\mathcal F_k]^2\le\mathbb E[M_n^2\mid\mathcal F_k]$. L'événement $\{\tau=k\}$ est dans $\mathcal F_k$ : en multipliant par son indicatrice et en prenant l'espérance, $\mathbb E[M_k^2\mathbf 1_{\tau=k}]\le\mathbb E[M_n^2\mathbf 1_{\tau=k}]$. La somme sur $k$ donne $\mathbb E[M_\tau^2]\le\mathbb E[M_n^2]$. Enfin $M_\tau^2\ge a^2$ sur $A$, donc $a^2\mathbb P(A)\le\mathbb E[M_\tau^2]\le\mathbb E[M_n^2]$.`,
  steps: ['Arrêter au premier dépassement.', 'Comparer le carré à l’instant k et le carré final.', 'Découper selon la valeur de τ et sommer.', 'Minorer sur l’événement A.'],
  commonErrors: [
    { id: 'e-union', description: 'Additionner les probabilités à chaque instant.', concept: 'proba-martingales' },
    { id: 'e-carre', description: t`Croire que $M^2$ est une martingale.`, concept: 'proba-martingales' },
  ],
  hints: ['À quel instant arrêter pour voir le dépassement ?', t`Compare $M_k^2$ et $\mathbb E[M_n^2\mid\mathcal F_k]$.`, t`Découpe $\mathbb E[M_\tau^2]$ selon les événements $\{\tau=k\}$.`],
  rubric: rubric({
    hypotheses: 'La propriété de martingale et le carré intégrable sont utilisés.',
    methode: 'Temps d’arrêt au premier dépassement.',
    validite: 'Les inégalités vont dans le bon sens.',
    justifications: 'Jensen et la mesurabilité de l’événement sont cités.',
    conclusion: 'Le maximum est contrôlé par la valeur finale.',
  }),
  variant: {
    statement: t`Pour la marche équilibrée, donner une borne de $\mathbb P\big(\max_{k\le100}|S_k|\ge40\big)$.`,
    solution: t`$\mathbb E[S_{100}^2]=100$, donc la probabilité est au plus $\frac{100}{1600}=\frac1{16}$. Additionner les cent bornes de Tchebychev donnerait $\sum_{k\le100}\frac k{1600}=\frac{5050}{1600}>3$, ce qui n'apprend rien.`,
    closedChecks: [{ kind: 'rational', prompt: t`Borne donnée par l'inégalité de Doob`, expected: '1/16' }],
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'arret-martingales',
    spaces: [t`$(\mathcal F_n)_{n\ge0}$ : une filtration ; $(M_n)$ : une martingale pour cette filtration ; $\tau$ : un temps d'arrêt ; $n\wedge\tau=\min(n,\tau)$.`],
    hypotheses: [
      { id: 'mart', text: t`$(M_n)$ est une martingale : $\mathbb E[M_{n+1}\mid\mathcal F_n]=M_n$.` },
      { id: 'tau', text: t`$\tau$ est un temps d'arrêt : $\{\tau\le n\}\in\mathcal F_n$ pour tout $n$.`, whenRemoved: t`« S'arrêter au maximum » demande de connaître la suite : l'espérance obtenue dépasse $\mathbb E[M_0]$.` },
      { id: 'borne', text: t`Pour l'égalité des espérances : $\tau$ est borné, ou bien $\tau<\infty$ presque sûrement et $|M_{n\wedge\tau}|\le Y$ avec $Y$ intégrable.`, whenRemoved: t`Premier passage de la marche équilibrée en $1$ : $\mathbb E[S_\tau]=1$ et $\mathbb E[S_0]=0$.` },
    ],
    statement: t`Le processus arrêté $(M_{n\wedge\tau})_n$ est encore une martingale. Si $\tau$ est borné, ou si le processus arrêté est dominé par une variable intégrable, alors $\mathbb E[M_\tau]=\mathbb E[M_0]$.`,
    conclusions: { autre: t`Si $\mathbb E[M_n^2]<\infty$ : $\mathbb P(\max_{k\le n}|M_k|\ge a)\le\mathbb E[M_n^2]/a^2$ (inégalité maximale de Doob).` },
    sourceProof: 'complete',
    proofOutline: ['Le processus arrêté n’avance que si τ > n, ce que l’on sait à l’instant n.', 'Son accroissement a une moyenne conditionnelle nulle.', 'Prendre n = N, ou passer à la limite par domination.'],
    warnings: ['Un temps d’arrêt ne regarde jamais l’avenir.', t`« $\tau$ fini presque sûrement » ne suffit pas.`],
    usefulFor: 'Probabilités de sortie, durées moyennes, contrôle du maximum d’un processus : aucune stratégie d’arrêt honnête ne bat un jeu équitable.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-arret-premier-passage',
      theoremId: 'arret-martingales',
      title: 'S’arrêter dès qu’on gagne',
      claim: t`Si $\tau$ est un temps d'arrêt fini presque sûrement, alors $\mathbb E[M_\tau]=\mathbb E[M_0]$.`,
      correctStatement: t`Il faut en plus que $\tau$ soit borné, ou que le processus arrêté soit dominé par une variable intégrable.`,
      task: t`$S$ est la marche équilibrée issue de $0$, et $\tau$ le premier instant où $S$ vaut $1$. On admet que $\tau<\infty$ presque sûrement. Calculer $\mathbb E[S_\tau]-\mathbb E[S_0]$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\mathbb E[S_\tau]-\mathbb E[S_0]$`, expected: '1' },
      explanation: t`Par définition de $\tau$, $S_\tau=1$ : l'écart vaut $1$. Pour tout $n$ on a pourtant $\mathbb E[S_{n\wedge\tau}]=0$ : les trajets qui n'ont pas encore atteint $1$ sont rares, mais très bas.`,
      concept: 'proba-martingales',
      source: complement('Complément : théorème d’arrêt'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
