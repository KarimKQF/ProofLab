/**
 * Résultat 48 — La courbure moyenne est la dérivée de l'aire.
 * Conventions du jeu : ν normale unitaire sortante, S(X) = ∇_X ν, H = tr S (somme des
 * courbures principales). Sphère de rayon r dans ℝⁿ : H = (n − 1)/r.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'courbure-moyenne.facile',
  theoremId: 'courbure-moyenne',
  level: 'facile',
  title: 'Gonfler une sphère',
  statement: t`Soit $S_r\subset\mathbb R^3$ la sphère de rayon $r$, avec sa normale sortante $\nu=x/r$. Calculer $H$, puis vérifier la formule de variation de l'aire en poussant la sphère le long de $\nu$. Donner $H$ pour $r=3$.`,
  source: complement('Exemple modèle'),
  prerequisites: [],
  concepts: ['spin-courbure-moyenne', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-nu', kind: 'hypothese', text: t`Sur $S_r$, la normale sortante est $\nu(x)=x/r$.` },
      { id: 's', kind: 'egalite', text: t`$S(X)=\nabla_X\nu=\frac1rX$ pour tout $X$ tangent.` },
      { id: 'H', kind: 'egalite', text: t`$H=\operatorname{tr}S=\frac1r+\frac1r=\frac2r$.` },
      { id: 'aire', kind: 'egalite', text: t`$\operatorname{Aire}(S_{r+t})=4\pi(r+t)^2$.` },
      { id: 'derivee', kind: 'egalite', text: t`$\frac d{dt}\big|_{t=0}\operatorname{Aire}(S_{r+t})=8\pi r$.` },
      { id: 'var', kind: 'application-theoreme', text: t`La formule de variation donne $\int_{S_r}H=\frac2r\cdot4\pi r^2=8\pi r$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $r=3$ : $H=\frac23$.`,
        masked: t`Pour $r=3$ : valeur de $H$ à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur de $H$ pour $r=3$`, expected: '2/3' },
      },
      { id: 'fin', kind: 'conclusion', text: t`Les deux calculs coïncident : $H=\frac2r$ mesure bien la croissance de l'aire.` },
      { id: 'x-moyenne', kind: 'egalite', distractor: true, after: ['s'], text: t`$H=\frac1r$, moyenne des deux courbures principales.` },
      { id: 'x-signe', kind: 'egalite', distractor: true, after: ['s'], text: t`$H=-\frac2r$, car la sphère se courbe vers l'intérieur.` },
    ],
    justifications: [
      { id: 'j-s', label: t`$x\mapsto x/r$ est linéaire, de dérivée $\frac1r\mathrm{Id}$.` },
      { id: 'j-H', label: t`$T_xS_r$ est de dimension $2$.` },
      { id: 'j-aire', label: t`La sphère poussée de $t$ le long de $\nu$ est $S_{r+t}$.` },
      { id: 'j-derive', label: 'Dériver un polynôme.' },
      { id: 'j-var', label: t`Première variation de l'aire, avec $\eta=1$.`, theorem: 'courbure-moyenne' },
      { id: 'j-eval', label: t`Remplacer $r$ par $3$.` },
      { id: 'j-syn', label: 'Comparer.' },
    ],
    rules: [
      { from: ['h-nu'], to: 's', by: 'j-s' },
      { from: ['s'], to: 'H', by: 'j-H' },
      { from: ['h-nu'], to: 'aire', by: 'j-aire' },
      { from: ['aire'], to: 'derivee', by: 'j-derive' },
      { from: ['H'], to: 'var', by: 'j-var' },
      { from: ['H'], to: 'valeur', by: 'j-eval' },
      { from: ['derivee', 'var', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-moyenne',
        verdict: 'incorrect',
        concept: 'spin-courbure-moyenne',
        message: t`Dans le jeu, $H$ est la somme des courbures principales, comme dans la formule $\delta\operatorname{Aire}=\int H\eta$.`,
        counterexample: t`Avec $\frac1r$, on trouverait $4\pi r$ au lieu de $8\pi r$.`,
      },
      {
        conclusion: 'x-signe',
        verdict: 'incorrect',
        concept: 'spin-courbure-moyenne',
        message: 'Avec la normale sortante, l’aire augmente quand on gonfle la sphère : H est positif. Le signe opposé correspond à la normale intérieure.',
      },
    ],
    removable: [],
  },
  solution: t`$\nu(x)=x/r$ donne $S=\frac1r\mathrm{Id}$ sur le plan tangent, de dimension $2$, donc $H=\frac2r$. Par ailleurs $\operatorname{Aire}(S_{r+t})=4\pi(r+t)^2$, de dérivée $8\pi r$ en $t=0$, et $\int_{S_r}H=\frac2r\cdot4\pi r^2=8\pi r$. Pour $r=3$ : $H=\frac23$.`,
  steps: ['Écrire la normale sortante.', 'Dériver la normale.', 'Prendre la trace.', 'Comparer à la dérivée de l’aire.'],
  commonErrors: [
    { id: 'e-moyenne', description: 'Diviser par deux : utiliser la moyenne au lieu de la somme.', concept: 'spin-courbure-moyenne' },
    { id: 'e-signe', description: 'Prendre la normale intérieure.', concept: 'spin-courbure-moyenne' },
  ],
  hints: [t`Dérive $\nu(x)=x/r$ dans une direction tangente.`, 'La trace porte sur un plan : il y a deux courbures principales.', t`Compare avec la dérivée de $4\pi(r+t)^2$ en $t=0$.`],
  rubric: rubric({
    hypotheses: 'La normale sortante et la convention sur H sont fixées.',
    methode: 'Calcul de l’application de Weingarten, puis de sa trace.',
    validite: 'La dimension de la sphère est prise en compte.',
    justifications: 'Le résultat est contrôlé par la dérivée de l’aire.',
    conclusion: t`$H=\frac2r$ et sa valeur sont données.`,
  }),
  variant: {
    statement: t`Dans $\mathbb R^n$, calculer $H$ pour la sphère de rayon $r$. Donner la valeur pour $n=5$ et $r=2$.`,
    solution: t`$S=\frac1r\mathrm{Id}$ sur un espace de dimension $n-1$, donc $H=\frac{n-1}r$, soit $2$ pour $n=5$, $r=2$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`Sur $S_r\subset\mathbb R^n$, la normale sortante est $\nu=x/r$.` },
        { id: 's', kind: 'egalite', text: t`$S=\frac1r\mathrm{Id}$ sur l'espace tangent, de dimension $n-1$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$H=\frac{n-1}r$, soit $H=2$ pour $n=5$ et $r=2$.`,
          masked: t`Valeur de $H$ pour $n=5$ et $r=2$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Valeur de $H$ pour $n=5$, $r=2$`, expected: '2' },
        },
        { id: 'x-n', kind: 'egalite', distractor: true, after: ['s'], text: t`$H=\frac nr$.` },
      ],
      justifications: [
        { id: 'j-s', label: t`Dériver $x\mapsto x/r$.` },
        { id: 'j-tr', label: 'Prendre la trace.' },
      ],
      rules: [
        { from: ['h'], to: 's', by: 'j-s' },
        { from: ['s'], to: 'fin', by: 'j-tr' },
      ],
      traps: [
        {
          conclusion: 'x-n',
          verdict: 'incorrect',
          concept: 'spin-courbure-moyenne',
          message: t`La trace se prend sur l'espace tangent à la sphère, de dimension $n-1$, et non sur $\mathbb R^n$.`,
          counterexample: t`Pour un cercle ($n=2$), la courbure est $\frac1r$, pas $\frac2r$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'courbure-moyenne.intermediaire',
  theoremId: 'courbure-moyenne',
  level: 'intermediaire',
  title: 'La caténoïde : courbée, mais de courbure moyenne nulle',
  statement: t`Soit $F(u,v)=(\cosh u\cos v,\cosh u\sin v,u)$. Calculer la normale, l'application de Weingarten $S$ et ses valeurs propres. En déduire que la première variation de l'aire est nulle, et donner les courbures principales au col $u=0$.`,
  source: complement('Surface minimale classique'),
  prerequisites: [],
  concepts: ['spin-courbure-moyenne', 'hypotheses-theoreme', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-F', kind: 'hypothese', text: t`$F(u,v)=(\cosh u\cos v,\cosh u\sin v,u)$.` },
      { id: 'base', kind: 'egalite', text: t`$F_u=(\sinh u\cos v,\sinh u\sin v,1)$ et $F_v=(-\cosh u\sin v,\cosh u\cos v,0)$ sont orthogonaux, de même norme $\cosh u$.` },
      { id: 'nu', kind: 'egalite', text: t`$\nu=\frac1{\cosh u}(\cos v,\sin v,-\sinh u)$ est unitaire et orthogonal à $F_u$ et $F_v$.` },
      { id: 's', kind: 'egalite', text: t`$S(F_u)=\partial_u\nu=-\frac1{\cosh^2u}F_u$ et $S(F_v)=\partial_v\nu=\frac1{\cosh^2u}F_v$.` },
      { id: 'H', kind: 'egalite', text: t`$H=-\frac1{\cosh^2u}+\frac1{\cosh^2u}=0$.` },
      {
        id: 'col',
        kind: 'egalite',
        text: t`Au col $u=0$, les courbures principales sont $-1$ et $1$.`,
        masked: t`Courbures principales au col $u=0$, dans l'ordre croissant : à calculer.`,
        check: { kind: 'rational-vector', prompt: t`Courbures principales au col, dans l'ordre croissant`, expected: ['-1', '1'] },
      },
      { id: 'var', kind: 'application-theoreme', text: t`$\delta\operatorname{Aire}=\int H\eta=0$ pour toute fonction $\eta$ à support compact.` },
      { id: 'fin', kind: 'conclusion', text: 'La caténoïde est minimale : son aire est stationnaire, alors que ses courbures principales ne s’annulent pas.' },
      { id: 'x-plan', kind: 'consequence', distractor: true, after: ['H'], text: t`$H=0$, donc la surface est contenue dans un plan.` },
      { id: 'x-min', kind: 'consequence', distractor: true, after: ['var'], text: 'Toute portion de caténoïde a la plus petite aire possible parmi les surfaces de même bord.' },
    ],
    justifications: [
      { id: 'j-base', label: t`Dériver, puis utiliser $1+\sinh^2u=\cosh^2u$.` },
      { id: 'j-nu', label: 'Vérifier les deux produits scalaires et la norme.' },
      { id: 'j-s', label: t`Dériver $\nu$ et reconnaître $F_u$ et $F_v$.` },
      { id: 'j-tr', label: 'La trace est la somme des valeurs propres.' },
      { id: 'j-col', label: t`$\cosh0=1$.` },
      { id: 'j-var', label: 'Première variation de l’aire.', theorem: 'courbure-moyenne' },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-F'], to: 'base', by: 'j-base' },
      { from: ['base'], to: 'nu', by: 'j-nu' },
      { from: ['nu', 'base'], to: 's', by: 'j-s' },
      { from: ['s'], to: 'H', by: 'j-tr' },
      { from: ['s'], to: 'col', by: 'j-col' },
      { from: ['H'], to: 'var', by: 'j-var' },
      { from: ['var', 'col'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-plan',
        verdict: 'incorrect',
        concept: 'spin-courbure-moyenne',
        message: 'H = 0 dit seulement que les deux courbures principales sont opposées.',
        counterexample: 'La caténoïde elle-même : au col, elles valent −1 et 1.',
      },
      {
        conclusion: 'x-min',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: 'La première variation donne un point stationnaire, pas forcément un minimum. Il faut étudier la variation seconde, ou comparer avec d’autres surfaces.',
        counterexample: t`Pour la portion $|u|\le2$, les deux disques ont une aire totale $2\pi\cosh^22\approx88{,}9$, plus petite que celle de la portion, $\pi(4+\sinh4)\approx98{,}3$.`,
      },
    ],
    removable: [],
  },
  solution: t`$|F_u|^2=\sinh^2u+1=\cosh^2u=|F_v|^2$ et $\langle F_u,F_v\rangle=0$. Le vecteur $\nu=\frac1{\cosh u}(\cos v,\sin v,-\sinh u)$ est unitaire et normal. En dérivant : $\partial_u\nu=-\frac1{\cosh^2u}F_u$ et $\partial_v\nu=\frac1{\cosh^2u}F_v$. Les courbures principales sont $\mp\frac1{\cosh^2u}$, leur somme est nulle, et au col elles valent $-1$ et $1$. La première variation de l'aire est donc nulle.`,
  steps: ['Dériver le paramétrage.', 'Trouver la normale.', 'Dériver la normale.', 'Lire les courbures principales et leur somme.'],
  commonErrors: [
    { id: 'e-plan', description: 'Confondre courbure moyenne nulle et surface plane.', concept: 'spin-courbure-moyenne' },
    { id: 'e-min', description: 'Confondre aire stationnaire et aire minimale.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Commence par vérifier que $F_u$ et $F_v$ sont orthogonaux et de même norme.`, t`Cherche $\nu$ sous la forme $\frac1{\cosh u}(\cos v,\sin v,c(u))$.`, t`Calcule $\partial_v\nu$ d'abord : c'est immédiatement un multiple de $F_v$.`],
  rubric: rubric({
    hypotheses: 'Le paramétrage est régulier et la normale est unitaire.',
    methode: 'Calcul de S dans une base orthogonale.',
    validite: 'Les dérivées de la normale sont exactes.',
    justifications: 'La stationnarité vient de la formule de variation.',
    conclusion: 'Surface minimale, mais courbée.',
  }),
  variant: {
    statement: t`Montrer que le cylindre de rayon $r$ dans $\mathbb R^3$ n'est pas minimal, et calculer $H$ avec la normale extérieure à l'axe.`,
    solution: t`$\nu=(\cos v,\sin v,0)$. Le long des génératrices, $S=0$ ; le long des cercles, $S=\frac1r$. Donc $H=\frac1r\ne0$.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'courbure-moyenne.difficile',
  theoremId: 'courbure-moyenne',
  level: 'difficile',
  title: 'Démontrer la première variation de l’aire',
  statement: t`Soit $\Sigma\subset\mathbb R^n$ une hypersurface compacte lisse, de normale unitaire $\nu$, et $\eta$ une fonction lisse sur $\Sigma$. On pousse $\Sigma$ en $\Sigma_t=\{x+t\,\eta(x)\nu(x)\}$. Montrer que $\frac d{dt}\big|_{t=0}\operatorname{Aire}(\Sigma_t)=\int_\Sigma H\eta$.`,
  source: complement('Démonstration classique'),
  prerequisites: [],
  concepts: ['spin-courbure-moyenne', 'justification-absente', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-sigma', kind: 'hypothese', text: t`$\Sigma$ est compacte et lisse, $\nu$ est une normale unitaire lisse, $\eta$ est lisse.` },
      { id: 'dF', kind: 'egalite', text: t`Pour $F_t(x)=x+t\eta\nu$ : $dF_t(X)=X+t\,(X\eta)\,\nu+t\eta\,S(X)$.` },
      { id: 'gram', kind: 'egalite', text: t`$\langle dF_t(X),dF_t(Y)\rangle=\langle X,Y\rangle+2t\eta\,\langle S(X),Y\rangle+O(t^2)$.` },
      { id: 'jac', kind: 'egalite', text: t`$J_t=\sqrt{\det\big(\langle dF_te_a,dF_te_b\rangle\big)}=1+t\,\eta H+O(t^2)$, uniformément sur $\Sigma$.` },
      { id: 'aire', kind: 'egalite', text: t`$\operatorname{Aire}(\Sigma_t)=\int_\Sigma J_t$ pour $|t|$ petit.` },
      { id: 'fin', kind: 'conclusion', text: t`$\frac d{dt}\big|_{t=0}\operatorname{Aire}(\Sigma_t)=\int_\Sigma H\eta$.` },
      { id: 'x-grad', kind: 'egalite', distractor: true, after: ['dF'], text: t`Le terme $t(X\eta)\nu$ contribue à l'ordre $1$ dans $\langle dF_t(X),dF_t(Y)\rangle$.` },
      { id: 'x-det', kind: 'egalite', distractor: true, after: ['gram'], text: t`$J_t=1+t\eta\,\det S+O(t^2)$.` },
    ],
    justifications: [
      { id: 'j-derive', label: t`Dériver $x+t\eta\nu$ dans la direction $X$ ; $\nabla_X\nu=S(X)$.` },
      { id: 'j-dev', label: t`$\nu$ est orthogonal aux vecteurs tangents, et $S$ est auto-adjointe.` },
      { id: 'j-jacobi', label: t`Formule de Jacobi : $\sqrt{\det(I+2tA)}=1+t\operatorname{tr}A+O(t^2)$ ; $\Sigma$ est compacte.`, theorem: 'formule-jacobi' },
      { id: 'j-chgt', label: t`Pour $|t|$ petit, $F_t$ est un difféomorphisme de $\Sigma$ sur $\Sigma_t$ : formule de changement de variables.` },
      { id: 'j-derint', label: 'Dériver sous l’intégrale, le reste étant uniforme.' },
      { id: 'j-thm', label: 'Première variation de l’aire.', theorem: 'courbure-moyenne' },
    ],
    rules: [
      { from: ['h-sigma'], to: 'dF', by: 'j-derive' },
      { from: ['dF', 'h-sigma'], to: 'gram', by: 'j-dev' },
      { from: ['gram', 'h-sigma'], to: 'jac', by: 'j-jacobi' },
      { from: ['h-sigma'], to: 'aire', by: 'j-chgt' },
      { from: ['jac', 'aire'], to: 'fin', by: 'j-derint' },
    ],
    traps: [
      {
        conclusion: 'x-grad',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$\nu$ est orthogonal à $X$ et à $Y$ : ce terme n'apparaît que dans $t^2(X\eta)(Y\eta)$, à l'ordre $2$.`,
      },
      {
        conclusion: 'x-det',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: 'À l’ordre 1, un déterminant proche de l’identité fait apparaître la trace, pas le déterminant.',
        counterexample: t`Sphère de $\mathbb R^3$ : $J_t=(1+t/r)^2=1+\frac2rt+\dots$, alors que $\det S=\frac1{r^2}$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [],
  },
  solution: t`Pour $X$ tangent, $dF_t(X)=X+t(X\eta)\nu+t\eta S(X)$. Comme $\nu\perp X,Y$ et que $S$ est auto-adjointe, $\langle dF_tX,dF_tY\rangle=\langle X,Y\rangle+2t\eta\langle SX,Y\rangle+O(t^2)$. Dans une base orthonormée, la matrice de Gram est $I+2t\eta S+O(t^2)$ ; la formule de Jacobi donne $J_t=1+t\eta\operatorname{tr}S+O(t^2)$, uniformément car $\Sigma$ est compacte. Pour $|t|$ petit, $\operatorname{Aire}(\Sigma_t)=\int_\Sigma J_t$ ; on dérive en $t=0$.`,
  steps: ['Dériver la déformation.', 'Développer la matrice de Gram à l’ordre 1.', 'Développer la racine du déterminant.', 'Intégrer et dériver.'],
  commonErrors: [
    { id: 'e-gradient', description: 'Garder les dérivées de η à l’ordre 1.', concept: 'calcul-exact' },
    { id: 'e-uniforme', description: 'Dériver sous l’intégrale sans borne uniforme sur le reste.', concept: 'justification-absente' },
  ],
  hints: [t`Dérive $x+t\eta(x)\nu(x)$ dans une direction tangente : il y a trois termes.`, 'Dans le produit scalaire, que devient le terme porté par ν ?', t`$\det(I+2tA)=1+2t\operatorname{tr}A+O(t^2)$, puis prends la racine.`],
  rubric: rubric({
    hypotheses: 'La compacité et la lissité servent à l’uniformité.',
    methode: 'Développement de la matrice de Gram à l’ordre 1.',
    validite: 'Les termes d’ordre 2 sont identifiés.',
    justifications: 'La formule de Jacobi et la dérivation sous l’intégrale sont citées.',
    conclusion: 'La formule est obtenue pour toute fonction η.',
  }),
  variant: {
    statement: t`En déduire que si l'aire de $\Sigma$ est stationnaire pour toutes les déformations normales, alors $H=0$ partout.`,
    solution: t`On prend $\eta=H$ : la première variation vaut $\int_\Sigma H^2=0$, et $H$ est continue, donc $H=0$. (Sur une surface compacte sans bord de $\mathbb R^n$, c'est d'ailleurs impossible : l'aire change quand on dilate.)`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'courbure-moyenne',
    spaces: [t`$\Sigma$ hypersurface lisse de $\mathbb R^n$, ou plus généralement d'une variété riemannienne ; $\nu$ normale unitaire.`],
    hypotheses: [
      { id: 'compacte', text: t`$\Sigma$ est compacte, ou $\eta$ est à support compact.`, whenRemoved: 'Sinon l’aire peut être infinie, et la dérivation sous l’intégrale n’est plus justifiée.' },
      { id: 'normale', text: t`$\nu$ est une normale unitaire lisse ; dans le jeu, c'est la normale sortante d'un domaine.`, whenRemoved: t`Changer $\nu$ en $-\nu$ change le signe de $H$.` },
    ],
    statement: t`Si l'on pousse $\Sigma$ de $t\,\eta$ le long de $\nu$, alors $\displaystyle\frac d{dt}\Big|_{t=0}\operatorname{Aire}(\Sigma_t)=\int_\Sigma H\,\eta$, où la courbure moyenne $H=\operatorname{tr}(X\mapsto\nabla_X\nu)$ est la somme des courbures principales.`,
    conclusions: { autre: t`$H=0$ si et seulement si l'aire est stationnaire. La sphère de rayon $r$ de $\mathbb R^n$ a pour courbure moyenne $\frac{n-1}r$.` },
    sourceProof: 'complete',
    proofOutline: ['Dériver la déformation : les vecteurs tangents s’étirent selon S.', 'Le jacobien vaut 1 + tηH à l’ordre 1, par la formule de Jacobi.', 'Intégrer, puis dériver.'],
    warnings: ['Certains auteurs divisent H par n − 1 : vérifie la convention avant de comparer deux articles.', 'Aire stationnaire ne veut pas dire aire minimale.'],
    usefulFor: 'Lire l’hypothèse H > 0 du bord : c’est elle qui donne le signe du terme de bord dans la formule de Reilly.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-courbure-normale-interieure',
      theoremId: 'courbure-moyenne',
      title: 'Une sphère de courbure moyenne négative',
      claim: 'Vue comme bord d’un domaine, une sphère a toujours une courbure moyenne positive.',
      correctStatement: 'Le signe dépend du côté où se trouve le domaine : la normale est toujours sortante du domaine.',
      task: t`Soit $\Omega=\{1\le|x|\le2\}\subset\mathbb R^3$. Calculer $H$ sur la composante intérieure $\{|x|=1\}$ de $\partial\Omega$, avec la normale sortante de $\Omega$.`,
      check: { kind: 'rational', prompt: t`Valeur de $H$ sur $\{|x|=1\}$`, expected: '-2' },
      explanation: t`La normale sortante de $\Omega$ est $\nu=-x$ sur cette sphère : $S=-\mathrm{Id}$ et $H=-2$. Quand on pousse vers $\nu$, la sphère rétrécit.`,
      concept: 'spin-courbure-moyenne',
      source: complement('Convention de la normale sortante'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
