/**
 * Résultat 54 — Borne de Hijazi–Montiel–Zhang : λ₁(Σ) ≥ ½ min H si R ≥ 0 et H > 0.
 * Démonstration par le problème au bord MIT et la formule de Reilly spinorielle.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'borne-bord.facile',
  theoremId: 'borne-bord',
  level: 'facile',
  title: 'Quelle courbure un bord rond peut-il avoir ?',
  statement: t`Soit $\Omega$ une variété compacte de dimension $3$, spinorielle, de courbure scalaire $R\ge0$, dont le bord $\Sigma$ est isométrique à la sphère ronde de rayon $3$, avec $H>0$. On rappelle que la première valeur propre positive de Dirac de la sphère $S^2$ de rayon $r$ est $\frac1r$. Quel est le plus grand minimum possible de $H$ ?`,
  source: complement('Application directe'),
  prerequisites: [],
  concepts: ['hypotheses-theoreme', 'spin-condition-necessaire', 'spin-courbure-moyenne'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-omega', kind: 'hypothese', text: t`$\Omega$ est compacte, spinorielle, $R\ge0$ dans $\Omega$ et $H>0$ sur $\Sigma$.` },
      { id: 'h-sphere', kind: 'hypothese', text: t`$\Sigma$ est isométrique à la sphère ronde de rayon $3$ : $\lambda_1(\Sigma)=\frac13$.` },
      { id: 'borne', kind: 'application-theoreme', text: t`$\lambda_1(\Sigma)\ge\frac12\min_\Sigma H$.` },
      {
        id: 'min',
        kind: 'inegalite',
        text: t`$\min_\Sigma H\le2\lambda_1(\Sigma)=\frac23$.`,
        masked: t`$\min_\Sigma H\le2\lambda_1(\Sigma)$ : valeur du majorant à calculer.`,
        check: { kind: 'rational', prompt: t`Majorant de $\min_\Sigma H$`, expected: '2/3' },
      },
      { id: 'boule', kind: 'egalite', text: t`La boule de rayon $3$ de $\mathbb R^3$ a pour courbure moyenne $H=\frac23$ : la borne est atteinte.` },
      { id: 'fin', kind: 'conclusion', text: t`Le plus grand minimum possible de $H$ est $\frac23$ : aucun remplissage à courbure scalaire positive ne fait mieux que la boule.` },
      { id: 'x-partout', kind: 'inegalite', distractor: true, after: ['borne'], text: t`$H\le\frac23$ en tout point de $\Sigma$.` },
      { id: 'x-sansR', kind: 'consequence', distractor: true, after: ['borne'], text: t`Cette borne reste vraie sans hypothèse sur la courbure scalaire de $\Omega$.` },
    ],
    justifications: [
      { id: 'j-hmz', label: 'Borne de Hijazi–Montiel–Zhang.', theorem: 'borne-bord' },
      { id: 'j-calc', label: t`Multiplier par $2$ et remplacer $\lambda_1$.` },
      { id: 'j-boule', label: t`$H=\frac2r$ pour la sphère de rayon $r$ de $\mathbb R^3$.`, theorem: 'courbure-moyenne' },
      { id: 'j-syn', label: 'Majorant et exemple qui l’atteint.' },
    ],
    rules: [
      { from: ['h-omega'], to: 'borne', by: 'j-hmz' },
      { from: ['borne', 'h-sphere'], to: 'min', by: 'j-calc' },
      { from: ['h-sphere'], to: 'boule', by: 'j-boule' },
      { from: ['min', 'boule'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-partout',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: 'Le théorème majore le minimum de H, pas toutes ses valeurs : H peut être grand à certains endroits s’il est plus petit ailleurs.',
      },
      {
        conclusion: 'x-sansR',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`Sans $R\ge0$, la borne est fausse.`,
        counterexample: t`Boule hyperbolique de rayon $\rho$ (où $R=-6$) dont le bord est une sphère ronde de rayon $\sinh\rho$ : $H=2\coth\rho>\frac2{\sinh\rho}=2\lambda_1$.`,
      },
    ],
    removable: [],
  },
  solution: t`La borne donne $\frac13=\lambda_1(\Sigma)\ge\frac12\min H$, donc $\min H\le\frac23$. La boule euclidienne de rayon $3$ a pour bord cette sphère, avec $H=\frac23$ et $R=0$ : le majorant est atteint.`,
  steps: ['Vérifier les hypothèses.', 'Appliquer la borne.', 'Chercher un exemple qui l’atteint.'],
  commonErrors: [
    { id: 'e-partout', description: 'Majorer H partout au lieu de son minimum.', concept: 'hypotheses-theoreme' },
    { id: 'e-demi', description: 'Oublier le facteur 2.', concept: 'calcul-exact' },
  ],
  hints: [t`Que dit la borne sur $\min H$ quand on connaît $\lambda_1(\Sigma)$ ?`, t`Multiplie $\lambda_1(\Sigma)$ par $2$.`, 'Pour montrer que c’est optimal, cherche un domaine de l’espace euclidien.'],
  rubric: rubric({
    hypotheses: 'R ≥ 0, H > 0 et la compacité sont vérifiés.',
    methode: 'Lecture de la borne comme une contrainte sur H.',
    validite: 'La valeur est exacte.',
    justifications: 'L’exemple de la boule est vérifié.',
    conclusion: 'L’optimalité est énoncée.',
  }),
  variant: {
    statement: t`En dimension $4$, le bord est isométrique à la sphère ronde $S^3$ de rayon $r=2$, dont la première valeur propre positive de Dirac est $\frac{3}{2r}$. Majorer $\min_\Sigma H$.`,
    solution: t`$\lambda_1=\frac34$, donc $\min H\le\frac32$, valeur atteinte par la boule de rayon $2$ de $\mathbb R^4$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$\Omega$ est compacte, spinorielle, $R\ge0$, $H>0$ sur $\Sigma$, et $\lambda_1(\Sigma)=\frac34$.` },
        { id: 'borne', kind: 'application-theoreme', text: t`$\frac34\ge\frac12\min_\Sigma H$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\min_\Sigma H\le\frac32$.`,
          masked: t`Majorant de $\min_\Sigma H$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Majorant de $\min_\Sigma H$`, expected: '3/2' },
        },
        { id: 'x-remplir', kind: 'consequence', distractor: true, after: ['borne'], text: t`Pour toute fonction $H>0$ telle que $\min H\le\frac32$, il existe un tel $\Omega$.` },
      ],
      justifications: [
        { id: 'j-hmz', label: 'Borne de Hijazi–Montiel–Zhang.', theorem: 'borne-bord' },
        { id: 'j-calc', label: t`Multiplier par $2$.` },
      ],
      rules: [
        { from: ['h'], to: 'borne', by: 'j-hmz' },
        { from: ['borne'], to: 'fin', by: 'j-calc' },
      ],
      traps: [
        {
          conclusion: 'x-remplir',
          verdict: 'incorrect',
          concept: 'spin-condition-necessaire',
          message: 'La borne est une condition nécessaire : elle exclut des bords, elle ne construit aucun remplissage.',
          counterexample: t`$H$ peut avoir un petit minimum et être immense ailleurs : d'autres obstructions interviennent, comme une majoration de $\int_\Sigma H$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'borne-bord.intermediaire',
  theoremId: 'borne-bord',
  level: 'intermediaire',
  title: 'Que se passe-t-il quand la borne est atteinte ?',
  statement: t`On garde les hypothèses : $\Omega$ compacte, connexe, spinorielle, $R\ge0$, $H>0$. La démonstration de la borne fournit un spineur $\psi$ sur $\Omega$, non nul sur $\Sigma$, avec $D\psi=0$ et
$$0\le\int_\Omega\Big(|\nabla\psi|^2+\frac R4|\psi|^2\Big)+\frac12\int_\Sigma(H-\min H)|\psi|^2\le\Big(\lambda-\frac12\min H\Big)\int_\Sigma|\psi|^2.$$
Montrer que si $\lambda=\frac12\min H$, alors $\psi$ est parallèle, $H$ est constante et $\Omega$ est Ricci-plate.`,
  source: complement('Cas d’égalité'),
  prerequisites: [],
  concepts: ['justification-absente', 'hypotheses-theoreme', 'spin-courbure-moyenne'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-psi', kind: 'hypothese', text: t`$\Omega$ est connexe, $R\ge0$, $H>0$ ; $\psi$ n'est pas nul sur $\Sigma$ et vérifie l'inégalité de l'énoncé.` },
      { id: 'h-egal', kind: 'hypothese', text: t`$\lambda=\frac12\min_\Sigma H$.` },
      { id: 'nul', kind: 'egalite', text: t`$\int_\Omega\big(|\nabla\psi|^2+\frac R4|\psi|^2\big)+\frac12\int_\Sigma(H-\min H)|\psi|^2=0$.` },
      { id: 'par', kind: 'consequence', text: t`$\nabla\psi=0$ dans $\Omega$.` },
      { id: 'norme', kind: 'consequence', text: t`$|\psi|$ est constante et strictement positive.` },
      { id: 'H', kind: 'egalite', text: t`$H=\min_\Sigma H$ partout : $H$ est constante.` },
      { id: 'ricci', kind: 'consequence', text: t`$\operatorname{Ric}=0$ dans $\Omega$.` },
      { id: 'fin', kind: 'conclusion', text: t`Dans le cas d'égalité, $\Omega$ est Ricci-plate, porte un spineur parallèle non nul, et son bord a une courbure moyenne constante.` },
      { id: 'x-plat', kind: 'consequence', distractor: true, after: ['ricci'], text: t`$\Omega$ est donc un domaine de l'espace euclidien, en toute dimension.` },
      { id: 'x-recip', kind: 'consequence', distractor: true, after: ['par'], text: t`Réciproquement, dès que $\Omega$ porte un spineur parallèle non nul, l'égalité a lieu.` },
    ],
    justifications: [
      { id: 'j-zero', label: 'Une quantité comprise entre 0 et 0 est nulle.' },
      { id: 'j-somme', label: 'Une somme de termes positifs est nulle : chacun est nul.' },
      { id: 'j-connexe', label: t`$|\psi|^2$ a une dérivée nulle, $\Omega$ est connexe, et $\psi$ n'est pas nul sur $\Sigma$.` },
      { id: 'j-H', label: t`$(H-\min H)|\psi|^2\ge0$ est d'intégrale nulle, et $|\psi|>0$.` },
      { id: 'j-ricci', label: t`$0=R^S(X,Y)\psi$ ; en multipliant par $e_i$ et en sommant, $\operatorname{Ric}(X)\cdot\psi=0$.`, theorem: 'lichnerowicz' },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-psi', 'h-egal'], to: 'nul', by: 'j-zero' },
      { from: ['nul', 'h-psi'], to: 'par', by: 'j-somme' },
      { from: ['par', 'h-psi'], to: 'norme', by: 'j-connexe' },
      { from: ['nul', 'norme'], to: 'H', by: 'j-H' },
      { from: ['par', 'norme'], to: 'ricci', by: 'j-ricci' },
      { from: ['par', 'H', 'ricci'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-plat',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`En dimension $3$, Ricci-plat entraîne plat. En dimension $4$ et plus, il existe des variétés Ricci-plates non plates qui portent des spineurs parallèles.`,
        counterexample: 'Les surfaces K3, de dimension réelle 4, avec leur métrique de Calabi–Yau.',
      },
      {
        conclusion: 'x-recip',
        verdict: 'incorrect',
        concept: 'spin-courbure-moyenne',
        message: t`Il faut aussi que $H$ soit constante.`,
        counterexample: t`L'intérieur d'un ellipsoïde de $\mathbb R^3$ porte des spineurs parallèles, mais $H$ n'est pas constante au bord : l'inégalité est stricte.`,
      },
    ],
    removable: [
      {
        hypothesis: 'h-egal',
        label: 'Ne plus supposer l’égalité',
        necessary: true,
        explanation: 'Sans égalité, on obtient seulement une borne sur l’intégrale de |∇ψ|².',
        counterexample: t`L'intérieur d'un ellipsoïde de $\mathbb R^3$ qui n'est pas une boule : $H$ n'est pas constante au bord.`,
      },
    ],
  },
  solution: t`Si $\lambda=\frac12\min H$, le membre de droite est nul. Les trois termes de gauche sont positifs, donc nuls. D'abord $\nabla\psi=0$ : $|\psi|$ est constante, et strictement positive car $\psi$ n'est pas nul sur $\Sigma$. Ensuite $\int_\Sigma(H-\min H)|\psi|^2=0$ donne $H=\min H$ partout. Enfin, un spineur parallèle vérifie $R^S(X,Y)\psi=0$ ; le calcul de Lichnerowicz donne $\operatorname{Ric}(X)\cdot\psi=0$, donc $|\operatorname{Ric}(X)|\,|\psi|=0$ et $\operatorname{Ric}=0$.`,
  steps: ['Annuler le membre de droite.', 'En déduire que chaque terme est nul.', 'Lire les conséquences sur ψ, H et la courbure.'],
  commonErrors: [
    { id: 'e-plat', description: 'Conclure « plat » en toute dimension.', concept: 'hypotheses-theoreme' },
    { id: 'e-norme', description: 'Oublier de montrer que |ψ| > 0.', concept: 'justification-absente' },
  ],
  hints: ['Que devient le membre de droite quand λ = ½ min H ?', 'Trois termes positifs de somme nulle : que valent-ils ?', t`Pour $H$, utilise que $|\psi|$ est constante et non nulle.`],
  rubric: rubric({
    hypotheses: 'La connexité et R ≥ 0 sont utilisées.',
    methode: 'Étude du cas d’égalité dans une chaîne d’inégalités.',
    validite: 'Chaque terme est annulé séparément.',
    justifications: 'La positivité stricte de |ψ| est démontrée.',
    conclusion: 'Les trois conséquences sont énoncées, sans surinterprétation.',
  }),
  variant: {
    statement: t`En dimension $3$, montrer que l'égalité force $\Omega$ à être plate, et que $H$ est alors constante sur un bord dont la première valeur propre vaut $\frac H2$.`,
    solution: t`En dimension $3$, la courbure est déterminée par le tenseur de Ricci : $\operatorname{Ric}=0$ entraîne que $\Omega$ est plate. Le spineur parallèle restreint à $\Sigma$ vérifie $\mathcal D\psi=\frac H2\psi$, avec $H$ constante : $\frac H2$ est valeur propre, et la borne dit que c'est la première.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'borne-bord.difficile',
  theoremId: 'borne-bord',
  level: 'difficile',
  title: 'Démontrer la borne avec le problème MIT',
  statement: t`Soit $\Omega$ compacte spinorielle à bord $\Sigma$, avec $R\ge0$ et $H>0$. Soit $\lambda>0$ une valeur propre de $\mathcal D$ et $\varphi$ un vecteur propre. On pose $P_\pm=\frac12(1\pm i\nu\cdot)$ et $\varphi_\pm=P_\pm\varphi$. À l'aide de la solution $\psi$ du problème $D\psi=0$, $P_+\psi=\varphi_+$ sur $\Sigma$, montrer que $\lambda\ge\frac12\min_\Sigma H$.`,
  source: complement('Démonstration de Hijazi, Montiel et Zhang'),
  prerequisites: [],
  concepts: ['spin-moitie-bord', 'spin-courbure-moyenne', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-omega', kind: 'hypothese', text: t`$\Omega$ est compacte, spinorielle, à bord $\Sigma$, avec $H>0$.` },
      { id: 'h-R', kind: 'hypothese', text: t`$R\ge0$ dans $\Omega$.` },
      { id: 'h-phi', kind: 'hypothese', text: t`$\mathcal D\varphi=\lambda\varphi$ avec $\lambda>0$, $\varphi\neq0$, et $\varphi_\pm=P_\pm\varphi$.` },
      { id: 'echange', kind: 'egalite', text: t`$\mathcal D\varphi_+=\lambda\varphi_-$, $\mathcal D\varphi_-=\lambda\varphi_+$ et $\|\varphi_+\|=\|\varphi_-\|\ne0$ dans $L^2(\Sigma)$.` },
      { id: 'mit', kind: 'application-theoreme', text: t`Il existe $\psi$ sur $\Omega$ avec $D\psi=0$ et $P_+\psi=\varphi_+$ sur $\Sigma$.` },
      { id: 'moitie', kind: 'egalite', text: t`$\|P_-\psi\|=\|P_+\psi\|=\|\varphi_+\|$, donc $\int_\Sigma|\psi|^2=2\|\varphi_+\|^2$.` },
      { id: 'reilly', kind: 'inegalite', text: t`$\int_\Sigma\langle\mathcal D\psi,\psi\rangle-\int_\Sigma\frac H2|\psi|^2=\int_\Omega\big(|\nabla\psi|^2+\frac R4|\psi|^2\big)\ge0$.` },
      { id: 'bord', kind: 'inegalite', text: t`$\int_\Sigma\langle\mathcal D\psi,\psi\rangle=2\lambda\operatorname{Re}\int_\Sigma\langle\varphi_-,P_-\psi\rangle\le2\lambda\,\|\varphi_+\|^2$.` },
      { id: 'courbure', kind: 'inegalite', text: t`$\int_\Sigma\frac H2|\psi|^2\ge\min_\Sigma H\cdot\|\varphi_+\|^2$.` },
      { id: 'fin', kind: 'conclusion', text: t`$(2\lambda-\min_\Sigma H)\,\|\varphi_+\|^2\ge0$, donc $\lambda\ge\frac12\min_\Sigma H$.` },
      { id: 'x-prolonge', kind: 'consequence', distractor: true, after: ['echange'], text: t`Il existe $\psi$ sur $\Omega$ avec $D\psi=0$ et $\psi=\varphi$ sur $\Sigma$ tout entier.` },
      { id: 'x-perte', kind: 'inegalite', distractor: true, after: ['mit'], text: t`$\int_\Sigma\langle\mathcal D\psi,\psi\rangle=\lambda\int_\Sigma|\psi|^2$, car $\varphi$ est un vecteur propre.` },
    ],
    justifications: [
      { id: 'j-echange', label: t`$\mathcal D$ anticommute avec $\nu\cdot$, donc $\mathcal DP_\pm=P_\mp\mathcal D$ ; $\mathcal D$ est auto-adjoint et $\lambda\ne0$.` },
      { id: 'j-mit', label: 'Problème au bord MIT.', theorem: 'probleme-mit' },
      { id: 'j-moitie', label: t`Si $D\psi=0$, les deux moitiés de $\psi$ ont la même norme au bord.`, theorem: 'conditions-bord' },
      { id: 'j-reilly', label: t`Formule de Reilly avec $D\psi=0$, puis $R\ge0$.`, theorem: 'reilly-spinorielle' },
      { id: 'j-cs', label: t`$\psi=\varphi_++P_-\psi$, $\mathcal D$ échange les deux moitiés et est auto-adjoint ; puis Cauchy–Schwarz.`, theorem: 'cauchy-schwarz' },
      { id: 'j-min', label: t`$H\ge\min H>0$ et $\int_\Sigma|\psi|^2=2\|\varphi_+\|^2$.` },
      { id: 'j-syn', label: t`Combiner, puis diviser par $\|\varphi_+\|^2>0$.` },
      { id: 'j-thm', label: 'Borne de Hijazi–Montiel–Zhang.', theorem: 'borne-bord' },
    ],
    rules: [
      { from: ['h-phi'], to: 'echange', by: 'j-echange' },
      { from: ['h-omega', 'h-phi'], to: 'mit', by: 'j-mit' },
      { from: ['mit'], to: 'moitie', by: 'j-moitie' },
      { from: ['mit', 'h-R'], to: 'reilly', by: 'j-reilly' },
      { from: ['mit', 'echange', 'moitie'], to: 'bord', by: 'j-cs' },
      { from: ['moitie', 'h-omega'], to: 'courbure', by: 'j-min' },
      { from: ['reilly', 'bord', 'courbure', 'echange'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-prolonge',
        verdict: 'incorrect',
        concept: 'spin-moitie-bord',
        message: 'On ne peut prescrire que la moitié du spineur : fixer φ tout entier donne trop de conditions pour une équation d’ordre un.',
      },
      {
        conclusion: 'x-perte',
        verdict: 'incorrect',
        concept: 'spin-moitie-bord',
        message: t`$\psi$ et $\varphi$ ont la même moitié $P_+$, mais $P_-\psi$ n'est pas $\varphi_-$ en général : $\psi|_\Sigma$ n'est pas un vecteur propre.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-R',
        label: t`Ne plus supposer $R\ge0$`,
        necessary: true,
        explanation: 'Le membre de droite de la formule de Reilly n’a plus de signe.',
        counterexample: t`Boule hyperbolique de dimension $3$ et de rayon $\rho$ : $\lambda_1=\frac1{\sinh\rho}<\coth\rho=\frac H2$.`,
      },
    ],
  },
  solution: t`$\mathcal D$ anticommute avec $\nu\cdot$, donc $\mathcal D\varphi_\pm=\lambda\varphi_\mp$ ; comme $\mathcal D$ est auto-adjoint, $\lambda\|\varphi_-\|^2=\langle\mathcal D\varphi_+,\varphi_-\rangle=\langle\varphi_+,\mathcal D\varphi_-\rangle=\lambda\|\varphi_+\|^2$, et ces normes ne sont pas nulles. Soit $\psi$ la solution du problème MIT avec $P_+\psi=\varphi_+$. La formule de Green donne $\|P_-\psi\|=\|\varphi_+\|$.

La formule de Reilly avec $R\ge0$ donne $\int_\Sigma\langle\mathcal D\psi,\psi\rangle\ge\int_\Sigma\frac H2|\psi|^2$. À gauche, $\mathcal D$ échange les deux moitiés : $\int_\Sigma\langle\mathcal D\psi,\psi\rangle=2\operatorname{Re}\int_\Sigma\langle\mathcal D\varphi_+,P_-\psi\rangle=2\lambda\operatorname{Re}\int_\Sigma\langle\varphi_-,P_-\psi\rangle\le2\lambda\|\varphi_+\|^2$. À droite, $\int_\Sigma\frac H2|\psi|^2\ge\frac12\min H\cdot2\|\varphi_+\|^2$. Donc $2\lambda\ge\min H$.

Le même raisonnement exclut $\lambda=0$ : si $\mathcal D\varphi=0$, l'une des moitiés, disons $\varphi_+$, est non nulle (sinon on échange les rôles de $P_+$ et $P_-$) ; on trouve $\int_\Sigma\langle\mathcal D\psi,\psi\rangle=0$, alors que $\int_\Sigma\frac H2|\psi|^2>0$ : contradiction.`,
  steps: ['Séparer le vecteur propre en deux moitiés.', 'Résoudre le problème MIT avec la première moitié.', 'Appliquer la formule de Reilly.', 'Majorer le terme de bord, minorer le terme de courbure.'],
  commonErrors: [
    { id: 'e-tout', description: 'Prolonger tout le vecteur propre à l’intérieur.', concept: 'spin-moitie-bord' },
    { id: 'e-propre', description: 'Traiter ψ au bord comme un vecteur propre.', concept: 'spin-moitie-bord' },
  ],
  hints: [t`Comment $\mathcal D$ agit-il sur $\varphi_+$ et $\varphi_-$ ?`, t`Prolonge seulement $\varphi_+$ à l'intérieur, en résolvant $D\psi=0$.`, t`Écris la formule de Reilly pour $\psi$ : un terme se majore avec $\lambda$, l'autre se minore avec $\min H$.`],
  rubric: rubric({
    hypotheses: 'R ≥ 0 et H > 0 servent à deux endroits différents.',
    methode: 'Prolongement par le problème MIT, puis formule de Reilly.',
    validite: 'La majoration du terme de bord est exacte.',
    justifications: 'L’égalité des normes des deux moitiés est justifiée.',
    conclusion: 'La borne est obtenue ; le cas λ = 0 est traité.',
  }),
  variant: {
    statement: t`Si $\Sigma$ a plusieurs composantes connexes $\Sigma_j$, montrer que $\lambda_1(\Sigma_j)\ge\frac12\min_{\Sigma_j}H$ pour chaque $j$.`,
    solution: t`On prend $\varphi$ vecteur propre sur $\Sigma_j$, prolongé par $0$ sur les autres composantes. Alors $P_+\psi=0$ sur $\Sigma_k$ pour $k\ne j$, où le terme $\langle\mathcal D\psi,\psi\rangle$ s'intègre en $0$, tandis que $\frac H2|\psi|^2\ge0$. Sur $\Sigma_j$, $\|P_-\psi\|_{\Sigma_j}\le\|\varphi_+\|$. En posant $b=\|P_-\psi\|_{\Sigma_j}$ et $a=\|\varphi_+\|$ : $2\lambda ab\ge\frac12\min_{\Sigma_j}H\,(a^2+b^2)\ge\min_{\Sigma_j}H\,ab$. Si $b=0$, le membre de gauche serait nul et celui du milieu strictement positif : impossible. Donc $\lambda\ge\frac12\min_{\Sigma_j}H$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'borne-bord',
    spaces: [t`$\Omega$ variété spinorielle compacte connexe à bord $\Sigma$ ; $\lambda_1(\Sigma)$ la plus petite valeur absolue des valeurs propres de l'opérateur de Dirac de $\Sigma$.`],
    hypotheses: [
      { id: 'R', text: t`Courbure scalaire $R\ge0$ dans $\Omega$.`, whenRemoved: t`Boule hyperbolique de rayon $\rho$, en dimension $3$ : $\lambda_1=\frac1{\sinh\rho}$ est plus petit que $\frac H2=\coth\rho$.` },
      { id: 'H', text: t`Courbure moyenne $H>0$ sur $\Sigma$, pour la normale sortante.`, whenRemoved: t`Si $\min H\le0$, l'inégalité ne dit rien.` },
    ],
    statement: t`$\displaystyle\lambda_1(\Sigma)\ge\frac12\min_\Sigma H$. En cas d'égalité, $\Omega$ porte un spineur parallèle non nul, elle est Ricci-plate, et $H$ est constante.`,
    conclusions: { autre: t`Lecture géométrique : le bord connaît $\lambda_1(\Sigma)$ ; aucun remplissage avec $R\ge0$ ne peut avoir partout $H>2\lambda_1(\Sigma)$.` },
    sourceProof: 'complete',
    proofOutline: ['Séparer un vecteur propre du bord en deux moitiés.', 'Prolonger une moitié à l’intérieur par le problème MIT.', 'Comparer intérieur et bord avec la formule de Reilly.'],
    warnings: ['C’est une condition nécessaire : elle exclut des remplissages, elle n’en construit pas.', 'Seul le minimum de H est contrôlé.', 'L’existence de la solution du problème MIT est admise dans le jeu.'],
    usefulFor: 'C’est le modèle riemannien du théorème de Raulot, où la courbure moyenne devient celle d’espace-temps.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-borne-hyperbolique',
      theoremId: 'borne-bord',
      title: 'Courbure négative : la borne tombe',
      claim: t`Pour toute variété compacte $\Omega$ de bord $\Sigma$ avec $H>0$, $\lambda_1(\Sigma)\ge\frac12\min_\Sigma H$.`,
      correctStatement: t`Il faut $R\ge0$ dans $\Omega$.`,
      task: t`Boule hyperbolique de dimension $3$ et de rayon $\rho$, avec $\sinh\rho=\frac34$ et $\cosh\rho=\frac54$. Calculer $\frac H2-\lambda_1$, où $H=2\coth\rho$ et $\lambda_1=\frac1{\sinh\rho}$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\frac H2-\lambda_1$`, expected: '1/3' },
      explanation: t`$\frac H2=\frac53$ et $\lambda_1=\frac43$ : $\frac H2>\lambda_1$, la borne est violée. Ici $R=-6$. Le théorème de Raulot répare la situation en ajoutant une seconde forme fondamentale.`,
      concept: 'hypotheses-theoreme',
      source: complement('Exemple hyperbolique'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
