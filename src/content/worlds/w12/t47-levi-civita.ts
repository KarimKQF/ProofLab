/**
 * Résultat 47 — Connexion de Levi-Civita (cours de géométrie de Lie, § 15.3, p. PDF 71).
 */
import { t, rubric, lie, complement, COMPLEMENT, FROM_LIE } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'levi-civita.facile',
  theoremId: 'levi-civita',
  level: 'facile',
  title: 'Symboles de Christoffel du plan en coordonnées polaires',
  statement: t`Dans le plan, la métrique s'écrit $g=dr^2+r^2d\theta^2$. Calculer $\Gamma^r_{\theta\theta}$ et $\Gamma^\theta_{r\theta}$ par la formule de la connexion de Levi-Civita, puis leurs valeurs en $r=2$.`,
  source: lie(73, 'Exercice 15.6 (Christoffel en coordonnées polaires)'),
  prerequisites: [],
  concepts: ['spin-connexion', 'calcul-exact', 'hypotheses-theoreme'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-g', kind: 'hypothese', text: t`$g_{rr}=1$, $g_{\theta\theta}=r^2$, $g_{r\theta}=0$, donc $g^{rr}=1$ et $g^{\theta\theta}=r^{-2}$.` },
      { id: 'formule', kind: 'application-theoreme', text: t`$\Gamma^k_{ij}=\frac12g^{k\ell}(\partial_ig_{j\ell}+\partial_jg_{i\ell}-\partial_\ell g_{ij})$.` },
      { id: 'gr', kind: 'egalite', text: t`$\Gamma^r_{\theta\theta}=-\frac12\partial_r(r^2)=-r$.` },
      { id: 'gt', kind: 'egalite', text: t`$\Gamma^\theta_{r\theta}=\Gamma^\theta_{\theta r}=\frac1{2r^2}\partial_r(r^2)=\frac1r$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`En $r=2$ : $\Gamma^r_{\theta\theta}=-2$ et $\Gamma^\theta_{r\theta}=\frac12$.`,
        masked: t`Valeurs de $\Gamma^r_{\theta\theta}$ et $\Gamma^\theta_{r\theta}$ en $r=2$ : à calculer.`,
        check: { kind: 'rational-vector', prompt: t`$\Gamma^r_{\theta\theta}$ puis $\Gamma^\theta_{r\theta}$ en $r=2$`, expected: ['-2', '1/2'], labels: [t`$\Gamma^r_{\theta\theta}$`, t`$\Gamma^\theta_{r\theta}$`] },
      },
      { id: 'fin', kind: 'conclusion', text: t`$\nabla_{\partial_\theta}\partial_\theta=-r\,\partial_r$ et $\nabla_{\partial_r}\partial_\theta=\nabla_{\partial_\theta}\partial_r=\frac1r\partial_\theta$ : des coefficients non nuls, dans un plan pourtant plat.` },
      { id: 'x-plat', kind: 'consequence', distractor: true, text: t`Le plan est plat, donc tous les $\Gamma^k_{ij}$ sont nuls.` },
      { id: 'x-signe', kind: 'egalite', distractor: true, after: ['formule'], text: t`$\Gamma^r_{\theta\theta}=+r$.` },
    ],
    justifications: [
      { id: 'j-lc', label: 'Expression de la connexion de Levi-Civita en coordonnées.', theorem: 'levi-civita' },
      { id: 'j-r', label: t`Seul $\ell=r$ contribue, et $g_{\theta r}=0$.` },
      { id: 'j-t', label: t`Seul $\ell=\theta$ contribue, et $g^{\theta\theta}=r^{-2}$.` },
      { id: 'j-eval', label: t`Remplacer $r$ par $2$.` },
      { id: 'j-syn', label: t`$\nabla_{\partial_i}\partial_j=\Gamma^k_{ij}\partial_k$.` },
    ],
    rules: [
      { from: ['h-g'], to: 'formule', by: 'j-lc' },
      { from: ['formule', 'h-g'], to: 'gr', by: 'j-r' },
      { from: ['formule', 'h-g'], to: 'gt', by: 'j-t' },
      { from: ['gr', 'gt'], to: 'valeur', by: 'j-eval' },
      { from: ['gr', 'gt', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-plat',
        verdict: 'incorrect',
        concept: 'spin-connexion',
        message: t`Plat veut dire courbure nulle. Les $\Gamma$ dépendent des coordonnées : ils sont nuls en coordonnées cartésiennes, pas en polaires.`,
      },
      {
        conclusion: 'x-signe',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`Le terme $-\partial_\ell g_{ij}$ porte un signe moins. Géométriquement, quand on tourne, la dérivée de $\partial_\theta$ pointe vers le centre.`,
      },
    ],
    removable: [],
  },
  solution: t`$\Gamma^r_{\theta\theta}=\frac12g^{rr}(0+0-\partial_r(r^2))=-r$ et $\Gamma^\theta_{r\theta}=\frac12g^{\theta\theta}\partial_r(r^2)=\frac1r$. En $r=2$ : $-2$ et $\frac12$. On vérifie avec $\partial_\theta=(-r\sin\theta,r\cos\theta)$, dont la dérivée en $\theta$ est $-(r\cos\theta,r\sin\theta)=-r\,\partial_r$.`,
  steps: ['Écrire g et son inverse.', 'Appliquer la formule des Christoffel.', 'Évaluer en r = 2.'],
  commonErrors: [
    { id: 'e-signe', description: 'Oublier le signe moins devant la dernière dérivée.', concept: 'calcul-exact' },
    { id: 'e-plat', description: 'Croire que « plat » annule les symboles de Christoffel dans toutes les coordonnées.', concept: 'spin-connexion' },
  ],
  hints: ['Quels coefficients de g dépendent de r ? Un seul.', t`Pour $\Gamma^r_{\theta\theta}$, seul le terme $-\partial_rg_{\theta\theta}$ reste.`, t`Contrôle : dérive $\partial_\theta=(-r\sin\theta,r\cos\theta)$ par rapport à $\theta$.`],
  rubric: rubric({
    hypotheses: 'La métrique et son inverse sont écrites correctement.',
    methode: 'La formule des Christoffel est appliquée terme à terme.',
    validite: 'Les signes sont exacts.',
    justifications: 'La symétrie en i, j est signalée.',
    conclusion: 'Les dérivées covariantes sont écrites.',
  }),
  variant: {
    statement: t`Sur la sphère, $g=d\theta^2+\sin^2\theta\,d\varphi^2$. Calculer $\Gamma^\theta_{\varphi\varphi}$ et $\Gamma^\varphi_{\theta\varphi}$, puis leurs valeurs en $\theta=\frac\pi4$.`,
    solution: t`$\Gamma^\theta_{\varphi\varphi}=-\frac12\partial_\theta\sin^2\theta=-\sin\theta\cos\theta$ et $\Gamma^\varphi_{\theta\varphi}=\frac{\partial_\theta\sin^2\theta}{2\sin^2\theta}=\cot\theta$. En $\frac\pi4$ : $-\frac12$ et $1$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h-g', kind: 'hypothese', text: t`$g_{\theta\theta}=1$, $g_{\varphi\varphi}=\sin^2\theta$, $g_{\theta\varphi}=0$.` },
        { id: 'a', kind: 'egalite', text: t`$\Gamma^\theta_{\varphi\varphi}=-\sin\theta\cos\theta$.` },
        { id: 'b', kind: 'egalite', text: t`$\Gamma^\varphi_{\theta\varphi}=\cot\theta$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`En $\theta=\frac\pi4$ : $\Gamma^\theta_{\varphi\varphi}=-\frac12$ et $\Gamma^\varphi_{\theta\varphi}=1$.`,
          masked: t`Valeurs en $\theta=\frac\pi4$ : à calculer.`,
          check: { kind: 'rational-vector', prompt: t`$\Gamma^\theta_{\varphi\varphi}$ puis $\Gamma^\varphi_{\theta\varphi}$ en $\theta=\frac\pi4$`, expected: ['-1/2', '1'] },
        },
        { id: 'x-zero', kind: 'egalite', distractor: true, text: t`$\Gamma^\theta_{\varphi\varphi}=0$, car $g_{\theta\theta}$ est constant.` },
      ],
      justifications: [
        { id: 'j-a', label: t`Formule des Christoffel, terme $-\frac12\partial_\theta g_{\varphi\varphi}$.`, theorem: 'levi-civita' },
        { id: 'j-b', label: t`Formule des Christoffel, terme $\frac12g^{\varphi\varphi}\partial_\theta g_{\varphi\varphi}$.`, theorem: 'levi-civita' },
        { id: 'j-eval', label: t`$\sin\frac\pi4=\cos\frac\pi4=\frac1{\sqrt2}$.` },
      ],
      rules: [
        { from: ['h-g'], to: 'a', by: 'j-a' },
        { from: ['h-g'], to: 'b', by: 'j-b' },
        { from: ['a', 'b'], to: 'fin', by: 'j-eval' },
      ],
      traps: [
        {
          conclusion: 'x-zero',
          verdict: 'incorrect',
          concept: 'spin-connexion',
          message: t`C'est $g_{\varphi\varphi}$ qui intervient, et il dépend de $\theta$.`,
          counterexample: t`Sur un parallèle de colatitude $\theta\ne\frac\pi2$, on doit tourner sans cesse pour rester sur le cercle : seul l'équateur est une géodésique.`,
        },
      ],
      removable: [],
    },
  },
  verification: FROM_LIE,
};

const intermediaire: Exercise = {
  id: 'levi-civita.intermediaire',
  theoremId: 'levi-civita',
  level: 'intermediaire',
  title: 'Le transport parallèle conserve longueurs et angles',
  statement: t`Soit $\gamma:[a,b]\to M$ une courbe lisse d'une variété riemannienne. Montrer que le transport parallèle $P_\gamma:T_{\gamma(a)}M\to T_{\gamma(b)}M$ est une isométrie linéaire bijective.`,
  source: lie(71, '§ 15.4, transport parallèle'),
  prerequisites: [],
  concepts: ['spin-connexion', 'hypotheses-theoreme', 'justification-absente'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-lc', kind: 'hypothese', text: t`$\nabla$ est la connexion de Levi-Civita de $(M,g)$.` },
      { id: 'h-par', kind: 'hypothese', text: t`$V$ et $W$ sont parallèles le long de $\gamma$ : $\frac{DV}{dt}=\frac{DW}{dt}=0$.` },
      { id: 'compat', kind: 'application-theoreme', text: t`$\frac d{dt}\langle V,W\rangle=\big\langle\frac{DV}{dt},W\big\rangle+\big\langle V,\frac{DW}{dt}\big\rangle$.` },
      { id: 'nul', kind: 'egalite', text: t`$\frac d{dt}\langle V,W\rangle=0$.` },
      { id: 'conserve', kind: 'consequence', text: t`$\langle P_\gamma v,P_\gamma w\rangle=\langle v,w\rangle$ : longueurs et angles sont conservés.` },
      { id: 'lin', kind: 'consequence', text: t`$P_\gamma$ est linéaire.` },
      { id: 'inj', kind: 'consequence', text: t`$P_\gamma$ est injective, donc bijective : les deux espaces ont la même dimension.` },
      { id: 'fin', kind: 'conclusion', text: t`$P_\gamma$ est une isométrie linéaire bijective.` },
      { id: 'x-identite', kind: 'consequence', distractor: true, after: ['conserve'], text: t`Si $\gamma$ est une courbe fermée, $P_\gamma$ est l'identité.` },
      { id: 'x-torsion', kind: 'consequence', distractor: true, text: 'La conservation des longueurs vient de l’absence de torsion.' },
    ],
    justifications: [
      { id: 'j-compat', label: 'La connexion de Levi-Civita est compatible avec la métrique.', theorem: 'levi-civita' },
      { id: 'j-zero', label: 'Les deux dérivées covariantes sont nulles.' },
      { id: 'j-const', label: 'Une fonction de dérivée nulle sur un intervalle est constante.' },
      { id: 'j-edo', label: t`$\frac{DV}{dt}=0$ est une équation différentielle linéaire : la solution dépend linéairement de sa valeur initiale.`, theorem: 'theoreme-cauchy-lipschitz' },
      { id: 'j-inj', label: t`$\|P_\gamma v\|=\|v\|$, donc le noyau est nul.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-lc'], to: 'compat', by: 'j-compat' },
      { from: ['compat', 'h-par'], to: 'nul', by: 'j-zero' },
      { from: ['nul'], to: 'conserve', by: 'j-const' },
      { from: ['h-par'], to: 'lin', by: 'j-edo' },
      { from: ['conserve', 'lin'], to: 'inj', by: 'j-inj' },
      { from: ['conserve', 'lin', 'inj'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-identite',
        verdict: 'incorrect',
        concept: 'spin-connexion',
        message: 'Le transport le long d’une boucle est une rotation, pas forcément l’identité : c’est ainsi que la courbure se voit.',
        counterexample: t`Sur la sphère, autour du triangle à trois angles droits, un vecteur revient tourné de $\frac\pi2$.`,
      },
      {
        conclusion: 'x-torsion',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: 'C’est la compatibilité avec la métrique qui conserve les longueurs. L’absence de torsion sert à l’unicité.',
        counterexample: t`Dans $\mathbb R^3$, $\nabla_XY=D_XY+X\times Y$ a une torsion non nulle et conserve pourtant les longueurs.`,
      },
    ],
    removable: [
      {
        hypothesis: 'h-lc',
        label: 'Prendre une connexion quelconque',
        necessary: true,
        explanation: 'Sans compatibilité avec la métrique, la première égalité est fausse.',
        counterexample: t`Sur $\mathbb R$, avec $\nabla_{\partial_x}\partial_x=\partial_x$, le champ $e^{-x}\partial_x$ est parallèle et sa longueur décroît.`,
      },
    ],
  },
  solution: t`La compatibilité donne $\frac d{dt}\langle V,W\rangle=\langle\frac{DV}{dt},W\rangle+\langle V,\frac{DW}{dt}\rangle=0$ pour deux champs parallèles : $\langle V,W\rangle$ est constant, donc $\langle P_\gamma v,P_\gamma w\rangle=\langle v,w\rangle$. L'équation $\frac{DV}{dt}=0$ est une équation différentielle linéaire, donc $P_\gamma$ est linéaire. Elle conserve la norme, donc elle est injective, et bijective par égalité des dimensions.`,
  steps: ['Dériver le produit scalaire.', 'Conclure qu’il est constant.', 'Linéarité par l’équation différentielle.', 'Bijectivité par la dimension.'],
  commonErrors: [
    { id: 'e-boucle', description: 'Croire qu’une boucle ramène toujours le vecteur de départ.', concept: 'spin-connexion' },
    { id: 'e-lineaire', description: 'Affirmer la linéarité sans raison.', concept: 'justification-absente' },
  ],
  hints: [t`Dérive $\langle V(t),W(t)\rangle$.`, t`Avec $W=V$, que dit le résultat sur la longueur de $V$ ?`, 'Une application linéaire qui conserve la norme est injective ; compare ensuite les dimensions.'],
  rubric: rubric({
    hypotheses: 'La compatibilité avec la métrique est identifiée.',
    methode: 'Dérivation du produit scalaire le long de la courbe.',
    validite: 'La constance est déduite d’une dérivée nulle.',
    justifications: 'La linéarité vient d’une équation différentielle linéaire.',
    conclusion: 'L’isométrie est bijective.',
  }),
  variant: {
    statement: t`Soit $\gamma$ une géodésique et $V$ un champ parallèle le long de $\gamma$. Montrer que l'angle entre $V$ et $\gamma'$ est constant.`,
    solution: t`$\gamma'$ est parallèle le long de $\gamma$, puisque $\nabla_{\gamma'}\gamma'=0$. Les fonctions $\langle V,\gamma'\rangle$, $\|V\|$ et $\|\gamma'\|$ sont donc constantes, et l'angle aussi.`,
  },
  verification: FROM_LIE,
};

const difficile: Exercise = {
  id: 'levi-civita.difficile',
  theoremId: 'levi-civita',
  level: 'difficile',
  title: 'Existence et unicité par la formule de Koszul',
  statement: t`Sur $(M,g)$, montrer qu'il existe une unique connexion compatible avec $g$ et sans torsion. On établira d'abord que, si elle existe, elle vérifie $2\langle\nabla_XY,Z\rangle=K(X,Y,Z)$ avec
$$K(X,Y,Z)=X\langle Y,Z\rangle+Y\langle X,Z\rangle-Z\langle X,Y\rangle+\langle[X,Y],Z\rangle-\langle[X,Z],Y\rangle-\langle[Y,Z],X\rangle.$$`,
  source: complement('Démonstration classique (formule de Koszul)'),
  prerequisites: [],
  concepts: ['existence-unicite', 'spin-connexion', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-g', kind: 'hypothese', text: t`$(M,g)$ est riemannienne ; $X,Y,Z$ sont des champs lisses quelconques.` },
      { id: 'h-nabla', kind: 'hypothese', local: true, text: t`Soit $\nabla$ une connexion compatible avec $g$ et sans torsion.` },
      { id: 'trois', kind: 'egalite', text: t`$X\langle Y,Z\rangle=\langle\nabla_XY,Z\rangle+\langle Y,\nabla_XZ\rangle$, et de même en permutant $X,Y,Z$.` },
      { id: 'koszul', kind: 'egalite', text: t`$2\langle\nabla_XY,Z\rangle=K(X,Y,Z)$.` },
      { id: 'unicite', kind: 'consequence', text: t`Il y a au plus une telle connexion.` },
      { id: 'lin', kind: 'egalite', text: t`$K(X,Y,fZ)=f\,K(X,Y,Z)$ pour toute fonction $f$.` },
      { id: 'def', kind: 'consequence', text: t`Il existe un unique champ, noté $\nabla_XY$, tel que $2\langle\nabla_XY,Z\rangle=K(X,Y,Z)$ pour tout $Z$.` },
      { id: 'axiomes', kind: 'egalite', text: t`$K(fX,Y,Z)=fK(X,Y,Z)$ et $K(X,fY,Z)=fK(X,Y,Z)+2X(f)\langle Y,Z\rangle$ : $\nabla$ est une connexion.` },
      { id: 'torsion', kind: 'egalite', text: t`$K(X,Y,Z)-K(Y,X,Z)=2\langle[X,Y],Z\rangle$ : $\nabla$ est sans torsion.` },
      { id: 'metrique', kind: 'egalite', text: t`$K(X,Y,Z)+K(X,Z,Y)=2X\langle Y,Z\rangle$ : $\nabla$ est compatible avec $g$.` },
      { id: 'fin', kind: 'conclusion', text: 'La connexion de Levi-Civita existe et elle est unique.' },
      { id: 'x-carte', kind: 'consequence', distractor: true, text: t`On peut définir $\nabla$ en posant $\Gamma^k_{ij}=0$ dans chaque carte.` },
      { id: 'x-tenseur', kind: 'egalite', distractor: true, after: ['lin'], text: t`$K(X,fY,Z)=f\,K(X,Y,Z)$.` },
      { id: 'x-existe', kind: 'consequence', distractor: true, after: ['koszul'], text: t`La formule $2\langle\nabla_XY,Z\rangle=K(X,Y,Z)$ prouve à elle seule que la connexion existe.` },
    ],
    justifications: [
      { id: 'j-compat', label: 'Compatibilité avec la métrique, écrite trois fois.' },
      { id: 'j-combine', label: t`Ajouter les deux premières, retrancher la troisième, et remplacer $\nabla_XY-\nabla_YX$ par $[X,Y]$.` },
      { id: 'j-nondeg', label: t`$g$ est non dégénérée : $\langle U,Z\rangle=\langle U',Z\rangle$ pour tout $Z$ entraîne $U=U'$.` },
      { id: 'j-calc', label: t`Règle de Leibniz et $[X,fZ]=f[X,Z]+X(f)Z$ : les dérivées de $f$ se compensent.` },
      { id: 'j-dual', label: t`Une forme linéaire sur $T_pM$ s'écrit $\langle U,\cdot\rangle$ pour un unique $U$.` },
      { id: 'j-verif', label: 'Développer K et simplifier.' },
      { id: 'j-syn', label: 'Unicité d’un côté, existence de l’autre.' },
      { id: 'j-thm', label: 'Théorème de Levi-Civita.', theorem: 'levi-civita' },
    ],
    rules: [
      { from: ['h-g', 'h-nabla'], to: 'trois', by: 'j-compat' },
      { from: ['trois', 'h-nabla'], to: 'koszul', by: 'j-combine' },
      { from: ['koszul', 'h-g'], to: 'unicite', by: 'j-nondeg' },
      { from: ['h-g'], to: 'lin', by: 'j-calc' },
      { from: ['lin', 'h-g'], to: 'def', by: 'j-dual' },
      { from: ['def'], to: 'axiomes', by: 'j-verif' },
      { from: ['def'], to: 'torsion', by: 'j-verif' },
      { from: ['def'], to: 'metrique', by: 'j-verif' },
      { from: ['unicite', 'axiomes', 'torsion', 'metrique'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-carte',
        verdict: 'incorrect',
        concept: 'spin-connexion',
        message: t`Les définitions ne se recollent pas : $\Gamma=0$ dans une carte ne donne pas $\Gamma=0$ dans une autre.`,
        counterexample: t`Le plan : $\Gamma=0$ en coordonnées cartésiennes, $\Gamma^r_{\theta\theta}=-r$ en polaires.`,
      },
      {
        conclusion: 'x-tenseur',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`Il manque $2X(f)\langle Y,Z\rangle$ : c'est justement la règle de Leibniz en $Y$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est l’énoncé à démontrer.' },
      {
        conclusion: 'x-existe',
        verdict: 'a-justifier',
        concept: 'existence-unicite',
        message: 'La formule a été obtenue en supposant que la connexion existe. Pour l’existence, il faut partir de la formule et vérifier qu’elle définit bien une connexion, sans torsion et compatible.',
      },
    ],
    removable: [],
  },
  solution: t`**Unicité.** On écrit la compatibilité pour $X\langle Y,Z\rangle$, $Y\langle X,Z\rangle$ et $Z\langle X,Y\rangle$. En ajoutant les deux premières, en retranchant la troisième et en utilisant $\nabla_XY-\nabla_YX=[X,Y]$, il reste $2\langle\nabla_XY,Z\rangle=K(X,Y,Z)$. Le membre de droite ne dépend que de $g$ : comme $g$ est non dégénérée, $\nabla$ est unique.

**Existence.** $Z\mapsto K(X,Y,Z)$ est linéaire sur les fonctions : les termes $Y(f)\langle X,Z\rangle$ et $X(f)\langle Y,Z\rangle$ se compensent avec ceux des crochets. Il existe donc un unique champ $\nabla_XY$ avec $2\langle\nabla_XY,Z\rangle=K(X,Y,Z)$. On développe : $K(fX,Y,Z)=fK$, $K(X,fY,Z)=fK+2X(f)\langle Y,Z\rangle$, $K(X,Y,Z)-K(Y,X,Z)=2\langle[X,Y],Z\rangle$ et $K(X,Y,Z)+K(X,Z,Y)=2X\langle Y,Z\rangle$. Ce sont les axiomes d'une connexion, l'absence de torsion et la compatibilité.`,
  steps: ['Écrire trois fois la compatibilité.', 'Combiner : formule de Koszul, d’où l’unicité.', 'Vérifier la linéarité en Z et définir la connexion.', 'Contrôler les trois propriétés.'],
  commonErrors: [
    { id: 'e-existence', description: 'S’arrêter à l’unicité.', concept: 'existence-unicite' },
    { id: 'e-signe', description: 'Se tromper de signe dans les crochets.', concept: 'calcul-exact' },
  ],
  hints: ['Écris la compatibilité pour les trois permutations circulaires de X, Y, Z.', t`Additionne deux lignes, retranche la troisième, puis remplace $\nabla_XY-\nabla_YX$ par $[X,Y]$.`, 'Pour l’existence, prends la formule obtenue comme définition, et vérifie-la.'],
  rubric: rubric({
    hypotheses: 'Compatibilité et absence de torsion servent toutes les deux.',
    methode: 'Formule de Koszul, puis définition par cette formule.',
    validite: 'Les signes des crochets sont exacts.',
    justifications: 'La linéarité en Z est vérifiée avant de définir le champ.',
    conclusion: 'Existence et unicité sont traitées séparément.',
  }),
  variant: {
    statement: t`En prenant $X=\partial_i$, $Y=\partial_j$, $Z=\partial_\ell$, retrouver l'expression de $\Gamma^k_{ij}$ en coordonnées.`,
    solution: t`Les crochets de champs de coordonnées sont nuls : $2\Gamma^m_{ij}g_{m\ell}=\partial_ig_{j\ell}+\partial_jg_{i\ell}-\partial_\ell g_{ij}$. On multiplie par $\frac12g^{k\ell}$ et on somme sur $\ell$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'levi-civita',
    spaces: [t`$(M,g)$ variété riemannienne ; $X,Y,Z$ champs de vecteurs.`],
    hypotheses: [
      { id: 'compat', text: t`Compatibilité : $X\langle Y,Z\rangle=\langle\nabla_XY,Z\rangle+\langle Y,\nabla_XZ\rangle$.`, whenRemoved: 'Sans elle, le transport parallèle peut allonger ou raccourcir les vecteurs, et il existe une infinité de connexions sans torsion.' },
      { id: 'torsion', text: t`Absence de torsion : $\nabla_XY-\nabla_YX=[X,Y]$.`, whenRemoved: t`Dans $\mathbb R^3$, $D_XY+X\times Y$ est compatible avec la métrique sans être la connexion usuelle : l'unicité est perdue.` },
    ],
    statement: t`Toute variété riemannienne possède une unique connexion compatible avec la métrique et sans torsion : la connexion de Levi-Civita. En coordonnées, $\Gamma^k_{ij}=\frac12g^{k\ell}(\partial_ig_{j\ell}+\partial_jg_{i\ell}-\partial_\ell g_{ij})$.`,
    conclusions: { existence: 'La connexion existe.', unicite: 'Elle est unique.', autre: 'Le transport parallèle associé est une isométrie.' },
    sourceProof: 'admise',
    proofOutline: ['Trois écritures de la compatibilité donnent la formule de Koszul, donc l’unicité.', 'La formule de Koszul définit une connexion, dont on vérifie les propriétés.'],
    warnings: [t`Les $\Gamma^k_{ij}$ ne sont pas un tenseur : ils changent avec les coordonnées.`, 'Le long d’une boucle, un vecteur transporté peut revenir tourné : c’est la courbure.'],
    usefulFor: 'Dériver des champs de vecteurs, définir géodésiques et courbure, puis dériver des spineurs.',
    verification: FROM_LIE,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-christoffel-plat',
      theoremId: 'levi-civita',
      title: 'Christoffel non nuls, espace plat',
      claim: t`Si un symbole de Christoffel n'est pas nul, l'espace est courbé.`,
      correctStatement: 'L’espace est plat si et seulement si son tenseur de courbure est nul. Les symboles de Christoffel dépendent des coordonnées.',
      task: t`Dans le plan en coordonnées polaires, calculer $\Gamma^r_{\theta\theta}$ en $r=3$.`,
      check: { kind: 'rational', prompt: t`$\Gamma^r_{\theta\theta}$ en $r=3$`, expected: '-3' },
      explanation: t`$\Gamma^r_{\theta\theta}=-r$, et le plan est pourtant plat.`,
      concept: 'spin-connexion',
      source: lie(73, 'Exercice 15.6 (Christoffel en coordonnées polaires)'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
