/**
 * Résultat 49 — Algèbre de Clifford et groupe spin.
 * Conventions du jeu : v·v = −|v|², vecteurs antiadjoints ; en dimension 3, e_j = iσ_j,
 * donc e₁e₂ = −e₃ et e₁e₂e₃ = +I.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'clifford.facile',
  theoremId: 'clifford',
  level: 'facile',
  title: 'Trois matrices qui se comportent comme des vecteurs',
  statement: t`On pose $e_j=i\sigma_j$, où
$$\sigma_1=\begin{pmatrix}0&1\\1&0\end{pmatrix},\quad\sigma_2=\begin{pmatrix}0&-i\\i&0\end{pmatrix},\quad\sigma_3=\begin{pmatrix}1&0\\0&-1\end{pmatrix}.$$
Vérifier que $e_j^2=-I$ et que $e_je_k=-e_ke_j$ pour $j\ne k$. Exprimer $e_1e_2$, puis trouver le nombre $c$ tel que $e_1e_2e_3=c\,I$.`,
  source: complement('Matrices de Pauli'),
  prerequisites: [],
  concepts: ['spin-clifford-signe', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-sigma', kind: 'hypothese', text: t`$e_j=i\sigma_j$, avec les matrices $\sigma_1,\sigma_2,\sigma_3$ de l'énoncé.` },
      { id: 'pauli', kind: 'egalite', text: t`$\sigma_j^2=I$, $\sigma_1\sigma_2=i\sigma_3$, et $\sigma_j\sigma_k=-\sigma_k\sigma_j$ pour $j\ne k$.` },
      { id: 'carre', kind: 'egalite', text: t`$e_j^2=i^2\sigma_j^2=-I$.` },
      { id: 'anti', kind: 'egalite', text: t`$e_je_k=-e_ke_j$ pour $j\ne k$.` },
      { id: 'prod', kind: 'egalite', text: t`$e_1e_2=i^2\sigma_1\sigma_2=-i\sigma_3=-e_3$.` },
      {
        id: 'trois',
        kind: 'egalite',
        text: t`$e_1e_2e_3=-e_3^2=I$ : $c=1$.`,
        masked: t`$e_1e_2e_3=c\,I$ : valeur de $c$ à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur de $c$`, expected: '1' },
      },
      { id: 'fin', kind: 'conclusion', text: t`Pour $v=\sum v_je_j$ : $v\cdot v=-|v|^2I$. Les vecteurs de $\mathbb R^3$ agissent comme des matrices $2\times2$.` },
      { id: 'x-commute', kind: 'egalite', distractor: true, after: ['pauli'], text: t`$e_1e_2=e_2e_1$.` },
      { id: 'x-e3', kind: 'egalite', distractor: true, after: ['pauli'], text: t`$e_1e_2=e_3$, comme pour le produit vectoriel.` },
    ],
    justifications: [
      { id: 'j-pauli', label: 'Produits de matrices.' },
      { id: 'j-carre', label: t`$i^2=-1$ et $\sigma_j^2=I$.` },
      { id: 'j-anti', label: 'Les matrices de Pauli distinctes anticommutent.' },
      { id: 'j-prod', label: t`$\sigma_1\sigma_2=i\sigma_3$ et $e_3=i\sigma_3$.` },
      { id: 'j-trois', label: t`Multiplier par $e_3$ et utiliser $e_3^2=-I$.` },
      { id: 'j-dev', label: t`Développer $\big(\sum v_je_j\big)^2$ : les termes croisés s'annulent deux à deux.` },
    ],
    rules: [
      { from: ['h-sigma'], to: 'pauli', by: 'j-pauli' },
      { from: ['pauli', 'h-sigma'], to: 'carre', by: 'j-carre' },
      { from: ['pauli', 'h-sigma'], to: 'anti', by: 'j-anti' },
      { from: ['pauli', 'h-sigma'], to: 'prod', by: 'j-prod' },
      { from: ['prod', 'carre'], to: 'trois', by: 'j-trois' },
      { from: ['carre', 'anti', 'trois'], to: 'fin', by: 'j-dev' },
    ],
    traps: [
      {
        conclusion: 'x-commute',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: 'Deux vecteurs orthogonaux anticommutent : c’est la relation de Clifford.',
        counterexample: t`$e_1e_2=-i\sigma_3$ et $e_2e_1=+i\sigma_3$.`,
      },
      {
        conclusion: 'x-e3',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`Avec $e_j=i\sigma_j$, le signe est opposé : $e_1e_2=-e_3$. Avec $e_j=-i\sigma_j$, on aurait $e_1e_2=e_3$ : les deux conventions existent dans les articles.`,
      },
    ],
    removable: [],
  },
  solution: t`On calcule $\sigma_1\sigma_2=\begin{pmatrix}i&0\\0&-i\end{pmatrix}=i\sigma_3$ et, de même, les autres produits ; les matrices de Pauli sont de carré $I$ et anticommutent. Donc $e_j^2=-I$, $e_je_k=-e_ke_j$, $e_1e_2=-\sigma_1\sigma_2=-i\sigma_3=-e_3$ et $e_1e_2e_3=-e_3^2=I$ : $c=1$. En développant, $\big(\sum v_je_j\big)^2=-\sum v_j^2\,I=-|v|^2I$.`,
  steps: ['Calculer les produits de matrices de Pauli.', 'En déduire les carrés et les anticommutations.', 'Calculer e₁e₂, puis e₁e₂e₃.'],
  commonErrors: [
    { id: 'e-signe', description: 'Oublier que i² = −1 en passant de σ à e.', concept: 'calcul-exact' },
    { id: 'e-vectoriel', description: 'Confondre produit de Clifford et produit vectoriel.', concept: 'spin-clifford-signe' },
  ],
  hints: [t`Commence par $\sigma_1\sigma_2$ et $\sigma_2\sigma_1$.`, t`Chaque produit $e_je_k$ contient un facteur $i^2=-1$.`, t`$e_1e_2e_3=(e_1e_2)\,e_3$ : utilise l'expression de $e_1e_2$.`],
  rubric: rubric({
    hypotheses: 'La convention e = iσ est respectée.',
    methode: 'Produits de matrices, puis relations.',
    validite: 'Les signes sont exacts.',
    justifications: 'L’anticommutation est vérifiée, pas supposée.',
    conclusion: 'La relation v·v = −|v|² est écrite pour tout vecteur.',
  }),
  variant: {
    statement: t`Dans $\mathbb R^n$, montrer que $\sum_{j=1}^ne_j\cdot v\cdot e_j=(n-2)\,v$ pour tout vecteur $v$. Donner le coefficient pour $n=5$.`,
    solution: t`$e_j\cdot v\cdot e_j=e_j\cdot(-e_j\cdot v-2\langle v,e_j\rangle)=v-2\langle v,e_j\rangle e_j$. On somme sur $j$ : $nv-2v=(n-2)v$, soit $3v$ pour $n=5$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$(e_j)$ est une base orthonormée de $\mathbb R^n$ et $v\cdot e_j+e_j\cdot v=-2\langle v,e_j\rangle$.` },
        { id: 'un', kind: 'egalite', text: t`$e_j\cdot v\cdot e_j=v-2\langle v,e_j\rangle e_j$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\sum_je_j\cdot v\cdot e_j=(n-2)v$, soit $3v$ pour $n=5$.`,
          masked: t`$\sum_je_j\cdot v\cdot e_j=c\,v$ : valeur de $c$ pour $n=5$ à calculer.`,
          check: { kind: 'rational', prompt: t`Valeur de $c$ pour $n=5$`, expected: '3' },
        },
        { id: 'x-n', kind: 'egalite', distractor: true, text: t`$\sum_je_j\cdot v\cdot e_j=-n\,v$, car $e_j\cdot e_j=-1$.` },
      ],
      justifications: [
        { id: 'j-un', label: t`Remplacer $v\cdot e_j$ par $-e_j\cdot v-2\langle v,e_j\rangle$, puis $e_j\cdot e_j=-1$.` },
        { id: 'j-somme', label: t`Sommer, avec $\sum_j\langle v,e_j\rangle e_j=v$.` },
      ],
      rules: [
        { from: ['h'], to: 'un', by: 'j-un' },
        { from: ['un', 'h'], to: 'fin', by: 'j-somme' },
      ],
      traps: [
        {
          conclusion: 'x-n',
          verdict: 'incorrect',
          concept: 'spin-clifford-signe',
          message: t`On ne peut pas rapprocher les deux $e_j$ sans échanger $e_j$ et $v$, qui ne commutent pas.`,
          counterexample: t`Pour $n=1$ et $v=e_1$ : $e_1\cdot e_1\cdot e_1=-e_1$, soit $(n-2)v$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'clifford.intermediaire',
  theoremId: 'clifford',
  level: 'intermediaire',
  title: 'Multiplier un spineur par un vecteur conserve les normes',
  statement: t`Soit $\Sigma$ un espace hermitien de dimension finie sur lequel les vecteurs de $\mathbb R^n$ agissent linéairement, avec $v\cdot v\cdot\psi=-|v|^2\psi$ et $\langle v\cdot\psi,\varphi\rangle=-\langle\psi,v\cdot\varphi\rangle$. Montrer que $v\cdot w+w\cdot v=-2\langle v,w\rangle$, que $|v\cdot\psi|=|v|\,|\psi|$, que $\psi\mapsto v\cdot\psi$ est bijective si $v\ne0$, et que $\operatorname{Re}\langle v\cdot\psi,w\cdot\psi\rangle=\langle v,w\rangle|\psi|^2$.`,
  source: complement('Propriétés de base'),
  prerequisites: [],
  concepts: ['spin-clifford-signe', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-carre', kind: 'hypothese', text: t`$v\cdot v\cdot\psi=-|v|^2\psi$ pour tout vecteur $v$ et tout $\psi\in\Sigma$ ; l'action est linéaire en $v$.` },
      { id: 'h-anti', kind: 'hypothese', text: t`$\langle v\cdot\psi,\varphi\rangle=-\langle\psi,v\cdot\varphi\rangle$ : l'action est antiadjointe.` },
      { id: 'polar', kind: 'egalite', text: t`$v\cdot w+w\cdot v=-2\langle v,w\rangle$.` },
      { id: 'norme', kind: 'egalite', text: t`$|v\cdot\psi|^2=-\langle\psi,v\cdot v\cdot\psi\rangle=|v|^2|\psi|^2$.` },
      { id: 'inv', kind: 'consequence', text: t`Si $v\ne0$, $\psi\mapsto v\cdot\psi$ est bijective, d'inverse $\varphi\mapsto-\frac{v}{|v|^2}\cdot\varphi$.` },
      { id: 'angle', kind: 'egalite', text: t`$\operatorname{Re}\langle v\cdot\psi,w\cdot\psi\rangle=\langle v,w\rangle\,|\psi|^2$.` },
      { id: 'fin', kind: 'conclusion', text: t`Pour $|\psi|=1$, l'application $v\mapsto v\cdot\psi$ est une isométrie réelle de $\mathbb R^n$ dans $\Sigma$, et un vecteur unitaire agit de façon unitaire.` },
      { id: 'x-imag', kind: 'egalite', distractor: true, text: t`$\langle v\cdot\psi,\psi\rangle=|v|\,|\psi|^2$.` },
      { id: 'x-commute', kind: 'egalite', distractor: true, text: t`$v\cdot w=w\cdot v$ pour tous vecteurs $v,w$.` },
    ],
    justifications: [
      { id: 'j-polar', label: t`Développer $(v+w)\cdot(v+w)=-|v+w|^2$ et retrancher les carrés.` },
      { id: 'j-norme', label: t`Faire passer $v$ de l'autre côté du produit scalaire, puis utiliser $v\cdot v=-|v|^2$.` },
      { id: 'j-inv', label: t`Composer dans les deux sens, avec $v\cdot v=-|v|^2$.` },
      { id: 'j-angle', label: t`Appliquer l'égalité des normes à $v$, $w$ et $v+w$.` },
      { id: 'j-syn', label: 'Bilan.' },
      { id: 'j-thm', label: 'Propriétés de la multiplication de Clifford.', theorem: 'clifford' },
    ],
    rules: [
      { from: ['h-carre'], to: 'polar', by: 'j-polar' },
      { from: ['h-carre', 'h-anti'], to: 'norme', by: 'j-norme' },
      { from: ['h-carre'], to: 'inv', by: 'j-inv' },
      { from: ['norme'], to: 'angle', by: 'j-angle' },
      { from: ['polar', 'norme', 'inv', 'angle'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-imag',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`$\langle v\cdot\psi,\psi\rangle=-\langle\psi,v\cdot\psi\rangle=-\overline{\langle v\cdot\psi,\psi\rangle}$ : ce nombre est imaginaire pur.`,
        counterexample: t`$e_3=i\sigma_3$ et $\psi=(1,0)$ : $\langle e_3\cdot\psi,\psi\rangle=i$.`,
      },
      {
        conclusion: 'x-commute',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`$v\cdot w=w\cdot v$ seulement si $v$ et $w$ sont colinéaires. S'ils sont orthogonaux, $v\cdot w=-w\cdot v$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'Ces propriétés sont justement à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-anti',
        label: 'Ne plus supposer l’action antiadjointe',
        necessary: true,
        explanation: t`La relation $v\cdot v=-|v|^2$ ne suffit pas à contrôler les normes : elle ne parle pas du produit hermitien.`,
        counterexample: t`Conjuguer les $e_j=i\sigma_j$ par $P=\operatorname{diag}(1,2)$ : $e_1'=Pe_1P^{-1}$ est toujours de carré $-I$, mais $|e_1'\cdot(1,0)|=2$.`,
      },
    ],
  },
  solution: t`Par linéarité, $(v+w)\cdot(v+w)=v\cdot v+w\cdot w+v\cdot w+w\cdot v$, et ce terme vaut $-|v+w|^2$ : il reste $v\cdot w+w\cdot v=-2\langle v,w\rangle$. Ensuite $|v\cdot\psi|^2=\langle v\cdot\psi,v\cdot\psi\rangle=-\langle\psi,v\cdot v\cdot\psi\rangle=|v|^2|\psi|^2$. Si $v\ne0$, $-\frac v{|v|^2}\cdot v\cdot\psi=\psi$ : l'action est bijective. Enfin $|(v+w)\cdot\psi|^2=|v+w|^2|\psi|^2$ ; en développant, $2\operatorname{Re}\langle v\cdot\psi,w\cdot\psi\rangle=2\langle v,w\rangle|\psi|^2$.`,
  steps: ['Polariser la relation v·v = −|v|².', 'Calculer |v·ψ|² par antiadjonction.', 'Exhiber l’inverse.', 'Polariser l’égalité des normes.'],
  commonErrors: [
    { id: 'e-imag', description: 'Oublier la partie réelle dans le produit scalaire de v·ψ et w·ψ.', concept: 'spin-clifford-signe' },
    { id: 'e-signe', description: 'Perdre le signe en faisant passer v de l’autre côté.', concept: 'calcul-exact' },
  ],
  hints: [t`Développe $(v+w)\cdot(v+w)$ de deux façons.`, t`Dans $|v\cdot\psi|^2$, fais passer un $v$ de l'autre côté.`, 'Une égalité de normes valable pour tous les vecteurs se polarise.'],
  rubric: rubric({
    hypotheses: 'Le rôle de l’antiadjonction est identifié.',
    methode: 'Polarisation, deux fois.',
    validite: 'Les signes et la partie réelle sont corrects.',
    justifications: 'L’inverse est vérifié des deux côtés.',
    conclusion: 'Les quatre propriétés sont établies.',
  }),
  variant: {
    statement: t`En déduire que si $v\cdot\psi=0$ avec $\psi\ne0$, alors $v=0$.`,
    solution: t`$0=|v\cdot\psi|=|v|\,|\psi|$ et $|\psi|\ne0$, donc $|v|=0$. C'est l'argument qui montre que l'opérateur de Dirac est elliptique : son symbole est $\xi\mapsto i\,\xi\cdot$, inversible pour $\xi\ne0$.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'clifford.difficile',
  theoremId: 'clifford',
  level: 'difficile',
  title: 'Deux réflexions font une rotation, et un tour change le signe',
  statement: t`Soit $a,b$ deux vecteurs unitaires de $\mathbb R^n$, d'angle $\alpha$, et $g=b\cdot a$. Montrer que $x\mapsto a\cdot x\cdot a$ est la réflexion par rapport à $a^\perp$, que $x\mapsto g\cdot x\cdot g^{-1}$ est la rotation d'angle $2\alpha$ dans le plan $(a,b)$, et que $g$ et $-g$ donnent la même rotation. Suivre $g$ quand $\alpha$ va de $0$ à $\pi$.`,
  source: complement('Groupe spin'),
  prerequisites: [],
  concepts: ['spin-tour-complet', 'spin-clifford-signe', 'lie-revetement-signe'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-ab', kind: 'hypothese', text: t`$|a|=1$ et $b=\cos\alpha\,a+\sin\alpha\,c$, avec $c$ unitaire orthogonal à $a$.` },
      { id: 'refl', kind: 'egalite', text: t`$a\cdot x\cdot a=x-2\langle x,a\rangle a$ : c'est la réflexion par rapport à $a^\perp$.` },
      { id: 'inv', kind: 'egalite', text: t`$(b\cdot a)\cdot(a\cdot b)=1$, donc $g^{-1}=a\cdot b$.` },
      { id: 'rot', kind: 'egalite', text: t`$g\cdot x\cdot g^{-1}=b\cdot(a\cdot x\cdot a)\cdot b$ est la rotation d'angle $2\alpha$ dans le plan $(a,b)$.` },
      { id: 'signe', kind: 'egalite', text: t`$(-g)\cdot x\cdot(-g)^{-1}=g\cdot x\cdot g^{-1}$.` },
      { id: 'g', kind: 'egalite', text: t`$g=b\cdot a=-\cos\alpha+\sin\alpha\,c\cdot a$.` },
      { id: 'tour', kind: 'consequence', text: t`Quand $\alpha$ va de $0$ à $\pi$, la rotation fait un tour complet, de l'identité à l'identité, alors que $g$ passe de $-1$ à $+1$.` },
      {
        id: 'exemple',
        kind: 'egalite',
        text: t`Pour $a=e_1$, $b=e_2$ : $g\cdot e_1\cdot g^{-1}=-e_1$, de coordonnées $(-1,0)$ dans $(e_1,e_2)$.`,
        masked: t`Pour $a=e_1$, $b=e_2$ : coordonnées de $g\cdot e_1\cdot g^{-1}$ dans $(e_1,e_2)$ à calculer.`,
        check: { kind: 'rational-vector', prompt: t`Coordonnées de $g\cdot e_1\cdot g^{-1}$ dans $(e_1,e_2)$`, expected: ['-1', '0'] },
      },
      { id: 'fin', kind: 'conclusion', text: t`Une rotation ne détermine $g$ qu'au signe près, et un tour complet échange $g$ et $-g$.` },
      { id: 'x-angle', kind: 'egalite', distractor: true, after: ['inv'], text: t`$x\mapsto g\cdot x\cdot g^{-1}$ est la rotation d'angle $\alpha$.` },
      { id: 'x-retour', kind: 'consequence', distractor: true, after: ['g'], text: t`Après un tour complet de la rotation, $g$ est revenu à sa valeur de départ.` },
    ],
    justifications: [
      { id: 'j-refl', label: t`$x\cdot a=-a\cdot x-2\langle x,a\rangle$ et $a\cdot a=-1$.` },
      { id: 'j-inv', label: t`$a\cdot a=b\cdot b=-1$.` },
      { id: 'j-rot', label: t`Composer les réflexions par rapport à $a^\perp$, puis à $b^\perp$ : dans le plan, deux droites d'angle $\alpha$ donnent une rotation d'angle $2\alpha$.` },
      { id: 'j-signe', label: 'Les deux signes se compensent.' },
      { id: 'j-g', label: t`Développer, avec $a\cdot a=-1$.` },
      { id: 'j-tour', label: t`$2\alpha$ va de $0$ à $2\pi$ ; lire $g$ en $\alpha=0$ et en $\alpha=\pi$.` },
      { id: 'j-ex', label: t`$\alpha=\frac\pi2$ : rotation d'un demi-tour.` },
      { id: 'j-syn', label: 'Bilan.' },
      { id: 'j-thm', label: 'Propriétés du groupe spin.', theorem: 'clifford' },
    ],
    rules: [
      { from: ['h-ab'], to: 'refl', by: 'j-refl' },
      { from: ['h-ab'], to: 'inv', by: 'j-inv' },
      { from: ['refl', 'inv', 'h-ab'], to: 'rot', by: 'j-rot' },
      { from: ['inv'], to: 'signe', by: 'j-signe' },
      { from: ['h-ab'], to: 'g', by: 'j-g' },
      { from: ['rot', 'g'], to: 'tour', by: 'j-tour' },
      { from: ['rot'], to: 'exemple', by: 'j-ex' },
      { from: ['signe', 'tour', 'exemple'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-angle',
        verdict: 'incorrect',
        concept: 'spin-tour-complet',
        message: 'Deux réflexions dont les droites font un angle α composent une rotation d’angle 2α.',
        counterexample: t`$a\perp b$, soit $\alpha=\frac\pi2$ : on obtient un demi-tour, pas un quart de tour.`,
      },
      {
        conclusion: 'x-retour',
        verdict: 'incorrect',
        concept: 'spin-tour-complet',
        message: t`$g$ part de $-1$ et arrive à $+1$. Il faut deux tours complets pour retrouver $g$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est ce que l’on démontre.' },
    ],
    removable: [],
  },
  solution: t`$a\cdot x\cdot a=a\cdot(-a\cdot x-2\langle x,a\rangle)=x-2\langle x,a\rangle a$. Comme $a\cdot a=b\cdot b=-1$, $(b\cdot a)\cdot(a\cdot b)=-b\cdot b=1$ : $g^{-1}=a\cdot b$ et $g\cdot x\cdot g^{-1}=b\cdot(a\cdot x\cdot a)\cdot b$ compose deux réflexions. Dans le plan $(a,b)$, c'est la rotation d'angle $2\alpha$, et les vecteurs orthogonaux au plan sont fixes. Le signe de $g$ disparaît dans $g\cdot x\cdot g^{-1}$. Enfin $g=-\cos\alpha+\sin\alpha\,c\cdot a$ vaut $-1$ pour $\alpha=0$ et $+1$ pour $\alpha=\pi$, alors que la rotation d'angle $2\alpha$ a fait exactement un tour. Pour $a=e_1,b=e_2$, c'est le demi-tour : $e_1\mapsto-e_1$.`,
  steps: ['Reconnaître une réflexion.', 'Calculer l’inverse de g.', 'Composer deux réflexions.', 'Suivre g pendant un tour complet.'],
  commonErrors: [
    { id: 'e-angle', description: 'Oublier le facteur 2 sur l’angle.', concept: 'spin-tour-complet' },
    { id: 'e-tour', description: 'Croire qu’un tour ramène g à sa valeur initiale.', concept: 'spin-tour-complet' },
  ],
  hints: [t`Remplace $x\cdot a$ par $-a\cdot x-2\langle x,a\rangle$.`, 'Que donne la composée de deux réflexions du plan dont les axes font un angle α ?', t`Calcule $g=b\cdot a$ pour $b=a$, puis pour $b=-a$.`],
  rubric: rubric({
    hypotheses: 'Les vecteurs sont unitaires.',
    methode: 'Rotation obtenue comme composée de deux réflexions.',
    validite: 'L’angle est 2α et l’inverse est correct.',
    justifications: 'La valeur de g est suivie aux deux extrémités.',
    conclusion: 'Le rôle du signe est énoncé.',
  }),
  variant: {
    statement: t`Retrouver le relèvement d'une rotation d'angle $\theta$ dans le plan $(e_1,e_2)$ : montrer que $g(\theta)=\cos\frac\theta2+\sin\frac\theta2\,e_1\cdot e_2$ vérifie $g(\theta)\cdot e_1\cdot g(\theta)^{-1}=\cos\theta\,e_1+\sin\theta\,e_2$, et calculer $g(2\pi)$.`,
    solution: t`$(e_1\cdot e_2)^2=-1$, donc $g^{-1}=\cos\frac\theta2-\sin\frac\theta2\,e_1\cdot e_2$. Comme $e_1\cdot e_2\cdot e_1=e_2$ et $e_1\cdot e_1\cdot e_2=-e_2$, on trouve $(\cos^2\frac\theta2-\sin^2\frac\theta2)e_1+2\cos\frac\theta2\sin\frac\theta2\,e_2$. Enfin $g(2\pi)=\cos\pi=-1$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'clifford',
    spaces: [t`$\mathbb R^n$ euclidien ; $\Sigma$ espace vectoriel hermitien des spineurs, de dimension $2^{\lfloor n/2\rfloor}$.`],
    hypotheses: [
      { id: 'clifford', text: t`Relation de Clifford : $v\cdot v\cdot\psi=-|v|^2\psi$.`, whenRemoved: 'Sans elle, un vecteur unitaire n’agit plus comme une isométrie, et un opérateur d’ordre un construit avec cette action n’a plus de lien avec le laplacien.' },
      { id: 'anti', text: t`Les vecteurs agissent de façon antiadjointe : $\langle v\cdot\psi,\varphi\rangle=-\langle\psi,v\cdot\varphi\rangle$.`, whenRemoved: 'On peut toujours choisir un tel produit hermitien. Avec un autre, la multiplication par un vecteur unitaire ne conserve plus les normes.' },
    ],
    statement: t`Une telle action existe. On a alors $v\cdot w+w\cdot v=-2\langle v,w\rangle$ et $|v\cdot\psi|=|v|\,|\psi|$. Pour $a$ unitaire, $x\mapsto a\cdot x\cdot a$ est la réflexion par rapport à $a^\perp$. Les produits d'un nombre pair de vecteurs unitaires forment le groupe $\mathrm{Spin}(n)$, revêtement double de $SO(n)$ : une rotation d'un tour complet se relève en $-1$.`,
    conclusions: { existence: t`En dimension $3$, $e_j=i\sigma_j$ convient ; l'existence en toute dimension est admise.`, autre: t`Pour $n=3$, on retrouve $\mathrm{Spin}(3)=SU(2)\to SO(3)$.` },
    sourceProof: 'idee',
    proofOutline: ['Polariser la relation v·v = −|v|².', 'Écrire une rotation comme composée de deux réflexions.', 'Suivre le relèvement pendant un tour complet.'],
    warnings: [t`D'autres auteurs posent $v\cdot v=+|v|^2$ : les signes changent partout.`, 'Le produit de deux vecteurs n’est ni un vecteur ni un nombre, en général.'],
    usefulFor: 'Écrire l’opérateur de Dirac, et comprendre pourquoi un spineur change de signe après un tour.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-clifford-commute',
      theoremId: 'clifford',
      title: 'L’ordre compte',
      claim: t`$(e_1\cdot e_2)^2=e_1^2\cdot e_2^2=1$.`,
      correctStatement: t`$e_1$ et $e_2$ anticommutent : on ne peut pas réordonner le produit sans changer de signe.`,
      task: t`Calculer le nombre $c$ tel que $(e_1\cdot e_2)\cdot(e_1\cdot e_2)=c$.`,
      check: { kind: 'rational', prompt: t`Valeur de $c$`, expected: '-1' },
      explanation: t`$e_1e_2e_1e_2=-e_1e_1e_2e_2=-(-1)(-1)=-1$. C'est pourquoi $\cos\frac\theta2+\sin\frac\theta2\,e_1\cdot e_2$ se comporte comme une exponentielle complexe.`,
      concept: 'spin-clifford-signe',
      source: complement('Calcul direct'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
