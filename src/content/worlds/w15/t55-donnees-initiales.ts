/**
 * Résultat 55 — Données initiales et condition dominante μ ≥ |J|.
 * 2μ = R + (tr K)² − |K|², J = div K − d(tr K). Connexion modifiée ∇̃_X = ∇_X + ½K(X)·τ,
 * opérateur D̃ = D − ½(tr K)τ, identité D̃² = ∇̃*∇̃ + ½(μ + J·τ).
 */
import { t, rubric, article, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'donnees-initiales.facile',
  theoremId: 'donnees-initiales',
  level: 'facile',
  title: 'Le cas le plus simple : K = c g',
  statement: t`Sur une variété de dimension $n$, on pose $K=c\,g$ avec $c$ constant. Calculer $\operatorname{tr}K$, $|K|^2$, puis $\mu$ et $J$. À quelle condition sur la courbure scalaire $R$ la condition dominante $\mu\ge|J|$ équivaut-elle ? Donner $\mu$ pour $n=3$, $R=2$, $c=1$.`,
  source: article(2, 'Après le corollaire 2 : le cas K = cg'),
  prerequisites: [],
  concepts: ['calcul-exact', 'hypotheses-theoreme'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-K', kind: 'hypothese', text: t`$K=c\,g$, avec $c$ constant, en dimension $n$.` },
      { id: 'h-def', kind: 'definition', text: t`$2\mu=R+(\operatorname{tr}K)^2-|K|^2$ et $J=\operatorname{div}K-d(\operatorname{tr}K)$.` },
      { id: 'tr', kind: 'egalite', text: t`$\operatorname{tr}K=nc$ et $|K|^2=nc^2$.` },
      { id: 'mu', kind: 'egalite', text: t`$2\mu=R+n(n-1)c^2$.` },
      { id: 'J', kind: 'egalite', text: t`$J=0$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $n=3$, $R=2$, $c=1$ : $\mu=\frac12(2+6)=4$.`,
        masked: t`Pour $n=3$, $R=2$, $c=1$ : valeur de $\mu$ à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur de $\mu$`, expected: '4' },
      },
      { id: 'fin', kind: 'conclusion', text: t`$\mu\ge|J|$ équivaut à $R\ge-n(n-1)c^2$ : une minoration de la courbure scalaire, éventuellement négative.` },
      { id: 'x-carre', kind: 'egalite', distractor: true, text: t`$|K|^2=n^2c^2$, donc $2\mu=R$.` },
      { id: 'x-J', kind: 'egalite', distractor: true, text: t`$J=nc$, car $K$ n'est pas nul.` },
    ],
    justifications: [
      { id: 'j-tr', label: t`Dans une base orthonormée, $K$ est la matrice $c\,I_n$.` },
      { id: 'j-mu', label: t`$n^2c^2-nc^2=n(n-1)c^2$.` },
      { id: 'j-J', label: t`$g$ est parallèle et $c$ est constant : $\operatorname{div}K$ et $d(\operatorname{tr}K)$ sont nuls.` },
      { id: 'j-eval', label: 'Remplacer.' },
      { id: 'j-syn', label: t`$|J|=0$ : la condition se réduit à $\mu\ge0$.` },
    ],
    rules: [
      { from: ['h-K'], to: 'tr', by: 'j-tr' },
      { from: ['tr', 'h-def'], to: 'mu', by: 'j-mu' },
      { from: ['h-K', 'h-def'], to: 'J', by: 'j-J' },
      { from: ['mu'], to: 'valeur', by: 'j-eval' },
      { from: ['mu', 'J', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-carre',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$|K|^2$ est la somme des carrés des $n$ coefficients diagonaux, soit $nc^2$ ; c'est $(\operatorname{tr}K)^2$ qui vaut $n^2c^2$.`,
      },
      {
        conclusion: 'x-J',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$J$ ne contient que des dérivées de $K$. Ici $K$ est parallèle, donc $J=0$.`,
      },
    ],
    removable: [],
  },
  solution: t`Dans une base orthonormée $K=c\,I_n$ : $\operatorname{tr}K=nc$ et $|K|^2=nc^2$. Donc $2\mu=R+n^2c^2-nc^2=R+n(n-1)c^2$. Comme $K$ est parallèle, $J=0$. La condition dominante s'écrit $R\ge-n(n-1)c^2$. Pour $n=3$, $R=2$, $c=1$ : $\mu=4$.`,
  steps: ['Calculer la trace et la norme de K.', 'Remplacer dans μ.', 'Vérifier que J est nul.', 'Traduire la condition dominante.'],
  commonErrors: [
    { id: 'e-norme', description: 'Confondre |K|² et (tr K)².', concept: 'calcul-exact' },
    { id: 'e-demi', description: 'Oublier le facteur ½ dans μ.', concept: 'calcul-exact' },
  ],
  hints: [t`Écris $K$ comme une matrice dans une base orthonormée.`, t`$|K|^2$ est la somme des carrés des coefficients.`, t`$J$ est formé de dérivées de $K$ : que valent-elles ici ?`],
  rubric: rubric({
    hypotheses: 'La constance de c est utilisée pour J.',
    methode: 'Calcul en base orthonormée.',
    validite: 'La trace et la norme sont exactes.',
    justifications: 'L’annulation de J est expliquée.',
    conclusion: 'La condition est traduite sur R.',
  }),
  variant: {
    statement: t`Même question pour l'espace hyperbolique de dimension $3$ ($R=-6$) avec $K=g$. Calculer $\mu$ et comparer à la condition dominante.`,
    solution: t`$2\mu=-6+9-3=0$ et $J=0$ : la condition dominante est vérifiée, avec égalité. C'est la feuille hyperbolique de l'espace-temps de Minkowski.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$n=3$, $R=-6$, $K=g$, et $2\mu=R+(\operatorname{tr}K)^2-|K|^2$.` },
        { id: 'tr', kind: 'egalite', text: t`$(\operatorname{tr}K)^2=9$ et $|K|^2=3$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\mu=0$ : égalité dans la condition dominante, puisque $J=0$.`,
          masked: t`Valeur de $\mu$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Valeur de $\mu$`, expected: '0' },
        },
        { id: 'x-neg', kind: 'consequence', distractor: true, text: t`$R<0$, donc la condition dominante est violée.` },
      ],
      justifications: [
        { id: 'j-tr', label: t`$K$ est la matrice identité de taille $3$.` },
        { id: 'j-mu', label: t`$-6+9-3=0$.` },
      ],
      rules: [
        { from: ['h'], to: 'tr', by: 'j-tr' },
        { from: ['h', 'tr'], to: 'fin', by: 'j-mu' },
      ],
      traps: [
        {
          conclusion: 'x-neg',
          verdict: 'incorrect',
          concept: 'hypotheses-theoreme',
          message: t`La condition porte sur $\mu$, pas sur $R$ seul : le terme en $K$ compense ici exactement la courbure négative.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'donnees-initiales.intermediaire',
  theoremId: 'donnees-initiales',
  level: 'intermediaire',
  title: 'μ ≥ |J| est une condition de positivité',
  statement: t`Les spineurs de $M$ portent une involution auto-adjointe $\tau$ ($\tau^2=1$) qui anticommute avec tous les vecteurs. Pour un vecteur $J$ et un réel $\mu$, on pose $A=\frac12(\mu+J\cdot\tau)$. Montrer que $J\cdot\tau$ est auto-adjoint, que $(J\cdot\tau)^2=|J|^2$, et que $A\ge0$ si et seulement si $\mu\ge|J|$. Donner les valeurs propres de $A$ pour $\mu=5$ et $J=(3,4,0)$.`,
  source: complement('Algèbre de la condition dominante'),
  prerequisites: [],
  concepts: ['spin-clifford-signe', 'calcul-exact'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-tau', kind: 'hypothese', text: t`$\tau^2=1$, $\tau^*=\tau$ et $\tau\,v\cdot=-v\cdot\tau$ pour tout vecteur $v$.` },
      { id: 'h-A', kind: 'hypothese', text: t`$A=\frac12(\mu+J\cdot\tau)$, avec $\mu\in\mathbb R$ et $J$ un vecteur.` },
      { id: 'adj', kind: 'egalite', text: t`$(J\cdot\tau)^*=-\tau\,J\cdot=J\cdot\tau$ : cet opérateur est auto-adjoint.` },
      { id: 'carre', kind: 'egalite', text: t`$(J\cdot\tau)^2=-J\cdot J\cdot\tau^2=|J|^2$.` },
      { id: 'spectre', kind: 'consequence', text: t`Si $J\ne0$, les valeurs propres de $J\cdot\tau$ sont $|J|$ et $-|J|$, et toutes deux apparaissent.` },
      { id: 'vpA', kind: 'egalite', text: t`Les valeurs propres de $A$ sont $\frac12(\mu-|J|)$ et $\frac12(\mu+|J|)$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $\mu=5$ et $J=(3,4,0)$ : valeurs propres $0$ et $5$.`,
        masked: t`Pour $\mu=5$ et $J=(3,4,0)$ : valeurs propres de $A$, dans l'ordre croissant, à calculer.`,
        check: { kind: 'rational-vector', prompt: t`Valeurs propres de $A$, dans l'ordre croissant`, expected: ['0', '5'] },
      },
      { id: 'fin', kind: 'conclusion', text: t`$A\ge0$ si et seulement si $\mu\ge|J|$ : la condition dominante est exactement la positivité de $A$.` },
      { id: 'x-moins', kind: 'egalite', distractor: true, after: ['adj'], text: t`$(J\cdot\tau)^2=J\cdot J\cdot=-|J|^2$.` },
      { id: 'x-mu', kind: 'consequence', distractor: true, text: t`$A\ge0$ si et seulement si $\mu\ge0$.` },
    ],
    justifications: [
      { id: 'j-adj', label: t`$(J\cdot)^*=-J\cdot$, $\tau^*=\tau$, puis anticommutation.`, theorem: 'clifford' },
      { id: 'j-carre', label: t`$J\cdot\tau\,J\cdot\tau=-J\cdot J\cdot\tau^2$ et $J\cdot J\cdot=-|J|^2$.` },
      { id: 'j-spectre', label: t`Un opérateur auto-adjoint de carré $|J|^2$ a ses valeurs propres dans $\{\pm|J|\}$ ; $J\cdot$ est inversible et anticommute avec $J\cdot\tau$ : il échange les deux espaces propres.` },
      { id: 'j-A', label: t`Ajouter $\mu$ et diviser par $2$.` },
      { id: 'j-eval', label: t`$|(3,4,0)|=5$.` },
      { id: 'j-syn', label: 'Un opérateur auto-adjoint est positif si et seulement si ses valeurs propres le sont.' },
    ],
    rules: [
      { from: ['h-tau'], to: 'adj', by: 'j-adj' },
      { from: ['h-tau'], to: 'carre', by: 'j-carre' },
      { from: ['adj', 'carre'], to: 'spectre', by: 'j-spectre' },
      { from: ['spectre', 'h-A'], to: 'vpA', by: 'j-A' },
      { from: ['vpA'], to: 'valeur', by: 'j-eval' },
      { from: ['vpA', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-moins',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`Il faut faire passer $\tau$ à travers $J$, ce qui ajoute un signe moins : on trouve $+|J|^2$.`,
      },
      {
        conclusion: 'x-mu',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`Il faut que la plus petite valeur propre $\frac12(\mu-|J|)$ soit positive.`,
        counterexample: t`$\mu=1$ et $|J|=2$ : la valeur propre $-\frac12$ apparaît.`,
      },
    ],
    removable: [
      {
        hypothesis: 'h-tau',
        label: t`Prendre un $\tau$ qui commute avec les vecteurs`,
        necessary: true,
        explanation: t`Alors $J\cdot\tau$ est antiadjoint, de carré $-|J|^2$ : ses valeurs propres sont imaginaires et $A$ n'est plus auto-adjoint.`,
        counterexample: t`$\tau=1$ : $J\cdot$ a pour valeurs propres $\pm i|J|$.`,
      },
    ],
  },
  solution: t`$(J\cdot\tau)^*=\tau^*(J\cdot)^*=-\tau J\cdot=J\cdot\tau$. Ensuite $J\cdot\tau\,J\cdot\tau=-J\cdot J\cdot\tau\tau=|J|^2$. Les valeurs propres de $J\cdot\tau$ sont donc parmi $\pm|J|$ ; si $\psi$ vérifie $J\cdot\tau\psi=|J|\psi$, alors $J\cdot\tau(J\cdot\psi)=-J\cdot(J\cdot\tau\psi)=-|J|\,J\cdot\psi$ : les deux apparaissent. Les valeurs propres de $A$ sont $\frac12(\mu\pm|J|)$, soit $0$ et $5$ dans l'exemple. Donc $A\ge0$ équivaut à $\mu\ge|J|$.`,
  steps: ['Calculer l’adjoint.', 'Calculer le carré.', 'En déduire les valeurs propres.', 'Traduire la positivité.'],
  commonErrors: [
    { id: 'e-signe', description: 'Oublier le signe quand τ traverse J.', concept: 'spin-clifford-signe' },
    { id: 'e-multiplicite', description: 'Oublier de vérifier que les deux valeurs propres apparaissent.', concept: 'justification-absente' },
  ],
  hints: [t`Calcule $(J\cdot\tau)^*$ en inversant l'ordre.`, t`Dans $(J\cdot\tau)(J\cdot\tau)$, fais passer le premier $\tau$ à droite du second $J$.`, t`Un opérateur auto-adjoint de carré $a^2$ a pour valeurs propres $\pm a$.`],
  rubric: rubric({
    hypotheses: 'L’anticommutation de τ est utilisée.',
    methode: 'Adjoint, carré, valeurs propres.',
    validite: 'Les signes sont exacts.',
    justifications: 'La présence des deux valeurs propres est justifiée.',
    conclusion: 'L’équivalence est complète.',
  }),
  variant: {
    statement: t`Décrire les spineurs $\psi$ tels que $A\psi=0$ quand $\mu=|J|\neq0$.`,
    solution: t`$A\psi=0$ équivaut à $J\cdot\tau\psi=-|J|\psi$ : c'est l'espace propre de $-|J|$, la moitié de l'espace. Cette situation correspond à l'égalité dans la condition dominante.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'donnees-initiales.difficile',
  theoremId: 'donnees-initiales',
  level: 'difficile',
  title: 'La formule de Lichnerowicz avec un tenseur K',
  statement: t`Soit $\tau$ une involution auto-adjointe parallèle qui anticommute avec les vecteurs, et $K$ un 2-tenseur symétrique de trace $k$. On pose $\widetilde\nabla_X\psi=\nabla_X\psi+\frac12K(X)\cdot\tau\psi$ et $\widetilde D\psi=\sum_ie_i\cdot\widetilde\nabla_{e_i}\psi$. Montrer que
$$\widetilde D^2=\widetilde\nabla^*\widetilde\nabla+\frac12(\mu+J\cdot\tau).$$`,
  source: complement('Formule de type Witten, dans la version utilisée ici'),
  prerequisites: [],
  concepts: ['calcul-exact', 'spin-clifford-signe'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-tau', kind: 'hypothese', text: t`$\tau^2=1$, $\tau^*=\tau$, $\nabla\tau=0$, et $\tau$ anticommute avec les vecteurs.` },
      { id: 'h-K', kind: 'hypothese', text: t`$K$ est symétrique, $k=\operatorname{tr}K$ ; $2\mu=R+k^2-|K|^2$ et $J=\operatorname{div}K-\nabla k$.` },
      { id: 'Dt', kind: 'egalite', text: t`$\widetilde D=D-\frac k2\tau$.` },
      { id: 'Dt2', kind: 'egalite', text: t`$\widetilde D^2=D^2-\frac12\nabla k\cdot\tau+\frac{k^2}4$.` },
      { id: 'adj', kind: 'egalite', text: t`$A_i=\frac12K(e_i)\cdot\tau$ est auto-adjoint, et $\sum_iA_i^2=\frac14|K|^2$.` },
      { id: 'lap', kind: 'egalite', text: t`$\widetilde\nabla^*\widetilde\nabla=\nabla^*\nabla-\frac12(\operatorname{div}K)\cdot\tau+\frac14|K|^2$.` },
      { id: 'lich', kind: 'application-theoreme', text: t`$D^2=\nabla^*\nabla+\frac R4$.` },
      { id: 'diff', kind: 'egalite', text: t`$\widetilde D^2-\widetilde\nabla^*\widetilde\nabla=\frac14\big(R+k^2-|K|^2\big)+\frac12(\operatorname{div}K-\nabla k)\cdot\tau$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\widetilde D^2=\widetilde\nabla^*\widetilde\nabla+\frac12(\mu+J\cdot\tau)$.` },
      { id: 'x-plus', kind: 'egalite', distractor: true, text: t`$\widetilde D=D+\frac k2\tau$.` },
      { id: 'x-croise', kind: 'egalite', distractor: true, after: ['Dt'], text: t`$\widetilde D^2=D^2-k\,\tau D+\frac{k^2}4$.` },
    ],
    justifications: [
      { id: 'j-trace', label: t`$\sum_ie_i\cdot K(e_i)=-k$, car $K$ est symétrique.`, theorem: 'clifford' },
      { id: 'j-carre', label: t`$D(k\tau\psi)=\nabla k\cdot\tau\psi-k\,\tau D\psi$ : les termes en $\tau D$ se compensent.` },
      { id: 'j-adj', label: t`$(v\cdot\tau)^*=v\cdot\tau$ et $(v\cdot\tau)^2=|v|^2$.`, theorem: 'clifford' },
      { id: 'j-lap', label: t`L'adjoint de $\nabla_i+A_i$ est $-\nabla_i+A_i$ ; $\sum_i\nabla_i(A_i)=\frac12(\operatorname{div}K)\cdot\tau$.` },
      { id: 'j-lich', label: 'Formule de Lichnerowicz.', theorem: 'lichnerowicz' },
      { id: 'j-diff', label: 'Soustraire les deux expressions.' },
      { id: 'j-syn', label: t`Reconnaître $\mu$ et $J$.` },
      { id: 'j-thm', label: 'Formule de Lichnerowicz avec K.', theorem: 'donnees-initiales' },
    ],
    rules: [
      { from: ['h-K'], to: 'Dt', by: 'j-trace' },
      { from: ['Dt', 'h-tau'], to: 'Dt2', by: 'j-carre' },
      { from: ['h-tau', 'h-K'], to: 'adj', by: 'j-adj' },
      { from: ['adj', 'h-tau'], to: 'lap', by: 'j-lap' },
      { from: ['h-tau'], to: 'lich', by: 'j-lich' },
      { from: ['Dt2', 'lap', 'lich'], to: 'diff', by: 'j-diff' },
      { from: ['diff', 'h-K'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-plus',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`$e_i\cdot e_i=-1$, donc $\sum e_i\cdot K(e_i)=-k$ : le signe est moins.`,
      },
      {
        conclusion: 'x-croise',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$\tau$ anticommute avec $D$ : les termes $-\frac k2\tau D$ et $+\frac k2\tau D$ se compensent. Il reste la dérivée de $k$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [],
  },
  solution: t`$\sum_ie_i\cdot K(e_i)=-k$ donne $\widetilde D=D-\frac k2\tau$. Comme $\tau$ est parallèle et anticommute avec les vecteurs, $D(k\tau\psi)=\nabla k\cdot\tau\psi-k\tau D\psi$, d'où $\widetilde D^2=D^2-\frac12\nabla k\cdot\tau+\frac{k^2}4$.

Les opérateurs $A_i=\frac12K(e_i)\cdot\tau$ sont auto-adjoints, avec $\sum A_i^2=\frac14\sum|K(e_i)|^2=\frac14|K|^2$. Dans un repère parallèle au point considéré, $\widetilde\nabla^*\widetilde\nabla=\sum(-\nabla_i+A_i)(\nabla_i+A_i)=\nabla^*\nabla-\sum(\nabla_iA_i)+\sum A_i^2$, et $\sum\nabla_iA_i=\frac12(\operatorname{div}K)\cdot\tau$.

On soustrait et on utilise $D^2-\nabla^*\nabla=\frac R4$ : il reste $\frac14(R+k^2-|K|^2)+\frac12(\operatorname{div}K-\nabla k)\cdot\tau=\frac12(\mu+J\cdot\tau)$.`,
  steps: ['Calculer D̃.', 'Élever au carré en suivant les signes.', 'Développer le laplacien de la connexion modifiée.', 'Soustraire et reconnaître μ et J.'],
  commonErrors: [
    { id: 'e-signe', description: 'Oublier que τ anticommute avec D.', concept: 'spin-clifford-signe' },
    { id: 'e-adjoint', description: 'Prendre −∇ − A au lieu de −∇ + A pour l’adjoint.', concept: 'calcul-exact' },
  ],
  hints: [t`Commence par $\sum_ie_i\cdot K(e_i)$.`, t`Pour $\widetilde D^2$, calcule $D(k\,\tau\psi)$ avec la règle de Leibniz.`, t`Pour $\widetilde\nabla^*\widetilde\nabla$, montre d'abord que $K(e_i)\cdot\tau$ est auto-adjoint.`],
  rubric: rubric({
    hypotheses: 'Les propriétés de τ sont toutes utilisées.',
    methode: 'Développement des deux membres, puis soustraction.',
    validite: 'Les termes croisés disparaissent pour la bonne raison.',
    justifications: 'L’adjoint de la connexion modifiée est justifié.',
    conclusion: 'μ et J sont reconnus.',
  }),
  variant: {
    statement: t`Sur $M$ compacte sans bord, en déduire que si $\mu>|J|$ en tout point, alors $\widetilde D\psi=0$ entraîne $\psi=0$.`,
    solution: t`$\widetilde D$ est auto-adjoint, donc $0=\int|\widetilde D\psi|^2=\int|\widetilde\nabla\psi|^2+\frac12\int\langle(\mu+J\cdot\tau)\psi,\psi\rangle\ge\frac12\int(\mu-|J|)|\psi|^2$. Comme $\mu-|J|>0$, $\psi=0$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'donnees-initiales',
    spaces: [t`$(M,g)$ variété spinorielle de dimension $n$, $K$ un 2-tenseur symétrique : $(M,g,K)$ est un jeu de données initiales. $\tau$ involution auto-adjointe parallèle anticommutant avec les vecteurs.`],
    hypotheses: [
      { id: 'def', text: t`$2\mu=R+(\operatorname{tr}K)^2-|K|^2$ et $J=\operatorname{div}K-\nabla(\operatorname{tr}K)$.`, whenRemoved: t`Avec un autre choix de $\mu$ et $J$, le terme de courbure n'aurait pas cette forme.` },
      { id: 'dom', text: t`Condition dominante : $\mu\ge|J|$.`, whenRemoved: t`Le terme $\frac12(\mu+J\cdot\tau)$ peut avoir une valeur propre négative : on ne contrôle plus rien.` },
    ],
    statement: t`Avec $\widetilde\nabla_X=\nabla_X+\frac12K(X)\cdot\tau$ et $\widetilde D=\sum e_i\cdot\widetilde\nabla_{e_i}$, on a $\widetilde D^2=\widetilde\nabla^*\widetilde\nabla+\frac12(\mu+J\cdot\tau)$. Le dernier terme est positif si et seulement si la condition dominante $\mu\ge|J|$ est vérifiée.`,
    conclusions: { autre: t`Pour $K=0$, on retrouve la formule de Lichnerowicz et la condition $R\ge0$. Pour $K=c\,g$, la condition dominante s'écrit $R\ge-n(n-1)c^2$.` },
    sourceProof: 'complete',
    proofOutline: ['Exprimer D̃ avec D et la trace de K.', 'Développer D̃² et le laplacien modifié.', 'Reconnaître μ et J dans la différence.'],
    warnings: [t`Les conventions sur $K$ (signe) et sur $J$ changent d'un article à l'autre.`, t`$\tau$ n'existe pas toujours sur les spineurs de $M$ : on peut doubler le fibré, ce qui suffit.`],
    usefulFor: 'Comprendre l’hypothèse « μ ≥ |J| » de l’article de Raulot : elle joue le rôle de R ≥ 0.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-dominante-R',
      theoremId: 'donnees-initiales',
      title: 'Courbure scalaire positive, condition dominante violée',
      claim: t`Si $R\ge0$, alors $\mu\ge|J|$ quel que soit $K$.`,
      correctStatement: t`$K$ intervient par $(\operatorname{tr}K)^2-|K|^2$, qui peut être négatif, et par $J$.`,
      task: t`En dimension $3$, au point où $R=0$ et $K=\operatorname{diag}(2,-2,0)$, calculer $\mu$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\mu$`, expected: '-4' },
      explanation: t`$\operatorname{tr}K=0$ et $|K|^2=8$ : $2\mu=-8$, donc $\mu=-4<0$.`,
      concept: 'hypotheses-theoreme',
      source: complement('Calcul direct'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
