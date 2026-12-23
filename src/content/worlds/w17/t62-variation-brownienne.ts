/**
 * Résultat 62 — Variation quadratique du mouvement brownien (complément rédigé pour ProofLab).
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'variation-brownienne.facile',
  theoremId: 'variation-brownienne',
  level: 'facile',
  title: 'Découper en accroissements',
  statement: t`Soit $B$ un mouvement brownien et $\mathcal F_1$ l'information disponible à l'instant $1$. Calculer $\operatorname{Var}(B_1+B_3)$, puis $\mathbb E[B_3^2\mid\mathcal F_1]$.`,
  source: complement('Complément : mouvement brownien'),
  prerequisites: [],
  concepts: ['proba-correlation', 'proba-conditionnement', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-B', kind: 'hypothese', text: t`$B$ est un mouvement brownien : $B_0=0$, accroissements indépendants du passé, $B_t-B_s\sim\mathcal N(0,t-s)$.` },
      { id: 'decomp', kind: 'egalite', text: t`$B_3=B_1+(B_3-B_1)$, où $B_3-B_1$ est indépendant de $\mathcal F_1$, centré, de variance $2$.` },
      { id: 'cov', kind: 'egalite', text: t`$\operatorname{Cov}(B_1,B_3)=\operatorname{Var}(B_1)=1$.` },
      {
        id: 'var',
        kind: 'egalite',
        text: t`$\operatorname{Var}(B_1+B_3)=1+3+2\cdot1=6$.`,
        masked: t`$\operatorname{Var}(B_1+B_3)$ : à calculer.`,
        check: { kind: 'rational', prompt: t`$\operatorname{Var}(B_1+B_3)$`, expected: '6' },
      },
      { id: 'cond', kind: 'egalite', text: t`$\mathbb E[B_3^2\mid\mathcal F_1]=B_1^2+2$.` },
      { id: 'fin', kind: 'conclusion', text: t`$B_1+B_3\sim\mathcal N(0,6)$, et $\mathbb E[B_3^2-3\mid\mathcal F_1]=B_1^2-1$ : $B_t^2-t$ est une martingale.` },
      { id: 'x-indep', kind: 'egalite', distractor: true, after: ['decomp'], text: t`$\operatorname{Var}(B_1+B_3)=1+3=4$.` },
      { id: 'x-carre', kind: 'egalite', distractor: true, after: ['decomp'], text: t`$\mathbb E[B_3^2\mid\mathcal F_1]=B_1^2$, puisque $B$ est une martingale.` },
    ],
    justifications: [
      { id: 'j-acc', label: 'Accroissements indépendants du passé, de variance égale à la durée.' },
      { id: 'j-cov', label: t`Bilinéarité : $\operatorname{Cov}(B_1,B_3-B_1)=0$.` },
      { id: 'j-var', label: t`$\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y+2\operatorname{Cov}(X,Y)$.` },
      { id: 'j-cond', label: t`Développer $(B_1+(B_3-B_1))^2$ : le terme croisé a une moyenne conditionnelle nulle.`, theorem: 'esperance-conditionnelle' },
      { id: 'j-syn', label: 'Une combinaison de valeurs du brownien est gaussienne ; retrancher 3 des deux côtés.', theorem: 'vecteurs-gaussiens' },
    ],
    rules: [
      { from: ['h-B'], to: 'decomp', by: 'j-acc' },
      { from: ['decomp'], to: 'cov', by: 'j-cov' },
      { from: ['h-B', 'cov'], to: 'var', by: 'j-var' },
      { from: ['decomp'], to: 'cond', by: 'j-cond' },
      { from: ['h-B', 'var', 'cond'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-indep',
        verdict: 'incorrect',
        concept: 'proba-correlation',
        message: t`$B_1$ et $B_3$ ne sont pas indépendants : ils partagent tout le trajet jusqu'à l'instant $1$. Ce sont les accroissements qui sont indépendants.`,
      },
      {
        conclusion: 'x-carre',
        verdict: 'incorrect',
        concept: 'proba-martingales',
        message: t`Le carré d'une martingale n'en est pas une : il manque la variance de l'accroissement, $2$.`,
        counterexample: t`En prenant l'espérance : $\mathbb E[B_3^2]=3$, mais $\mathbb E[B_1^2]=1$.`,
      },
    ],
    removable: [],
  },
  solution: t`On écrit $B_3=B_1+(B_3-B_1)$, somme de deux termes indépendants de variances $1$ et $2$. Alors $B_1+B_3=2B_1+(B_3-B_1)$ a pour variance $4+2=6$. Et $\mathbb E[B_3^2\mid\mathcal F_1]=B_1^2+2B_1\,\mathbb E[B_3-B_1\mid\mathcal F_1]+\mathbb E[(B_3-B_1)^2]=B_1^2+0+2$.`,
  steps: ['Découper la valeur la plus tardive.', 'Calculer la covariance, puis la variance.', 'Développer le carré sous l’espérance conditionnelle.'],
  commonErrors: [
    { id: 'e-indep', description: t`Croire $B_1$ et $B_3$ indépendants.`, concept: 'proba-correlation' },
    { id: 'e-carre', description: 'Oublier la variance de l’accroissement.', concept: 'proba-conditionnement' },
  ],
  hints: [t`Écris $B_3$ avec $B_1$ et un accroissement.`, t`$B_1+B_3=2B_1+(B_3-B_1)$.`, t`Dans le carré, le terme croisé contient $\mathbb E[B_3-B_1\mid\mathcal F_1]=0$.`],
  rubric: rubric({
    hypotheses: 'L’indépendance des accroissements est utilisée.',
    methode: 'Décomposition en accroissements.',
    validite: 'La covariance entre les deux dates n’est pas oubliée.',
    justifications: 'Le terme croisé nul est expliqué.',
    conclusion: 'Variance et espérance conditionnelle sont données.',
  }),
  variant: {
    statement: t`Calculer $\operatorname{Var}(B_2+B_5)$.`,
    solution: t`$B_2+B_5=2B_2+(B_5-B_2)$, de variance $4\cdot2+3=11$. Autrement : $2+5+2\min(2,5)=11$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$B$ est un mouvement brownien.` },
        { id: 'dec', kind: 'egalite', text: t`$B_2+B_5=2B_2+(B_5-B_2)$, somme de deux variables indépendantes.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\operatorname{Var}(B_2+B_5)=4\cdot2+3=11$.`,
          masked: t`$\operatorname{Var}(B_2+B_5)$ : à calculer.`,
          check: { kind: 'rational', prompt: t`$\operatorname{Var}(B_2+B_5)$`, expected: '11' },
        },
        { id: 'x-sept', kind: 'egalite', distractor: true, text: t`$\operatorname{Var}(B_2+B_5)=2+5=7$.` },
      ],
      justifications: [
        { id: 'j-dec', label: 'Faire apparaître l’accroissement.' },
        { id: 'j-var', label: t`$\operatorname{Var}(2B_2)=4\cdot2$ et $\operatorname{Var}(B_5-B_2)=3$.` },
      ],
      rules: [
        { from: ['h'], to: 'dec', by: 'j-dec' },
        { from: ['dec', 'h'], to: 'fin', by: 'j-var' },
      ],
      traps: [
        {
          conclusion: 'x-sept',
          verdict: 'incorrect',
          concept: 'proba-correlation',
          message: t`Il manque $2\operatorname{Cov}(B_2,B_5)=2\min(2,5)=4$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'variation-brownienne.intermediaire',
  theoremId: 'variation-brownienne',
  level: 'intermediaire',
  title: 'La somme des carrés tend vers la durée',
  statement: t`Soit $B$ un mouvement brownien et $0=t_0<\dots<t_n=T$ une subdivision de pas $\delta=\max_i(t_{i+1}-t_i)$. On pose $\Delta_i=B_{t_{i+1}}-B_{t_i}$ et $Q=\sum_i\Delta_i^2$. Montrer que $\mathbb E[(Q-T)^2]\le2T\delta$, et conclure.`,
  source: complement('Complément : variation quadratique'),
  prerequisites: [],
  concepts: ['proba-ito', 'proba-convergences', 'calcul-exact'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-B', kind: 'hypothese', text: t`$B$ est un mouvement brownien : accroissements indépendants, $B_t-B_s\sim\mathcal N(0,t-s)$.` },
      { id: 'def', kind: 'definition', text: t`$0=t_0<\dots<t_n=T$, de pas $\delta$ ; $\Delta_i=B_{t_{i+1}}-B_{t_i}$ et $Q=\sum_i\Delta_i^2$.` },
      { id: 'esp', kind: 'egalite', text: t`$\mathbb E[Q]=\sum_i(t_{i+1}-t_i)=T$.` },
      { id: 'mom', kind: 'egalite', text: t`$\operatorname{Var}(\Delta_i^2)=\mathbb E[\Delta_i^4]-(t_{i+1}-t_i)^2=2(t_{i+1}-t_i)^2$.` },
      { id: 'var', kind: 'egalite', text: t`$\operatorname{Var}(Q)=2\sum_i(t_{i+1}-t_i)^2$.` },
      { id: 'borne', kind: 'inegalite', text: t`$2\sum_i(t_{i+1}-t_i)^2\le2\delta\sum_i(t_{i+1}-t_i)=2T\delta$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\mathbb E[(Q-T)^2]\le2T\delta$ : $Q\to T$ dans $L^2$ quand $\delta\to0$.` },
      { id: 'x-zero', kind: 'consequence', distractor: true, after: ['esp'], text: t`Chaque $\Delta_i^2$ tend vers $0$ quand $\delta\to0$, donc $Q\to0$.` },
      { id: 'x-lisse', kind: 'consequence', distractor: true, after: ['var'], text: t`Pour toute fonction continue $x$ sur $[0,T]$, $\sum_i(x(t_{i+1})-x(t_i))^2\to T$.` },
    ],
    justifications: [
      { id: 'j-esp', label: t`$\mathbb E[\Delta_i^2]=t_{i+1}-t_i$, puis somme télescopique.` },
      { id: 'j-mom', label: t`Pour $G\sim\mathcal N(0,s)$ : $\mathbb E[G^4]=3s^2$.` },
      { id: 'j-var', label: 'Les accroissements sont indépendants : les variances s’ajoutent.' },
      { id: 'j-borne', label: t`$(t_{i+1}-t_i)^2\le\delta\,(t_{i+1}-t_i)$.` },
      { id: 'j-fin', label: t`$\mathbb E[(Q-T)^2]=\operatorname{Var}(Q)$ puisque $\mathbb E[Q]=T$.` },
      { id: 'j-thm', label: 'Variation quadratique du mouvement brownien.', theorem: 'variation-brownienne' },
    ],
    rules: [
      { from: ['h-B', 'def'], to: 'esp', by: 'j-esp' },
      { from: ['h-B', 'def'], to: 'mom', by: 'j-mom' },
      { from: ['mom', 'h-B', 'def'], to: 'var', by: 'j-var' },
      { from: ['def'], to: 'borne', by: 'j-borne' },
      { from: ['esp', 'var', 'borne'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-zero',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`Chaque terme est petit, mais il y en a de plus en plus : environ $\frac T\delta$ termes de taille $\delta$.`,
        counterexample: t`$n$ termes égaux à $\frac Tn$ : chacun tend vers $0$, leur somme reste $T$.`,
      },
      {
        conclusion: 'x-lisse',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: 'Pour une fonction de classe C¹, la somme des carrés tend vers 0. Le résultat est propre au mouvement brownien.',
        counterexample: t`$x(t)=t$ sur $[0,1]$, coupé en $n$ : la somme vaut $n\cdot\frac1{n^2}=\frac1n\to0$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est ce que l’on démontre.' },
    ],
    removable: [
      {
        hypothesis: 'h-B',
        label: t`Garder seulement $B_t\sim\mathcal N(0,t)$ à chaque instant`,
        necessary: true,
        explanation: 'La loi à chaque date ne suffit pas : ce sont les accroissements qui comptent.',
        counterexample: t`$X_t=\sqrt t\,G$ avec une seule gaussienne $G\sim\mathcal N(0,1)$ : $X_t\sim\mathcal N(0,t)$ pour tout $t$, mais la trajectoire est lisse et $Q\to0$.`,
      },
    ],
  },
  solution: t`$\mathbb E[\Delta_i^2]=t_{i+1}-t_i$, donc $\mathbb E[Q]=T$. Pour une gaussienne centrée de variance $s$, $\mathbb E[G^4]=3s^2$, d'où $\operatorname{Var}(\Delta_i^2)=2(t_{i+1}-t_i)^2$. Les accroissements sont indépendants, donc $\operatorname{Var}(Q)=2\sum_i(t_{i+1}-t_i)^2\le2\delta T$. Comme $\mathbb E[Q]=T$, c'est aussi $\mathbb E[(Q-T)^2]$, qui tend vers $0$ avec $\delta$.`,
  steps: ['Calculer l’espérance de Q.', 'Calculer la variance de chaque carré.', 'Additionner par indépendance.', 'Majorer par le pas.'],
  commonErrors: [
    { id: 'e-zero', description: 'Raisonner terme à terme sans compter les termes.', concept: 'proba-ito' },
    { id: 'e-quatre', description: t`Se tromper sur le moment d'ordre $4$ d'une gaussienne.`, concept: 'calcul-exact' },
  ],
  hints: [t`Quelle est l'espérance de $\Delta_i^2$ ?`, t`$\mathbb E[G^4]=3s^2$ pour $G\sim\mathcal N(0,s)$.`, t`$\sum_ih_i^2\le\max_ih_i\cdot\sum_ih_i$.`],
  rubric: rubric({
    hypotheses: 'Indépendance et loi des accroissements.',
    methode: 'Espérance et variance de la somme.',
    validite: 'La constante 2 est exacte.',
    justifications: 'Le moment d’ordre 4 est cité.',
    conclusion: 'La convergence annoncée est dans L².',
  }),
  variant: {
    statement: t`Montrer que $\sum_iB_{t_i}\Delta_i=\frac12(B_T^2-Q)$, et en déduire la limite de cette somme dans $L^2$.`,
    solution: t`$B_{t_{i+1}}^2-B_{t_i}^2=2B_{t_i}\Delta_i+\Delta_i^2$. En sommant, $B_T^2=2\sum_iB_{t_i}\Delta_i+Q$. Comme $Q\to T$ dans $L^2$, la somme tend vers $\frac12(B_T^2-T)$ : ce sera la valeur de $\int_0^TB\,dB$. Avec le calcul ordinaire, on aurait trouvé $\frac12B_T^2$.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'variation-brownienne.difficile',
  theoremId: 'variation-brownienne',
  level: 'difficile',
  title: 'Une trajectoire de longueur infinie',
  statement: t`On coupe $[0,T]$ en $2^n$ intervalles égaux et on pose $Q_n=\sum_i\Delta_i^2$, $V_n=\sum_i|\Delta_i|$. Montrer que $Q_n\to T$ presque sûrement, puis que $V_n\to\infty$ presque sûrement : une trajectoire brownienne n'est pas à variation bornée.`,
  source: complement('Complément : trajectoires browniennes'),
  prerequisites: [],
  concepts: ['proba-convergences', 'proba-ito', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-loi', kind: 'hypothese', text: t`Les accroissements de $B$ sont indépendants, avec $B_t-B_s\sim\mathcal N(0,t-s)$.` },
      { id: 'h-cont', kind: 'hypothese', text: t`Presque sûrement, $t\mapsto B_t$ est continue sur $[0,T]$.` },
      { id: 'def', kind: 'definition', text: t`$[0,T]$ est coupé en $2^n$ intervalles égaux ; $Q_n=\sum_i\Delta_i^2$ et $V_n=\sum_i|\Delta_i|$.` },
      { id: 'var', kind: 'egalite', text: t`$\mathbb E\big[(Q_n-T)^2\big]=2T^2\,2^{-n}$.` },
      { id: 'serie', kind: 'inegalite', text: t`$\mathbb E\big[\sum_n(Q_n-T)^2\big]=\sum_n2T^2\,2^{-n}<\infty$.` },
      { id: 'ps', kind: 'consequence', text: t`Presque sûrement, $Q_n\to T$.` },
      { id: 'maj', kind: 'inegalite', text: t`$Q_n\le\big(\max_i|\Delta_i|\big)\,V_n$.` },
      { id: 'cont', kind: 'consequence', text: t`Presque sûrement, $\max_i|\Delta_i|\to0$ quand $n\to\infty$.` },
      { id: 'fin', kind: 'conclusion', text: t`Presque sûrement, $V_n\to\infty$ : la trajectoire n'est pas à variation bornée sur $[0,T]$.` },
      { id: 'x-L2', kind: 'consequence', distractor: true, after: ['var'], text: t`La convergence dans $L^2$ donne à elle seule la convergence presque sûre de toute la suite.` },
      { id: 'x-stieltjes', kind: 'consequence', distractor: true, after: ['cont'], text: t`À trajectoire fixée, $\int_0^TH\,dB$ se définit donc comme une intégrale ordinaire de Stieltjes.` },
    ],
    justifications: [
      { id: 'j-var', label: t`Calcul de l'exercice intermédiaire avec un pas constant $T2^{-n}$.` },
      { id: 'j-tonelli', label: 'Échanger somme et espérance de termes positifs.', theorem: 'tonelli' },
      { id: 'j-ps', label: 'Une série positive d’espérance finie converge presque sûrement, donc son terme général tend vers 0.' },
      { id: 'j-maj', label: t`$\Delta_i^2\le\max_j|\Delta_j|\cdot|\Delta_i|$, puis somme.` },
      { id: 'j-cont', label: t`Une fonction continue sur $[0,T]$ y est uniformément continue (Heine).` },
      { id: 'j-fin', label: t`$V_n\ge\frac{Q_n}{\max_i|\Delta_i|}$, dont le numérateur tend vers $T>0$ et le dénominateur vers $0$.` },
      { id: 'j-thm', label: 'Variation quadratique du mouvement brownien.', theorem: 'variation-brownienne' },
    ],
    rules: [
      { from: ['h-loi', 'def'], to: 'var', by: 'j-var' },
      { from: ['var'], to: 'serie', by: 'j-tonelli' },
      { from: ['serie'], to: 'ps', by: 'j-ps' },
      { from: ['def'], to: 'maj', by: 'j-maj' },
      { from: ['h-cont', 'def'], to: 'cont', by: 'j-cont' },
      { from: ['ps', 'maj', 'cont'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-L2',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: t`La convergence $L^2$ ne donne qu'une sous-suite. Ici c'est la somme finie des erreurs, $\sum2^{-n}<\infty$, qui permet de garder toute la suite.`,
        counterexample: t`Des indicatrices d'intervalles de plus en plus courts qui balaient $[0,1]$ : elles tendent vers $0$ dans $L^2$, mais ne convergent en aucun point.`,
      },
      {
        conclusion: 'x-stieltjes',
        verdict: 'incorrect',
        concept: 'proba-ito',
        message: t`L'intégrale de Stieltjes demande une variation bornée : c'est justement ce qui manque. L'intégrale d'Itô se construit autrement, par une isométrie dans $L^2$.`,
      },
      { conclusion: 'ps', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est une partie de ce que l’on démontre.' },
    ],
    removable: [
      {
        hypothesis: 'h-loi',
        label: 'Remplacer le brownien par une fonction continue quelconque',
        necessary: true,
        explanation: t`La somme des carrés peut alors tendre vers $0$, et $V_n$ rester bornée.`,
        counterexample: t`$x(t)=t$ : $V_n=T$ pour tout $n$ et $Q_n=T^2\,2^{-n}\to0$.`,
      },
    ],
  },
  solution: t`Avec un pas constant $T2^{-n}$, l'exercice intermédiaire donne $\mathbb E[(Q_n-T)^2]=2\cdot2^n(T2^{-n})^2=2T^22^{-n}$. Ces erreurs sont sommables, donc $\sum_n(Q_n-T)^2$ est d'espérance finie (Tonelli), donc finie presque sûrement : $Q_n\to T$ presque sûrement.

D'autre part $Q_n\le\max_i|\Delta_i|\cdot V_n$. La trajectoire est uniformément continue sur $[0,T]$, donc $\max_i|\Delta_i|\to0$. Si $V_n$ restait bornée (elle croît avec $n$), on aurait $Q_n\to0$, ce qui contredit $Q_n\to T>0$. Donc $V_n\to\infty$.`,
  steps: ['Rendre les erreurs sommables.', 'En déduire la convergence presque sûre de la somme des carrés.', 'Comparer somme des carrés et somme des valeurs absolues.', 'Utiliser la continuité uniforme.'],
  commonErrors: [
    { id: 'e-L2', description: t`Passer de $L^2$ à presque sûr sans argument.`, concept: 'proba-convergences' },
    { id: 'e-cont', description: 'Croire qu’une fonction continue est à variation bornée.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Calcule $\mathbb E[(Q_n-T)^2]$ pour un pas constant.`, t`Que dit $\mathbb E\big[\sum_n(Q_n-T)^2\big]<\infty$ ?`, t`Majore $\Delta_i^2$ par $\max_j|\Delta_j|\,|\Delta_i|$.`],
  rubric: rubric({
    hypotheses: 'La loi des accroissements et la continuité servent chacune une fois.',
    methode: t`Comparer $Q_n$ et $V_n$.`,
    validite: 'La sommabilité des erreurs est établie.',
    justifications: 'Tonelli et Heine sont cités.',
    conclusion: 'La variation est infinie, presque sûrement.',
  }),
  variant: {
    statement: t`Retrouver $V_n\to\infty$ sans utiliser la continuité, avec $\mathbb E[V_n]$ et $\operatorname{Var}(V_n)$. On donne $\mathbb E|G|=\sqrt{\frac{2s}\pi}$ pour $G\sim\mathcal N(0,s)$.`,
    solution: t`$\mathbb E[V_n]=2^n\sqrt{\frac{2T2^{-n}}\pi}=2^{n/2}\sqrt{\frac{2T}\pi}$ et, par indépendance, $\operatorname{Var}(V_n)=2^n\cdot T2^{-n}\big(1-\frac2\pi\big)=T\big(1-\frac2\pi\big)$. La moyenne explose, la variance ne bouge pas : par Tchebychev, les événements $\{V_n\le\frac12\mathbb E[V_n]\}$ ont des probabilités sommables, et $V_n\to\infty$ presque sûrement.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'variation-brownienne',
    spaces: [t`$B$ : mouvement brownien réel, $B_0=0$ ; $0=t_0<\dots<t_n=T$ : subdivision de $[0,T]$ de pas $\delta$ ; $\Delta_i=B_{t_{i+1}}-B_{t_i}$.`],
    hypotheses: [
      { id: 'loi', text: t`Les accroissements de $B$ sur des intervalles disjoints sont indépendants, et $B_t-B_s\sim\mathcal N(0,t-s)$.`, whenRemoved: t`$X_t=\sqrt t\,G$ a la bonne loi à chaque instant, mais une variation quadratique nulle.` },
      { id: 'cont', text: 'Les trajectoires sont continues (elle sert pour la variation totale).' },
    ],
    statement: t`$\mathbb E\Big[\big(\sum_i\Delta_i^2-T\big)^2\Big]=2\sum_i(t_{i+1}-t_i)^2\le2T\delta$ : la variation quadratique du mouvement brownien sur $[0,T]$ vaut $T$, la limite étant prise dans $L^2$. En conséquence, presque sûrement, la trajectoire n'est pas à variation bornée.`,
    conclusions: { autre: t`On retient $(dB_t)^2=dt$ : un accroissement sur une durée $h$ est de taille $\sqrt h$.` },
    sourceProof: 'complete',
    proofOutline: ['L’espérance de la somme des carrés est la durée.', 'Les carrés sont indépendants : la variance est 2∑h², majorée par 2Tδ.', 'Si la variation totale était finie, la somme des carrés tendrait vers 0.'],
    warnings: ['La limite est dans L². Elle est presque sûre le long des subdivisions dyadiques.', 'Pour une fonction de classe C¹, la même somme tend vers 0.'],
    usefulFor: 'C’est l’origine du terme supplémentaire de la formule d’Itô.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-variation-lisse',
      theoremId: 'variation-brownienne',
      title: 'Une fonction dérivable a une variation quadratique nulle',
      claim: t`Pour toute fonction continue sur $[0,1]$, la somme des carrés des accroissements tend vers $1$.`,
      correctStatement: 'C’est vrai pour le mouvement brownien. Pour une fonction de classe C¹, la limite est 0.',
      task: t`$x(t)=t$ sur $[0,1]$, coupé en $100$ intervalles égaux. Calculer $\sum_i\big(x(t_{i+1})-x(t_i)\big)^2$.`,
      check: { kind: 'rational', prompt: 'Somme des carrés', expected: '1/100' },
      explanation: t`$100\cdot\frac1{100^2}=\frac1{100}$, et avec $n$ intervalles $\frac1n\to0$. Pour le brownien, chaque carré est de taille $\frac1n$ au lieu de $\frac1{n^2}$.`,
      concept: 'proba-ito',
      source: complement('Complément : variation quadratique'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
