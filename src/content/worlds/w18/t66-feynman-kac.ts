/**
 * Résultat 66 — Formule de Feynman–Kac (complément rédigé pour ProofLab).
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'feynman-kac.facile',
  theoremId: 'feynman-kac',
  level: 'facile',
  title: 'Une solution lue comme une moyenne',
  statement: t`Soit $u$ la solution à croissance polynomiale de $\partial_tu+\frac12\partial_{xx}u=0$ sur $[0,3[\times\mathbb R$, avec la donnée finale $u(3,x)=x^2$. Calculer $u(t,x)$, puis $u(1,2)$.`,
  source: complement('Complément : formule de Feynman–Kac'),
  prerequisites: [],
  concepts: ['proba-ito', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-u', kind: 'hypothese', text: t`$\partial_tu+\frac12\partial_{xx}u=0$ sur $[0,3[\times\mathbb R$, $u(3,x)=x^2$, et $u$ est à croissance polynomiale ainsi que ses dérivées.` },
      { id: 'def-X', kind: 'definition', text: t`$X_s=x+B_s-B_t$ pour $s\ge t$ : on part de $x$ à l'instant $t$.` },
      { id: 'fk', kind: 'application-theoreme', text: t`$u(t,x)=\mathbb E\big[(x+B_3-B_t)^2\big]$.` },
      { id: 'dev', kind: 'egalite', text: t`$u(t,x)=x^2+(3-t)$.` },
      { id: 'verif', kind: 'egalite', text: t`$\partial_tu=-1$ et $\frac12\partial_{xx}u=1$ : l'équation est bien vérifiée.` },
      {
        id: 'val',
        kind: 'egalite',
        text: t`$u(1,2)=6$.`,
        masked: t`$u(1,2)$ : à calculer.`,
        check: { kind: 'rational', prompt: t`$u(1,2)$`, expected: '6' },
      },
      { id: 'fin', kind: 'conclusion', text: t`$u(t,x)=x^2+3-t$, et $u(1,2)=6$.` },
      { id: 'x-fige', kind: 'egalite', distractor: true, after: ['def-X'], text: t`$u(t,x)=x^2$, car $B_3-B_t$ est centré.` },
      { id: 'x-debut', kind: 'consequence', distractor: true, after: ['def-X'], text: t`$u(t,x)=x^2+t$ : on part de la donnée et on avance en temps.` },
    ],
    justifications: [
      { id: 'j-fk', label: 'Formule de Feynman–Kac.', theorem: 'feynman-kac' },
      { id: 'j-dev', label: t`$B_3-B_t$ est centré, de variance $3-t$.` },
      { id: 'j-verif', label: 'Dériver l’expression trouvée.' },
      { id: 'j-val', label: t`Remplacer $t=1$ et $x=2$.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-u', 'def-X'], to: 'fk', by: 'j-fk' },
      { from: ['fk'], to: 'dev', by: 'j-dev' },
      { from: ['dev'], to: 'verif', by: 'j-verif' },
      { from: ['dev'], to: 'val', by: 'j-val' },
      { from: ['dev', 'verif', 'val'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-fige',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`La moyenne d'un carré n'est pas le carré de la moyenne : il faut ajouter la variance $3-t$.`,
      },
      {
        conclusion: 'x-debut',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`La donnée est finale : on attend encore pendant $3-t$, pas pendant $t$. D'ailleurs $x^2+t$ ne vérifie pas l'équation, car $\partial_tu+\frac12\partial_{xx}u=2$.`,
      },
    ],
    removable: [],
  },
  solution: t`La formule donne $u(t,x)=\mathbb E[(x+B_3-B_t)^2]=x^2+2x\cdot0+(3-t)$. On vérifie : $\partial_tu=-1$, $\frac12\partial_{xx}u=1$, et $u(3,x)=x^2$. Donc $u(1,2)=4+2=6$.`,
  steps: ['Écrire la solution comme une espérance.', 'Développer le carré.', 'Vérifier l’équation et la donnée finale.'],
  commonErrors: [
    { id: 'e-variance', description: 'Oublier la variance de l’accroissement.', concept: 'calcul-exact' },
    { id: 'e-sens', description: 'Prendre la donnée finale pour une donnée initiale.', concept: 'proba-ito' },
  ],
  hints: [t`Pars de $x$ à l'instant $t$ : où est-on à l'instant $3$ ?`, t`Développe $(x+G)^2$ avec $G\sim\mathcal N(0,3-t)$.`, t`Vérifie que $\partial_tu+\frac12\partial_{xx}u=0$.`],
  rubric: rubric({
    hypotheses: 'La donnée est finale et la croissance est contrôlée.',
    methode: 'Représentation par une espérance.',
    validite: 'La formule et la valeur sont exactes.',
    justifications: 'Le théorème est cité et l’équation vérifiée.',
    conclusion: 'La solution est donnée explicitement.',
  }),
  variant: {
    statement: t`Même question avec la donnée finale $u(3,x)=x^3$.`,
    solution: t`$u(t,x)=\mathbb E[(x+G)^3]=x^3+3x(3-t)$, donc $u(1,2)=8+12=20$. Vérification : $\partial_tu=-3x$ et $\frac12\partial_{xx}u=3x$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$\partial_tu+\frac12\partial_{xx}u=0$ sur $[0,3[\times\mathbb R$, $u(3,x)=x^3$, à croissance polynomiale.` },
        { id: 'fk', kind: 'application-theoreme', text: t`$u(t,x)=\mathbb E[(x+G)^3]$ avec $G\sim\mathcal N(0,3-t)$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$u(t,x)=x^3+3x(3-t)$, donc $u(1,2)=20$.`,
          masked: t`$u(1,2)$ : à calculer.`,
          check: { kind: 'rational', prompt: t`$u(1,2)$`, expected: '20' },
        },
        { id: 'x-impair', kind: 'egalite', distractor: true, after: ['fk'], text: t`$u(t,x)=x^3$, car les moments impairs de $G$ sont nuls.` },
      ],
      justifications: [
        { id: 'j-fk', label: 'Formule de Feynman–Kac.', theorem: 'feynman-kac' },
        { id: 'j-dev', label: t`$\mathbb E[(x+G)^3]=x^3+3x\,\mathbb E[G^2]$.` },
      ],
      rules: [
        { from: ['h'], to: 'fk', by: 'j-fk' },
        { from: ['fk'], to: 'fin', by: 'j-dev' },
      ],
      traps: [
        {
          conclusion: 'x-impair',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`Les moments d'ordre $1$ et $3$ sont nuls, mais il reste $3x\,\mathbb E[G^2]=3x(3-t)$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'feynman-kac.intermediaire',
  theoremId: 'feynman-kac',
  level: 'intermediaire',
  title: 'Suivre la solution le long d’une trajectoire',
  statement: t`Soit $u$ de classe $C^{1,2}$ solution de $\partial_tu+b\,\partial_xu+\frac12\sigma^2\partial_{xx}u-ru=0$ avec $u(T,\cdot)=g$, et $X$ la solution de $dX_s=b\,ds+\sigma\,dB_s$ issue de $x$ à l'instant $t$. Démontrer que $u(t,x)=\mathbb E\big[e^{-\int_t^Tr\,ds}\,g(X_T)\big]$.`,
  source: complement('Complément : formule de Feynman–Kac'),
  prerequisites: [],
  concepts: ['proba-ito', 'proba-martingales', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-u', kind: 'hypothese', text: t`$u$ est de classe $C^{1,2}$ et $\partial_tu+b\,\partial_xu+\frac12\sigma^2\partial_{xx}u-ru=0$ sur $[0,T[\times\mathbb R$.` },
      { id: 'h-g', kind: 'hypothese', text: t`$u$ est continue jusqu'en $T$, et $u(T,\cdot)=g$.` },
      { id: 'h-X', kind: 'hypothese', text: t`$dX_s=b(s,X_s)\,ds+\sigma(s,X_s)\,dB_s$ pour $s\ge t$, et $X_t=x$.` },
      { id: 'def-M', kind: 'definition', text: t`$D_s=e^{-\int_t^sr(v,X_v)\,dv}$ et $M_s=D_s\,u(s,X_s)$.` },
      { id: 'h-int', kind: 'hypothese', text: t`$\mathbb E\int_t^T\big(D_s\,\sigma\,\partial_xu(s,X_s)\big)^2\,ds<\infty$.` },
      { id: 'ito', kind: 'egalite', text: t`$dM_s=D_s\big(\partial_tu+b\,\partial_xu+\frac12\sigma^2\partial_{xx}u-ru\big)(s,X_s)\,ds+D_s\,\sigma\,\partial_xu(s,X_s)\,dB_s$.` },
      { id: 'edp', kind: 'egalite', text: t`$dM_s=D_s\,\sigma\,\partial_xu(s,X_s)\,dB_s$ : le terme en $ds$ est nul.` },
      { id: 'mart', kind: 'consequence', text: t`$M$ est une martingale sur $[t,T]$, donc $\mathbb E[M_T]=\mathbb E[M_t]$.` },
      { id: 'bouts', kind: 'egalite', text: t`$M_t=u(t,x)$ et $M_T=D_T\,g(X_T)$.` },
      { id: 'fin', kind: 'conclusion', text: t`$u(t,x)=\mathbb E\big[e^{-\int_t^Tr\,ds}\,g(X_T)\big]$.` },
      { id: 'x-sans', kind: 'consequence', distractor: true, after: ['edp'], text: t`$dM=(\dots)\,dB$ suffit : $M$ est une martingale, sans autre condition.` },
      { id: 'x-signe', kind: 'consequence', distractor: true, after: ['h-X'], text: t`Pour absorber le terme $-ru$, il faut multiplier $u(s,X_s)$ par $e^{+\int_t^sr\,dv}$.` },
    ],
    justifications: [
      { id: 'j-ito', label: t`Formule d'Itô pour $u(s,X_s)$, puis produit avec $D_s$, où $dD_s=-rD_s\,ds$.`, theorem: 'formule-ito' },
      { id: 'j-edp', label: 'La parenthèse est exactement le membre de gauche de l’équation.' },
      { id: 'j-mart', label: t`L'intégrand est adapté et de carré intégrable.`, theorem: 'isometrie-ito' },
      { id: 'j-bouts', label: t`$D_t=1$, $X_t=x$, et la donnée finale.` },
      { id: 'j-fin', label: t`$M_t$ est déterministe : $u(t,x)=\mathbb E[M_t]=\mathbb E[M_T]$.` },
      { id: 'j-thm', label: 'Formule de Feynman–Kac.', theorem: 'feynman-kac' },
    ],
    rules: [
      { from: ['h-X', 'def-M', 'h-u'], to: 'ito', by: 'j-ito' },
      { from: ['ito', 'h-u'], to: 'edp', by: 'j-edp' },
      { from: ['edp', 'h-int'], to: 'mart', by: 'j-mart' },
      { from: ['def-M', 'h-X', 'h-g'], to: 'bouts', by: 'j-bouts' },
      { from: ['mart', 'bouts'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-sans',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`Il faut contrôler l'intégrand. Sans condition de croissance, l'équation a même plusieurs solutions pour une même donnée finale.`,
        counterexample: t`L'exemple de Tychonoff : une solution non nulle de $\partial_tu+\frac12\partial_{xx}u=0$ avec $u(T,\cdot)=0$. La formule donnerait $u=0$.`,
      },
      {
        conclusion: 'x-signe',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$D$ doit vérifier $dD=-rD\,ds$, pour que le terme $-rDu$ apparaisse et complète l'équation : c'est $e^{-\int r}$.`,
        counterexample: t`$g=1$, $b=\sigma=0$ et $r$ constant : $\partial_tu=ru$ et $u(T)=1$ donnent $u(t)=e^{-r(T-t)}$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-int',
        label: 'Ne plus contrôler la croissance de u',
        necessary: true,
        explanation: t`$M$ peut ne pas être une martingale, et la solution n'est plus unique.`,
        counterexample: t`Solution de Tychonoff : $u\not\equiv0$, $u(T,\cdot)=0$ et $\partial_tu+\frac12\partial_{xx}u=0$. Elle croît trop vite quand $|x|\to\infty$.`,
      },
      {
        hypothesis: 'h-u',
        label: 'Ne plus supposer que u vérifie l’équation',
        necessary: true,
        explanation: t`Le terme en $ds$ ne s'annule plus : $M$ a une dérive.`,
        counterexample: t`$u(t,x)=x^2$, $b=r=0$, $\sigma=1$ : $u(T,\cdot)=g$ avec $g(x)=x^2$, mais $\mathbb E[g(X_T)]=x^2+(T-t)\ne u(t,x)$.`,
      },
    ],
  },
  solution: t`On suit $u$ le long de $X$, en actualisant : $M_s=D_su(s,X_s)$ avec $dD_s=-r D_s\,ds$. La formule d'Itô donne $$dM_s=D_s\big(\partial_tu+b\,\partial_xu+\tfrac12\sigma^2\partial_{xx}u-ru\big)\,ds+D_s\,\sigma\,\partial_xu\,dB_s.$$ La parenthèse est nulle par l'équation. L'intégrand restant est de carré intégrable : $M$ est une martingale. Donc $u(t,x)=M_t=\mathbb E[M_T]=\mathbb E[D_Tu(T,X_T)]=\mathbb E[D_Tg(X_T)]$.`,
  steps: ['Construire le processus M.', 'Appliquer la formule d’Itô.', 'Faire disparaître le terme en ds grâce à l’équation.', 'Comparer les espérances aux deux bouts.'],
  commonErrors: [
    { id: 'e-martingale', description: 'Conclure sans vérifier l’intégrabilité.', concept: 'hypotheses-theoreme' },
    { id: 'e-signe', description: 'Se tromper de signe dans le facteur d’actualisation.', concept: 'calcul-exact' },
  ],
  hints: [t`Que vaut $u(s,X_s)$ aux instants $t$ et $T$ ?`, t`Calcule $d\big(D_su(s,X_s)\big)$ et regarde le terme en $ds$.`, 'Une martingale a la même espérance aux deux bouts.'],
  rubric: rubric({
    hypotheses: 'Équation, donnée finale et intégrabilité sont utilisées.',
    methode: 'Formule d’Itô le long de la trajectoire.',
    validite: 'Le terme en ds est exactement l’équation.',
    justifications: 'La propriété de martingale est justifiée.',
    conclusion: 'La solution est une espérance de la donnée finale.',
  }),
  variant: {
    statement: t`Soit $\tau$ le temps de sortie de $]-a,b[$ par un mouvement brownien issu de $x$. En appliquant la formule d'Itô à $u(y)=(y+a)(b-y)$, montrer que $\mathbb E[\tau]=(x+a)(b-x)$. Que vaut $\mathbb E[\tau]$ pour $a=3$, $b=7$ et $x=0$ ?`,
    solution: t`$\frac12u''=-1$, donc $u(X_{s\wedge\tau})+s\wedge\tau$ est une martingale (son intégrand est borné) : $\mathbb E[u(X_{s\wedge\tau})]+\mathbb E[s\wedge\tau]=u(x)$. Quand $s\to\infty$, $u(X_{s\wedge\tau})\to0$ car $u$ s'annule aux bords, d'où $\mathbb E[\tau]=u(x)$. Pour $a=3$, $b=7$, $x=0$ : $21$, comme pour la marche équilibrée.`,
    closedChecks: [{ kind: 'rational', prompt: t`$\mathbb E[\tau]$ pour $a=3$, $b=7$, $x=0$`, expected: '21' }],
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'feynman-kac.difficile',
  theoremId: 'feynman-kac',
  level: 'difficile',
  title: 'La moyenne d’une exponentielle d’intégrale',
  statement: t`Soit $dX_s=a\,ds+\sigma\,dB_s$ avec $X_t=x$, et $u(t,x)=\mathbb E\big[e^{-\int_t^TX_s\,ds}\big]$. Trouver $u$ sous la forme $\exp\big(A(\tau)-C(\tau)\,x\big)$ avec $\tau=T-t$. Donner $C(2)$ et $A(2)$ pour $a=\frac12$ et $\sigma=1$.`,
  source: complement('Complément : équations affines'),
  prerequisites: [],
  concepts: ['proba-ito', 'calcul-exact', 'justification-absente'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`$dX_s=a\,ds+\sigma\,dB_s$, $X_t=x$, et $u(t,x)=\mathbb E\big[e^{-\int_t^TX_s\,ds}\big]$.` },
      { id: 'edp', kind: 'application-theoreme', text: t`Il suffit de résoudre $\partial_tu+a\,\partial_xu+\frac12\sigma^2\partial_{xx}u-xu=0$ avec $u(T,x)=1$.` },
      { id: 'forme', kind: 'definition', text: t`On cherche $u=\exp\big(A(\tau)-C(\tau)x\big)$, avec $\tau=T-t$ et $A(0)=C(0)=0$.` },
      { id: 'edo', kind: 'egalite', text: t`$C'=1$ et $A'=-aC+\frac12\sigma^2C^2$.` },
      { id: 'sol', kind: 'egalite', text: t`$C(\tau)=\tau$ et $A(\tau)=-\frac{a\tau^2}2+\frac{\sigma^2\tau^3}6$.` },
      {
        id: 'valeurs',
        kind: 'egalite',
        text: t`Pour $a=\frac12$ et $\sigma=1$ : $C(2)=2$ et $A(2)=\frac13$.`,
        masked: t`Pour $a=\frac12$ et $\sigma=1$ : $C(2)$ et $A(2)$ sont à calculer.`,
        check: { kind: 'rational-vector', prompt: t`$C(2)$, puis $A(2)$`, expected: ['2', '1/3'], labels: ['C(2)', 'A(2)'] },
      },
      { id: 'direct', kind: 'egalite', text: t`Vérification : $\int_t^TX_s\,ds$ est gaussienne, de moyenne $x\tau+\frac{a\tau^2}2$ et de variance $\frac{\sigma^2\tau^3}3$.` },
      { id: 'fin', kind: 'conclusion', text: t`$u(t,x)=\exp\big(-x\tau-\frac{a\tau^2}2+\frac{\sigma^2\tau^3}6\big)$ : la moyenne d'une exponentielle dépasse l'exponentielle de la moyenne.` },
      { id: 'x-moyenne', kind: 'egalite', distractor: true, after: ['edp'], text: t`$u(t,x)=\exp\big(-\mathbb E\int_t^TX_s\,ds\big)=e^{-x\tau-a\tau^2/2}$.` },
      { id: 'x-signe', kind: 'egalite', distractor: true, after: ['forme'], text: t`$C'=1$ et $A'=aC+\frac12\sigma^2C^2$.` },
    ],
    justifications: [
      { id: 'j-fk', label: t`Formule de Feynman–Kac avec $r(s,X_s)=X_s$ et $g=1$.`, theorem: 'feynman-kac' },
      { id: 'j-edo', label: t`$\partial_xu=-Cu$, $\partial_{xx}u=C^2u$, $\partial_tu=(-A'+C'x)u$ : annuler le coefficient de $x$, puis le terme constant.` },
      { id: 'j-sol', label: 'Intégrer deux fois, avec des valeurs nulles en 0.' },
      { id: 'j-val', label: t`$C(2)=2$ et $A(2)=-1+\frac43$.` },
      { id: 'j-direct', label: t`$\int_t^TX_s\,ds=x\tau+\frac{a\tau^2}2+\sigma\int_t^T(T-s)\,dB_s$, puis isométrie.`, theorem: 'isometrie-ito' },
      { id: 'j-syn', label: t`$\mathbb E[e^{-G}]=e^{-m+v/2}$ pour $G\sim\mathcal N(m,v)$ : les deux calculs coïncident.` },
    ],
    rules: [
      { from: ['h-X'], to: 'edp', by: 'j-fk' },
      { from: ['edp', 'forme'], to: 'edo', by: 'j-edo' },
      { from: ['edo', 'forme'], to: 'sol', by: 'j-sol' },
      { from: ['sol'], to: 'valeurs', by: 'j-val' },
      { from: ['h-X'], to: 'direct', by: 'j-direct' },
      { from: ['sol', 'valeurs', 'direct'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-moyenne',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`L'exponentielle est convexe : $\mathbb E[e^{-G}]>e^{-\mathbb E[G]}$ dès que $G$ n'est pas constante. Il manque $\frac{\sigma^2\tau^3}6$.`,
      },
      {
        conclusion: 'x-signe',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$\partial_xu=-Cu$ : le terme $a\,\partial_xu$ donne $-aC$. Si $a>0$, $X$ monte et $u$ diminue.`,
      },
    ],
    removable: [],
  },
  solution: t`Feynman–Kac ramène le calcul à $\partial_tu+a\partial_xu+\frac12\sigma^2\partial_{xx}u-xu=0$ avec $u(T,\cdot)=1$. En remplaçant $u=e^{A(\tau)-C(\tau)x}$ et en divisant par $u$ : $-A'+C'x-aC+\frac12\sigma^2C^2-x=0$ pour tout $x$. Donc $C'=1$ et $A'=-aC+\frac12\sigma^2C^2$, d'où $C=\tau$ et $A=-\frac{a\tau^2}2+\frac{\sigma^2\tau^3}6$. Pour $a=\frac12$, $\sigma=1$, $\tau=2$ : $C=2$, $A=-1+\frac43=\frac13$.

Vérification directe : $\int_t^TX_s\,ds=x\tau+\frac{a\tau^2}2+\sigma\int_t^T(T-s)\,dB_s$ est gaussienne de variance $\sigma^2\int_0^\tau v^2\,dv=\frac{\sigma^2\tau^3}3$, et $\mathbb E[e^{-G}]=e^{-m+v/2}$ redonne la même formule.`,
  steps: ['Écrire l’équation vérifiée par u.', 'Injecter la forme exponentielle affine.', 'Résoudre deux équations différentielles ordinaires.', 'Vérifier par un calcul gaussien direct.'],
  commonErrors: [
    { id: 'e-convexite', description: 'Échanger exponentielle et espérance.', concept: 'proba-ito' },
    { id: 'e-signe', description: t`Se tromper de signe en passant de $t$ à $\tau=T-t$.`, concept: 'calcul-exact' },
  ],
  hints: [t`Quel est le rôle de $r$ dans la formule ? Ici, $r(s,X_s)=X_s$.`, t`Remplace $u$ par $e^{A-Cx}$ et divise par $u$.`, t`L'égalité doit valoir pour tout $x$ : sépare le coefficient de $x$ et le reste.`],
  rubric: rubric({
    hypotheses: 'La loi gaussienne de l’intégrale assure l’intégrabilité.',
    methode: 'Équation, forme affine, identification.',
    validite: 'Les deux équations et leurs solutions sont exactes.',
    justifications: 'Le théorème est cité et le résultat vérifié par un autre calcul.',
    conclusion: 'La formule fermée est donnée.',
  }),
  variant: {
    statement: t`Même question pour $dX_s=\kappa(m-X_s)\,ds+\sigma\,dB_s$, avec $\kappa>0$ (retour vers la moyenne $m$).`,
    solution: t`L'équation devient $\partial_tu+\kappa(m-x)\partial_xu+\frac12\sigma^2\partial_{xx}u-xu=0$. La même forme donne $C'=1-\kappa C$ et $A'=-\kappa mC+\frac12\sigma^2C^2$, donc $C(\tau)=\frac{1-e^{-\kappa\tau}}\kappa$ et $A(\tau)=\int_0^\tau\big(-\kappa mC+\frac12\sigma^2C^2\big)\,dv$. Quand $\kappa\to0$ avec $\kappa m=a$ fixé, on retrouve $C=\tau$. C'est le modèle de Vasicek pour les taux d'intérêt : $u$ est le prix d'une obligation sans coupon.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'feynman-kac',
    spaces: [t`$dX_s=b(s,X_s)\,ds+\sigma(s,X_s)\,dB_s$ pour $s\ge t$, avec $X_t=x$ ; $r$ : une fonction minorée ; $g$ : la donnée finale à l'instant $T$.`],
    hypotheses: [
      { id: 'eds', text: t`$b$ et $\sigma$ sont lipschitziennes en $x$ : l'équation stochastique a une unique solution.` },
      { id: 'edp', text: t`$u$ est de classe $C^{1,2}$ sur $[0,T[\times\mathbb R$, continue jusqu'en $T$, et $\partial_tu+b\,\partial_xu+\frac12\sigma^2\partial_{xx}u-ru=0$, avec $u(T,\cdot)=g$.` },
      { id: 'croissance', text: t`$\mathbb E\int_t^T(\sigma\,\partial_xu(s,X_s))^2\,ds<\infty$ (par exemple, $\partial_xu$ à croissance polynomiale).`, whenRemoved: t`Tychonoff : il existe $u\not\equiv0$ solution avec $u(T,\cdot)=0$.` },
    ],
    statement: t`$$u(t,x)=\mathbb E\Big[e^{-\int_t^Tr(s,X_s)\,ds}\,g(X_T)\Big].$$ La solution de l'équation aux dérivées partielles en $(t,x)$ est la moyenne de la donnée finale, prise sur toutes les trajectoires issues de $x$ à l'instant $t$.`,
    conclusions: { unicite: 'Dans la classe des solutions à croissance contrôlée, la solution est unique : la formule la détermine.' },
    sourceProof: 'complete',
    proofOutline: ['Suivre la solution le long de X, avec le facteur exponentiel.', 'Par Itô, le terme en ds est l’équation : il est nul.', 'Le processus est une martingale : ses espérances aux deux bouts sont égales.'],
    warnings: [t`La donnée est finale. Pour une donnée initiale, on renverse le temps.`, 'Sans contrôle de la croissance, ni la formule ni l’unicité ne tiennent.'],
    usefulFor: 'Calculer une solution par simulation, démontrer l’unicité et le principe du maximum, valoriser un paiement futur en finance.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-fk-convexite',
      theoremId: 'feynman-kac',
      title: 'Exponentielle de la moyenne, moyenne de l’exponentielle',
      claim: t`$\mathbb E\big[e^{-\int_t^TX_s\,ds}\big]=e^{-\mathbb E\int_t^TX_s\,ds}$.`,
      correctStatement: t`Pour une intégrale gaussienne de moyenne $m$ et de variance $v$, l'espérance vaut $e^{-m+v/2}$.`,
      task: t`On suppose que $\int_t^TX_s\,ds$ suit la loi $\mathcal N(3,2)$. Calculer $\ln\mathbb E\big[e^{-\int_t^TX_s\,ds}\big]$.`,
      check: { kind: 'rational', prompt: t`Valeur du logarithme`, expected: '-2' },
      explanation: t`$-3+\frac22=-2$, et non $-3$. La convexité de l'exponentielle fait toujours pencher du même côté.`,
      concept: 'proba-ito',
      source: complement('Complément : inégalité de Jensen'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
