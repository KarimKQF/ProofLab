/**
 * Résultat 65 — Théorème de Girsanov (complément rédigé pour ProofLab).
 * La démonstration passe par les fonctions caractéristiques : elle n'utilise que la formule
 * d'Itô et l'isométrie, sans la caractérisation de Lévy.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'girsanov.facile',
  theoremId: 'girsanov',
  level: 'facile',
  title: 'Repondérer des tirages gaussiens',
  statement: t`Sous $\mathbb P$, $G$ suit la loi $\mathcal N(0,1)$. On définit une nouvelle probabilité par $d\mathbb Q=e^{2G-2}\,d\mathbb P$. Quelle est la loi de $G$ sous $\mathbb Q$ ? Calculer $\mathbb E_{\mathbb Q}[G]$ et $\mathbb E_{\mathbb Q}[G^2]$.`,
  source: complement('Complément : changement de probabilité'),
  prerequisites: [],
  concepts: ['proba-changement', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-G', kind: 'hypothese', text: t`Sous $\mathbb P$, $G\sim\mathcal N(0,1)$ ; la probabilité $\mathbb Q$ a pour densité $e^{2G-2}$ par rapport à $\mathbb P$.` },
      { id: 'dens', kind: 'egalite', text: t`Sous $\mathbb Q$, $G$ a pour densité $\frac1{\sqrt{2\pi}}e^{2x-2}e^{-x^2/2}=\frac1{\sqrt{2\pi}}e^{-(x-2)^2/2}$.` },
      { id: 'loi', kind: 'consequence', text: t`Sous $\mathbb Q$, $G\sim\mathcal N(2,1)$.` },
      {
        id: 'valeurs',
        kind: 'egalite',
        text: t`$\mathbb E_{\mathbb Q}[G]=2$ et $\mathbb E_{\mathbb Q}[G^2]=5$.`,
        masked: t`$\mathbb E_{\mathbb Q}[G]$ et $\mathbb E_{\mathbb Q}[G^2]$ : à calculer.`,
        check: { kind: 'rational-vector', prompt: t`$\mathbb E_{\mathbb Q}[G]$, puis $\mathbb E_{\mathbb Q}[G^2]$`, expected: ['2', '5'], labels: ['Moyenne', 'Moment d’ordre 2'] },
      },
      { id: 'fin', kind: 'conclusion', text: t`$G-2\sim\mathcal N(0,1)$ sous $\mathbb Q$ : changer les poids a déplacé la moyenne sans toucher à la variance.` },
      { id: 'x-var', kind: 'egalite', distractor: true, after: ['valeurs'], text: t`Sous $\mathbb Q$, la variance de $G$ vaut $5$.` },
      { id: 'x-decale', kind: 'consequence', distractor: true, text: t`Sous $\mathbb Q$, chaque tirage $G(\omega)$ a été augmenté de $2$.` },
    ],
    justifications: [
      { id: 'j-dens', label: t`Multiplier la densité, puis compléter le carré : $2x-2-\frac{x^2}2=-\frac{(x-2)^2}2$.` },
      { id: 'j-loi', label: t`Reconnaître une densité gaussienne.` },
      { id: 'j-thm', label: 'Théorème de Girsanov, pour une seule date.', theorem: 'girsanov' },
      { id: 'j-val', label: t`$\mathbb E[G^2]=\operatorname{Var}(G)+\mathbb E[G]^2$.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-G'], to: 'dens', by: 'j-dens' },
      { from: ['dens'], to: 'loi', by: 'j-loi' },
      { from: ['h-G'], to: 'loi', by: 'j-thm' },
      { from: ['loi'], to: 'valeurs', by: 'j-val' },
      { from: ['loi', 'valeurs'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-var',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$5$ est le moment d'ordre $2$. La variance est $5-2^2=1$ : elle n'a pas changé.`,
      },
      {
        conclusion: 'x-decale',
        verdict: 'incorrect',
        concept: 'proba-changement',
        message: t`$G$ est la même fonction de $\omega$. Seuls les poids des tirages ont changé : les grandes valeurs comptent davantage.`,
        counterexample: t`Le tirage où $G(\omega)=0$ vaut toujours $0$ ; il est simplement devenu $e^{2}$ fois moins lourd.`,
      },
    ],
    removable: [],
  },
  solution: t`Sous $\mathbb Q$, la densité de $G$ est $\frac1{\sqrt{2\pi}}e^{2x-2-x^2/2}$. Comme $2x-2-\frac{x^2}2=-\frac{(x-2)^2}2$, c'est la loi $\mathcal N(2,1)$. Donc $\mathbb E_{\mathbb Q}[G]=2$ et $\mathbb E_{\mathbb Q}[G^2]=1+4=5$.`,
  steps: ['Multiplier la densité par le poids.', 'Compléter le carré.', 'Lire la moyenne et la variance.'],
  commonErrors: [
    { id: 'e-moment', description: 'Confondre moment d’ordre 2 et variance.', concept: 'calcul-exact' },
    { id: 'e-valeurs', description: 'Croire que les valeurs de la variable ont changé.', concept: 'proba-changement' },
  ],
  hints: [t`Écris la densité de $G$ sous $\mathbb Q$ : l'ancienne, fois le poids.`, t`Complète le carré dans $2x-2-\frac{x^2}2$.`, t`Moment d'ordre $2$ : variance plus carré de la moyenne.`],
  rubric: rubric({
    hypotheses: 'La densité de Q par rapport à P est utilisée.',
    methode: 'Densité, puis carré complété.',
    validite: 'Moyenne et moment sont exacts.',
    justifications: 'La loi obtenue est identifiée.',
    conclusion: 'L’effet du changement de poids est interprété.',
  }),
  variant: {
    statement: t`Soit $B$ un mouvement brownien sous $\mathbb P$ et $d\mathbb Q=\exp\big(-\frac12B_4-\frac12\big)\,d\mathbb P$. Calculer $\mathbb E_{\mathbb Q}[B_4]$ et $\mathbb E_{\mathbb Q}[B_4^2]$.`,
    solution: t`C'est la densité de Girsanov pour $\theta=\frac12$ et $T=4$, car $\frac{\theta^2T}2=\frac12$. Sous $\mathbb Q$, $W_t=B_t+\frac t2$ est un mouvement brownien, donc $B_4=W_4-2$ : $\mathbb E_{\mathbb Q}[B_4]=-2$ et $\mathbb E_{\mathbb Q}[B_4^2]=4+4=8$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$B$ est un mouvement brownien sous $\mathbb P$, et $d\mathbb Q=\exp\big(-\frac12B_4-\frac12\big)\,d\mathbb P$.` },
        { id: 'gir', kind: 'application-theoreme', text: t`Sous $\mathbb Q$, $W_t=B_t+\frac t2$ est un mouvement brownien sur $[0,4]$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\mathbb E_{\mathbb Q}[B_4]=-2$ et $\mathbb E_{\mathbb Q}[B_4^2]=8$.`,
          masked: t`$\mathbb E_{\mathbb Q}[B_4]$ et $\mathbb E_{\mathbb Q}[B_4^2]$ : à calculer.`,
          check: { kind: 'rational-vector', prompt: t`$\mathbb E_{\mathbb Q}[B_4]$, puis $\mathbb E_{\mathbb Q}[B_4^2]$`, expected: ['-2', '8'], labels: ['Moyenne', 'Moment d’ordre 2'] },
        },
        { id: 'x-plus', kind: 'egalite', distractor: true, after: ['gir'], text: t`$\mathbb E_{\mathbb Q}[B_4]=+2$.` },
      ],
      justifications: [
        { id: 'j-thm', label: t`Girsanov avec $\theta=\frac12$ : $\frac{\theta^2T}2=\frac12$.`, theorem: 'girsanov' },
        { id: 'j-calc', label: t`$B_4=W_4-2$, avec $W_4\sim\mathcal N(0,4)$ sous $\mathbb Q$.` },
      ],
      rules: [
        { from: ['h'], to: 'gir', by: 'j-thm' },
        { from: ['gir'], to: 'fin', by: 'j-calc' },
      ],
      traps: [
        {
          conclusion: 'x-plus',
          verdict: 'incorrect',
          concept: 'proba-changement',
          message: t`Le poids $e^{-B_4/2}$ favorise les trajectoires qui descendent : la moyenne devient négative.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'girsanov.intermediaire',
  theoremId: 'girsanov',
  level: 'intermediaire',
  title: 'Le poids est une martingale d’espérance 1',
  statement: t`Soit $\theta$ un processus adapté avec $|\theta_t|\le C$ sur $[0,T]$, et $Z_t=\exp\big(-\int_0^t\theta_s\,dB_s-\frac12\int_0^t\theta_s^2\,ds\big)$. Montrer que $Z$ est une martingale et que $d\mathbb Q=Z_T\,d\mathbb P$ définit une probabilité.`,
  source: complement('Complément : exponentielle stochastique'),
  prerequisites: [],
  concepts: ['proba-changement', 'proba-ito', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-theta', kind: 'hypothese', text: t`$\theta$ est adapté et $|\theta_t|\le C$ sur $[0,T]$.` },
      { id: 'def-Z', kind: 'definition', text: t`$L_t=-\int_0^t\theta_s\,dB_s-\frac12\int_0^t\theta_s^2\,ds$ et $Z_t=e^{L_t}$.` },
      { id: 'ito', kind: 'egalite', text: t`$dZ_t=Z_t\,dL_t+\frac12\theta_t^2Z_t\,dt=-\theta_tZ_t\,dB_t$.` },
      { id: 'borne', kind: 'inegalite', text: t`$\mathbb E[Z_t^2]\le e^{C^2t}$ pour tout $t\le T$.` },
      { id: 'carre', kind: 'inegalite', text: t`$\mathbb E\int_0^T\theta_s^2Z_s^2\,ds\le C^2T\,e^{C^2T}<\infty$.` },
      { id: 'mart', kind: 'consequence', text: t`$Z_t=1-\int_0^t\theta_sZ_s\,dB_s$ est une martingale.` },
      { id: 'fin', kind: 'conclusion', text: t`$Z_T>0$ et $\mathbb E[Z_T]=1$ : $d\mathbb Q=Z_T\,d\mathbb P$ est une probabilité, et $Z_t=\mathbb E[Z_T\mid\mathcal F_t]$.` },
      { id: 'x-classique', kind: 'egalite', distractor: true, after: ['def-Z'], text: t`$dZ_t=Z_t\,dL_t$, donc $dZ_t=-\theta_tZ_t\,dB_t-\frac12\theta_t^2Z_t\,dt$.` },
      { id: 'x-tout', kind: 'consequence', distractor: true, after: ['ito'], text: t`$dZ=-\theta Z\,dB$ n'a pas de terme en $dt$ : donc $\mathbb E[Z_T]=1$ pour tout $\theta$ adapté.` },
    ],
    justifications: [
      { id: 'j-ito', label: t`Formule d'Itô pour l'exponentielle : le terme $\frac12\theta^2Z\,dt$ compense celui de $dL$.`, theorem: 'formule-ito' },
      { id: 'j-borne', label: t`$Z_t^2=Z^{(2\theta)}_t\,e^{\int_0^t\theta^2}$, où $Z^{(2\theta)}$ est l'exponentielle associée à $2\theta$, d'espérance au plus $1$ (Fatou).` },
      { id: 'j-carre', label: t`$\theta^2\le C^2$, puis intégrer en temps.` },
      { id: 'j-mart', label: t`L'intégrand est adapté et de carré intégrable : l'intégrale est une martingale centrée.`, theorem: 'isometrie-ito' },
      { id: 'j-fin', label: t`$\mathbb E[Z_T]=Z_0=1$, et une exponentielle est strictement positive.` },
      { id: 'j-thm', label: 'Théorème de Girsanov.', theorem: 'girsanov' },
    ],
    rules: [
      { from: ['def-Z'], to: 'ito', by: 'j-ito' },
      { from: ['h-theta', 'def-Z'], to: 'borne', by: 'j-borne' },
      { from: ['h-theta', 'borne'], to: 'carre', by: 'j-carre' },
      { from: ['ito', 'carre'], to: 'mart', by: 'j-mart' },
      { from: ['mart', 'def-Z'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-classique',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`Il manque le terme d'ordre $2$, $\frac12\theta^2Z\,dt$. Avec la formule ordinaire, $\mathbb E[Z_t]$ diminuerait et $\mathbb Q$ ne serait pas une probabilité.`,
      },
      {
        conclusion: 'x-tout',
        verdict: 'incorrect',
        concept: 'proba-changement',
        message: t`Une intégrale $\int H\,dB$ n'est une martingale que si $H$ est assez intégrable. Sinon son espérance peut baisser.`,
        counterexample: t`$X_t=\frac1{|W_t|}$, où $W$ est un mouvement brownien de $\mathbb R^3$ issu d'un point à distance $1$ de l'origine, vérifie $dX=-X^2\,d\beta$ pour un mouvement brownien $\beta$ : c'est le cas $\theta=X$. Pourtant $\mathbb E[X_t]<1$ pour $t>0$.`,
      },
    ],
    removable: [
      {
        hypothesis: 'h-theta',
        label: t`Ne plus supposer $\theta$ borné`,
        necessary: true,
        explanation: t`On ne contrôle plus $\mathbb E[Z_t^2]$ : l'intégrale peut ne pas être une martingale.`,
        counterexample: t`$\theta=\frac1{|W|}$ avec $W$ brownien de $\mathbb R^3$ : $Z$ vérifie la bonne équation, mais $\mathbb E[Z_t]<1$ : la nouvelle « probabilité » perd une partie de sa masse.`,
      },
    ],
  },
  solution: t`$dL_t=-\theta_t\,dB_t-\frac12\theta_t^2\,dt$, donc la formule d'Itô donne $dZ_t=Z_t\,dL_t+\frac12\theta_t^2Z_t\,dt=-\theta_tZ_t\,dB_t$.

Pour le carré : $Z_t^2=\exp\big(-\int_0^t2\theta\,dB-\frac12\int_0^t4\theta^2\,ds\big)\,e^{\int_0^t\theta^2ds}$. Le premier facteur est l'exponentielle associée à $2\theta$, positive et d'espérance au plus $1$ (on l'arrête quand elle devient grande, puis on applique Fatou). Le second est au plus $e^{C^2t}$. Donc $\mathbb E[Z_t^2]\le e^{C^2t}$, et $\theta Z$ est de carré intégrable : $Z_t=1-\int_0^t\theta Z\,dB$ est une martingale. Ainsi $\mathbb E[Z_T]=1$ et $Z_T>0$.`,
  steps: ['Appliquer la formule d’Itô à l’exponentielle.', 'Majorer le moment d’ordre 2.', 'En déduire que l’intégrale est une martingale.', 'Conclure pour Q.'],
  commonErrors: [
    { id: 'e-integrabilite', description: 'Oublier de vérifier l’intégrabilité.', concept: 'hypotheses-theoreme' },
    { id: 'e-ito', description: t`Oublier le $\frac12\theta^2$ venu de la formule d'Itô.`, concept: 'proba-ito' },
  ],
  hints: [t`Calcule $dZ$ avec $Z=e^L$.`, t`Écris $Z^2$ comme une exponentielle du même type fois un facteur borné.`, t`Quand $\int H\,dB$ est-elle une martingale ?`],
  rubric: rubric({
    hypotheses: 'La borne sur θ sert à l’intégrabilité.',
    methode: 'Formule d’Itô, puis moment d’ordre 2.',
    validite: 'Le terme en dt disparaît exactement.',
    justifications: 'L’isométrie est citée pour la propriété de martingale.',
    conclusion: 'Q est une probabilité équivalente à P.',
  }),
  variant: {
    statement: t`Traiter à la main le cas où $\theta$ est une constante : vérifier que $\mathbb E[Z_T]=1$ et que $\mathbb E[Z_T^2]=e^{\theta^2T}$.`,
    solution: t`$Z_T=e^{-\theta B_T-\theta^2T/2}$ et $\mathbb E[e^{\lambda B_T}]=e^{\lambda^2T/2}$. Avec $\lambda=-\theta$ : $\mathbb E[Z_T]=e^{\theta^2T/2-\theta^2T/2}=1$. Avec $\lambda=-2\theta$ : $\mathbb E[Z_T^2]=e^{2\theta^2T-\theta^2T}=e^{\theta^2T}$, ce qui atteint la borne générale.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'girsanov.difficile',
  theoremId: 'girsanov',
  level: 'difficile',
  title: 'Absorber une dérive en changeant de probabilité',
  statement: t`Avec les notations précédentes ($\theta$ adapté et borné, $dZ=-\theta Z\,dB$, $d\mathbb Q=Z_T\,d\mathbb P$), montrer que $W_t=B_t+\int_0^t\theta_s\,ds$ est un mouvement brownien sous $\mathbb Q$ sur $[0,T]$.`,
  source: complement('Complément : théorème de Girsanov'),
  prerequisites: [],
  concepts: ['proba-changement', 'proba-ito', 'proba-conditionnement'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-Z', kind: 'hypothese', text: t`$\theta$ est adapté et borné ; $Z$ est la martingale $dZ=-\theta Z\,dB$, $Z_0=1$, et $d\mathbb Q=Z_T\,d\mathbb P$.` },
      { id: 'def-W', kind: 'definition', text: t`$W_t=B_t+\int_0^t\theta_s\,ds$ et, pour $u\in\mathbb R$, $N_t=Z_t\,e^{iuW_t+u^2t/2}$.` },
      { id: 'ito', kind: 'egalite', text: t`$dN_t=(iu-\theta_t)\,N_t\,dB_t$ : il n'y a pas de terme en $dt$.` },
      { id: 'mart', kind: 'consequence', text: t`$N$ est une martingale sous $\mathbb P$ : $\mathbb E[N_t\mid\mathcal F_s]=N_s$ pour $s\le t$.` },
      { id: 'bayes', kind: 'egalite', text: t`$\mathbb E_{\mathbb Q}[Y\mid\mathcal F_s]=\frac1{Z_s}\,\mathbb E[Z_tY\mid\mathcal F_s]$ pour $Y$ bornée et $\mathcal F_t$-mesurable.` },
      { id: 'cond', kind: 'egalite', text: t`$\mathbb E_{\mathbb Q}\big[e^{iu(W_t-W_s)}\mid\mathcal F_s\big]=e^{-u^2(t-s)/2}$ pour tout $u$.` },
      { id: 'fin', kind: 'conclusion', text: t`Sous $\mathbb Q$, $W_t-W_s$ est indépendant de $\mathcal F_s$ et suit $\mathcal N(0,t-s)$ : $W$ est un mouvement brownien.` },
      { id: 'x-B', kind: 'consequence', distractor: true, text: t`$B$ reste un mouvement brownien sous $\mathbb Q$, puisque ses trajectoires n'ont pas changé.` },
      { id: 'x-echelle', kind: 'consequence', distractor: true, after: ['mart'], text: t`En choisissant bien $\mathbb Q$ équivalente à $\mathbb P$, on peut aussi faire de $2B$ un mouvement brownien.` },
    ],
    justifications: [
      { id: 'j-ito', label: t`Formule d'Itô et du produit : les termes $\pm iu\theta N\,dt$ et $\pm\frac{u^2}2N\,dt$ se compensent.`, theorem: 'formule-ito' },
      { id: 'j-mart', label: t`$|N_t|\le e^{u^2T/2}Z_t$ et $\theta$ est borné : l'intégrand est de carré intégrable.`, theorem: 'isometrie-ito' },
      { id: 'j-bayes', label: t`Tester contre $A\in\mathcal F_s$ : $\mathbb E[Z_T\mathbf 1_AY]=\mathbb E[Z_t\mathbf 1_AY]=\mathbb E\big[Z_s\mathbf 1_A\cdot\frac1{Z_s}\mathbb E[Z_tY\mid\mathcal F_s]\big]$.`, theorem: 'esperance-conditionnelle' },
      { id: 'j-cond', label: t`Diviser $\mathbb E[N_t\mid\mathcal F_s]=N_s$ par $Z_s\,e^{iuW_s+u^2t/2}$.` },
      { id: 'j-fin', label: 'Cette fonction caractéristique conditionnelle ne dépend pas du passé : loi gaussienne et indépendance.' },
      { id: 'j-thm', label: 'Théorème de Girsanov.', theorem: 'girsanov' },
    ],
    rules: [
      { from: ['h-Z', 'def-W'], to: 'ito', by: 'j-ito' },
      { from: ['ito', 'h-Z'], to: 'mart', by: 'j-mart' },
      { from: ['h-Z'], to: 'bayes', by: 'j-bayes' },
      { from: ['mart', 'bayes', 'def-W'], to: 'cond', by: 'j-cond' },
      { from: ['cond', 'def-W'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-B',
        verdict: 'incorrect',
        concept: 'proba-changement',
        message: t`« Brownien » dépend de la probabilité. Les trajectoires sont les mêmes, mais leurs poids ont changé.`,
        counterexample: t`$\theta=1$ : $\mathbb E_{\mathbb Q}[B_t]=\mathbb E_{\mathbb Q}[W_t]-t=-t\ne0$.`,
      },
      {
        conclusion: 'x-echelle',
        verdict: 'incorrect',
        concept: 'proba-changement',
        message: t`La variation quadratique se lit sur la trajectoire : celle de $2B$ vaut $4t$, presque sûrement sous $\mathbb P$, donc aussi sous toute probabilité équivalente.`,
        counterexample: t`Un mouvement brownien a pour variation quadratique $t$, pas $4t$. On peut changer la dérive, jamais l'amplitude du bruit.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le théorème à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-Z',
        label: t`Ne plus savoir que $Z$ est une martingale d'espérance $1$`,
        necessary: true,
        explanation: t`$\mathbb Q$ n'est plus une probabilité, et la formule de conditionnement tombe.`,
        counterexample: t`$\theta=\frac1{|W|}$ avec $W$ brownien de $\mathbb R^3$ : $\mathbb E[Z_T]<1$, donc $\mathbb Q(\Omega)<1$.`,
      },
    ],
  },
  solution: t`Posons $E_t=e^{iuW_t+u^2t/2}$. Comme $dW=dB+\theta\,dt$, la formule d'Itô donne $dE=E\big(iu\,dW+\frac{u^2}2\,dt-\frac{u^2}2\,dt\big)=iuE\,dB+iu\theta E\,dt$. Alors $$d(ZE)=Z\,dE+E\,dZ+dZ\,dE=ZE\big(iu\,dB+iu\theta\,dt-\theta\,dB-iu\theta\,dt\big)=(iu-\theta)N\,dB.$$ L'intégrand est de carré intégrable, donc $N$ est une martingale sous $\mathbb P$.

Pour $Y$ bornée et $\mathcal F_t$-mesurable, $\mathbb E_{\mathbb Q}[Y\mid\mathcal F_s]=\frac1{Z_s}\mathbb E[Z_tY\mid\mathcal F_s]$. Avec $Y=e^{iuW_t}$ : $\mathbb E_{\mathbb Q}[e^{iuW_t}\mid\mathcal F_s]=e^{-u^2t/2}\frac{\mathbb E[N_t\mid\mathcal F_s]}{Z_s}=e^{iuW_s-u^2(t-s)/2}$. L'accroissement $W_t-W_s$ a donc, sachant $\mathcal F_s$, la fonction caractéristique de $\mathcal N(0,t-s)$ : il est indépendant de $\mathcal F_s$ et gaussien.`,
  steps: ['Introduire le bon processus N.', 'Vérifier par Itô qu’il n’a pas de terme en dt.', 'Écrire l’espérance conditionnelle sous Q.', 'Lire la loi conditionnelle de l’accroissement.'],
  commonErrors: [
    { id: 'e-croise', description: t`Oublier le terme croisé $dZ\,dE$.`, concept: 'proba-ito' },
    { id: 'e-proba', description: 'Mélanger les espérances sous P et sous Q.', concept: 'proba-changement' },
  ],
  hints: [t`Pour reconnaître un mouvement brownien, calcule la fonction caractéristique de ses accroissements sachant le passé.`, t`Applique Itô à $Z_te^{iuW_t+u^2t/2}$.`, t`Passe de $\mathbb P$ à $\mathbb Q$ en divisant par $Z_s$.`],
  rubric: rubric({
    hypotheses: 'Z est une martingale d’espérance 1, θ est borné.',
    methode: 'Fonction caractéristique conditionnelle.',
    validite: 'Les termes en dt se compensent.',
    justifications: 'La formule de conditionnement sous Q est justifiée.',
    conclusion: 'Accroissements gaussiens et indépendants du passé.',
  }),
  variant: {
    statement: t`Soit $dX_t=\mu\,dt+\sigma\,dB_t$, avec $\sigma>0$. Trouver une probabilité $\mathbb Q$ sous laquelle $X$ est une martingale sur $[0,T]$.`,
    solution: t`$dX_t=\sigma\big(dB_t+\frac\mu\sigma\,dt\big)=\sigma\,dW_t$ avec $\theta=\frac\mu\sigma$. Sous $d\mathbb Q=\exp\big(-\frac\mu\sigma B_T-\frac{\mu^2T}{2\sigma^2}\big)\,d\mathbb P$, $W$ est un mouvement brownien, donc $X_t=X_0+\sigma W_t$ est une martingale. La dérive a disparu, pas la volatilité $\sigma$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'girsanov',
    spaces: [t`$B$ : mouvement brownien sous $\mathbb P$ pour la filtration $(\mathcal F_t)_{0\le t\le T}$ ; $\theta$ : processus adapté ; $Z_t=\exp\big(-\int_0^t\theta\,dB-\frac12\int_0^t\theta^2\,ds\big)$.`],
    hypotheses: [
      { id: 'borne', text: t`$\theta$ est borné sur $[0,T]$ (plus généralement, $\mathbb E\big[\exp(\frac12\int_0^T\theta_s^2\,ds)\big]<\infty$ : condition de Novikov).`, whenRemoved: t`$Z$ peut perdre une partie de son espérance : $\mathbb E[Z_T]<1$, et $\mathbb Q$ n'est plus une probabilité.` },
      { id: 'adapte', text: t`$\theta$ est adapté.` },
    ],
    statement: t`$Z$ est une martingale positive d'espérance $1$. Sous la probabilité $\mathbb Q$ définie par $d\mathbb Q=Z_T\,d\mathbb P$, le processus $W_t=B_t+\int_0^t\theta_s\,ds$ est un mouvement brownien sur $[0,T]$.`,
    conclusions: { autre: t`$\mathbb P$ et $\mathbb Q$ ont les mêmes événements négligeables : on change la dérive, pas la variation quadratique.` },
    sourceProof: 'complete',
    proofOutline: [t`Par Itô, $dZ=-\theta Z\,dB$ ; la borne sur $\theta$ en fait une martingale.`, t`Le processus $Z\exp(iuW+u^2t/2)$ est aussi une martingale.`, 'Lire sous Q la fonction caractéristique conditionnelle des accroissements de W.'],
    warnings: ['Les trajectoires ne bougent pas : ce sont leurs poids qui changent.', 'On ne peut pas modifier l’amplitude du bruit par un changement de probabilité équivalente.'],
    usefulFor: 'Supprimer une dérive, calculer sous une probabilité plus commode, comparer deux modèles à partir d’une même trajectoire.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-girsanov-amplitude',
      theoremId: 'girsanov',
      title: 'On ne change pas l’amplitude du bruit',
      claim: t`Il existe une probabilité équivalente à $\mathbb P$ sous laquelle $X_t=2B_t$ est un mouvement brownien.`,
      correctStatement: 'Un changement de probabilité équivalente modifie la dérive, pas la variation quadratique.',
      task: t`Calculer la variation quadratique de $X=2B$ sur $[0,1]$.`,
      check: { kind: 'rational', prompt: t`Variation quadratique de $2B$ sur $[0,1]$`, expected: '4' },
      explanation: t`$\sum_i(2\Delta_i)^2=4\sum_i\Delta_i^2\to4$, presque sûrement le long des subdivisions dyadiques. Cet événement garde la probabilité $1$ sous toute probabilité équivalente, alors qu'un mouvement brownien donnerait $1$.`,
      concept: 'proba-changement',
      source: complement('Complément : théorème de Girsanov'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
