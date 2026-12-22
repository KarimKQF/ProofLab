/**
 * Résultat 46 — Formule de Stokes (cours de géométrie de Lie, chap. 13, p. PDF 64–66).
 * Convention : la normale sortante, suivie d'une base directe du bord, est une base directe.
 */
import { t, rubric, lie, complement, COMPLEMENT, FROM_LIE } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

/* ───────────────────────────── FACILE ───────────────────────────── */

const facile: Exercise = {
  id: 'stokes.facile',
  theoremId: 'stokes',
  level: 'facile',
  title: 'L’aire d’une ellipse, lue sur son bord',
  statement: t`Soit $E=\{x^2/a^2+y^2/b^2\le1\}$ et $\omega=\frac12(x\,dy-y\,dx)$. Calculer $d\omega$, puis utiliser la formule de Stokes pour obtenir l'aire de $E$ par une intégrale sur le bord orienté. Donner la valeur pour $a=3$, $b=2$.`,
  source: lie(65, 'Exercice 13.2 (Green)'),
  prerequisites: [],
  concepts: ['calcul-exact', 'spin-orientation-bord', 'hypotheses-theoreme'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-omega', kind: 'hypothese', text: t`$\omega=\frac12(x\,dy-y\,dx)$ sur $\mathbb R^2$.` },
      { id: 'h-bord', kind: 'hypothese', text: t`$\partial E$ est parcouru dans le sens direct par $\gamma(\theta)=(a\cos\theta,\,b\sin\theta)$, $\theta\in[0,2\pi]$.` },
      { id: 'domega', kind: 'egalite', text: t`$d\omega=dx\wedge dy$.` },
      { id: 'stokes', kind: 'application-theoreme', text: t`$\operatorname{Aire}(E)=\int_Ed\omega=\int_{\partial E}\omega$.` },
      { id: 'pull', kind: 'egalite', text: t`$\gamma^*\omega=\frac12\big(ab\cos^2\theta+ab\sin^2\theta\big)d\theta=\frac{ab}2\,d\theta$.` },
      { id: 'aire', kind: 'egalite', text: t`$\operatorname{Aire}(E)=\int_0^{2\pi}\frac{ab}2\,d\theta=\pi ab$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $a=3$, $b=2$ : $\operatorname{Aire}(E)=6\pi$.`,
        masked: t`Pour $a=3$, $b=2$ : valeur de $\operatorname{Aire}(E)/\pi$ à calculer.`,
        check: { kind: 'rational', prompt: t`Valeur de $\operatorname{Aire}(E)/\pi$ pour $a=3$, $b=2$`, expected: '6' },
      },
      { id: 'fin', kind: 'conclusion', text: t`$\operatorname{Aire}(E)=\pi ab$ : l'aire se lit entièrement sur le bord.` },
      { id: 'x-longueur', kind: 'egalite', distractor: true, text: t`$\operatorname{Aire}(E)$ est la moitié de la longueur de $\partial E$.` },
      { id: 'x-sens', kind: 'consequence', distractor: true, after: ['stokes'], text: t`Le résultat est le même si l'on parcourt $\partial E$ dans le sens des aiguilles d'une montre.` },
    ],
    justifications: [
      { id: 'j-d', label: t`$d(x\,dy)=dx\wedge dy$ et $d(y\,dx)=dy\wedge dx=-dx\wedge dy$.` },
      { id: 'j-stokes', label: t`Formule de Stokes sur la surface à bord compacte $E$.`, theorem: 'stokes' },
      { id: 'j-pull', label: t`$dx=-a\sin\theta\,d\theta$ et $dy=b\cos\theta\,d\theta$ le long de $\gamma$.` },
      { id: 'j-int', label: t`Intégrer une constante sur $[0,2\pi]$.` },
      { id: 'j-eval', label: t`Remplacer $a$ et $b$.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-omega'], to: 'domega', by: 'j-d' },
      { from: ['h-omega', 'domega'], to: 'stokes', by: 'j-stokes' },
      { from: ['h-omega', 'h-bord'], to: 'pull', by: 'j-pull' },
      { from: ['stokes', 'pull'], to: 'aire', by: 'j-int' },
      { from: ['aire'], to: 'valeur', by: 'j-eval' },
      { from: ['aire', 'valeur'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-longueur',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$\omega$ restreinte au bord n'est pas l'élément de longueur. La coïncidence n'a lieu que pour le cercle de rayon $1$.`,
        counterexample: t`Cercle de rayon $2$ : l'aire vaut $4\pi$, la demi-longueur $2\pi$.`,
      },
      {
        conclusion: 'x-sens',
        verdict: 'incorrect',
        concept: 'spin-orientation-bord',
        message: 'Inverser le sens de parcours change le signe de l’intégrale sur le bord.',
        counterexample: t`Dans l'autre sens, on trouve $-\pi ab$.`,
      },
    ],
    removable: [],
  },
  solution: t`$d\omega=\frac12(dx\wedge dy-dy\wedge dx)=dx\wedge dy$. Par Stokes, $\operatorname{Aire}(E)=\int_E dx\wedge dy=\int_{\partial E}\omega$. Sur $\gamma(\theta)=(a\cos\theta,b\sin\theta)$ : $x\,dy-y\,dx=ab(\cos^2\theta+\sin^2\theta)\,d\theta=ab\,d\theta$. Donc $\operatorname{Aire}(E)=\frac12\int_0^{2\pi}ab\,d\theta=\pi ab$, soit $6\pi$ pour $a=3$, $b=2$.`,
  steps: [t`Calculer $d\omega$.`, 'Appliquer Stokes.', 'Paramétrer le bord dans le bon sens.', 'Intégrer.'],
  commonErrors: [
    { id: 'e-sens', description: 'Parcourir le bord dans le mauvais sens.', concept: 'spin-orientation-bord' },
    { id: 'e-demi', description: t`Oublier le facteur $\frac12$ de $\omega$.`, concept: 'calcul-exact' },
  ],
  hints: [t`Que vaut $d\omega$ ? Souviens-toi que $dy\wedge dx=-dx\wedge dy$.`, 'L’aire est l’intégrale de dx ∧ dy : transforme-la en intégrale sur le bord.', t`Remplace $x$ et $y$ par $a\cos\theta$ et $b\sin\theta$ ; les carrés se regroupent.`],
  rubric: rubric({
    hypotheses: 'Le bord est orienté dans le sens direct.',
    methode: 'Choix de la forme, puis formule de Stokes.',
    validite: 'La dérivée extérieure et le changement de variable sont exacts.',
    justifications: 'Stokes est cité avec ses hypothèses.',
    conclusion: t`L'aire $\pi ab$ et sa valeur sont données.`,
  }),
  variant: {
    statement: t`Calculer $\oint_C(3x-y)\,dx+(x+4y)\,dy$, où $C$ est le cercle unité parcouru dans le sens direct.`,
    solution: t`$d\big((3x-y)dx+(x+4y)dy\big)=(1+1)\,dx\wedge dy$. Par Stokes, l'intégrale vaut $2\operatorname{Aire}(D)=2\pi$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$\alpha=(3x-y)\,dx+(x+4y)\,dy$, et $C=\partial D$ est le cercle unité direct.` },
        { id: 'd', kind: 'egalite', text: t`$d\alpha=2\,dx\wedge dy$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\oint_C\alpha=\int_D2\,dx\wedge dy=2\pi$.`,
          masked: t`Valeur de $\frac1\pi\oint_C\alpha$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Valeur de $\frac1\pi\oint_C\alpha$`, expected: '2' },
        },
        { id: 'x-nul', kind: 'egalite', distractor: true, text: t`$\oint_C\alpha=0$, car $C$ est une courbe fermée.` },
      ],
      justifications: [
        { id: 'j-d', label: t`$d(P\,dx+Q\,dy)=(\partial_xQ-\partial_yP)\,dx\wedge dy$.` },
        { id: 'j-stokes', label: t`Stokes sur le disque, d'aire $\pi$.`, theorem: 'stokes' },
      ],
      rules: [
        { from: ['h'], to: 'd', by: 'j-d' },
        { from: ['h', 'd'], to: 'fin', by: 'j-stokes' },
      ],
      traps: [
        {
          conclusion: 'x-nul',
          verdict: 'incorrect',
          concept: 'hypotheses-theoreme',
          message: t`L'intégrale d'une 1-forme sur une courbe fermée n'est nulle à coup sûr que si la forme est exacte.`,
          counterexample: t`$\oint_Cx\,dy=\pi$.`,
        },
      ],
      removable: [],
    },
  },
  verification: FROM_LIE,
};

/* ─────────────────────────── INTERMÉDIAIRE ─────────────────────────── */

const intermediaire: Exercise = {
  id: 'stokes.intermediaire',
  theoremId: 'stokes',
  level: 'intermediaire',
  title: 'Une forme fermée qui n’est pas exacte',
  statement: t`Sur $\mathbb R^2\setminus\{0\}$, soit $\alpha=\dfrac{-y\,dx+x\,dy}{x^2+y^2}$. Montrer que $d\alpha=0$, que l'intégrale de $\alpha$ sur tout cercle de centre $0$ vaut $2\pi$, puis démontrer par l'absurde que $\alpha$ n'est la différentielle d'aucune fonction.`,
  source: lie(227, 'Le cercle : une forme fermée non exacte'),
  prerequisites: [],
  concepts: ['hypotheses-theoreme', 'justification-absente', 'spin-orientation-bord'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-alpha', kind: 'hypothese', text: t`$\alpha=\dfrac{-y\,dx+x\,dy}{x^2+y^2}$ sur $\mathbb R^2\setminus\{0\}$.` },
      { id: 'fermee', kind: 'egalite', text: t`$d\alpha=\Big(\partial_x\frac{x}{x^2+y^2}+\partial_y\frac{y}{x^2+y^2}\Big)dx\wedge dy=0$.` },
      { id: 'tour', kind: 'egalite', text: t`$\int_{C_r}\alpha=2\pi$ pour tout cercle direct $C_r$ de centre $0$ et de rayon $r$.` },
      { id: 'h-exacte', kind: 'hypothese', local: true, text: t`Supposons par l'absurde que $\alpha=df$, avec $f$ lisse sur $\mathbb R^2\setminus\{0\}$.` },
      { id: 'nul', kind: 'application-theoreme', text: t`$\int_{C_r}df=0$.` },
      { id: 'contra', kind: 'contradiction', text: t`$2\pi=\int_{C_r}\alpha=\int_{C_r}df=0$ : impossible.` },
      { id: 'fin', kind: 'conclusion', text: t`$\alpha$ est fermée et n'est pas exacte : elle détecte le trou de $\mathbb R^2\setminus\{0\}$.` },
      { id: 'x-theta', kind: 'egalite', distractor: true, text: t`$\alpha=d\theta$, où l'angle $\theta$ est une fonction lisse sur $\mathbb R^2\setminus\{0\}$.` },
      { id: 'x-disque', kind: 'egalite', distractor: true, after: ['fermee'], text: t`$\int_{C_r}\alpha=\int_{D_r}d\alpha=0$, par Stokes sur le disque $D_r$.` },
    ],
    justifications: [
      { id: 'j-calcul', label: t`$\partial_x\frac{x}{\rho^2}=\frac{y^2-x^2}{\rho^4}$ et $\partial_y\frac{y}{\rho^2}=\frac{x^2-y^2}{\rho^4}$, avec $\rho^2=x^2+y^2$.` },
      { id: 'j-param', label: t`Sur $(r\cos\theta,r\sin\theta)$, la forme devient $d\theta$.` },
      { id: 'j-stokes', label: t`Stokes sur le cercle, variété compacte sans bord : $\int_{C_r}df=\int_{\partial C_r}f=0$.`, theorem: 'stokes' },
      { id: 'j-compare', label: 'Comparer les deux valeurs de la même intégrale.' },
      { id: 'j-absurde', label: 'Raisonnement par l’absurde.' },
      { id: 'j-disque', label: t`Stokes sur le disque de rayon $r$.`, theorem: 'stokes' },
    ],
    rules: [
      { from: ['h-alpha'], to: 'fermee', by: 'j-calcul' },
      { from: ['h-alpha'], to: 'tour', by: 'j-param' },
      { from: ['h-exacte'], to: 'nul', by: 'j-stokes' },
      { from: ['tour', 'nul', 'h-exacte'], to: 'contra', by: 'j-compare' },
      { from: ['fermee', 'contra'], to: 'fin', by: 'j-absurde' },
    ],
    traps: [
      {
        conclusion: 'x-theta',
        verdict: 'incorrect',
        concept: 'justification-absente',
        message: t`$\theta$ n'est pas définie de façon continue sur tout $\mathbb R^2\setminus\{0\}$ : après un tour, elle a augmenté de $2\pi$. La notation $d\theta$ est commode, mais trompeuse.`,
      },
      {
        conclusion: 'x-disque',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: t`$\alpha$ n'est pas définie en $0$ : elle n'est pas une forme lisse sur le disque, et Stokes ne s'y applique pas.`,
        counterexample: t`Le calcul direct donne $2\pi$, pas $0$.`,
      },
    ],
    removable: [],
  },
  solution: t`Avec $\rho^2=x^2+y^2$ : $\partial_x(x/\rho^2)=(y^2-x^2)/\rho^4$ et $\partial_y(y/\rho^2)=(x^2-y^2)/\rho^4$, donc $d\alpha=0$. Sur $(r\cos\theta,r\sin\theta)$, on trouve $\alpha=d\theta$, d'où $\int_{C_r}\alpha=2\pi$. Si $\alpha=df$, Stokes sur le cercle, qui n'a pas de bord, donnerait $\int_{C_r}df=0$ : contradiction. Donc $\alpha$ n'est pas exacte.`,
  steps: ['Vérifier que la forme est fermée.', 'Calculer son intégrale sur un cercle.', 'Supposer qu’elle est exacte et appliquer Stokes au cercle.', 'Conclure à une contradiction.'],
  commonErrors: [
    { id: 'e-disque', description: 'Appliquer Stokes au disque, qui contient le point interdit.', concept: 'hypotheses-theoreme' },
    { id: 'e-angle', description: 'Traiter l’angle comme une fonction globale.', concept: 'justification-absente' },
  ],
  hints: [t`Écris $d\alpha$ comme $(\partial_xQ-\partial_yP)\,dx\wedge dy$.`, t`Que devient $\alpha$ sur le cercle $(r\cos\theta,r\sin\theta)$ ?`, 'Un cercle n’a pas de bord : que donne Stokes pour df ?'],
  rubric: rubric({
    hypotheses: 'Le domaine privé de l’origine est pris en compte.',
    methode: 'Raisonnement par l’absurde avec une intégrale sur une courbe fermée.',
    validite: 'Les deux dérivées partielles se compensent.',
    justifications: 'Stokes est appliqué au cercle, pas au disque.',
    conclusion: 'La forme est fermée et non exacte.',
  }),
  variant: {
    statement: t`Soit $\beta$ une 1-forme lisse fermée sur un voisinage de la couronne $A=\{r\le|x|\le R\}$. Montrer que $\int_{C_R}\beta=\int_{C_r}\beta$, les deux cercles étant parcourus dans le sens direct.`,
    solution: t`Le bord orienté de $A$ est $C_R$ dans le sens direct et $C_r$ dans le sens indirect. Par Stokes : $0=\int_Ad\beta=\int_{C_R}\beta-\int_{C_r}\beta$.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h-beta', kind: 'hypothese', text: t`$\beta$ est lisse et $d\beta=0$ sur un voisinage de $A=\{r\le|x|\le R\}$.` },
        { id: 'bord', kind: 'egalite', text: t`$\partial A$ est formé de $C_R$ dans le sens direct et de $C_r$ dans le sens indirect.` },
        { id: 'stokes', kind: 'application-theoreme', text: t`$0=\int_Ad\beta=\int_{C_R}\beta-\int_{C_r}\beta$.` },
        { id: 'fin', kind: 'conclusion', text: t`$\int_{C_R}\beta=\int_{C_r}\beta$.` },
        { id: 'x-oppose', kind: 'egalite', distractor: true, text: t`$\int_{C_R}\beta=-\int_{C_r}\beta$.` },
      ],
      justifications: [
        { id: 'j-orient', label: t`Normale sortante d'abord : sur $C_r$, elle pointe vers le centre.` },
        { id: 'j-stokes', label: 'Stokes sur la couronne.', theorem: 'stokes' },
        { id: 'j-regle', label: 'Réarranger.' },
      ],
      rules: [
        { from: ['h-beta'], to: 'bord', by: 'j-orient' },
        { from: ['h-beta', 'bord'], to: 'stokes', by: 'j-stokes' },
        { from: ['stokes'], to: 'fin', by: 'j-regle' },
      ],
      traps: [
        {
          conclusion: 'x-oppose',
          verdict: 'incorrect',
          concept: 'spin-orientation-bord',
          message: t`Le signe moins vient déjà de l'orientation de $C_r$ comme bord de $A$. Les deux cercles directs donnent la même intégrale.`,
          counterexample: t`Pour $\alpha=\frac{-y\,dx+x\,dy}{x^2+y^2}$, les deux intégrales valent $2\pi$.`,
        },
      ],
      removable: [],
    },
  },
  verification: FROM_LIE,
};

/* ───────────────────────────── DIFFICILE ───────────────────────────── */

const difficile: Exercise = {
  id: 'stokes.difficile',
  theoremId: 'stokes',
  level: 'difficile',
  title: 'Démontrer Stokes : le demi-plan, puis le recollement',
  statement: t`Soit $\mathbb H=\{y\ge0\}\subset\mathbb R^2$ orienté par $dx\wedge dy$, et $\omega=P\,dx+Q\,dy$ avec $P,Q$ de classe $C^1$ à support compact dans $\mathbb H$. Montrer $\int_{\mathbb H}d\omega=\int_{\partial\mathbb H}\omega$. En déduire la formule sur une surface compacte orientée à bord, à l'aide d'une partition de l'unité.`,
  source: complement('Démonstration de Stokes en dimension 2'),
  prerequisites: [],
  concepts: ['spin-orientation-bord', 'justification-absente', 'hypotheses-theoreme'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-omega', kind: 'hypothese', text: t`$\omega=P\,dx+Q\,dy$, avec $P,Q$ de classe $C^1$ à support compact dans $\mathbb H=\{y\ge0\}$.` },
      { id: 'h-orient', kind: 'hypothese', text: t`La normale sortante est $-e_2$, et $(-e_2,e_1)$ est une base directe : $\partial\mathbb H$ est parcouru dans le sens des $x$ croissants.` },
      { id: 'domega', kind: 'egalite', text: t`$d\omega=(\partial_xQ-\partial_yP)\,dx\wedge dy$.` },
      { id: 'q-nul', kind: 'egalite', text: t`$\int_{\mathbb H}\partial_xQ\,dx\,dy=0$.` },
      { id: 'p-bord', kind: 'egalite', text: t`$-\int_{\mathbb H}\partial_yP\,dx\,dy=\int_{\mathbb R}P(x,0)\,dx$.` },
      { id: 'bord', kind: 'egalite', text: t`$\int_{\partial\mathbb H}\omega=\int_{\mathbb R}P(x,0)\,dx$.` },
      { id: 'demi', kind: 'egalite', text: t`$\int_{\mathbb H}d\omega=\int_{\partial\mathbb H}\omega$.` },
      { id: 'h-M', kind: 'hypothese', text: t`$M$ est une surface compacte orientée à bord, recouverte par un nombre fini de cartes directes à valeurs dans $\mathbb R^2$ ou $\mathbb H$ ; $(\rho_i)$ est une partition de l'unité subordonnée, et $\omega$ est une 1-forme lisse sur $M$.` },
      { id: 'local', kind: 'egalite', text: t`$\int_Md(\rho_i\omega)=\int_{\partial M}\rho_i\omega$ pour chaque $i$.` },
      { id: 'somme-d', kind: 'egalite', text: t`$\sum_id(\rho_i\omega)=d\omega$ et $\sum_i\rho_i\omega=\omega$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\int_Md\omega=\sum_i\int_Md(\rho_i\omega)=\sum_i\int_{\partial M}\rho_i\omega=\int_{\partial M}\omega$.` },
      { id: 'x-signe', kind: 'egalite', distractor: true, after: ['domega'], text: t`$-\int_{\mathbb H}\partial_yP\,dx\,dy=-\int_{\mathbb R}P(x,0)\,dx$.` },
      { id: 'x-reste', kind: 'consequence', distractor: true, text: t`$\sum_id(\rho_i\omega)$ diffère de $d\omega$ par le terme $\sum_id\rho_i\wedge\omega\neq0$.` },
    ],
    justifications: [
      { id: 'j-d', label: 'Définition de la dérivée extérieure.' },
      { id: 'j-fubini-x', label: t`Intégrer d'abord en $x\in\mathbb R$ : $Q(\cdot,y)$ est nulle aux deux bouts.`, theorem: 'theoreme-fondamental' },
      { id: 'j-fubini-y', label: t`Intégrer d'abord en $y\in[0,+\infty[$ : $\int_0^\infty\partial_yP\,dy=-P(x,0)$.`, theorem: 'theoreme-fondamental' },
      { id: 'j-restreint', label: t`Le long de $\partial\mathbb H$, $dy=0$.` },
      { id: 'j-somme', label: 'Additionner les deux calculs.' },
      { id: 'j-cartes', label: t`Dans une carte de bord, c'est le cas du demi-plan ; dans une carte intérieure, les deux membres sont nuls. Le pull-back commute avec $d$ et conserve l'intégrale.` },
      { id: 'j-partition', label: t`$\sum_i\rho_i=1$, donc $\sum_id\rho_i=0$.` },
      { id: 'j-recolle', label: 'Sommer un nombre fini d’égalités.' },
      { id: 'j-thm', label: 'Formule de Stokes.', theorem: 'stokes' },
    ],
    rules: [
      { from: ['h-omega'], to: 'domega', by: 'j-d' },
      { from: ['h-omega'], to: 'q-nul', by: 'j-fubini-x' },
      { from: ['h-omega'], to: 'p-bord', by: 'j-fubini-y' },
      { from: ['h-omega', 'h-orient'], to: 'bord', by: 'j-restreint' },
      { from: ['domega', 'q-nul', 'p-bord', 'bord'], to: 'demi', by: 'j-somme' },
      { from: ['demi', 'h-M'], to: 'local', by: 'j-cartes' },
      { from: ['h-M'], to: 'somme-d', by: 'j-partition' },
      { from: ['local', 'somme-d'], to: 'fin', by: 'j-recolle' },
    ],
    traps: [
      {
        conclusion: 'x-signe',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$\int_0^{\infty}\partial_yP\,dy=0-P(x,0)$ : le signe moins de $d\omega$ et celui-ci se compensent.`,
      },
      {
        conclusion: 'x-reste',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`$\sum_id\rho_i=d\big(\sum_i\rho_i\big)=d(1)=0$ : ce terme disparaît.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-omega',
        label: 'Ne plus supposer le support compact',
        necessary: true,
        explanation: 'Les termes « à l’infini » disparaissent grâce au support compact.',
        counterexample: t`$\omega=\frac{dx}{1+x^2}$ sur $\mathbb H$ : $d\omega=0$, mais $\int_{\partial\mathbb H}\omega=\pi$.`,
      },
    ],
  },
  solution: t`**Demi-plan.** $d\omega=(\partial_xQ-\partial_yP)\,dx\wedge dy$. À $y$ fixé, $\int_{\mathbb R}\partial_xQ\,dx=0$ car $Q$ est à support compact. À $x$ fixé, $-\int_0^\infty\partial_yP\,dy=P(x,0)$. Donc $\int_{\mathbb H}d\omega=\int_{\mathbb R}P(x,0)\,dx$. Sur le bord, $dy=0$ et l'orientation est celle des $x$ croissants : c'est $\int_{\partial\mathbb H}\omega$. Si le support ne touche pas le bord, les deux membres sont nuls : c'est le cas de $\mathbb R^2$.

**Recollement.** Chaque $\rho_i\omega$ est à support compact dans une carte directe ; le pull-back commute avec $d$, donc $\int_Md(\rho_i\omega)=\int_{\partial M}\rho_i\omega$. Comme $\sum_i\rho_i=1$, on a $\sum_id(\rho_i\omega)=d\omega$. On somme.`,
  steps: ['Calculer dω dans le demi-plan.', 'Intégrer chaque terme dans la bonne variable.', 'Identifier l’intégrale de bord.', 'Localiser par une partition de l’unité et sommer.'],
  commonErrors: [
    { id: 'e-signe', description: 'Perdre le signe à la borne inférieure de l’intégrale.', concept: 'calcul-exact' },
    { id: 'e-support', description: 'Oublier où sert le support compact.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Traite séparément $\partial_xQ$ et $\partial_yP$ : dans quelle variable vaut-il mieux intégrer d'abord ?`, t`$\int_0^\infty\partial_yP(x,y)\,dy=-P(x,0)$.`, t`Pour une surface, écris $\omega=\sum_i\rho_i\omega$ ; que vaut $\sum_id\rho_i$ ?`],
  rubric: rubric({
    hypotheses: 'Le support compact et l’orientation du bord sont utilisés.',
    methode: 'Calcul modèle, puis partition de l’unité.',
    validite: 'Les signes sont exacts.',
    justifications: 'Fubini et le théorème fondamental sont cités.',
    conclusion: 'La formule est établie sur la surface entière.',
  }),
  variant: {
    statement: t`En déduire que si $M$ est une surface compacte orientée sans bord, l'intégrale de toute 2-forme exacte est nulle, et qu'une forme volume sur $M$ n'est jamais exacte.`,
    solution: t`Si $\partial M=\varnothing$, $\int_Md\alpha=0$. Une forme volume est, dans les cartes directes, un multiple strictement positif de $dx\wedge dy$ (quitte à changer de signe) : son intégrale n'est pas nulle, donc elle n'est pas exacte.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'stokes',
    spaces: [t`$M$ variété lisse orientée de dimension $n$, à bord éventuellement vide ; $\omega$ une $(n-1)$-forme.`],
    hypotheses: [
      { id: 'orientee', text: t`$M$ est orientée, et $\partial M$ porte l'orientation « normale sortante d'abord ».`, whenRemoved: t`Avec l'autre orientation du bord, le signe change. Sans orientation, l'intégrale d'une forme n'a pas de sens.` },
      { id: 'support', text: t`$\omega$ est lisse, à support compact (automatique si $M$ est compacte).`, whenRemoved: t`$\frac{dx}{1+x^2}$ sur le demi-plan : $d\omega=0$, mais l'intégrale sur le bord vaut $\pi$.` },
    ],
    statement: t`$\displaystyle\int_Md\omega=\int_{\partial M}\omega$. En particulier, l'intégrale d'une forme exacte sur une variété compacte orientée sans bord est nulle.`,
    conclusions: { autre: t`Le théorème fondamental de l'analyse, Green–Riemann et la formule de la divergence en sont des cas particuliers.` },
    sourceProof: 'admise',
    proofOutline: ['Dans le demi-espace : Fubini et théorème fondamental ; seul le terme transverse au bord survit.', 'Une partition de l’unité ramène le cas général à ce calcul.'],
    warnings: ['La forme doit être définie sur tout le domaine : un seul point manquant peut tout changer.', 'Le sens de parcours du bord fixe le signe.'],
    usefulFor: 'Intégrer par parties sur un domaine à bord : c’est l’outil de toutes les formules de Green, dont celle de l’opérateur de Dirac.',
    verification: FROM_LIE,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-stokes-trou',
      theoremId: 'stokes',
      title: 'Fermée ne suffit pas',
      claim: t`Si $d\alpha=0$ sur $\mathbb R^2\setminus\{0\}$, alors $\int_C\alpha=0$ pour tout cercle $C$.`,
      correctStatement: t`C'est vrai si le disque bordé par $C$ est contenu dans le domaine de $\alpha$.`,
      task: t`Pour $\alpha=\dfrac{-y\,dx+x\,dy}{x^2+y^2}$, calculer $\dfrac1\pi\displaystyle\int_C\alpha$ sur le cercle unité direct.`,
      check: { kind: 'rational', prompt: t`Valeur de $\frac1\pi\int_C\alpha$`, expected: '2' },
      explanation: t`Sur le cercle, $\alpha=d\theta$ : l'intégrale vaut $2\pi$, alors que $d\alpha=0$.`,
      concept: 'hypotheses-theoreme',
      source: lie(227, 'Le cercle : une forme fermée non exacte'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
