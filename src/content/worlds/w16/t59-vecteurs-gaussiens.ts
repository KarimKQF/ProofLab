/**
 * Résultat 59 — Conditionnement gaussien (cours de probabilités, chapitre 4, p. PDF 20–22).
 */
import { t, rubric, proba, FROM_PROBA } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'vecteurs-gaussiens.facile',
  theoremId: 'vecteurs-gaussiens',
  level: 'facile',
  title: 'Observer une coordonnée',
  statement: t`Le couple $(X,Y)$ est gaussien, avec $\mathbb E[X]=1$, $\mathbb E[Y]=3$, $\operatorname{Var}(X)=5$, $\operatorname{Var}(Y)=4$ et $\operatorname{Cov}(X,Y)=2$. On observe $Y=5$. Donner la moyenne et la variance de $X$ sachant cette observation.`,
  source: proba(20, 'Théorème 4.3'),
  prerequisites: [],
  concepts: ['proba-conditionnement', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-couple', kind: 'hypothese', text: t`$(X,Y)$ est gaussien, avec $m_X=1$, $m_Y=3$, $A=\operatorname{Var}X=5$, $B=\operatorname{Var}Y=4$, $C=\operatorname{Cov}(X,Y)=2$.` },
      { id: 'h-obs', kind: 'hypothese', text: t`On observe $Y=5$.` },
      { id: 'loi', kind: 'application-theoreme', text: t`Sachant $Y=y$, $X$ est gaussienne de moyenne $m_X+\frac CB(y-m_Y)$ et de variance $A-\frac{C^2}B$.` },
      { id: 'coef', kind: 'egalite', text: t`$\frac CB=\frac12$ : une unité d'écart sur $Y$ déplace la prédiction de $X$ d'une demi-unité.` },
      {
        id: 'valeurs',
        kind: 'egalite',
        text: t`Moyenne $1+\frac12(5-3)=2$, variance $5-\frac44=4$.`,
        masked: 'Moyenne et variance conditionnelles : à calculer.',
        check: { kind: 'rational-vector', prompt: 'Moyenne conditionnelle, puis variance conditionnelle', expected: ['2', '4'], labels: ['Moyenne', 'Variance'] },
      },
      { id: 'fin', kind: 'conclusion', text: t`Sachant $Y=5$, $X\sim\mathcal N(2,4)$ : la moyenne s'est déplacée et la variance a diminué.` },
      { id: 'x-B', kind: 'egalite', distractor: true, after: ['loi'], text: t`Moyenne $1+2(5-3)=5$ : on multiplie l'écart par la covariance.` },
      { id: 'x-vary', kind: 'consequence', distractor: true, after: ['loi'], text: t`Plus la valeur observée est loin de $3$, plus la variance conditionnelle est grande.` },
    ],
    justifications: [
      { id: 'j-thm', label: 'Conditionnement gaussien.', theorem: 'vecteurs-gaussiens' },
      { id: 'j-coef', label: 'Calculer le coefficient de régression.' },
      { id: 'j-eval', label: t`Remplacer $y$ par $5$.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-couple'], to: 'loi', by: 'j-thm' },
      { from: ['h-couple'], to: 'coef', by: 'j-coef' },
      { from: ['loi', 'coef', 'h-obs'], to: 'valeurs', by: 'j-eval' },
      { from: ['valeurs', 'loi'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-B',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`Le coefficient est $CB^{-1}$ : on divise par la variance de ce que l'on observe. Sinon le résultat dépendrait de l'unité choisie pour $Y$.`,
      },
      {
        conclusion: 'x-vary',
        verdict: 'incorrect',
        concept: 'proba-conditionnement',
        message: t`Pour un couple gaussien, la variance conditionnelle $A-\frac{C^2}B$ ne dépend pas de la valeur observée. Seule la moyenne en dépend.`,
      },
    ],
    removable: [],
  },
  solution: t`Le théorème donne la moyenne $m_X+CB^{-1}(y-m_Y)=1+\frac24(5-3)=2$ et la variance $A-CB^{-1}C=5-\frac{4}{4}=4$. Observer $Y$ a réduit la variance de $5$ à $4$.`,
  steps: ['Calculer le coefficient C/B.', 'Déplacer la moyenne.', 'Réduire la variance.'],
  commonErrors: [
    { id: 'e-B', description: 'Oublier de diviser par la variance de Y.', concept: 'calcul-exact' },
    { id: 'e-dep', description: 'Croire que la variance conditionnelle dépend de l’observation.', concept: 'proba-conditionnement' },
  ],
  hints: [t`Calcule d'abord $\frac CB$.`, t`Moyenne : $m_X+\frac CB(y-m_Y)$.`, t`Variance : $A-\frac{C^2}B$, sans $y$.`],
  rubric: rubric({
    hypotheses: 'Le couple est gaussien.',
    methode: 'Formule de conditionnement.',
    validite: 'Moyenne et variance sont exactes.',
    justifications: 'Le théorème est cité.',
    conclusion: 'L’effet de l’observation est interprété.',
  }),
  variant: {
    statement: t`Une mesure bruitée : $w\sim\mathcal N(0,1)$ et $y=w+\varepsilon$, avec $\varepsilon\sim\mathcal N(0,\frac14)$ indépendant de $w$. On observe $y=2$. Donner la moyenne et la variance de $w$ sachant $y$.`,
    solution: t`$A=1$, $C=\operatorname{Cov}(w,y)=1$, $B=1+\frac14=\frac54$. Moyenne : $\frac45\cdot2=\frac85$ ; variance : $1-\frac45=\frac15$. Le modèle ne recopie pas la mesure : il la combine avec l'information de départ.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$w\sim\mathcal N(0,1)$, $y=w+\varepsilon$, $\varepsilon\sim\mathcal N(0,\frac14)$ indépendant de $w$ ; on observe $y=2$.` },
        { id: 'couple', kind: 'egalite', text: t`$(w,y)$ est gaussien centré, avec $\operatorname{Var}(w)=1$, $\operatorname{Var}(y)=\frac54$ et $\operatorname{Cov}(w,y)=1$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`Sachant $y=2$ : moyenne $\frac85$, variance $\frac15$.`,
          masked: 'Moyenne et variance conditionnelles : à calculer.',
          check: { kind: 'rational-vector', prompt: 'Moyenne, puis variance', expected: ['8/5', '1/5'] },
        },
        { id: 'x-recopie', kind: 'egalite', distractor: true, after: ['couple'], text: t`La moyenne conditionnelle est $2$, la valeur mesurée.` },
      ],
      justifications: [
        { id: 'j-couple', label: 'Transformation linéaire d’un vecteur gaussien ; indépendance pour les covariances.' },
        { id: 'j-thm', label: 'Conditionnement gaussien.', theorem: 'vecteurs-gaussiens' },
      ],
      rules: [
        { from: ['h'], to: 'couple', by: 'j-couple' },
        { from: ['couple', 'h'], to: 'fin', by: 'j-thm' },
      ],
      traps: [
        {
          conclusion: 'x-recopie',
          verdict: 'incorrect',
          concept: 'proba-conditionnement',
          message: t`La mesure est bruitée : on la tire vers la moyenne de départ, avec le poids $\frac45$.`,
          counterexample: t`Si le bruit était énorme, la mesure n'apporterait presque rien et la moyenne resterait près de $0$.`,
        },
      ],
      removable: [],
    },
  },
  verification: FROM_PROBA,
};

const intermediaire: Exercise = {
  id: 'vecteurs-gaussiens.intermediaire',
  theoremId: 'vecteurs-gaussiens',
  level: 'intermediaire',
  title: 'Non corrélés, donc indépendants : seulement ensemble',
  statement: t`Soit $(X,Y)$ un vecteur gaussien, avec $X\in\mathbb R^p$, $Y\in\mathbb R^q$ et $\operatorname{Cov}(X,Y)=0$. Montrer que $X$ et $Y$ sont indépendants, à l'aide de la fonction caractéristique.`,
  source: proba(20, 'Proposition 4.2'),
  prerequisites: [],
  concepts: ['proba-correlation', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-gauss', kind: 'hypothese', text: t`$(X,Y)$ est un vecteur gaussien : toute combinaison linéaire de ses coordonnées est gaussienne.` },
      { id: 'h-cov', kind: 'hypothese', text: t`$\operatorname{Cov}(X,Y)=0$.` },
      { id: 'fc', kind: 'egalite', text: t`$\mathbb E\big[e^{i(s\cdot X+t\cdot Y)}\big]=\exp\big(i\,\mathbb E[s\cdot X+t\cdot Y]-\frac12\operatorname{Var}(s\cdot X+t\cdot Y)\big)$.` },
      { id: 'var', kind: 'egalite', text: t`$\operatorname{Var}(s\cdot X+t\cdot Y)=\operatorname{Var}(s\cdot X)+\operatorname{Var}(t\cdot Y)$.` },
      { id: 'prod', kind: 'egalite', text: t`$\mathbb E\big[e^{i(s\cdot X+t\cdot Y)}\big]=\mathbb E\big[e^{is\cdot X}\big]\,\mathbb E\big[e^{it\cdot Y}\big]$ pour tous $s,t$.` },
      { id: 'fin', kind: 'conclusion', text: t`$X$ et $Y$ sont indépendants.` },
      { id: 'x-chacun', kind: 'consequence', distractor: true, text: t`Il suffit que $X$ et $Y$ soient chacun gaussiens et non corrélés.` },
      { id: 'x-general', kind: 'consequence', distractor: true, after: ['var'], text: 'Deux variables non corrélées sont toujours indépendantes.' },
    ],
    justifications: [
      { id: 'j-fc', label: t`$s\cdot X+t\cdot Y$ est une gaussienne réelle, et $\mathbb E[e^{iU}]=e^{i\mathbb E[U]-\frac12\operatorname{Var}U}$ pour $U$ gaussienne.` },
      { id: 'j-var', label: t`Le terme croisé est $2\,s^\top\operatorname{Cov}(X,Y)\,t=0$.` },
      { id: 'j-prod', label: 'L’exponentielle d’une somme est un produit.' },
      { id: 'j-indep', label: 'Une fonction caractéristique qui se factorise caractérise l’indépendance.' },
      { id: 'j-thm', label: 'Propriétés des vecteurs gaussiens.', theorem: 'vecteurs-gaussiens' },
    ],
    rules: [
      { from: ['h-gauss'], to: 'fc', by: 'j-fc' },
      { from: ['h-cov'], to: 'var', by: 'j-var' },
      { from: ['fc', 'var'], to: 'prod', by: 'j-prod' },
      { from: ['prod'], to: 'fin', by: 'j-indep' },
    ],
    traps: [
      {
        conclusion: 'x-chacun',
        verdict: 'incorrect',
        concept: 'proba-correlation',
        message: 'C’est le vecteur entier qui doit être gaussien, pas seulement chaque coordonnée.',
        counterexample: t`$X\sim\mathcal N(0,1)$ et $Y=\eta X$, avec $\eta=\pm1$ équiprobable et indépendant de $X$ : $Y\sim\mathcal N(0,1)$, $\operatorname{Cov}(X,Y)=0$, mais $|Y|=|X|$.`,
      },
      {
        conclusion: 'x-general',
        verdict: 'incorrect',
        concept: 'proba-correlation',
        message: 'La covariance ne voit que les relations affines.',
        counterexample: t`$Z\sim\mathcal N(0,1)$ : $Z$ et $Z^2-1$ ont une covariance $\mathbb E[Z^3]=0$, mais la seconde est une fonction de la première.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est ce que l’on démontre.' },
    ],
    removable: [
      {
        hypothesis: 'h-gauss',
        label: 'Ne plus supposer le vecteur gaussien',
        necessary: true,
        explanation: 'La fonction caractéristique ne dépend plus seulement de la moyenne et de la covariance.',
        counterexample: t`$X\sim\mathcal N(0,1)$ et $Y=\eta X$ avec un signe $\eta$ au hasard : non corrélés, mais $|X|=|Y|$.`,
      },
    ],
  },
  solution: t`$U=s\cdot X+t\cdot Y$ est gaussienne, donc $\mathbb E[e^{iU}]=e^{i\mathbb E[U]-\frac12\operatorname{Var}U}$. Comme $\operatorname{Cov}(X,Y)=0$, $\operatorname{Var}U=\operatorname{Var}(s\cdot X)+\operatorname{Var}(t\cdot Y)$, et l'exponentielle se factorise en $\mathbb E[e^{is\cdot X}]\,\mathbb E[e^{it\cdot Y}]$. Cette factorisation, pour tous $s$ et $t$, caractérise l'indépendance.`,
  steps: ['Écrire la fonction caractéristique d’une gaussienne réelle.', 'Simplifier la variance.', 'Factoriser.', 'Conclure.'],
  commonErrors: [
    { id: 'e-chacun', description: 'Se contenter de coordonnées gaussiennes.', concept: 'proba-correlation' },
    { id: 'e-reciproque', description: 'Étendre le résultat à des variables quelconques.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Quelle est la loi de $s\cdot X+t\cdot Y$ ?`, t`Développe la variance de cette somme.`, 'Comment reconnaît-on l’indépendance sur la fonction caractéristique ?'],
  rubric: rubric({
    hypotheses: 'Le caractère gaussien du vecteur entier est utilisé.',
    methode: 'Fonction caractéristique.',
    validite: 'Le terme croisé est bien celui de la covariance.',
    justifications: 'Le critère d’indépendance est cité.',
    conclusion: 'Indépendance des deux blocs.',
  }),
  variant: {
    statement: t`Soit $(X,Y)$ gaussien centré dans $\mathbb R^2$, avec $\operatorname{Var}X=\operatorname{Var}Y$. Montrer que $X+Y$ et $X-Y$ sont indépendantes.`,
    solution: t`$(X+Y,X-Y)$ est une transformation linéaire d'un vecteur gaussien : il est gaussien. $\operatorname{Cov}(X+Y,X-Y)=\operatorname{Var}X-\operatorname{Var}Y=0$, donc les deux variables sont indépendantes.`,
  },
  verification: FROM_PROBA,
};

const difficile: Exercise = {
  id: 'vecteurs-gaussiens.difficile',
  theoremId: 'vecteurs-gaussiens',
  level: 'difficile',
  title: 'Démontrer la formule de conditionnement par un résidu',
  statement: t`Soit $(X,Y)$ gaussien, de moyennes $m_X,m_Y$, avec $A=\operatorname{Cov}(X)$, $B=\operatorname{Cov}(Y)$ inversible et $C=\operatorname{Cov}(X,Y)$. On pose $R=X-m_X-CB^{-1}(Y-m_Y)$. Montrer que $R$ est indépendant de $Y$, et en déduire la loi de $X$ sachant $Y=y$ ainsi que $\mathbb E[X\mid Y]$.`,
  source: proba(20, 'Théorème 4.3'),
  prerequisites: [],
  concepts: ['proba-conditionnement', 'proba-correlation', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-gauss', kind: 'hypothese', text: t`$(X,Y)$ est un vecteur gaussien, de moyennes $m_X,m_Y$ et de covariances $A$, $B$, $C$.` },
      { id: 'h-R', kind: 'definition', text: t`$R=X-m_X-CB^{-1}(Y-m_Y)$, où $B$ est inversible.` },
      { id: 'couple', kind: 'consequence', text: t`$(R,Y)$ est un vecteur gaussien, et $R$ est centré.` },
      { id: 'cov', kind: 'egalite', text: t`$\operatorname{Cov}(R,Y)=C-CB^{-1}B=0$.` },
      { id: 'indep', kind: 'consequence', text: t`$R$ et $Y$ sont indépendants.` },
      { id: 'covR', kind: 'egalite', text: t`$\operatorname{Cov}(R)=A-CB^{-1}C^\top$.` },
      { id: 'loi', kind: 'consequence', text: t`Sachant $Y=y$ : $X=m_X+CB^{-1}(y-m_Y)+R$, où $R\sim\mathcal N(0,A-CB^{-1}C^\top)$.` },
      { id: 'esp', kind: 'egalite', text: t`$\mathbb E[X\mid Y]=m_X+CB^{-1}(Y-m_Y)$.` },
      { id: 'fin', kind: 'conclusion', text: t`$X\mid Y=y\sim\mathcal N\big(m_X+CB^{-1}(y-m_Y),\;A-CB^{-1}C^\top\big)$, et la meilleure prédiction est affine.` },
      { id: 'x-plus', kind: 'egalite', distractor: true, after: ['indep'], text: t`$\operatorname{Cov}(R)=A+CB^{-1}C^\top$, car les variances s'ajoutent.` },
      { id: 'x-densite', kind: 'consequence', distractor: true, text: t`Il suffit de diviser la densité de $(X,Y)$ par celle de $Y$ : ce calcul couvre tous les cas du théorème.` },
    ],
    justifications: [
      { id: 'j-affine', label: 'Transformation affine d’un vecteur gaussien.' },
      { id: 'j-cov', label: t`Bilinéarité : $\operatorname{Cov}(CB^{-1}Y,Y)=CB^{-1}B$.` },
      { id: 'j-indep', label: 'Blocs non corrélés d’un même vecteur gaussien (exercice intermédiaire).' },
      { id: 'j-covR', label: t`$\operatorname{Cov}(X)=\operatorname{Cov}(CB^{-1}Y)+\operatorname{Cov}(R)$ et $\operatorname{Cov}(CB^{-1}Y)=CB^{-1}C^\top$.` },
      { id: 'j-loi', label: t`À $Y=y$ fixé, la partie affine est déterministe et $R$ garde sa loi.` },
      { id: 'j-esp', label: t`$X-m_X-CB^{-1}(Y-m_Y)=R$ est centré et indépendant de $Y$, donc orthogonal à $L^2(\sigma(Y))$.`, theorem: 'esperance-conditionnelle' },
      { id: 'j-syn', label: 'Bilan.' },
      { id: 'j-thm', label: 'Conditionnement gaussien.', theorem: 'vecteurs-gaussiens' },
    ],
    rules: [
      { from: ['h-gauss', 'h-R'], to: 'couple', by: 'j-affine' },
      { from: ['h-gauss', 'h-R'], to: 'cov', by: 'j-cov' },
      { from: ['couple', 'cov'], to: 'indep', by: 'j-indep' },
      { from: ['indep', 'h-R', 'h-gauss'], to: 'covR', by: 'j-covR' },
      { from: ['indep', 'covR', 'couple'], to: 'loi', by: 'j-loi' },
      { from: ['indep', 'couple', 'h-R'], to: 'esp', by: 'j-esp' },
      { from: ['loi', 'esp'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-plus',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`C'est la variance de $X$ qui est la somme : $A=CB^{-1}C^\top+\operatorname{Cov}(R)$. Observer ne peut pas augmenter l'incertitude dans ce modèle.`,
        counterexample: t`$X=Y$ : $A=B=C$ et $\operatorname{Cov}(R)=0$, pas $2A$.`,
      },
      {
        conclusion: 'x-densite',
        verdict: 'incorrect',
        concept: 'justification-absente',
        message: t`Si la covariance du couple est singulière, il n'a pas de densité, alors que le théorème ne demande que $B$ inversible.`,
        counterexample: t`$X=Y\sim\mathcal N(0,1)$ : le couple vit sur une droite, sans densité, et $X\mid Y=y$ est la constante $y$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-gauss',
        label: 'Ne plus supposer le vecteur gaussien',
        necessary: true,
        explanation: 'R reste non corrélé à Y, mais il n’en est plus indépendant.',
        counterexample: t`$Y\sim\mathcal N(0,1)$ et $X=Y^2$ : $C=\mathbb E[Y^3]=0$, donc $R=Y^2-1$, qui est une fonction de $Y$.`,
      },
    ],
  },
  solution: t`$(R,Y)$ est une transformation affine de $(X,Y)$ : c'est un vecteur gaussien, et $R$ est centré. $\operatorname{Cov}(R,Y)=C-CB^{-1}B=0$, donc $R$ et $Y$ sont indépendants. Comme $X-m_X=CB^{-1}(Y-m_Y)+R$ est une somme de termes indépendants, $A=CB^{-1}BB^{-1}C^\top+\operatorname{Cov}(R)$, soit $\operatorname{Cov}(R)=A-CB^{-1}C^\top$.

Quand $Y=y$, $X$ est la somme de la constante $m_X+CB^{-1}(y-m_Y)$ et de $R$, dont la loi ne change pas : c'est la loi annoncée. Enfin $R$ est centré et indépendant de $Y$, donc orthogonal à toute fonction de $Y$ de carré intégrable : $m_X+CB^{-1}(Y-m_Y)$ est la projection de $X$, c'est-à-dire $\mathbb E[X\mid Y]$.`,
  steps: ['Introduire le résidu.', 'Montrer qu’il est non corrélé, donc indépendant de Y.', 'Calculer sa covariance.', 'En déduire la loi conditionnelle et la projection.'],
  commonErrors: [
    { id: 'e-signe', description: 'Ajouter le terme de covariance au lieu de le retrancher.', concept: 'calcul-exact' },
    { id: 'e-indep', description: 'Passer de non corrélé à indépendant sans citer le caractère gaussien.', concept: 'proba-correlation' },
  ],
  hints: [t`Calcule $\operatorname{Cov}(R,Y)$.`, 'Pourquoi « non corrélé » donne-t-il ici « indépendant » ?', t`Écris $X=m_X+CB^{-1}(Y-m_Y)+R$ et fixe $Y=y$.`],
  rubric: rubric({
    hypotheses: 'B est inversible et le vecteur est gaussien.',
    methode: 'Décomposition en partie prédite et résidu.',
    validite: 'La covariance du résidu est exacte.',
    justifications: 'Le passage à l’indépendance est justifié.',
    conclusion: 'Loi conditionnelle et espérance conditionnelle sont données.',
  }),
  variant: {
    statement: t`Montrer que $A-CB^{-1}C^\top$ est une matrice symétrique positive, et que $A-(A-CB^{-1}C^\top)$ l'est aussi. Interpréter.`,
    solution: t`$A-CB^{-1}C^\top=\operatorname{Cov}(R)$ est une covariance, donc symétrique positive. La différence $CB^{-1}C^\top=\operatorname{Cov}(CB^{-1}Y)$ en est une aussi. L'incertitude ne peut que diminuer : c'est la formule de la variance totale, avec une variance conditionnelle constante.`,
  },
  verification: FROM_PROBA,
};

const mod: TheoremModule = {
  theorem: {
    id: 'vecteurs-gaussiens',
    spaces: [t`$X\in\mathbb R^p$ et $Y\in\mathbb R^q$ vecteurs aléatoires ; $m_X,m_Y$ leurs moyennes ; $A=\operatorname{Cov}(X)$, $B=\operatorname{Cov}(Y)$, $C=\operatorname{Cov}(X,Y)$.`],
    hypotheses: [
      { id: 'gauss', text: t`$(X,Y)$ est un vecteur gaussien : toute combinaison linéaire de ses coordonnées est gaussienne.`, whenRemoved: t`$X\sim\mathcal N(0,1)$ et $Y=\eta X$ avec un signe $\eta$ au hasard : non corrélés, mais dépendants.` },
      { id: 'B', text: t`$B$ est inversible.`, whenRemoved: 'La formule reste vraie en remplaçant l’inverse par le pseudo-inverse.' },
    ],
    statement: t`Si $C=0$, alors $X$ et $Y$ sont indépendants. En général, la loi de $X$ sachant $Y=y$ est la loi gaussienne $\mathcal N\big(m_X+CB^{-1}(y-m_Y),\;A-CB^{-1}C^\top\big)$. L'espérance conditionnelle $\mathbb E[X\mid Y]$ est donc une fonction affine de $Y$, et la covariance conditionnelle ne dépend pas de $y$.`,
    conclusions: { autre: t`$A-CB^{-1}C^\top$ est le complément de Schur de $B$ : une matrice symétrique positive.` },
    sourceProof: 'complete',
    proofOutline: ['Fonction caractéristique : non corrélés entraîne indépendants.', t`Le résidu $R=X-m_X-CB^{-1}(Y-m_Y)$ est non corrélé à $Y$.`, t`Lire la loi de $X$ quand $Y$ est fixé.`],
    warnings: ['Des coordonnées gaussiennes ne suffisent pas : c’est le vecteur qui doit l’être.', t`$\Sigma_{ij}=0$ signifie indépendance ; $(\Sigma^{-1})_{ij}=0$ signifie indépendance conditionnelle aux autres coordonnées.`],
    usefulFor: 'Régression, filtre de Kalman, processus gaussiens : toute la mise à jour tient dans cette formule.',
    verification: FROM_PROBA,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-gaussien-signe',
      theoremId: 'vecteurs-gaussiens',
      title: 'Deux gaussiennes non corrélées, mais dépendantes',
      claim: t`Si $X$ et $Y$ sont gaussiennes et $\operatorname{Cov}(X,Y)=0$, alors elles sont indépendantes.`,
      correctStatement: t`Il faut que le couple $(X,Y)$ soit un vecteur gaussien.`,
      task: t`$X\sim\mathcal N(0,1)$ et $Y=\eta X$, avec $\eta=\pm1$ équiprobable, indépendant de $X$. Calculer $\operatorname{Cov}(X^2,Y^2)$, sachant que $\mathbb E[X^4]=3$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\operatorname{Cov}(X^2,Y^2)$`, expected: '2' },
      explanation: t`$Y^2=X^2$, donc $\operatorname{Cov}(X^2,Y^2)=\operatorname{Var}(X^2)=3-1=2\ne0$ : $X$ et $Y$ ne sont pas indépendantes. D'ailleurs $X+Y$ vaut $0$ avec probabilité $\frac12$ : ce n'est pas une gaussienne.`,
      concept: 'proba-correlation',
      source: proba(20, 'Point de vigilance du § 4.1'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
