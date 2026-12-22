/**
 * Résultat 50 — Opérateur de Dirac du cercle : D = i d/ds, deux structures spin.
 * ψ(s + 2πr) = εψ(s) : spectre ℤ/r pour ε = 1, (ℤ + ½)/r pour ε = −1.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'dirac-cercle.facile',
  theoremId: 'dirac-cercle',
  level: 'facile',
  title: 'Deux cercles identiques, deux spectres',
  statement: t`Sur le cercle de rayon $r$, repéré par la longueur d'arc $s$, on pose $D=i\frac d{ds}$ sur les fonctions telles que $\psi(s+2\pi r)=\varepsilon\,\psi(s)$, avec $\varepsilon=1$ ou $\varepsilon=-1$. Déterminer les valeurs propres dans les deux cas. Pour $r=2$, donner la plus petite valeur propre strictement positive pour $\varepsilon=1$, puis pour $\varepsilon=-1$.`,
  source: complement('Exemple modèle'),
  prerequisites: [],
  concepts: ['spin-spectre-dirac', 'spin-tour-complet', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-D', kind: 'hypothese', text: t`$D=i\frac d{ds}$, sur les fonctions vérifiant $\psi(s+2\pi r)=\varepsilon\,\psi(s)$, $\varepsilon=\pm1$.` },
      { id: 'edo', kind: 'egalite', text: t`$D\psi=\lambda\psi$ équivaut à $\psi(s)=C\,e^{-i\lambda s}$.` },
      { id: 'cond', kind: 'egalite', text: t`La condition au bout d'un tour s'écrit $e^{-2i\pi r\lambda}=\varepsilon$.` },
      { id: 'plus', kind: 'egalite', text: t`Pour $\varepsilon=1$ : $\lambda=\frac kr$, $k\in\mathbb Z$.` },
      { id: 'moins', kind: 'egalite', text: t`Pour $\varepsilon=-1$ : $\lambda=\frac{k+1/2}r$, $k\in\mathbb Z$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $r=2$, la plus petite valeur propre strictement positive est $\frac12$ si $\varepsilon=1$, et $\frac14$ si $\varepsilon=-1$.`,
        masked: t`Pour $r=2$ : plus petites valeurs propres strictement positives à calculer.`,
        check: { kind: 'rational-vector', prompt: t`Plus petite valeur propre $>0$ pour $\varepsilon=1$, puis pour $\varepsilon=-1$ ($r=2$)`, expected: ['1/2', '1/4'], labels: [t`$\varepsilon=1$`, t`$\varepsilon=-1$`] },
      },
      { id: 'fin', kind: 'conclusion', text: t`Le cercle est le même, l'opérateur aussi ; la condition de recollement change le spectre. Pour $\varepsilon=-1$, $0$ n'est pas valeur propre.` },
      { id: 'x-zero', kind: 'consequence', distractor: true, after: ['edo'], text: t`Les constantes vérifient $D\psi=0$ : $0$ est valeur propre dans les deux cas.` },
      { id: 'x-positif', kind: 'consequence', distractor: true, after: ['cond'], text: t`Toutes les valeurs propres sont positives, comme celles de $-\frac{d^2}{ds^2}$.` },
    ],
    justifications: [
      { id: 'j-edo', label: 'Équation différentielle linéaire du premier ordre.' },
      { id: 'j-cond', label: t`Comparer $\psi(s+2\pi r)$ et $\varepsilon\,\psi(s)$, avec $C\neq0$.` },
      { id: 'j-plus', label: t`$e^{-2i\pi r\lambda}=1$ si et seulement si $r\lambda\in\mathbb Z$.` },
      { id: 'j-moins', label: t`$e^{-2i\pi r\lambda}=-1$ si et seulement si $r\lambda\in\mathbb Z+\frac12$.` },
      { id: 'j-eval', label: t`Remplacer $r$ par $2$ et choisir $k$.` },
      { id: 'j-syn', label: 'Comparer les deux cas.' },
    ],
    rules: [
      { from: ['h-D'], to: 'edo', by: 'j-edo' },
      { from: ['edo', 'h-D'], to: 'cond', by: 'j-cond' },
      { from: ['cond'], to: 'plus', by: 'j-plus' },
      { from: ['cond'], to: 'moins', by: 'j-moins' },
      { from: ['plus', 'moins'], to: 'valeur', by: 'j-eval' },
      { from: ['plus', 'moins', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-zero',
        verdict: 'incorrect',
        concept: 'spin-tour-complet',
        message: t`Pour $\varepsilon=-1$, une constante non nulle ne vérifie pas $\psi(s+2\pi r)=-\psi(s)$ : elle n'est pas dans l'espace étudié.`,
      },
      {
        conclusion: 'x-positif',
        verdict: 'incorrect',
        concept: 'spin-spectre-dirac',
        message: t`$D$ est d'ordre un : son spectre va dans les deux sens. C'est $D^2=-\frac{d^2}{ds^2}$ qui est positif.`,
        counterexample: t`$\varepsilon=1$ et $\psi=e^{is/r}$ : $D\psi=-\frac1r\psi$.`,
      },
    ],
    removable: [],
  },
  solution: t`$i\psi'=\lambda\psi$ donne $\psi=Ce^{-i\lambda s}$. La condition $\psi(s+2\pi r)=\varepsilon\psi(s)$ devient $e^{-2i\pi r\lambda}=\varepsilon$ : $r\lambda\in\mathbb Z$ si $\varepsilon=1$, $r\lambda\in\mathbb Z+\frac12$ si $\varepsilon=-1$. Pour $r=2$, les plus petites valeurs propres strictement positives sont $\frac12$ et $\frac14$. Dans le second cas, $0$ n'est pas dans le spectre.`,
  steps: ['Résoudre l’équation différentielle.', 'Écrire la condition après un tour.', 'Résoudre en λ dans chaque cas.'],
  commonErrors: [
    { id: 'e-zero', description: 'Croire que 0 est toujours valeur propre.', concept: 'spin-tour-complet' },
    { id: 'e-signe', description: 'Oublier les valeurs propres négatives.', concept: 'spin-spectre-dirac' },
  ],
  hints: [t`Résous $i\psi'=\lambda\psi$ sans t'occuper de la condition.`, t`Que vaut $\psi(s+2\pi r)/\psi(s)$ ?`, t`$e^{-i\theta}=-1$ quand $\theta$ est un multiple impair de $\pi$.`],
  rubric: rubric({
    hypotheses: 'La condition de recollement est utilisée.',
    methode: 'Équation différentielle, puis condition après un tour.',
    validite: 'Les deux familles de valeurs propres sont exactes.',
    justifications: 'La constante C est non nulle.',
    conclusion: 'Les deux spectres sont comparés.',
  }),
  variant: {
    statement: t`Même question pour un cercle de rayon $r=\frac13$ et $\varepsilon=-1$ : donner la plus petite valeur propre strictement positive et la plus grande valeur propre strictement négative.`,
    solution: t`$\lambda=3(k+\frac12)$ : les valeurs cherchées sont $\frac32$ et $-\frac32$. Le spectre est symétrique.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$D=i\frac d{ds}$ sur le cercle de rayon $\frac13$, avec $\psi(s+\frac{2\pi}3)=-\psi(s)$.` },
        { id: 'spectre', kind: 'application-theoreme', text: t`Le spectre est $\{3(k+\frac12):k\in\mathbb Z\}$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`Les valeurs propres les plus proches de $0$ sont $\frac32$ et $-\frac32$.`,
          masked: 'Valeurs propres les plus proches de 0, positive puis négative : à calculer.',
          check: { kind: 'rational-vector', prompt: 'Plus petite valeur propre positive, puis plus grande valeur propre négative', expected: ['3/2', '-3/2'] },
        },
        { id: 'x-sixieme', kind: 'egalite', distractor: true, after: ['spectre'], text: t`La plus petite valeur propre strictement positive est $\frac16$.` },
      ],
      justifications: [
        { id: 'j-thm', label: 'Spectre de l’opérateur de Dirac du cercle.', theorem: 'dirac-cercle' },
        { id: 'j-eval', label: t`Prendre $k=0$ et $k=-1$.` },
      ],
      rules: [
        { from: ['h'], to: 'spectre', by: 'j-thm' },
        { from: ['spectre'], to: 'fin', by: 'j-eval' },
      ],
      traps: [
        {
          conclusion: 'x-sixieme',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`On divise par le rayon : $\frac{1/2}{1/3}=\frac32$. Plus le cercle est petit, plus les valeurs propres sont grandes.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'dirac-cercle.intermediaire',
  theoremId: 'dirac-cercle',
  level: 'intermediaire',
  title: 'Le bord d’un disque choisit le signe −1',
  statement: t`Soit $\psi$ un spineur constant sur le disque de rayon $r$ du plan, à valeurs dans $\mathbb C^2$, avec $e_1=i\sigma_1$, $e_2=i\sigma_2$. Le long du bord, on lit $\psi$ dans le repère mobile $(\nu,\tau)$, normale sortante et tangente. Montrer que ses composantes changent de signe après un tour, et qu'elles sont des vecteurs propres de $\pm i\frac d{ds}$ pour la valeur propre $\frac1{2r}$. Donner cette valeur pour $r=3$.`,
  source: complement('Structure spin induite sur un bord'),
  prerequisites: [],
  concepts: ['spin-tour-complet', 'spin-clifford-signe', 'spin-spectre-dirac'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-psi', kind: 'hypothese', text: t`$\psi=(\psi_1,\psi_2)\in\mathbb C^2$ est constant et non nul.` },
      { id: 'h-repere', kind: 'hypothese', text: t`Au point d'angle $\theta$ du cercle : $\nu=\cos\theta\,e_1+\sin\theta\,e_2$ et $\tau=-\sin\theta\,e_1+\cos\theta\,e_2$ ; $s=r\theta$.` },
      { id: 'g', kind: 'application-theoreme', text: t`$g(\theta)=\cos\frac\theta2+\sin\frac\theta2\,e_1\cdot e_2$ vérifie $g\cdot e_1\cdot g^{-1}=\nu$ et $g\cdot e_2\cdot g^{-1}=\tau$.` },
      { id: 'phi', kind: 'egalite', text: t`Les composantes de $\psi$ dans le repère mobile sont $\varphi(\theta)=g(\theta)^{-1}\psi$.` },
      { id: 'anti', kind: 'egalite', text: t`$g(\theta+2\pi)=-g(\theta)$, donc $\varphi(\theta+2\pi)=-\varphi(\theta)$.` },
      { id: 'comp', kind: 'egalite', text: t`$e_1\cdot e_2=-i\sigma_3$, donc $\varphi=\big(e^{i\theta/2}\psi_1,\;e^{-i\theta/2}\psi_2\big)$.` },
      { id: 'vp', kind: 'egalite', text: t`$-i\frac d{ds}\varphi_1=\frac1{2r}\varphi_1$ et $i\frac d{ds}\varphi_2=\frac1{2r}\varphi_2$.` },
      { id: 'premiere', kind: 'application-theoreme', text: t`Pour $\varepsilon=-1$, $\frac1{2r}$ est la plus petite valeur propre strictement positive.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $r=3$ : $\frac1{2r}=\frac16$.`,
        masked: t`Pour $r=3$ : valeur propre à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur propre pour $r=3$`, expected: '1/6' },
      },
      { id: 'fin', kind: 'conclusion', text: t`Le disque impose $\varepsilon=-1$ à son bord, et ses spineurs constants y réalisent la première valeur propre $\frac1{2r}$, moitié de la courbure du cercle.` },
      { id: 'x-periodique', kind: 'consequence', distractor: true, after: ['phi'], text: t`$\psi$ est constant, donc $\varphi$ est $2\pi$-périodique.` },
      { id: 'x-zero', kind: 'consequence', distractor: true, after: ['phi'], text: t`$\psi$ est constant, donc l'opérateur de Dirac du bord l'annule.` },
    ],
    justifications: [
      { id: 'j-g', label: t`Relèvement de la rotation d'angle $\theta$ dans le groupe spin.`, theorem: 'clifford' },
      { id: 'j-phi', label: t`Le repère $(e_1,e_2)$ est envoyé sur $(\nu,\tau)$ par $g$.` },
      { id: 'j-anti', label: t`$\cos(\frac\theta2+\pi)=-\cos\frac\theta2$, et de même pour le sinus.` },
      { id: 'j-comp', label: t`$g^{-1}=\cos\frac\theta2-\sin\frac\theta2\,e_1\cdot e_2$ est diagonale.` },
      { id: 'j-derive', label: t`Dériver, avec $\theta=\frac sr$.` },
      { id: 'j-spectre', label: t`Spectre de Dirac du cercle, cas $\varepsilon=-1$.`, theorem: 'dirac-cercle' },
      { id: 'j-eval', label: t`Remplacer $r$ par $3$.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-repere'], to: 'g', by: 'j-g' },
      { from: ['g', 'h-psi'], to: 'phi', by: 'j-phi' },
      { from: ['g', 'phi'], to: 'anti', by: 'j-anti' },
      { from: ['phi'], to: 'comp', by: 'j-comp' },
      { from: ['comp', 'h-repere'], to: 'vp', by: 'j-derive' },
      { from: ['anti'], to: 'premiere', by: 'j-spectre' },
      { from: ['vp'], to: 'valeur', by: 'j-eval' },
      { from: ['anti', 'vp', 'premiere', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-periodique',
        verdict: 'incorrect',
        concept: 'spin-tour-complet',
        message: t`$\psi$ est constant dans le repère fixe. Le repère mobile, lui, fait un tour complet, et $g(2\pi)=-1$.`,
      },
      {
        conclusion: 'x-zero',
        verdict: 'incorrect',
        concept: 'spin-spectre-dirac',
        message: 'L’opérateur du bord dérive le long du cercle dans le repère du cercle, qui tourne. Le mouvement du repère laisse une contribution égale à la moitié de la courbure.',
        counterexample: t`$\varphi_1=e^{i\theta/2}\psi_1$ n'est pas constante.`,
      },
    ],
    removable: [],
  },
  solution: t`$g(\theta)$ relève la rotation d'angle $\theta$ : $g\cdot e_1\cdot g^{-1}=\nu$. Dans le repère mobile, $\psi$ a pour composantes $\varphi=g^{-1}\psi$. Comme $g(\theta+2\pi)=-g(\theta)$, on a $\varphi(\theta+2\pi)=-\varphi(\theta)$. Avec $e_1\cdot e_2=i\sigma_1\,i\sigma_2=-i\sigma_3$, $\varphi=(e^{i\theta/2}\psi_1,e^{-i\theta/2}\psi_2)$, et $\theta=s/r$ donne $-i\varphi_1'=\frac1{2r}\varphi_1$, $i\varphi_2'=\frac1{2r}\varphi_2$. Pour $\varepsilon=-1$, le spectre est $\frac{k+1/2}r$ : $\frac1{2r}$ est la première valeur propre positive, égale à $\frac16$ pour $r=3$.`,
  steps: ['Relever la rotation du repère.', 'Écrire les composantes dans le repère mobile.', 'Comparer après un tour.', 'Dériver et reconnaître la première valeur propre.'],
  commonErrors: [
    { id: 'e-repere', description: 'Confondre « constant » et « constant dans le repère mobile ».', concept: 'spin-tour-complet' },
    { id: 'e-demi', description: 'Oublier le demi-angle.', concept: 'spin-clifford-signe' },
  ],
  hints: [t`Quel élément $g(\theta)$ envoie $e_1$ sur $\nu$ ? Il contient $\frac\theta2$.`, t`Les composantes de $\psi$ dans le repère tourné sont $g(\theta)^{-1}\psi$.`, t`$e_1\cdot e_2$ est diagonale : $g^{-1}$ agit par $e^{\pm i\theta/2}$.`],
  rubric: rubric({
    hypotheses: 'Le repère mobile est bien normale sortante, puis tangente.',
    methode: 'Relèvement de la rotation du repère.',
    validite: 'Le demi-angle et les signes sont exacts.',
    justifications: 'Le changement de signe est démontré.',
    conclusion: 'La valeur propre est reconnue comme la première, égale à la moitié de la courbure.',
  }),
  variant: {
    statement: t`Que devient ce calcul pour un spineur $\psi=(z^k\psi_1,0)$, avec $z=x+iy$ et $k\ge0$ ?`,
    solution: t`Sur le cercle, $z^k=r^ke^{ik\theta}$, donc $\varphi_1=r^ke^{i(k+1/2)\theta}\psi_1$ et $-i\varphi_1'=\frac{k+1/2}r\varphi_1$. On obtient ainsi toutes les valeurs propres positives : ce sont les valeurs au bord des spineurs harmoniques du disque.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'dirac-cercle.difficile',
  theoremId: 'dirac-cercle',
  level: 'difficile',
  title: 'Auto-adjoint, grâce au domaine',
  statement: t`Soit $L=2\pi r$ et $D=i\frac d{ds}$ sur $L^2(0,L)$, de domaine $\{\psi\in H^1(0,L):\psi(L)=\varepsilon\,\psi(0)\}$, avec $\varepsilon=\pm1$. Montrer que $D$ est auto-adjoint, qu'il possède une base hilbertienne de vecteurs propres, et décrire son spectre.`,
  source: complement('Démonstration'),
  prerequisites: [],
  concepts: ['symetrie-autoadjonction', 'domaine-operateur', 'spin-spectre-dirac'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-D', kind: 'hypothese', text: t`$D=i\frac d{ds}$ dans $L^2(0,L)$, avec $L=2\pi r$.` },
      { id: 'h-dom', kind: 'hypothese', text: t`Le domaine de $D$ est $\{\psi\in H^1(0,L):\psi(L)=\varepsilon\,\psi(0)\}$, avec $\varepsilon=\pm1$.` },
      { id: 'ipp', kind: 'egalite', text: t`Pour $\psi,\varphi\in H^1(0,L)$ : $\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=i\big(\psi(L)\overline{\varphi(L)}-\psi(0)\overline{\varphi(0)}\big)$.` },
      { id: 'sym', kind: 'consequence', text: t`$D$ est symétrique : sur le domaine, le crochet de bord vaut $i(\varepsilon^2-1)\psi(0)\overline{\varphi(0)}=0$.` },
      { id: 'adj1', kind: 'consequence', text: t`Si $\varphi$ est dans le domaine de $D^*$, alors $\varphi\in H^1(0,L)$ et $D^*\varphi=i\varphi'$.` },
      { id: 'adj2', kind: 'consequence', text: t`De plus $\varphi(L)=\varepsilon\,\varphi(0)$ : $D^*$ a le même domaine que $D$.` },
      { id: 'vp', kind: 'egalite', text: t`$e_\lambda(s)=L^{-1/2}e^{-i\lambda s}$ est vecteur propre pour $\lambda=\frac kr$ si $\varepsilon=1$, et $\lambda=\frac{k+1/2}r$ si $\varepsilon=-1$, $k\in\mathbb Z$.` },
      { id: 'base', kind: 'application-theoreme', text: t`Ces vecteurs propres forment une base hilbertienne de $L^2(0,L)$.` },
      { id: 'fin', kind: 'conclusion', text: t`$D$ est auto-adjoint ; son spectre est la suite de ces valeurs propres, qui s'étend vers $+\infty$ et $-\infty$.` },
      { id: 'x-h1', kind: 'consequence', distractor: true, after: ['ipp'], text: t`$D$ est aussi symétrique sur $H^1(0,L)$ tout entier.` },
      { id: 'x-sym', kind: 'consequence', distractor: true, after: ['sym'], text: t`$D$ est symétrique, donc auto-adjoint.` },
    ],
    justifications: [
      { id: 'j-ipp', label: 'Intégration par parties.', theorem: 'theoreme-fondamental' },
      { id: 'j-sym', label: t`Remplacer $\psi(L)$ et $\varphi(L)$ ; $\varepsilon$ est réel et $\varepsilon^2=1$.` },
      { id: 'j-test', label: t`Tester contre $\psi\in C^\infty_c(]0,L[)$ : la dérivée faible de $\varphi$ est dans $L^2$.`, theorem: 'adjoint' },
      { id: 'j-bord', label: t`Le crochet de bord doit s'annuler pour tout $\psi$ du domaine, donc pour $\psi(0)$ quelconque.` },
      { id: 'j-vp', label: 'Résoudre l’équation différentielle et imposer la condition.' },
      { id: 'j-base', label: t`Séries de Fourier si $\varepsilon=1$ ; pour $\varepsilon=-1$, multiplier par $e^{-is/(2r)}$, qui est unitaire.`, theorem: 'parseval' },
      { id: 'j-syn', label: t`$D=D^*$, et le spectre est l'adhérence des valeurs propres, qui n'ont pas de point d'accumulation.` },
      { id: 'j-thm', label: 'Spectre de Dirac du cercle.', theorem: 'dirac-cercle' },
    ],
    rules: [
      { from: ['h-D'], to: 'ipp', by: 'j-ipp' },
      { from: ['ipp', 'h-dom'], to: 'sym', by: 'j-sym' },
      { from: ['h-D', 'h-dom'], to: 'adj1', by: 'j-test' },
      { from: ['adj1', 'ipp', 'h-dom'], to: 'adj2', by: 'j-bord' },
      { from: ['h-D', 'h-dom'], to: 'vp', by: 'j-vp' },
      { from: ['vp'], to: 'base', by: 'j-base' },
      { from: ['sym', 'adj1', 'adj2', 'base'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-h1',
        verdict: 'incorrect',
        concept: 'domaine-operateur',
        message: 'Sans condition au bout de l’intervalle, le crochet de bord ne s’annule pas.',
        counterexample: t`$\psi(s)=s$ et $\varphi=1$ : $\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=iL\ne0$.`,
      },
      {
        conclusion: 'x-sym',
        verdict: 'incorrect',
        concept: 'symetrie-autoadjonction',
        message: 'Il faut encore vérifier que l’adjoint n’a pas un domaine plus grand.',
        counterexample: t`Sur $H^1_0(0,L)$, $D$ est symétrique, mais le domaine de $D^*$ est $H^1(0,L)$ tout entier.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-dom',
        label: t`Retirer la condition $\psi(L)=\varepsilon\,\psi(0)$`,
        necessary: true,
        explanation: 'Le terme de bord ne disparaît plus : l’opérateur n’est pas symétrique.',
        counterexample: t`$\psi(s)=s$, $\varphi=1$ : la différence vaut $iL$.`,
      },
    ],
  },
  solution: t`**Symétrie.** Pour $\psi,\varphi\in H^1(0,L)$, l'intégration par parties donne le crochet $i[\psi\overline\varphi]_0^L$, qui vaut $i(\varepsilon^2-1)\psi(0)\overline{\varphi(0)}=0$ sur le domaine.

**Adjoint.** Si $\varphi$ est dans le domaine de $D^*$, on teste contre les fonctions $C^\infty_c$ : $\varphi'\in L^2$, donc $\varphi\in H^1$ et $D^*\varphi=i\varphi'$. Le crochet de bord doit alors s'annuler pour tout $\psi$ du domaine : $\psi(0)\big(\varepsilon\overline{\varphi(L)}-\overline{\varphi(0)}\big)=0$, d'où $\varphi(L)=\varepsilon\varphi(0)$. Donc $D^*=D$.

**Spectre.** Les $e_\lambda$ indiqués sont des vecteurs propres. Pour $\varepsilon=1$, ce sont les exponentielles des séries de Fourier. Pour $\varepsilon=-1$, on les multiplie par $e^{-is/(2r)}$, opérateur unitaire : c'est encore une base hilbertienne. Le spectre est donc l'ensemble de ces valeurs propres.`,
  steps: ['Intégrer par parties.', 'Vérifier la symétrie.', 'Déterminer le domaine de l’adjoint.', 'Trouver une base de vecteurs propres.'],
  commonErrors: [
    { id: 'e-sym', description: 'S’arrêter à la symétrie.', concept: 'symetrie-autoadjonction' },
    { id: 'e-dom', description: 'Oublier la condition au bout de l’intervalle.', concept: 'domaine-operateur' },
  ],
  hints: [t`Calcule $\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle$ pour deux fonctions quelconques de $H^1$.`, t`Pour l'adjoint, teste d'abord contre des fonctions nulles près de $0$ et de $L$, puis contre des fonctions avec $\psi(0)\neq0$.`, t`Pour $\varepsilon=-1$, ramène-toi au cas périodique en multipliant par $e^{-is/(2r)}$.`],
  rubric: rubric({
    hypotheses: 'Le domaine est utilisé explicitement.',
    methode: 'Adjoint, puis base de vecteurs propres.',
    validite: 'Le crochet de bord est calculé.',
    justifications: 'Le domaine de l’adjoint est déterminé, pas supposé.',
    conclusion: 'L’opérateur est auto-adjoint et son spectre est décrit.',
  }),
  variant: {
    statement: t`Plus généralement, on impose $\psi(L)=e^{i\beta}\psi(0)$ avec $\beta\in\mathbb R$. Montrer que l'opérateur est encore auto-adjoint et calculer son spectre.`,
    solution: t`Le crochet de bord vaut $i(|e^{i\beta}|^2-1)\psi(0)\overline{\varphi(0)}=0$, et l'argument sur l'adjoint est le même. Les valeurs propres vérifient $e^{-i\lambda L}=e^{i\beta}$ : $\lambda=\frac{2\pi k-\beta}L$. Pour $\beta=0$ et $\beta=\pi$, on retrouve les deux structures spin, les seules pour lesquelles le spectre est symétrique par rapport à $0$.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'dirac-cercle',
    spaces: [t`Le cercle de rayon $r$, repéré par la longueur d'arc $s$ ; $L^2(0,2\pi r)$ à valeurs complexes.`],
    hypotheses: [
      { id: 'recollement', text: t`Le domaine de $D=i\frac d{ds}$ est formé des $\psi\in H^1$ telles que $\psi(s+2\pi r)=\varepsilon\,\psi(s)$, avec $\varepsilon=1$ ou $-1$ : c'est le choix d'une structure spin.`, whenRemoved: t`Sans condition, $D$ n'est même pas symétrique : pour $\psi(s)=s$ et $\varphi=1$, le terme de bord vaut $2i\pi r$.` },
    ],
    statement: t`$D$ est auto-adjoint. Il a une base hilbertienne de vecteurs propres, et son spectre est $\{\frac kr:k\in\mathbb Z\}$ si $\varepsilon=1$, $\{\frac{k+1/2}r:k\in\mathbb Z\}$ si $\varepsilon=-1$. Le bord d'un disque porte la structure $\varepsilon=-1$ : sa première valeur propre est $\frac1{2r}$.`,
    conclusions: { autre: t`La structure $\varepsilon=1$ admet un spineur harmonique, la constante ; la structure $\varepsilon=-1$ n'en a aucun.` },
    sourceProof: 'complete',
    proofOutline: ['Intégrer par parties : le domaine annule le terme de bord.', 'Déterminer le domaine de l’adjoint.', 'Diagonaliser par les séries de Fourier.'],
    warnings: ['Même cercle, même formule pour D, deux spectres : la structure spin compte.', 'Le spectre n’est pas borné inférieurement.'],
    usefulFor: 'Premier exemple où la première valeur propre du bord vaut la moitié de sa courbure : c’est le cas d’égalité de la borne de Hijazi–Montiel–Zhang.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-dirac-cercle-domaine',
      theoremId: 'dirac-cercle',
      title: 'Sans condition, pas de symétrie',
      claim: t`$i\frac d{ds}$ est symétrique sur $H^1(0,1)$.`,
      correctStatement: t`Il est symétrique sur $\{\psi\in H^1(0,1):\psi(1)=\varepsilon\,\psi(0)\}$, avec $\varepsilon=\pm1$.`,
      task: t`Pour $\psi(s)=s$ et $\varphi=1$ sur $]0,1[$, calculer le nombre $c$ tel que $\langle D\psi,\varphi\rangle-\langle\psi,D\varphi\rangle=i\,c$.`,
      check: { kind: 'rational', prompt: t`Valeur de $c$`, expected: '1' },
      explanation: t`$D\psi=i$ et $D\varphi=0$ : la différence vaut $i$.`,
      concept: 'domaine-operateur',
      source: complement('Calcul direct'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
