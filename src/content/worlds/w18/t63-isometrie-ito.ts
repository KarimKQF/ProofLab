/**
 * Résultat 63 — Isométrie d'Itô et construction de l'intégrale stochastique
 * (complément rédigé pour ProofLab).
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'isometrie-ito.facile',
  theoremId: 'isometrie-ito',
  level: 'facile',
  title: 'Deux variances sans calculer l’intégrale',
  statement: t`Soit $I=\int_0^2s\,dB_s$ et $J=\int_0^2B_s\,dB_s$. Calculer $\mathbb E[I^2]$, $\mathbb E[J^2]$ et $\mathbb E[IJ]$.`,
  source: complement('Complément : isométrie d’Itô'),
  prerequisites: [],
  concepts: ['proba-ito', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-B', kind: 'hypothese', text: t`$B$ est un mouvement brownien ; $I=\int_0^2s\,dB_s$ et $J=\int_0^2B_s\,dB_s$.` },
      { id: 'adapte', kind: 'consequence', text: t`Les deux intégrands, $s$ et $B_s$, sont adaptés et de carré intégrable sur $[0,2]\times\Omega$.` },
      { id: 'iso', kind: 'application-theoreme', text: t`$\mathbb E[I^2]=\int_0^2s^2\,ds$, $\mathbb E[J^2]=\int_0^2\mathbb E[B_s^2]\,ds$ et $\mathbb E[IJ]=\int_0^2s\,\mathbb E[B_s]\,ds$.` },
      {
        id: 'valeurs',
        kind: 'egalite',
        text: t`$\mathbb E[I^2]=\frac83$, $\mathbb E[J^2]=2$ et $\mathbb E[IJ]=0$.`,
        masked: t`$\mathbb E[I^2]$, $\mathbb E[J^2]$ et $\mathbb E[IJ]$ : à calculer.`,
        check: { kind: 'rational-vector', prompt: t`$\mathbb E[I^2]$, puis $\mathbb E[J^2]$, puis $\mathbb E[IJ]$`, expected: ['8/3', '2', '0'], labels: ['E[I²]', 'E[J²]', 'E[IJ]'] },
      },
      { id: 'fin', kind: 'conclusion', text: t`$I$ et $J$ sont centrées, de variances $\frac83$ et $2$, et orthogonales dans $L^2$.` },
      { id: 'x-carre', kind: 'egalite', distractor: true, after: ['adapte'], text: t`$\mathbb E[I^2]=\big(\int_0^2s\,ds\big)^2=4$.` },
      { id: 'x-gauss', kind: 'consequence', distractor: true, after: ['adapte'], text: t`$J$ est une variable gaussienne, comme $I$.` },
    ],
    justifications: [
      { id: 'j-adapte', label: t`$s$ est déterministe, et $B_s$ est connu à l'instant $s$.` },
      { id: 'j-iso', label: t`Isométrie d'Itô, et sa version polarisée : $\mathbb E\big[\int H\,dB\int K\,dB\big]=\mathbb E\int HK\,ds$.`, theorem: 'isometrie-ito' },
      { id: 'j-val', label: t`$\mathbb E[B_s]=0$ et $\mathbb E[B_s^2]=s$.` },
      { id: 'j-syn', label: 'Une intégrale d’Itô est centrée.', theorem: 'isometrie-ito' },
    ],
    rules: [
      { from: ['h-B'], to: 'adapte', by: 'j-adapte' },
      { from: ['h-B', 'adapte'], to: 'iso', by: 'j-iso' },
      { from: ['iso', 'h-B'], to: 'valeurs', by: 'j-val' },
      { from: ['valeurs', 'adapte'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-carre',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`On intègre le carré, on ne met pas l'intégrale au carré : les contributions d'instants différents sont orthogonales, elles ne s'ajoutent pas de façon cohérente.`,
      },
      {
        conclusion: 'x-gauss',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`L'intégrale est gaussienne quand l'intégrand est déterministe. Ici il est aléatoire.`,
        counterexample: t`$J=\frac12(B_2^2-2)\ge-1$ : une variable gaussienne non constante n'est pas minorée.`,
      },
    ],
    removable: [],
  },
  solution: t`Les intégrands sont adaptés et de carré intégrable. L'isométrie donne $\mathbb E[I^2]=\int_0^2s^2\,ds=\frac83$, $\mathbb E[J^2]=\int_0^2s\,ds=2$ et $\mathbb E[IJ]=\int_0^2s\,\mathbb E[B_s]\,ds=0$. Les deux intégrales sont centrées, donc ce sont leurs variances et leur covariance.`,
  steps: ['Vérifier que les intégrands sont adaptés.', 'Appliquer l’isométrie.', 'Calculer trois intégrales ordinaires.'],
  commonErrors: [
    { id: 'e-carre', description: 'Mettre l’intégrale au carré au lieu d’intégrer le carré.', concept: 'proba-ito' },
    { id: 'e-gauss', description: 'Croire que toute intégrale d’Itô est gaussienne.', concept: 'proba-ito' },
  ],
  hints: [t`Remplace $\mathbb E\big[(\int H\,dB)^2\big]$ par une intégrale en temps.`, t`$\mathbb E[B_s^2]=s$.`, t`Pour le produit, prends $H_s=s$ et $K_s=B_s$.`],
  rubric: rubric({
    hypotheses: 'Adaptation et carré intégrable sont vérifiés.',
    methode: 'Isométrie et polarisation.',
    validite: 'Les trois valeurs sont exactes.',
    justifications: 'Le théorème est cité.',
    conclusion: 'Variances et orthogonalité sont interprétées.',
  }),
  variant: {
    statement: t`Mêmes questions pour les variances de $\int_0^1(1-s)\,dB_s$ et de $\int_0^1B_s^2\,dB_s$.`,
    solution: t`$\int_0^1(1-s)^2\,ds=\frac13$ et $\int_0^1\mathbb E[B_s^4]\,ds=\int_0^13s^2\,ds=1$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$I=\int_0^1(1-s)\,dB_s$ et $J=\int_0^1B_s^2\,dB_s$.` },
        { id: 'iso', kind: 'application-theoreme', text: t`$\operatorname{Var}(I)=\int_0^1(1-s)^2\,ds$ et $\operatorname{Var}(J)=\int_0^1\mathbb E[B_s^4]\,ds$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\operatorname{Var}(I)=\frac13$ et $\operatorname{Var}(J)=1$.`,
          masked: t`$\operatorname{Var}(I)$ et $\operatorname{Var}(J)$ : à calculer.`,
          check: { kind: 'rational-vector', prompt: t`$\operatorname{Var}(I)$, puis $\operatorname{Var}(J)$`, expected: ['1/3', '1'], labels: ['Var(I)', 'Var(J)'] },
        },
        { id: 'x-quatre', kind: 'egalite', distractor: true, after: ['iso'], text: t`$\mathbb E[B_s^4]=(\mathbb E[B_s^2])^2=s^2$.` },
      ],
      justifications: [
        { id: 'j-iso', label: 'Isométrie d’Itô ; les intégrales sont centrées.', theorem: 'isometrie-ito' },
        { id: 'j-val', label: t`$\mathbb E[B_s^4]=3s^2$.` },
      ],
      rules: [
        { from: ['h'], to: 'iso', by: 'j-iso' },
        { from: ['iso'], to: 'fin', by: 'j-val' },
      ],
      traps: [
        {
          conclusion: 'x-quatre',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`Pour $G\sim\mathcal N(0,s)$, $\mathbb E[G^4]=3s^2$ : l'espérance d'un carré dépasse le carré de l'espérance.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'isometrie-ito.intermediaire',
  theoremId: 'isometrie-ito',
  level: 'intermediaire',
  title: 'L’isométrie sur les processus en escalier',
  statement: t`Soit $H_s=\sum_{i=0}^{n-1}H_i\,\mathbf 1_{]t_i,t_{i+1}]}(s)$, où chaque $H_i$ est bornée et connue à l'instant $t_i$. On pose $\Delta_i=B_{t_{i+1}}-B_{t_i}$ et $I(H)=\sum_iH_i\Delta_i$. Montrer que $\mathbb E[I(H)^2]=\mathbb E\int_0^TH_s^2\,ds$.`,
  source: complement('Complément : isométrie d’Itô'),
  prerequisites: [],
  concepts: ['proba-ito', 'proba-conditionnement', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-H', kind: 'hypothese', text: t`Chaque $H_i$ est bornée et $\mathcal F_{t_i}$-mesurable : elle est choisie avant de voir $\Delta_i$.` },
      { id: 'h-B', kind: 'hypothese', text: t`$\Delta_i$ est $\mathcal F_{t_{i+1}}$-mesurable, indépendant de $\mathcal F_{t_i}$, centré, de variance $t_{i+1}-t_i$.` },
      { id: 'def', kind: 'definition', text: t`$I(H)=\sum_iH_i\Delta_i$.` },
      { id: 'dev', kind: 'egalite', text: t`$\mathbb E[I(H)^2]=\sum_i\mathbb E[H_i^2\Delta_i^2]+2\sum_{i<j}\mathbb E[H_i\Delta_iH_j\Delta_j]$.` },
      { id: 'diag', kind: 'egalite', text: t`$\mathbb E[H_i^2\Delta_i^2]=\mathbb E[H_i^2]\,(t_{i+1}-t_i)$.` },
      { id: 'passe', kind: 'consequence', text: t`Pour $i<j$, le produit $H_i\Delta_iH_j$ est $\mathcal F_{t_j}$-mesurable.` },
      { id: 'croise', kind: 'egalite', text: t`$\mathbb E[H_i\Delta_iH_j\Delta_j]=0$ pour $i<j$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\mathbb E[I(H)^2]=\sum_i\mathbb E[H_i^2]\,(t_{i+1}-t_i)=\mathbb E\int_0^TH_s^2\,ds$.` },
      { id: 'x-indep', kind: 'consequence', distractor: true, after: ['dev'], text: t`Les termes $H_i\Delta_i$ sont indépendants : leurs variances s'ajoutent.` },
      { id: 'x-droite', kind: 'consequence', distractor: true, after: ['diag'], text: t`Le calcul est le même si $H_i$ n'est connue qu'à l'instant $t_{i+1}$.` },
    ],
    justifications: [
      { id: 'j-dev', label: 'Développer le carré de la somme.' },
      { id: 'j-diag', label: t`$H_i^2$ est connue en $t_i$ et $\Delta_i^2$ en est indépendant : l'espérance du produit se factorise.` },
      { id: 'j-passe', label: t`Pour $i<j$, tout ce qui est écrit est connu au plus tard à l'instant $t_j$.` },
      { id: 'j-croise', label: t`Conditionner par $\mathcal F_{t_j}$ : $\mathbb E[\Delta_j\mid\mathcal F_{t_j}]=0$.`, theorem: 'esperance-conditionnelle' },
      { id: 'j-fin', label: t`$H_s^2=H_i^2$ sur $]t_i,t_{i+1}]$.` },
      { id: 'j-thm', label: 'Isométrie d’Itô.', theorem: 'isometrie-ito' },
    ],
    rules: [
      { from: ['def'], to: 'dev', by: 'j-dev' },
      { from: ['h-H', 'h-B'], to: 'diag', by: 'j-diag' },
      { from: ['h-H', 'h-B'], to: 'passe', by: 'j-passe' },
      { from: ['passe', 'h-B'], to: 'croise', by: 'j-croise' },
      { from: ['dev', 'diag', 'croise'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-indep',
        verdict: 'incorrect',
        concept: 'proba-correlation',
        message: t`$H_j$ peut dépendre de tout le passé, donc de $\Delta_i$. Les termes sont orthogonaux, pas indépendants, et c'est suffisant.`,
        counterexample: t`$H_1=\Delta_0$ : le terme $H_1\Delta_1=\Delta_0\Delta_1$ dépend de $\Delta_0$.`,
      },
      {
        conclusion: 'x-droite',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`Tout repose sur le fait que $H_i$ est choisie avant $\Delta_i$. Sinon, on pourrait parier sur un tirage déjà vu.`,
        counterexample: t`$H_i=\Delta_i$ : $\mathbb E[I(H)]=\sum_i\mathbb E[\Delta_i^2]=T$, alors qu'une intégrale d'Itô est centrée.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est l’égalité à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-H',
        label: t`Ne plus demander que $H_i$ soit connue à l'instant $t_i$`,
        necessary: true,
        explanation: t`$H_i$ et $\Delta_i$ ne sont plus indépendants, et les termes croisés ne s'annulent plus.`,
        counterexample: t`$H_i=\Delta_i$ : $\mathbb E[I(H)^2]=T^2+2\sum_i(t_{i+1}-t_i)^2$, alors que $\mathbb E\int_0^TH_s^2\,ds=\sum_i(t_{i+1}-t_i)^2$.`,
      },
    ],
  },
  solution: t`On développe le carré. Pour les termes carrés, $H_i^2$ est connue à l'instant $t_i$ et $\Delta_i^2$ est indépendant de $\mathcal F_{t_i}$ : $\mathbb E[H_i^2\Delta_i^2]=\mathbb E[H_i^2](t_{i+1}-t_i)$. Pour $i<j$, $H_i\Delta_iH_j$ est connue à l'instant $t_j$ : en conditionnant par $\mathcal F_{t_j}$, $\mathbb E[H_i\Delta_iH_j\Delta_j]=\mathbb E\big[H_i\Delta_iH_j\,\mathbb E[\Delta_j\mid\mathcal F_{t_j}]\big]=0$. Il reste $\sum_i\mathbb E[H_i^2](t_{i+1}-t_i)$, qui est $\mathbb E\int_0^TH_s^2\,ds$.`,
  steps: ['Développer le carré.', 'Traiter les termes diagonaux par indépendance.', 'Annuler les termes croisés en conditionnant.', 'Reconnaître l’intégrale en temps.'],
  commonErrors: [
    { id: 'e-indep', description: 'Dire « indépendants » au lieu de « orthogonaux ».', concept: 'proba-correlation' },
    { id: 'e-adapte', description: t`Ne pas dire où sert le fait que $H_i$ est connue en $t_i$.`, concept: 'hypotheses-theoreme' },
  ],
  hints: ['Développe le carré et sépare les deux types de termes.', t`Pour $i<j$, qu'est-ce qui est déjà connu à l'instant $t_j$ ?`, t`$\mathbb E[\Delta_j\mid\mathcal F_{t_j}]=0$ : sors tout le reste.`],
  rubric: rubric({
    hypotheses: 'L’adaptation de H est utilisée deux fois.',
    methode: 'Développement et conditionnement.',
    validite: 'Termes diagonaux et croisés sont corrects.',
    justifications: 'La mesurabilité est vérifiée avant de conditionner.',
    conclusion: 'L’égalité des deux normes est écrite.',
  }),
  variant: {
    statement: t`Montrer aussi que $\mathbb E[I(H)]=0$, et que $\mathbb E[I(H)I(K)]=\mathbb E\int_0^TH_sK_s\,ds$ pour deux processus en escalier adaptés.`,
    solution: t`$\mathbb E[H_i\Delta_i]=\mathbb E\big[H_i\,\mathbb E[\Delta_i\mid\mathcal F_{t_i}]\big]=0$, donc $I(H)$ est centrée. Pour le produit, on écrit $4I(H)I(K)=I(H+K)^2-I(H-K)^2$ (on prend une subdivision commune) et on applique l'isométrie aux deux carrés.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'isometrie-ito.difficile',
  theoremId: 'isometrie-ito',
  level: 'difficile',
  title: 'Construire l’intégrale par prolongement',
  statement: t`On note $\mathcal H^2$ l'espace des processus adaptés tels que $\mathbb E\int_0^TH_s^2\,ds<\infty$. À partir de l'isométrie sur les processus en escalier, construire $\int_0^TH\,dB$ pour tout $H\in\mathcal H^2$, et montrer que $\mathbb E\big[(\int_0^TH\,dB)^2\big]=\mathbb E\int_0^TH_s^2\,ds$.`,
  source: complement('Complément : construction de l’intégrale d’Itô'),
  prerequisites: [],
  concepts: ['proba-ito', 'complet-necessaire', 'existence-unicite'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-H', kind: 'hypothese', text: t`$H$ est adapté et $\mathbb E\int_0^TH_s^2\,ds<\infty$.` },
      { id: 'h-iso', kind: 'hypothese', text: t`Sur les processus en escalier adaptés, $I$ est linéaire, $\mathbb E[I(K)]=0$ et $\mathbb E[I(K)^2]=\mathbb E\int_0^TK_s^2\,ds$ (exercice intermédiaire).` },
      { id: 'approx', kind: 'consequence', text: t`Il existe des processus en escalier adaptés $H^n$ tels que $\mathbb E\int_0^T|H^n_s-H_s|^2\,ds\to0$.` },
      { id: 'cauchy', kind: 'egalite', text: t`$\mathbb E\big[(I(H^n)-I(H^m))^2\big]=\mathbb E\int_0^T|H^n_s-H^m_s|^2\,ds\to0$ quand $n,m\to\infty$.` },
      { id: 'lim', kind: 'consequence', text: t`$I(H^n)$ converge dans $L^2(\Omega)$ vers une variable, notée $I(H)$.` },
      { id: 'indep', kind: 'consequence', text: t`$I(H)$ ne dépend pas de la suite $(H^n)$ choisie.` },
      { id: 'norme', kind: 'egalite', text: t`$\mathbb E[I(H)]=0$ et $\mathbb E[I(H)^2]=\mathbb E\int_0^TH_s^2\,ds$.` },
      { id: 'fin', kind: 'conclusion', text: t`$H\mapsto\int_0^TH\,dB=I(H)$ est bien définie sur $\mathcal H^2$ : c'est une isométrie linéaire à valeurs dans $L^2(\Omega)$.` },
      { id: 'x-traj', kind: 'consequence', distractor: true, after: ['approx'], text: t`À trajectoire fixée, $I(H^n)$ converge comme une somme de Riemann ordinaire.` },
      { id: 'x-borne', kind: 'consequence', distractor: true, after: ['approx'], text: t`Il suffit que $\mathbb E\int_0^T|H^n_s|^2\,ds$ reste bornée pour que $I(H^n)$ converge.` },
    ],
    justifications: [
      { id: 'j-dens', label: 'Densité des processus en escalier adaptés.', theorem: 'densite-escalier' },
      { id: 'j-cauchy', label: t`$H^n-H^m$ est encore en escalier : linéarité, puis isométrie.` },
      { id: 'j-complet', label: t`$L^2(\Omega)$ est complet.` },
      { id: 'j-indep', label: t`Pour deux suites, $\mathbb E[(I(H^n)-I(K^n))^2]=\mathbb E\int|H^n_s-K^n_s|^2\,ds\to0$.` },
      { id: 'j-norme', label: 'La norme et l’espérance sont continues dans L² : passer à la limite dans l’isométrie.' },
      { id: 'j-syn', label: 'Bilan ; la linéarité passe à la limite.' },
      { id: 'j-thm', label: 'Isométrie d’Itô.', theorem: 'isometrie-ito' },
    ],
    rules: [
      { from: ['h-H'], to: 'approx', by: 'j-dens' },
      { from: ['approx', 'h-iso'], to: 'cauchy', by: 'j-cauchy' },
      { from: ['cauchy'], to: 'lim', by: 'j-complet' },
      { from: ['approx', 'h-iso', 'lim'], to: 'indep', by: 'j-indep' },
      { from: ['approx', 'h-iso', 'lim'], to: 'norme', by: 'j-norme' },
      { from: ['lim', 'indep', 'norme'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-traj',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`La trajectoire brownienne n'est pas à variation bornée : la théorie de Stieltjes ne s'applique pas. La limite est prise dans $L^2(\Omega)$, sur l'ensemble des trajectoires à la fois.`,
      },
      {
        conclusion: 'x-borne',
        verdict: 'incorrect',
        concept: 'bornee-non-convergente',
        message: 'Bornée ne veut pas dire convergente : il faut une suite de Cauchy.',
        counterexample: t`Sur $[0,\pi]$, $H^n_s=\cos(ns)$ : $\mathbb E[(I(H^n)-I(H^m))^2]=\pi$ pour $n\ne m$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est ce que l’on construit.' },
    ],
    removable: [
      {
        hypothesis: 'h-H',
        label: t`Ne plus demander $\mathbb E\int_0^TH_s^2\,ds<\infty$`,
        necessary: true,
        explanation: t`Les approximations n'ont plus de limite dans $L^2$.`,
        counterexample: t`$H_s=\frac1{\sqrt s}$ : $\int_\varepsilon^TH\,dB\sim\mathcal N\big(0,\ln\frac T\varepsilon\big)$, dont la variance tend vers l'infini quand $\varepsilon\to0$.`,
      },
    ],
  },
  solution: t`On choisit des processus en escalier adaptés $H^n\to H$ dans $\mathcal H^2$. Par linéarité et isométrie, $\mathbb E[(I(H^n)-I(H^m))^2]=\mathbb E\int|H^n-H^m|^2\,ds$, qui tend vers $0$ : la suite $I(H^n)$ est de Cauchy dans $L^2(\Omega)$, qui est complet, donc elle converge vers une variable $I(H)$.

Si $(K^n)$ est une autre suite, $\mathbb E[(I(H^n)-I(K^n))^2]=\mathbb E\int|H^n-K^n|^2\,ds\to0$ : la limite est la même. En passant à la limite dans $\mathbb E[I(H^n)^2]=\mathbb E\int|H^n|^2\,ds$ et dans $\mathbb E[I(H^n)]=0$, on obtient l'isométrie et l'espérance nulle. C'est le prolongement d'une application uniformément continue définie sur une partie dense.`,
  steps: ['Approcher par des processus en escalier.', 'Transporter la suite de Cauchy par l’isométrie.', 'Utiliser que L² est complet.', 'Vérifier que la limite ne dépend pas de la suite.', 'Passer à la limite dans l’isométrie.'],
  commonErrors: [
    { id: 'e-choix', description: 'Oublier de vérifier que la limite ne dépend pas de l’approximation.', concept: 'existence-unicite' },
    { id: 'e-traj', description: 'Raisonner trajectoire par trajectoire.', concept: 'proba-ito' },
  ],
  hints: [t`$I(H^n)-I(H^m)=I(H^n-H^m)$ : que donne l'isométrie ?`, t`Dans quel espace complet vit $I(H^n)$ ?`, 'Compare deux suites qui approchent le même H.'],
  rubric: rubric({
    hypotheses: 'H est adapté et de carré intégrable.',
    methode: 'Densité, suite de Cauchy, complétude.',
    validite: 'L’indépendance vis-à-vis de la suite est vérifiée.',
    justifications: 'Densité et complétude sont citées.',
    conclusion: 'L’isométrie est étendue à tout l’espace.',
  }),
  variant: {
    statement: t`Montrer que $M_t=\int_0^tH\,dB$ est une martingale de carré intégrable.`,
    solution: t`Pour $H$ en escalier et $s<t$, on ajoute $s$ et $t$ à la subdivision : $M_t-M_s$ est une somme de termes $H_i\Delta_i$ avec $t_i\ge s$, tous de moyenne conditionnelle nulle sachant $\mathcal F_s$. Pour $H$ quelconque, $M^n_t\to M_t$ dans $L^2$, et l'espérance conditionnelle est continue dans $L^2$ (c'est une projection) : $\mathbb E[M_t\mid\mathcal F_s]=\lim_n\mathbb E[M^n_t\mid\mathcal F_s]=\lim_nM^n_s=M_s$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'isometrie-ito',
    spaces: [t`$B$ : mouvement brownien pour la filtration $(\mathcal F_t)$ ; $\mathcal H^2$ : processus $H$ adaptés avec $\mathbb E\int_0^TH_s^2\,ds<\infty$ ; $L^2(\Omega)$ : variables de carré intégrable.`],
    hypotheses: [
      { id: 'adapte', text: t`$H$ est adapté : $H_s$ est connu à l'instant $s$.`, whenRemoved: t`$H_i=\Delta_i$ donne une « intégrale » d'espérance $T$ au lieu de $0$.` },
      { id: 'carre', text: t`$\mathbb E\int_0^TH_s^2\,ds<\infty$.`, whenRemoved: t`$H_s=\frac1{\sqrt s}$ : la variance de $\int_\varepsilon^TH\,dB$ tend vers l'infini.` },
    ],
    statement: t`Il existe une unique application linéaire $H\mapsto\int_0^TH_s\,dB_s$ de $\mathcal H^2$ dans $L^2(\Omega)$ qui vaut $\sum_iH_i(B_{t_{i+1}}-B_{t_i})$ sur les processus en escalier et qui conserve la norme : $$\mathbb E\Big[\Big(\int_0^TH_s\,dB_s\Big)^2\Big]=\mathbb E\int_0^TH_s^2\,ds.$$ De plus $t\mapsto\int_0^tH\,dB$ est une martingale centrée.`,
    conclusions: { existence: t`L'intégrale existe pour tout $H\in\mathcal H^2$.`, unicite: 'La limite ne dépend pas de l’approximation en escalier choisie.' },
    sourceProof: 'complete',
    proofOutline: ['Sur les processus en escalier, développer le carré : les termes croisés s’annulent en conditionnant.', 'Approcher H par des processus en escalier.', 'Transporter la convergence par l’isométrie, dans L² qui est complet.'],
    warnings: [t`L'intégrand est évalué à gauche de chaque intervalle. À droite ou au milieu, on obtient une autre limite.`, 'L’intégrale n’est pas définie trajectoire par trajectoire.'],
    usefulFor: 'Définir les équations différentielles stochastiques, et calculer des variances sans connaître la loi de l’intégrale.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-ito-droite',
      theoremId: 'isometrie-ito',
      title: 'À gauche ou à droite, ce n’est pas pareil',
      claim: t`Comme pour une intégrale de Riemann, on peut évaluer l'intégrand à gauche ou à droite de chaque intervalle.`,
      correctStatement: 'Il faut l’évaluer à gauche : la valeur à droite utilise l’accroissement que l’on est en train d’intégrer.',
      task: t`Sur $[0,1]$, calculer l'espérance de $\sum_iB_{t_{i+1}}\,(B_{t_{i+1}}-B_{t_i})$.`,
      check: { kind: 'rational', prompt: t`Espérance de la somme prise à droite`, expected: '1' },
      explanation: t`$B_{t_{i+1}}\Delta_i=B_{t_i}\Delta_i+\Delta_i^2$. Le premier terme est d'espérance nulle, le second d'espérance $t_{i+1}-t_i$ : la somme vaut $1$, quelle que soit la subdivision. À gauche, l'espérance est $0$.`,
      concept: 'proba-ito',
      source: complement('Complément : intégrale d’Itô'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
