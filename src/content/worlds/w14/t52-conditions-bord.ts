/**
 * Résultat 52 — Conditions au bord pour l'opérateur de Dirac.
 * Green : ∫_Ω⟨Dψ,φ⟩ − ⟨ψ,Dφ⟩ = ∫_Σ⟨ν·ψ,φ⟩, ν normale sortante.
 * Chirale : χ² = 1, χ* = χ, χ(ν·) = −(ν·)χ. MIT : s = iν·. Projecteurs P± = ½(1 ± …).
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'conditions-bord.facile',
  theoremId: 'conditions-bord',
  level: 'facile',
  title: 'Couper un spineur en deux au bord',
  statement: t`Au bord du demi-plan $\{y\le0\}$, la normale sortante est $\nu=e_2$. Avec $e_1=i\sigma_1$, $e_2=i\sigma_2$ et $G=\sigma_3$, on pose $\chi=\nu\cdot G$. Calculer $\chi$, vérifier que $\chi^2=1$, que $\chi$ est auto-adjoint et qu'il anticommute avec $\nu\cdot$. Écrire $P_+=\frac12(1+\chi)$ et la condition $P_+\psi=0$.`,
  source: complement('Condition chirale en dimension 2'),
  prerequisites: [],
  concepts: ['spin-moitie-bord', 'spin-clifford-signe', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-nu', kind: 'hypothese', text: t`$\nu\cdot=e_2=i\sigma_2=\begin{pmatrix}0&1\\-1&0\end{pmatrix}$ et $G=\sigma_3=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$.` },
      { id: 'chi', kind: 'egalite', text: t`$\chi=e_2G=\begin{pmatrix}0&-1\\-1&0\end{pmatrix}$.` },
      { id: 'prop', kind: 'egalite', text: t`$\chi^2=1$ et $\chi^*=\chi$.` },
      { id: 'anti', kind: 'egalite', text: t`$\chi e_2=-e_2\chi$.` },
      {
        id: 'P',
        kind: 'egalite',
        text: t`$P_+=\frac12(1+\chi)=\frac12\begin{pmatrix}1&-1\\-1&1\end{pmatrix}$, de rang $1$.`,
        masked: t`Coefficients de $P_+=\frac12(1+\chi)$, ligne par ligne : à calculer.`,
        check: { kind: 'rational-vector', prompt: t`Coefficients de $P_+$, ligne par ligne`, expected: ['1/2', '-1/2', '-1/2', '1/2'] },
      },
      { id: 'cond', kind: 'egalite', text: t`$P_+\psi=0$ équivaut à $\psi_1=\psi_2$ : une seule condition pour deux composantes.` },
      { id: 'fin', kind: 'conclusion', text: t`Au bord, la condition chirale fixe la moitié du spineur.` },
      { id: 'x-commute', kind: 'egalite', distractor: true, after: ['chi'], text: t`$\chi$ commute avec $\nu\cdot$, car il est construit à partir de $\nu$.` },
      { id: 'x-tout', kind: 'consequence', distractor: true, after: ['P'], text: t`$P_+\psi=0$ équivaut à $\psi=0$ au bord.` },
    ],
    justifications: [
      { id: 'j-prod', label: 'Produit de matrices.' },
      { id: 'j-carre', label: t`$\chi=-\sigma_1$ : matrice réelle symétrique de carré $I$.` },
      { id: 'j-anti', label: t`$G$ anticommute avec $e_2$ : $\chi e_2=e_2Ge_2=-e_2e_2G$.` },
      { id: 'j-P', label: t`Remplacer $\chi$.` },
      { id: 'j-cond', label: t`La première ligne donne $\frac12(\psi_1-\psi_2)=0$.` },
      { id: 'j-syn', label: 'Le rang du projecteur est la moitié de la dimension.' },
    ],
    rules: [
      { from: ['h-nu'], to: 'chi', by: 'j-prod' },
      { from: ['chi'], to: 'prop', by: 'j-carre' },
      { from: ['chi', 'h-nu'], to: 'anti', by: 'j-anti' },
      { from: ['chi'], to: 'P', by: 'j-P' },
      { from: ['P'], to: 'cond', by: 'j-cond' },
      { from: ['cond', 'prop', 'anti'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-commute',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`$G$ anticommute avec tous les vecteurs, donc $\chi=\nu\cdot G$ anticommute avec $\nu$. C'est ce qui rendra $D$ symétrique.`,
        counterexample: t`$\chi e_2=\sigma_3$ et $e_2\chi=-\sigma_3$.`,
      },
      {
        conclusion: 'x-tout',
        verdict: 'incorrect',
        concept: 'spin-moitie-bord',
        message: t`$P_+$ est un projecteur de rang $1$ : il reste une composante libre.`,
        counterexample: t`$\psi=(1,1)$ vérifie $P_+\psi=0$.`,
      },
    ],
    removable: [],
  },
  solution: t`$e_2G=\begin{pmatrix}0&1\\-1&0\end{pmatrix}\begin{pmatrix}1&0\\0&-1\end{pmatrix}=\begin{pmatrix}0&-1\\-1&0\end{pmatrix}=-\sigma_1$. C'est une matrice symétrique réelle de carré $I$, et $\chi e_2=\sigma_3=-e_2\chi$. Donc $P_+=\frac12\begin{pmatrix}1&-1\\-1&1\end{pmatrix}$, et $P_+\psi=0$ signifie $\psi_1=\psi_2$.`,
  steps: ['Calculer χ.', 'Vérifier ses trois propriétés.', 'Écrire le projecteur et la condition.'],
  commonErrors: [
    { id: 'e-tout', description: 'Croire que la condition annule tout le spineur.', concept: 'spin-moitie-bord' },
    { id: 'e-ordre', description: 'Se tromper dans l’ordre des produits de matrices.', concept: 'calcul-exact' },
  ],
  hints: ['Écris les deux matrices et fais le produit dans l’ordre indiqué.', t`Compare $\chi e_2$ et $e_2\chi$.`, t`Écris la première ligne de $P_+\psi=0$.`],
  rubric: rubric({
    hypotheses: 'La normale sortante est la bonne.',
    methode: 'Calcul matriciel direct.',
    validite: 'Les produits sont dans le bon ordre.',
    justifications: 'Les trois propriétés sont vérifiées.',
    conclusion: 'La condition est écrite sur les composantes.',
  }),
  variant: {
    statement: t`Même question au bord droit $\nu=e_1$ du demi-plan $\{x\le0\}$ : calculer $\chi=e_1G$ et sa trace, puis en déduire le rang de $P_+$.`,
    solution: t`$e_1G=i\sigma_1\sigma_3=\sigma_2$, de trace $0$. Donc $\operatorname{tr}P_+=\frac12(2+0)=1$ : $P_+$ est de rang $1$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$\nu\cdot=e_1=i\sigma_1$ et $G=\sigma_3$.` },
        { id: 'chi', kind: 'egalite', text: t`$\chi=i\sigma_1\sigma_3=\sigma_2$, de carré $I$ et de trace $0$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`Le rang de $P_+=\frac12(1+\chi)$ est $\operatorname{tr}P_+=1$.`,
          masked: t`Rang de $P_+$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Rang de $P_+$`, expected: '1' },
        },
        { id: 'x-deux', kind: 'egalite', distractor: true, after: ['chi'], text: t`$P_+$ est de rang $2$.` },
      ],
      justifications: [
        { id: 'j-chi', label: t`$\sigma_1\sigma_3=-i\sigma_2$.` },
        { id: 'j-tr', label: 'Le rang d’un projecteur est sa trace.' },
      ],
      rules: [
        { from: ['h'], to: 'chi', by: 'j-chi' },
        { from: ['chi'], to: 'fin', by: 'j-tr' },
      ],
      traps: [
        {
          conclusion: 'x-deux',
          verdict: 'incorrect',
          concept: 'spin-moitie-bord',
          message: t`Un projecteur de rang $2$ serait l'identité, donc $\chi=1$, qui n'anticommute pas avec $\nu$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'conditions-bord.intermediaire',
  theoremId: 'conditions-bord',
  level: 'intermediaire',
  title: 'La condition chirale rend D symétrique',
  statement: t`Soit $\Omega\subset\mathbb R^n$ un domaine borné à bord lisse $\Sigma$, de normale sortante $\nu$. Montrer que $\int_\Omega\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=\int_\Sigma\langle\nu\cdot\psi,\varphi\rangle$ pour $\psi,\varphi$ lisses sur $\overline\Omega$. En déduire que $D$ est symétrique sur les spineurs vérifiant $P_+\psi=0$ sur $\Sigma$, où $P_+=\frac12(1+\chi)$ et $\chi$ est un champ d'opérateurs avec $\chi^2=1$, $\chi^*=\chi$, anticommutant avec $\nu\cdot$.`,
  source: complement('Formule de Green pour l’opérateur de Dirac'),
  prerequisites: [],
  concepts: ['symetrie-autoadjonction', 'spin-moitie-bord', 'spin-orientation-bord'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-D', kind: 'hypothese', text: t`$D=\sum_ie_i\cdot\partial_i$ ; $\psi,\varphi$ sont lisses sur $\overline\Omega$, et $\nu$ est la normale sortante.` },
      { id: 'h-chi', kind: 'hypothese', text: t`$\chi^2=1$, $\chi^*=\chi$ et $\chi\,\nu\cdot=-\nu\cdot\chi$ sur $\Sigma$.` },
      { id: 'h-bord', kind: 'hypothese', text: t`$P_+\psi=P_+\varphi=0$ sur $\Sigma$, c'est-à-dire $\chi\psi=-\psi$ et $\chi\varphi=-\varphi$.` },
      { id: 'div', kind: 'egalite', text: t`$\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=\sum_i\partial_i\langle e_i\cdot\psi,\varphi\rangle$.` },
      { id: 'green', kind: 'application-theoreme', text: t`$\int_\Omega\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=\int_\Sigma\langle\nu\cdot\psi,\varphi\rangle$.` },
      { id: 'signe', kind: 'egalite', text: t`Sur $\Sigma$ : $\langle\nu\cdot\psi,\varphi\rangle=-\langle\nu\cdot\chi\psi,\varphi\rangle=\langle\chi\,\nu\cdot\psi,\varphi\rangle=\langle\nu\cdot\psi,\chi\varphi\rangle=-\langle\nu\cdot\psi,\varphi\rangle$.` },
      { id: 'nul', kind: 'egalite', text: t`$\langle\nu\cdot\psi,\varphi\rangle=0$ sur $\Sigma$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\int_\Omega\langle D\psi,\varphi\rangle=\int_\Omega\langle\psi,D\varphi\rangle$ : $D$ est symétrique sous la condition chirale.` },
      { id: 'x-tout', kind: 'consequence', distractor: true, after: ['green'], text: t`Pour que $D$ soit symétrique, il faut imposer $\psi=0$ sur tout $\Sigma$.` },
      { id: 'x-auto', kind: 'consequence', distractor: true, after: ['nul'], text: t`$D$ est donc auto-adjoint sur les spineurs lisses vérifiant $P_+\psi=0$.` },
    ],
    justifications: [
      { id: 'j-leibniz', label: t`Règle de Leibniz, et $\langle\partial_i\psi,e_i\cdot\varphi\rangle=-\langle e_i\cdot\partial_i\psi,\varphi\rangle$.`, theorem: 'clifford' },
      { id: 'j-stokes', label: t`Théorème de la divergence, avec $\sum_i\nu_ie_i=\nu$.`, theorem: 'stokes' },
      { id: 'j-chaine', label: t`$\psi=-\chi\psi$ ; $\chi$ anticommute avec $\nu\cdot$ ; $\chi$ est auto-adjoint ; $\chi\varphi=-\varphi$.` },
      { id: 'j-oppose', label: 'Un nombre égal à son opposé est nul.' },
      { id: 'j-syn', label: 'Le terme de bord disparaît.' },
      { id: 'j-thm', label: 'Conditions au bord pour l’opérateur de Dirac.', theorem: 'conditions-bord' },
    ],
    rules: [
      { from: ['h-D'], to: 'div', by: 'j-leibniz' },
      { from: ['div', 'h-D'], to: 'green', by: 'j-stokes' },
      { from: ['h-chi', 'h-bord'], to: 'signe', by: 'j-chaine' },
      { from: ['signe'], to: 'nul', by: 'j-oppose' },
      { from: ['green', 'nul'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-tout',
        verdict: 'incorrect',
        concept: 'spin-moitie-bord',
        message: t`La moitié du spineur suffit. Si l'on annule tout, l'équation $D\psi=f$ n'a en général plus de solution.`,
        counterexample: t`Si $\psi=0$ sur $\Sigma$, alors $\int_\Omega\langle D\psi,\varphi\rangle=0$ pour tout spineur constant $\varphi$ : $D\psi=\varphi$ est impossible.`,
      },
      {
        conclusion: 'x-auto',
        verdict: 'a-justifier',
        concept: 'symetrie-autoadjonction',
        message: t`La symétrie est acquise. L'auto-adjonction demande de fixer le domaine dans $H^1$ et d'utiliser la régularité au bord : la condition chirale est elliptique, mais ce point n'est pas démontré ici.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-bord',
        label: 'Ne rien imposer au bord',
        necessary: true,
        explanation: 'Le terme de bord reste.',
        counterexample: t`Sur un disque, $\varphi=e_1\cdot\varphi_0$ et $\psi=x_1\varphi_0$ avec $|\varphi_0|=1$ constant : $\langle D\psi,\varphi\rangle=1$ et $D\varphi=0$.`,
      },
    ],
  },
  solution: t`Comme $e_i$ est constant et antiadjoint, $\partial_i\langle e_i\cdot\psi,\varphi\rangle=\langle e_i\cdot\partial_i\psi,\varphi\rangle+\langle e_i\cdot\psi,\partial_i\varphi\rangle=\langle e_i\cdot\partial_i\psi,\varphi\rangle-\langle\psi,e_i\cdot\partial_i\varphi\rangle$. On somme et on applique le théorème de la divergence : le terme de bord est $\sum\nu_i\langle e_i\cdot\psi,\varphi\rangle=\langle\nu\cdot\psi,\varphi\rangle$. Si $\chi\psi=-\psi$ et $\chi\varphi=-\varphi$, alors $\langle\nu\cdot\psi,\varphi\rangle=-\langle\nu\cdot\chi\psi,\varphi\rangle=\langle\chi\nu\cdot\psi,\varphi\rangle=\langle\nu\cdot\psi,\chi\varphi\rangle=-\langle\nu\cdot\psi,\varphi\rangle$ : ce terme est nul.`,
  steps: ['Reconnaître une divergence.', 'Appliquer Stokes.', 'Utiliser l’anticommutation pour annuler le terme de bord.'],
  commonErrors: [
    { id: 'e-tout', description: 'Imposer trop de conditions au bord.', concept: 'spin-moitie-bord' },
    { id: 'e-sym', description: 'Conclure à l’auto-adjonction.', concept: 'symetrie-autoadjonction' },
  ],
  hints: [t`Calcule $\partial_i\langle e_i\cdot\psi,\varphi\rangle$.`, t`Dans le terme de bord, remplace $\psi$ par $-\chi\psi$.`, t`Fais passer $\chi$ à travers $\nu\cdot$, puis de l'autre côté du produit scalaire.`],
  rubric: rubric({
    hypotheses: 'Les trois propriétés de χ sont utilisées.',
    methode: 'Formule de Green, puis annulation du terme de bord.',
    validite: 'Le signe du terme de bord est exact.',
    justifications: 'L’antiadjonction des vecteurs est citée.',
    conclusion: 'La symétrie est distinguée de l’auto-adjonction.',
  }),
  variant: {
    statement: t`Montrer que la condition $P_-\psi=0$, avec $P_-=\frac12(1-\chi)$, rend aussi $D$ symétrique, et que $\nu\cdot$ échange les deux conditions.`,
    solution: t`Le calcul est le même avec $\chi\psi=\psi$ : les deux changements de signe disparaissent, et l'anticommutation donne encore un nombre égal à son opposé. De plus $\nu\cdot P_+=P_-\,\nu\cdot$, donc $P_+\psi=0$ équivaut à $P_-(\nu\cdot\psi)=0$.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'conditions-bord.difficile',
  theoremId: 'conditions-bord',
  level: 'difficile',
  title: 'La condition MIT : pas symétrique, mais unicité',
  statement: t`Soit $\Omega\subset\mathbb R^n$ un domaine borné connexe à bord lisse $\Sigma$, $s=i\nu\cdot$ et $P_\pm=\frac12(1\pm s)$. Soit $\psi$ lisse sur $\overline\Omega$ avec $D\psi=0$. Montrer que $\int_\Sigma|P_+\psi|^2=\int_\Sigma|P_-\psi|^2$. En déduire que si $P_+\psi=0$ sur $\Sigma$, alors $\psi=0$.`,
  source: complement('Condition MIT'),
  prerequisites: [],
  concepts: ['spin-moitie-bord', 'spin-clifford-signe', 'symetrie-autoadjonction'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-psi', kind: 'hypothese', text: t`$\psi$ est lisse sur $\overline\Omega$ et $D\psi=0$ dans $\Omega$.` },
      { id: 'h-s', kind: 'hypothese', text: t`$s=i\nu\cdot$ et $P_\pm=\frac12(1\pm s)$ sur $\Sigma$.` },
      { id: 'proj', kind: 'egalite', text: t`$s^2=1$ et $s^*=s$ : $P_+$ et $P_-$ sont deux projecteurs orthogonaux complémentaires.` },
      { id: 'forme', kind: 'egalite', text: t`$\langle\nu\cdot\psi,\psi\rangle=-i\langle s\psi,\psi\rangle=-i\big(|P_+\psi|^2-|P_-\psi|^2\big)$.` },
      { id: 'green', kind: 'application-theoreme', text: t`$\int_\Sigma\langle\nu\cdot\psi,\psi\rangle=\int_\Omega\langle D\psi,\psi\rangle-\langle\psi,D\psi\rangle=0$.` },
      { id: 'egal', kind: 'egalite', text: t`$\int_\Sigma|P_+\psi|^2=\int_\Sigma|P_-\psi|^2$.` },
      { id: 'h-bord', kind: 'hypothese', text: t`$P_+\psi=0$ sur $\Sigma$.` },
      { id: 'bord0', kind: 'consequence', text: t`$\psi=P_+\psi+P_-\psi=0$ sur $\Sigma$.` },
      { id: 'harm', kind: 'egalite', text: t`$-\Delta\psi=D^2\psi=0$ : les composantes de $\psi$ sont harmoniques.` },
      { id: 'fin', kind: 'conclusion', text: t`$\psi=0$ dans $\Omega$ : pour $D\psi=0$, la donnée de $P_+\psi$ au bord détermine $\psi$.` },
      { id: 'x-sym', kind: 'consequence', distractor: true, after: ['proj'], text: t`$D$ est symétrique sur les spineurs vérifiant $P_+\psi=0$.` },
      { id: 'x-anti', kind: 'egalite', distractor: true, text: t`$s$ anticommute avec $\nu\cdot$, comme dans le cas chiral.` },
    ],
    justifications: [
      { id: 'j-s', label: t`$\nu\cdot\nu\cdot=-1$ et $(\nu\cdot)^*=-\nu\cdot$.`, theorem: 'clifford' },
      { id: 'j-forme', label: t`$\nu\cdot=-is$ et $s=P_+-P_-$.` },
      { id: 'j-green', label: 'Formule de Green pour l’opérateur de Dirac.', theorem: 'stokes' },
      { id: 'j-compare', label: 'Intégrer l’expression précédente.' },
      { id: 'j-bord', label: t`Alors $\int_\Sigma|P_-\psi|^2=0$ aussi.` },
      { id: 'j-carre', label: t`Relations de Clifford : $\big(\sum e_i\cdot\partial_i\big)^2=-\sum\partial_i^2$.`, theorem: 'clifford' },
      { id: 'j-unicite', label: t`Fonctions harmoniques nulles au bord : $\int_\Omega|\nabla\psi|^2=0$ par la formule de Green.`, theorem: 'stokes' },
      { id: 'j-thm', label: 'Conditions au bord pour l’opérateur de Dirac.', theorem: 'conditions-bord' },
    ],
    rules: [
      { from: ['h-s'], to: 'proj', by: 'j-s' },
      { from: ['h-s', 'proj'], to: 'forme', by: 'j-forme' },
      { from: ['h-psi'], to: 'green', by: 'j-green' },
      { from: ['forme', 'green'], to: 'egal', by: 'j-compare' },
      { from: ['egal', 'h-bord', 'proj'], to: 'bord0', by: 'j-bord' },
      { from: ['h-psi'], to: 'harm', by: 'j-carre' },
      { from: ['harm', 'bord0'], to: 'fin', by: 'j-unicite' },
    ],
    traps: [
      {
        conclusion: 'x-sym',
        verdict: 'incorrect',
        concept: 'symetrie-autoadjonction',
        message: t`Si $P_+\psi=0$, alors $\nu\cdot\psi=i\psi$ : le terme de bord vaut $i\int_\Sigma\langle\psi,\varphi\rangle$, qui n'est pas nul en général. La condition MIT sert à résoudre $D\psi=0$, pas à rendre $D$ symétrique.`,
      },
      {
        conclusion: 'x-anti',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`$s=i\nu\cdot$ est un multiple de $\nu\cdot$ : ils commutent. C'est toute la différence avec la condition chirale.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est l’énoncé à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-bord',
        label: t`Ne plus imposer $P_+\psi=0$`,
        necessary: true,
        explanation: 'Sans donnée au bord, il y a des solutions non nulles.',
        counterexample: 'Les spineurs constants vérifient Dψ = 0.',
      },
    ],
  },
  solution: t`$s^2=i^2\,\nu\cdot\nu\cdot=1$ et $s^*=-i(\nu\cdot)^*=i\nu\cdot=s$ : $P_\pm$ sont des projecteurs orthogonaux. Comme $\nu\cdot=-is$, $\langle\nu\cdot\psi,\psi\rangle=-i(|P_+\psi|^2-|P_-\psi|^2)$. La formule de Green avec $\varphi=\psi$ et $D\psi=0$ montre que l'intégrale de ce terme est nulle : les deux moitiés ont la même norme dans $L^2(\Sigma)$. Si $P_+\psi=0$, alors $P_-\psi=0$ aussi, et $\psi=0$ sur $\Sigma$. Enfin $D^2=-\Delta$ : $\psi$ est harmonique et nulle au bord, donc nulle.`,
  steps: ['Vérifier que P₊ et P₋ sont des projecteurs orthogonaux.', 'Écrire le terme de bord avec ces projecteurs.', 'Appliquer Green à ψ et ψ.', 'Conclure avec les fonctions harmoniques.'],
  commonErrors: [
    { id: 'e-sym', description: 'Affirmer que D est symétrique sous la condition MIT.', concept: 'symetrie-autoadjonction' },
    { id: 'e-conj', description: 'Oublier la conjugaison de i dans l’adjoint de s.', concept: 'calcul-exact' },
  ],
  hints: [t`Calcule $s^2$ et $s^*$.`, t`Applique la formule de Green avec $\varphi=\psi$.`, t`Une fois $\psi=0$ au bord, utilise $D^2=-\Delta$.`],
  rubric: rubric({
    hypotheses: 'Dψ = 0 et la condition au bord sont utilisées séparément.',
    methode: 'Formule de Green appliquée à ψ et ψ.',
    validite: 'La décomposition en projecteurs est exacte.',
    justifications: 'La conclusion à l’intérieur est justifiée.',
    conclusion: 'L’unicité est énoncée clairement.',
  }),
  variant: {
    statement: t`En déduire que, pour une donnée $\varphi$ sur $\Sigma$ avec $P_+\varphi=\varphi$, le problème $D\psi=0$ dans $\Omega$, $P_+\psi=\varphi$ sur $\Sigma$, a au plus une solution, et que $\int_\Sigma|\psi|^2=2\int_\Sigma|\varphi|^2$.`,
    solution: t`La différence de deux solutions vérifie $D=0$ et $P_+=0$ au bord : elle est nulle. De plus $\int_\Sigma|\psi|^2=\int_\Sigma|P_+\psi|^2+\int_\Sigma|P_-\psi|^2=2\int_\Sigma|\varphi|^2$. L'existence d'une solution est admise dans le jeu : le problème est elliptique, et le problème adjoint n'a pas non plus de noyau.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'conditions-bord',
    spaces: [t`$\Omega$ domaine compact à bord lisse $\Sigma$, de normale sortante $\nu$ ; $D$ l'opérateur de Dirac ; $\psi,\varphi$ spineurs lisses sur $\overline\Omega$.`],
    hypotheses: [
      { id: 'chirale', text: t`Condition chirale : $P_+\psi=\frac12(1+\chi)\psi=0$ sur $\Sigma$, où $\chi^2=1$, $\chi^*=\chi$ et $\chi$ anticommute avec $\nu\cdot$.`, whenRemoved: t`Si $\chi$ n'anticommute pas avec $\nu\cdot$, le terme de bord ne s'annule plus.` },
      { id: 'mit', text: t`Condition MIT : on fixe $P_+\psi=\frac12(1+i\nu\cdot)\psi$ sur $\Sigma$.`, whenRemoved: t`Fixer $\psi$ tout entier au bord est trop : $D\psi=0$ n'a alors pas de solution en général.` },
    ],
    statement: t`Formule de Green : $\displaystyle\int_\Omega\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=\int_\Sigma\langle\nu\cdot\psi,\varphi\rangle$. Sous la condition chirale, l'opérateur de Dirac est symétrique. Sous la condition MIT, $D\psi=0$ entraîne $\int_\Sigma|P_+\psi|^2=\int_\Sigma|P_-\psi|^2$, et $P_+\psi=0$ entraîne $\psi=0$.`,
    conclusions: { unicite: t`Une solution de $D\psi=0$ est déterminée par $P_+\psi$ au bord.`, existence: 'L’existence d’une solution du problème MIT est admise dans le jeu.' },
    sourceProof: 'complete',
    proofOutline: ['Reconnaître une divergence et appliquer Stokes.', 'Cas chiral : le terme de bord est égal à son opposé.', 'Cas MIT : le terme de bord compare les deux moitiés de ψ.'],
    warnings: [t`$D$ est d'ordre un : on ne fixe que la moitié du spineur au bord.`, 'La condition MIT ne rend pas D symétrique.'],
    usefulFor: 'Prolonger un spineur du bord vers l’intérieur : c’est l’étape centrale des bornes sur la première valeur propre.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-bord-trop',
      theoremId: 'conditions-bord',
      title: 'Annuler tout le spineur est trop demander',
      claim: t`Comme pour le laplacien, on peut résoudre $i\,\psi'=f$ sur $]0,1[$ avec $\psi(0)=\psi(1)=0$ pour toute donnée $f$.`,
      correctStatement: t`En dimension $1$, $D=i\frac d{ds}$ est d'ordre un : une seule des deux conditions suffit à déterminer $\psi$.`,
      task: t`Pour $f=i$ et $\psi(0)=0$, calculer $\psi(1)$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\psi(1)$`, expected: '1' },
      explanation: t`$i\psi'=i$ donne $\psi(s)=s$, donc $\psi(1)=1\ne0$ : on ne peut pas imposer les deux conditions.`,
      concept: 'spin-moitie-bord',
      source: complement('Calcul direct'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
