/**
 * Résultat 56 — S. Raulot, « Dirac eigenvalues and spacetime mean curvature estimates for DEC
 * spin fill-ins », arXiv 2609.08720v1 : théorème 1 (p. 2) et théorème 4 (p. 3).
 * Le jeu ne démontre que le cas compact du théorème 4 ; la réduction par l'équation de Jang
 * et le cas complet sont admis, et c'est écrit dans l'énoncé des exercices.
 */
import { t, rubric, article, FROM_ARTICLE, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'raulot.facile',
  theoremId: 'raulot',
  level: 'facile',
  title: 'Appliquer le théorème 1 à une sphère ronde',
  statement: t`En dimension $n=3$, on se donne $\Sigma$ la sphère ronde de rayon $2$, avec $H=\frac54$ et $P=\operatorname{tr}_\Sigma K=\frac34$ constants. Vérifier que ces données de bord sont non piégées, calculer $|\mathcal H|=\sqrt{H^2-P^2}$ et comparer avec $\lambda_1(\Sigma)=\frac12$. Que permet d'affirmer le théorème 1 ?`,
  source: article(2, 'Théorème 1'),
  prerequisites: [],
  concepts: ['spin-condition-necessaire', 'hypotheses-theoreme', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-bord', kind: 'hypothese', text: t`$\Sigma$ est la sphère ronde de rayon $2$ : $\lambda_1(\Sigma)=\frac12$.` },
      { id: 'h-HP', kind: 'hypothese', text: t`$H=\frac54$ et $P=\frac34$ sont constants sur $\Sigma$.` },
      { id: 'untrap', kind: 'inegalite', text: t`$H>|P|$ : les données de bord sont non piégées.` },
      {
        id: 'norme',
        kind: 'egalite',
        text: t`$|\mathcal H|=\sqrt{\frac{25}{16}-\frac9{16}}=1$.`,
        masked: t`$|\mathcal H|=\sqrt{H^2-P^2}$ : valeur à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur de $|\mathcal H|$`, expected: '1' },
      },
      { id: 'thm', kind: 'application-theoreme', text: t`Si ces données ont un remplissage vérifiant la condition dominante, alors $\lambda_1(\Sigma)\ge\frac12\min_\Sigma|\mathcal H|$.` },
      { id: 'compare', kind: 'egalite', text: t`$\frac12\min_\Sigma|\mathcal H|=\frac12=\lambda_1(\Sigma)$ : l'inégalité est vérifiée, avec égalité.` },
      { id: 'fin', kind: 'conclusion', text: t`Le théorème n'exclut pas ces données. S'il existe un remplissage, c'est un cas d'égalité : il s'immerge localement dans l'espace-temps de Minkowski.` },
      { id: 'x-H', kind: 'consequence', distractor: true, after: ['thm'], text: t`$\frac12H=\frac58>\frac12$, donc aucun remplissage n'existe.` },
      { id: 'x-existe', kind: 'consequence', distractor: true, after: ['compare'], text: 'L’inégalité est vérifiée, donc un remplissage existe.' },
    ],
    justifications: [
      { id: 'j-untrap', label: t`$\frac54>\frac34$.` },
      { id: 'j-norme', label: t`Définition de $|\mathcal H|$.` },
      { id: 'j-thm', label: 'Théorème 1 de l’article.', theorem: 'raulot' },
      { id: 'j-compare', label: 'Comparer les valeurs.' },
      { id: 'j-syn', label: t`Cas d'égalité du théorème 1, avec $n=3$.`, theorem: 'raulot' },
    ],
    rules: [
      { from: ['h-HP'], to: 'untrap', by: 'j-untrap' },
      { from: ['h-HP', 'untrap'], to: 'norme', by: 'j-norme' },
      { from: ['untrap'], to: 'thm', by: 'j-thm' },
      { from: ['h-bord', 'norme', 'thm'], to: 'compare', by: 'j-compare' },
      { from: ['compare', 'thm'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-H',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`La borne porte sur $|\mathcal H|=\sqrt{H^2-P^2}$, pas sur $H$ : le tenseur $K$ compense une partie de $H$.`,
        counterexample: t`La boule hyperbolique avec $K=g$ : $H>2\lambda_1$, et pourtant elle vérifie la condition dominante.`,
      },
      {
        conclusion: 'x-existe',
        verdict: 'incorrect',
        concept: 'spin-condition-necessaire',
        message: 'Le théorème donne une condition nécessaire. Vérifier l’inégalité n’en construit aucun remplissage.',
      },
    ],
    removable: [],
  },
  solution: t`$\frac54>\frac34$ : les données sont non piégées. $|\mathcal H|=\sqrt{\frac{25-9}{16}}=1$, et $\frac12\min|\mathcal H|=\frac12=\lambda_1(\Sigma)$ : la borne du théorème 1 est vérifiée avec égalité. Le théorème n'exclut donc pas ces données. Si un remplissage existe, le cas d'égalité s'applique : pour $n=3$, il s'immerge localement et isométriquement dans l'espace-temps de Minkowski, avec $K$ comme seconde forme fondamentale.`,
  steps: ['Vérifier H > |P|.', t`Calculer $|\mathcal H|$.`, 'Comparer à la première valeur propre.', 'Énoncer ce que l’on peut, et ne peut pas, conclure.'],
  commonErrors: [
    { id: 'e-H', description: 'Comparer λ₁ avec H/2.', concept: 'hypotheses-theoreme' },
    { id: 'e-existe', description: 'Conclure à l’existence d’un remplissage.', concept: 'spin-condition-necessaire' },
  ],
  hints: [t`Compare d'abord $H$ et $|P|$.`, t`$\big(\frac54\big)^2-\big(\frac34\big)^2=\frac{16}{16}$.`, 'Une condition nécessaire vérifiée ne prouve pas l’existence.'],
  rubric: rubric({
    hypotheses: 'Le caractère non piégé est vérifié.',
    methode: 'Calcul, puis comparaison.',
    validite: 'La valeur est exacte.',
    justifications: 'Le théorème 1 est cité avec ses hypothèses.',
    conclusion: 'La portée du résultat est bien délimitée.',
  }),
  variant: {
    statement: t`Mêmes $H=\frac54$ et $P=\frac34$, mais $\Sigma$ est la sphère ronde de rayon $3$, avec $\lambda_1(\Sigma)=\frac13$. Montrer qu'il n'existe aucun remplissage spinoriel vérifiant la condition dominante.`,
    solution: t`$\frac12\min|\mathcal H|=\frac12>\frac13=\lambda_1(\Sigma)$ : cela contredit le théorème 1. Un tel remplissage n'existe pas.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$H=\frac54$, $P=\frac34$ et $\lambda_1(\Sigma)=\frac13$.` },
        { id: 'h-remp', kind: 'hypothese', local: true, text: 'Supposons que ces données ont un remplissage vérifiant la condition dominante.' },
        { id: 'borne', kind: 'application-theoreme', text: t`$\frac13\ge\frac12\min_\Sigma|\mathcal H|=\frac12$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`C'est impossible : il n'existe pas de tel remplissage. Il aurait fallu $\min_\Sigma|\mathcal H|\le\frac23$.`,
          masked: t`Contradiction. Il aurait fallu $\min_\Sigma|\mathcal H|\le c$ : valeur de $c=2\lambda_1(\Sigma)$ à calculer.`,
          check: { kind: 'rational', prompt: t`Valeur de $2\lambda_1(\Sigma)$`, expected: '2/3' },
        },
        { id: 'x-rien', kind: 'consequence', distractor: true, after: ['borne'], text: 'On ne peut rien conclure, car le théorème est seulement une condition nécessaire.' },
      ],
      justifications: [
        { id: 'j-thm', label: 'Théorème 1 de l’article.', theorem: 'raulot' },
        { id: 'j-absurde', label: 'Raisonnement par l’absurde.' },
      ],
      rules: [
        { from: ['h', 'h-remp'], to: 'borne', by: 'j-thm' },
        { from: ['borne', 'h'], to: 'fin', by: 'j-absurde' },
      ],
      traps: [
        {
          conclusion: 'x-rien',
          verdict: 'incorrect',
          concept: 'spin-condition-necessaire',
          message: 'Une condition nécessaire qui n’est pas remplie permet justement de conclure : l’objet n’existe pas.',
        },
      ],
      removable: [],
    },
  },
  verification: FROM_ARTICLE,
};

const intermediaire: Exercise = {
  id: 'raulot.intermediaire',
  theoremId: 'raulot',
  level: 'intermediaire',
  title: 'La boule hyperbolique : égalité, grâce à K',
  statement: t`Soit $\Omega$ la boule de rayon $\rho$ de l'espace hyperbolique de dimension $n$, de courbure scalaire $R=-n(n-1)$, avec $K=g$. Calculer $\mu$, $J$, $H$, $P$ et $|\mathcal H|$ au bord, puis comparer à $\lambda_1(\Sigma)=\frac{n-1}{2\sinh\rho}$. Donner $H$, $|\mathcal H|$ et $\lambda_1$ pour $n=3$ et $\sinh\rho=\frac34$.`,
  source: article(2, 'Théorème 1, cas K = cg'),
  prerequisites: [],
  concepts: ['calcul-exact', 'hypotheses-theoreme', 'spin-courbure-moyenne'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-hyp', kind: 'hypothese', text: t`$\Omega$ est la boule hyperbolique de rayon $\rho$ : $R=-n(n-1)$, et $K=g$.` },
      { id: 'h-bord', kind: 'hypothese', text: t`$\Sigma$ est la sphère ronde de rayon $\sinh\rho$, avec $H=(n-1)\coth\rho$ et $\lambda_1(\Sigma)=\frac{n-1}{2\sinh\rho}$.` },
      { id: 'dec', kind: 'egalite', text: t`$2\mu=-n(n-1)+n^2-n=0$ et $J=0$ : la condition dominante est vérifiée.` },
      { id: 'P', kind: 'egalite', text: t`$P=\operatorname{tr}_\Sigma K=n-1$, et $H=(n-1)\coth\rho>P$.` },
      { id: 'norme', kind: 'egalite', text: t`$|\mathcal H|=(n-1)\sqrt{\coth^2\rho-1}=\frac{n-1}{\sinh\rho}$.` },
      { id: 'egal', kind: 'egalite', text: t`$\lambda_1(\Sigma)=\frac12|\mathcal H|$ : égalité dans le théorème 1.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $n=3$ et $\sinh\rho=\frac34$ : $H=\frac{10}3$, $|\mathcal H|=\frac83$, $\lambda_1=\frac43$.`,
        masked: t`Pour $n=3$ et $\sinh\rho=\frac34$ : valeurs de $H$, $|\mathcal H|$ et $\lambda_1$ à calculer.`,
        check: { kind: 'rational-vector', prompt: t`$H$, puis $|\mathcal H|$, puis $\lambda_1$`, expected: ['10/3', '8/3', '4/3'], labels: [t`$H$`, t`$|\mathcal H|$`, t`$\lambda_1$`] },
      },
      { id: 'fin', kind: 'conclusion', text: t`La borne riemannienne avec $H$ échoue ici, celle avec $|\mathcal H|$ est atteinte : la boule est une feuille de l'espace-temps de Minkowski.` },
      { id: 'x-R', kind: 'consequence', distractor: true, text: t`$R<0$, donc la condition dominante est violée.` },
      { id: 'x-hmz', kind: 'inegalite', distractor: true, after: ['P'], text: t`$\lambda_1(\Sigma)\ge\frac12H$, par la borne de Hijazi–Montiel–Zhang.` },
    ],
    justifications: [
      { id: 'j-dec', label: t`$\operatorname{tr}K=n$, $|K|^2=n$, et $K$ est parallèle.`, theorem: 'donnees-initiales' },
      { id: 'j-P', label: t`Trace de $g$ sur un hyperplan de dimension $n-1$ ; $\coth\rho>1$.` },
      { id: 'j-norme', label: t`$\coth^2\rho-1=\frac1{\sinh^2\rho}$.` },
      { id: 'j-egal', label: 'Comparer les deux expressions.' },
      { id: 'j-eval', label: t`$\cosh\rho=\sqrt{1+\frac9{16}}=\frac54$, donc $\coth\rho=\frac53$.` },
      { id: 'j-syn', label: 'Cas d’égalité du théorème 1.', theorem: 'raulot' },
    ],
    rules: [
      { from: ['h-hyp'], to: 'dec', by: 'j-dec' },
      { from: ['h-hyp', 'h-bord'], to: 'P', by: 'j-P' },
      { from: ['P'], to: 'norme', by: 'j-norme' },
      { from: ['norme', 'h-bord'], to: 'egal', by: 'j-egal' },
      { from: ['norme', 'h-bord'], to: 'valeur', by: 'j-eval' },
      { from: ['dec', 'egal', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-R',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`La condition porte sur $\mu$, où $K$ intervient. Ici $(\operatorname{tr}K)^2-|K|^2=n(n-1)$ compense exactement $R$.`,
      },
      {
        conclusion: 'x-hmz',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`Cette borne demande $R\ge0$, ce qui est faux ici.`,
        counterexample: t`Pour $n=3$, $\sinh\rho=\frac34$ : $\lambda_1=\frac43$ et $\frac H2=\frac53$.`,
      },
    ],
    removable: [],
  },
  solution: t`$2\mu=R+(\operatorname{tr}K)^2-|K|^2=-n(n-1)+n^2-n=0$ et $J=0$. Au bord, $P=n-1$ et $H=(n-1)\coth\rho>P$. Donc $|\mathcal H|^2=(n-1)^2(\coth^2\rho-1)=\frac{(n-1)^2}{\sinh^2\rho}$, et $\lambda_1(\Sigma)=\frac12|\mathcal H|$. Pour $n=3$, $\sinh\rho=\frac34$ : $\cosh\rho=\frac54$, $\coth\rho=\frac53$, $H=\frac{10}3$, $|\mathcal H|=\frac83$ et $\lambda_1=\frac43$. C'est la boule de l'hyperboloïde de Minkowski : un cas d'égalité.`,
  steps: ['Vérifier la condition dominante.', 'Calculer P et H.', t`Simplifier $|\mathcal H|$.`, 'Comparer à la première valeur propre.'],
  commonErrors: [
    { id: 'e-trace', description: 'Prendre la trace de K sur tout l’espace au lieu du bord.', concept: 'calcul-exact' },
    { id: 'e-hmz', description: 'Appliquer la borne riemannienne avec R < 0.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Calcule d'abord $\operatorname{tr}K$ et $|K|^2$ pour $K=g$.`, t`$P$ est la trace sur l'espace tangent au bord, de dimension $n-1$.`, t`$\coth^2\rho-1=\frac1{\sinh^2\rho}$.`],
  rubric: rubric({
    hypotheses: 'La condition dominante et H > P sont vérifiées.',
    methode: 'Calcul explicite de chaque quantité.',
    validite: 'Les identités hyperboliques sont exactes.',
    justifications: 'La comparaison avec la borne riemannienne est expliquée.',
    conclusion: 'Le cas d’égalité est reconnu.',
  }),
  variant: {
    statement: t`Montrer que $H-|P|\le\sqrt{H^2-P^2}\le H$ quand $H>|P|$. Que gagne-t-on à travailler avec $|\mathcal H|$ plutôt qu'avec $H-|P|$ ?`,
    solution: t`$H^2-P^2=(H-|P|)(H+|P|)\ge(H-|P|)^2$ et $H^2-P^2\le H^2$. Une borne sur $\min|\mathcal H|$ est donc plus forte qu'une borne sur $\min(H-|P|)$.`,
  },
  verification: FROM_ARTICLE,
};

const difficile: Exercise = {
  id: 'raulot.difficile',
  theoremId: 'raulot',
  level: 'difficile',
  title: 'Le cœur de l’article, dans le cas compact',
  statement: t`Soit $M$ une variété spinorielle compacte connexe à bord connexe $\Sigma$, et $X$ un champ de vecteurs lisse. On pose $\mathcal E=R-2|X|^2+2\operatorname{div}X$ et $\eta=H-\langle X,\nu\rangle$. On suppose $\mathcal E\ge0$ dans $M$ et $\eta>0$ sur $\Sigma$. Montrer que toute valeur propre $\lambda>0$ de $\mathcal D$ vérifie $\lambda\ge\frac12\min_\Sigma\eta$. (C'est le théorème 4 de l'article dans le cas compact ; l'article traite aussi les variétés complètes, et déduit le théorème 1 grâce à l'équation de Jang.)`,
  source: article(3, 'Théorème 4, cas compact ; identité (10) p. 5'),
  prerequisites: [],
  concepts: ['spin-moitie-bord', 'justification-absente', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-M', kind: 'hypothese', text: t`$M$ est compacte, spinorielle, à bord connexe $\Sigma$ ; $\eta=H-\langle X,\nu\rangle>0$ sur $\Sigma$.` },
      { id: 'h-E', kind: 'hypothese', text: t`$\mathcal E=R-2|X|^2+2\operatorname{div}X\ge0$ dans $M$.` },
      { id: 'h-phi', kind: 'hypothese', text: t`$\mathcal D\varphi=\lambda\varphi$, $\lambda>0$, $\varphi\ne0$ ; $\varphi_\pm=\frac12(1\pm i\nu\cdot)\varphi$.` },
      { id: 'reilly', kind: 'application-theoreme', text: t`$\int_M\big(|\nabla\psi|^2+\frac R4|\psi|^2-|D\psi|^2\big)=\int_\Sigma\big(\langle\mathcal D\psi,\psi\rangle-\frac H2|\psi|^2\big)$ pour tout $\psi$.` },
      { id: 'carre', kind: 'egalite', text: t`$\frac12|\nabla\psi+X\otimes\psi|^2=\frac12|\nabla\psi|^2+\frac12|X|^2|\psi|^2+\frac12X(|\psi|^2)$.` },
      { id: 'div', kind: 'egalite', text: t`$\int_MX(|\psi|^2)=\int_\Sigma\langle X,\nu\rangle|\psi|^2-\int_M\operatorname{div}X\,|\psi|^2$.` },
      { id: 'modif', kind: 'egalite', text: t`$\int_\Sigma\big(\langle\mathcal D\psi,\psi\rangle-\frac\eta2|\psi|^2\big)=\frac12\int_M|\nabla\psi|^2+\frac12\int_M|\nabla\psi+X\otimes\psi|^2+\frac14\int_M\mathcal E|\psi|^2-\int_M|D\psi|^2$.` },
      { id: 'mit', kind: 'application-theoreme', text: t`Il existe $\psi$ avec $D\psi=0$ dans $M$, $P_+\psi=\varphi_+$ et $\|P_-\psi\|=\|\varphi_+\|$ sur $\Sigma$.` },
      { id: 'positif', kind: 'inegalite', text: t`Pour ce $\psi$ : $\int_\Sigma\langle\mathcal D\psi,\psi\rangle\ge\int_\Sigma\frac\eta2|\psi|^2$.` },
      { id: 'bord', kind: 'inegalite', text: t`$\int_\Sigma\langle\mathcal D\psi,\psi\rangle\le2\lambda\|\varphi_+\|^2$ et $\int_\Sigma\frac\eta2|\psi|^2\ge\min_\Sigma\eta\cdot\|\varphi_+\|^2$, avec $\varphi_+\ne0$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\lambda\ge\frac12\min_\Sigma\eta$.` },
      { id: 'x-thm1', kind: 'consequence', distractor: true, after: ['bord'], text: 'Le théorème 1 de l’article est donc entièrement démontré.' },
      { id: 'x-R', kind: 'consequence', distractor: true, text: t`$\mathcal E\ge0$ entraîne $R\ge0$, donc il suffit d'appliquer la borne de Hijazi–Montiel–Zhang.` },
    ],
    justifications: [
      { id: 'j-reilly', label: 'Formule de Reilly spinorielle.', theorem: 'reilly-spinorielle' },
      { id: 'j-carre', label: t`Développer ; le terme croisé vaut $\operatorname{Re}\langle\nabla_X\psi,\psi\rangle=\frac12X(|\psi|^2)$.` },
      { id: 'j-div', label: t`Théorème de la divergence appliqué à $|\psi|^2X$.`, theorem: 'stokes' },
      { id: 'j-modif', label: t`Assembler : $\frac14\mathcal E=\frac R4-\frac12|X|^2+\frac12\operatorname{div}X$.` },
      { id: 'j-mit', label: 'Problème au bord MIT.', theorem: 'probleme-mit' },
      { id: 'j-positif', label: t`Avec $D\psi=0$ et $\mathcal E\ge0$, le membre de droite est positif.` },
      { id: 'j-bord', label: t`Même calcul que pour la borne de Hijazi–Montiel–Zhang : $\mathcal D$ échange $P_+$ et $P_-$, puis Cauchy–Schwarz.`, theorem: 'borne-bord' },
      { id: 'j-syn', label: t`Combiner et diviser par $\|\varphi_+\|^2$.` },
      { id: 'j-thm', label: 'Théorème 4 de l’article.', theorem: 'raulot' },
    ],
    rules: [
      { from: ['h-M'], to: 'reilly', by: 'j-reilly' },
      { from: ['h-M'], to: 'carre', by: 'j-carre' },
      { from: ['h-M'], to: 'div', by: 'j-div' },
      { from: ['reilly', 'carre', 'div'], to: 'modif', by: 'j-modif' },
      { from: ['h-M', 'h-phi'], to: 'mit', by: 'j-mit' },
      { from: ['modif', 'mit', 'h-E'], to: 'positif', by: 'j-positif' },
      { from: ['mit', 'h-phi', 'h-M'], to: 'bord', by: 'j-bord' },
      { from: ['positif', 'bord'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-thm1',
        verdict: 'a-justifier',
        concept: 'justification-absente',
        message: t`Il manque la réduction par l'équation de Jang : elle remplace $(\Omega,g,K)$ par un graphe, qui peut être non compact, et fournit le champ $X$. L'article utilise aussi le théorème 4 pour des variétés complètes. Ces étapes ne sont pas démontrées dans le jeu.`,
      },
      {
        conclusion: 'x-R',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`$R$ peut être négatif si $\operatorname{div}X$ est assez grand.`,
        counterexample: t`Là où $X=0$ et $\operatorname{div}X=1$, on a $\mathcal E=R+2$ : $R=-1$ est permis.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-E',
        label: t`Ne plus supposer $\mathcal E\ge0$`,
        necessary: true,
        explanation: 'Le membre de droite de l’identité n’a plus de signe.',
        counterexample: t`$X=0$ : on retrouve la boule hyperbolique, où $\lambda_1<\frac H2$.`,
      },
    ],
  },
  solution: t`**Identité modifiée.** On développe $\frac12|\nabla\psi+X\otimes\psi|^2=\frac12|\nabla\psi|^2+\frac12|X|^2|\psi|^2+\frac12X(|\psi|^2)$, et on intègre le dernier terme par parties : il donne $\frac12\int_\Sigma\langle X,\nu\rangle|\psi|^2-\frac12\int_M\operatorname{div}X\,|\psi|^2$. Avec $\frac14\mathcal E=\frac R4-\frac12|X|^2+\frac12\operatorname{div}X$, les termes en $X$ se compensent à l'intérieur, et la formule de Reilly devient l'identité annoncée, avec $\eta=H-\langle X,\nu\rangle$ au bord.

**Borne.** On prend pour $\psi$ la solution du problème MIT de donnée $\varphi_+$ : $D\psi=0$, $\|P_-\psi\|=\|\varphi_+\|$. Comme $\mathcal E\ge0$, $\int_\Sigma\langle\mathcal D\psi,\psi\rangle\ge\int_\Sigma\frac\eta2|\psi|^2$. Le terme de gauche est au plus $2\lambda\|\varphi_+\|^2$, celui de droite au moins $\min\eta\,\|\varphi_+\|^2$. Donc $\lambda\ge\frac12\min_\Sigma\eta$.

**Ce qui reste admis pour le théorème 1.** L'équation de Jang fournit un graphe complet et un champ $X$ avec $\mathcal E\ge0$ et $\eta\ge|\mathcal H|$ ; l'article démontre le théorème 4 pour ces variétés complètes.`,
  steps: ['Compléter un carré avec le champ X.', 'Intégrer par parties et reconnaître 𝓔 et η.', 'Choisir le spineur du problème MIT.', 'Conclure comme pour la borne riemannienne.'],
  commonErrors: [
    { id: 'e-thm1', description: 'Croire que l’on a démontré tout le théorème 1.', concept: 'justification-absente' },
    { id: 'e-div', description: 'Oublier le terme de bord en intégrant X(|ψ|²).', concept: 'spin-orientation-bord' },
  ],
  hints: [t`Développe $|\nabla\psi+X\otimes\psi|^2$ : le terme croisé est une dérivée de $|\psi|^2$.`, t`Intègre $X(|\psi|^2)$ par parties : la divergence de $X$ et un terme de bord apparaissent.`, 'Ensuite, recopie la démonstration de la borne de Hijazi–Montiel–Zhang avec η à la place de H.'],
  rubric: rubric({
    hypotheses: t`$\mathcal E\ge0$ et $\eta>0$ sont utilisés au bon endroit.`,
    methode: 'Identité de Reilly modifiée, puis problème MIT.',
    validite: 'Les termes en X se compensent exactement.',
    justifications: 'L’intégration par parties est justifiée.',
    conclusion: 'La portée (cas compact) est énoncée.',
  }),
  variant: {
    statement: t`Dans l'identité modifiée, que devient le cas d'égalité $\lambda=\frac12\min_\Sigma\eta$ ? Montrer que $X=0$ et que $\psi$ est parallèle.`,
    solution: t`Les termes $\int|\nabla\psi|^2$ et $\int|\nabla\psi+X\otimes\psi|^2$ sont nuls : $\nabla\psi=0$, donc $|\psi|$ est une constante strictement positive, et $X\otimes\psi=0$ entraîne $X=0$. On retrouve alors le cas d'égalité riemannien : $\eta=H$ est constante et $M$ est Ricci-plate.`,
  },
  verification: { ...COMPLEMENT, notes: 'Démonstration rédigée pour le jeu à partir de l’article, dans le cas compact seulement.' },
};

const mod: TheoremModule = {
  theorem: {
    id: 'raulot',
    spaces: [t`$(\Omega,g,K)$ jeu de données initiales spinoriel compact de dimension $3\le n\le7$, à bord $\Sigma=\partial\Omega$, de composantes $\Sigma_j$ ; $P=\operatorname{tr}_\Sigma K$ ; $\lambda_1(\Sigma_j)$ la plus petite valeur absolue du spectre de Dirac de $\Sigma_j$.`],
    hypotheses: [
      { id: 'dec', text: t`Condition dominante $\mu\ge|J|$ dans $\Omega$.`, whenRemoved: t`Avec $K=0$ et $R<0$, la boule hyperbolique met la borne en défaut.` },
      { id: 'untrap', text: t`Bord non piégé : $H>|P|$ sur $\Sigma$.`, whenRemoved: t`$|\mathcal H|=\sqrt{H^2-P^2}$ n'est plus défini, ou s'annule.` },
      { id: 'dim', text: t`$3\le n\le7$.`, whenRemoved: 'C’est la dimension où la régularité utilisée pour l’équation de Jang est assurée ; l’article ne se prononce pas au-delà.' },
    ],
    statement: t`Pour chaque composante $\Sigma_j$, l'opérateur de Dirac de $\Sigma_j$ a un noyau nul et $\displaystyle\lambda_1(\Sigma_j)\ge\frac12\min_{\Sigma_j}|\mathcal H|$, où $|\mathcal H|=\sqrt{H^2-P^2}$. En cas d'égalité, $\Sigma$ est connexe, $|\mathcal H|$ est constante, et $(\Omega,g)$ s'immerge localement et isométriquement, comme hypersurface spatiale de seconde forme fondamentale $K$, dans un produit lorentzien Ricci-plat (l'espace-temps de Minkowski si $n=3$).`,
    conclusions: { autre: t`Avec la majoration de Bär $\lambda_1(\Sigma_j)\le\frac{n-1}{2\operatorname{Rad}(\Sigma_j)}$, on obtient $\min_{\Sigma_j}|\mathcal H|\le\frac{n-1}{\operatorname{Rad}(\Sigma_j)}$ (corollaire 2).` },
    sourceProof: 'idee',
    proofOutline: [
      'Théorème 4 : une formule de Reilly modifiée par un champ X, le problème au bord MIT, et un décalage D − iε qui rend le problème bien posé sur une variété complète.',
      'Équation de Jang : on remplace Ω par un graphe complet, où la condition dominante fournit exactement l’hypothèse du théorème 4.',
      t`Au bord, la courbure moyenne corrigée du graphe est au moins $|\mathcal H|$ : on applique le théorème 4.`,
    ],
    warnings: [
      'Article de 2026 en prépublication : le jeu suit la version 1.',
      'Le jeu démontre seulement le cas compact du théorème 4 ; l’équation de Jang et le cas complet sont admis.',
      'L’article utilise la normale intérieure dans la condition MIT : les rôles de P₊ et P₋ y sont échangés.',
    ],
    usefulFor: 'Lire un article de recherche avec les outils du parcours : Stokes, Clifford, Lichnerowicz, Reilly et une condition au bord.',
    verification: FROM_ARTICLE,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-raulot-H',
      theoremId: 'raulot',
      title: 'La borne ne porte pas sur H',
      claim: t`Sous la condition dominante, $\lambda_1(\Sigma)\ge\frac12\min_\Sigma H$.`,
      correctStatement: t`La borne porte sur $|\mathcal H|=\sqrt{H^2-P^2}$, qui est plus petit que $H$ dès que $P\ne0$.`,
      task: t`Boule hyperbolique de dimension $3$ avec $K=g$, $H=\frac{10}3$ et $\lambda_1=\frac43$. Calculer $\frac12H-\lambda_1$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\frac12H-\lambda_1$`, expected: '1/3' },
      explanation: t`$\frac12H=\frac53>\frac43$ : l'énoncé avec $H$ est faux. Avec $|\mathcal H|=\frac83$, on a l'égalité.`,
      concept: 'hypotheses-theoreme',
      source: complement('Exemple hyperbolique'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
