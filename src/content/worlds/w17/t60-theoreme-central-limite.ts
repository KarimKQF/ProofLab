/**
 * Résultat 60 — Théorème central limite (complément rédigé pour ProofLab).
 * Deux démonstrations : par les fonctions caractéristiques, puis en remplaçant les variables
 * une par une par des gaussiennes (méthode de Lindeberg), qui donne aussi une borne.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'theoreme-central-limite.facile',
  theoremId: 'theoreme-central-limite',
  level: 'facile',
  title: 'Quatre cents lancers',
  statement: t`On lance $400$ fois une pièce équilibrée et on note $F$ la fréquence des piles. Calculer l'écart-type de $F$, puis donner un intervalle centré en $\frac12$, de rayon deux écarts-types, qui contient $F$ avec une probabilité proche de $0{,}95$.`,
  source: complement('Complément : théorème central limite'),
  prerequisites: [],
  concepts: ['proba-convergences', 'calcul-exact'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-X', kind: 'hypothese', text: t`$X_1,\dots,X_{400}$ sont indépendantes, avec $\mathbb P(X_i=1)=\mathbb P(X_i=0)=\frac12$, et $F=\frac1{400}\sum_iX_i$.` },
      { id: 'moments', kind: 'egalite', text: t`$\mathbb E[X_i]=\frac12$ et $\operatorname{Var}(X_i)=\frac14$, donc $\sigma=\frac12$.` },
      {
        id: 'ecart',
        kind: 'egalite',
        text: t`L'écart-type de $F$ vaut $\frac{\sigma}{\sqrt{400}}=\frac1{40}$.`,
        masked: t`L'écart-type de $F$ : à calculer.`,
        check: { kind: 'rational', prompt: t`Écart-type de $F$`, expected: '1/40' },
      },
      { id: 'loi', kind: 'application-theoreme', text: t`$40\,(F-\frac12)$ suit approximativement la loi $\mathcal N(0,1)$.` },
      { id: 'fin', kind: 'conclusion', text: t`$F$ appartient à $[0{,}45\,;\,0{,}55]$ avec une probabilité proche de $0{,}95$.` },
      { id: 'x-n', kind: 'egalite', distractor: true, after: ['moments'], text: t`L'écart-type de $F$ vaut $\frac\sigma{400}=\frac1{800}$.` },
      { id: 'x-exacte', kind: 'consequence', distractor: true, after: ['ecart'], text: t`Avec $400$ lancers, $F$ suit exactement une loi normale.` },
    ],
    justifications: [
      { id: 'j-mom', label: 'Calcul direct sur une loi à deux valeurs.' },
      { id: 'j-ec', label: t`Variance d'une moyenne de variables indépendantes : $\operatorname{Var}(F)=\frac{\sigma^2}{400}$.`, theorem: 'grands-nombres' },
      { id: 'j-tcl', label: 'Théorème central limite.', theorem: 'theoreme-central-limite' },
      { id: 'j-syn', label: t`La loi $\mathcal N(0,1)$ donne à $[-2,2]$ une probabilité d'environ $0{,}95$.` },
    ],
    rules: [
      { from: ['h-X'], to: 'moments', by: 'j-mom' },
      { from: ['h-X', 'moments'], to: 'ecart', by: 'j-ec' },
      { from: ['h-X', 'moments', 'ecart'], to: 'loi', by: 'j-tcl' },
      { from: ['ecart', 'loi'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-n',
        verdict: 'incorrect',
        concept: 'calcul-exact',
        message: t`C'est la variance qui est divisée par $400$. L'écart-type est divisé par $\sqrt{400}=20$.`,
      },
      {
        conclusion: 'x-exacte',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: t`$F$ ne prend que $401$ valeurs : sa loi n'a pas de densité. Le théorème parle de convergence en loi, pas d'égalité.`,
      },
    ],
    removable: [],
  },
  solution: t`$\mathbb E[X_i]=\frac12$ et $\operatorname{Var}(X_i)=\frac14$, donc $\operatorname{Var}(F)=\frac1{1600}$ et l'écart-type de $F$ vaut $\frac1{40}$. D'après le théorème central limite, $40(F-\frac12)$ est proche d'une loi $\mathcal N(0,1)$, qui donne à $[-2,2]$ une probabilité d'environ $0{,}95$. Donc $F\in[\frac12-\frac1{20},\frac12+\frac1{20}]=[0{,}45\,;\,0{,}55]$ avec une probabilité proche de $0{,}95$.`,
  steps: ['Calculer la moyenne et la variance d’un lancer.', 'En déduire l’écart-type de la fréquence.', 'Citer le théorème et lire l’intervalle.'],
  commonErrors: [
    { id: 'e-racine', description: t`Diviser l'écart-type par $n$ au lieu de $\sqrt n$.`, concept: 'calcul-exact' },
    { id: 'e-egal', description: 'Prendre une limite en loi pour une égalité de lois.', concept: 'proba-convergences' },
  ],
  hints: [t`Calcule d'abord $\operatorname{Var}(X_i)$.`, t`$\operatorname{Var}(F)=\frac{\operatorname{Var}(X_1)}{400}$ : prends la racine.`, t`Deux écarts-types, c'est $\frac2{40}=\frac1{20}$.`],
  rubric: rubric({
    hypotheses: 'Indépendance, même loi et variance finie sont vérifiées.',
    methode: 'Écart-type de la moyenne, puis approximation gaussienne.',
    validite: 'La racine de n est présente.',
    justifications: 'Le théorème est cité, avec son caractère approché.',
    conclusion: 'Un intervalle explicite est donné.',
  }),
  variant: {
    statement: t`Même question avec $1600$ lancers.`,
    solution: t`L'écart-type vaut $\frac{1/2}{\sqrt{1600}}=\frac1{80}$ et l'intervalle devient $[0{,}475\,;\,0{,}525]$ : quatre fois plus de lancers, un intervalle deux fois plus court.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$F$ est la fréquence des piles sur $1600$ lancers indépendants d'une pièce équilibrée.` },
        {
          id: 'ecart',
          kind: 'egalite',
          text: t`L'écart-type de $F$ vaut $\frac1{80}$.`,
          masked: t`L'écart-type de $F$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Écart-type de $F$`, expected: '1/80' },
        },
        { id: 'fin', kind: 'conclusion', text: t`$F\in[0{,}475\,;\,0{,}525]$ avec une probabilité proche de $0{,}95$.` },
        { id: 'x-quatre', kind: 'consequence', distractor: true, text: 'Avec quatre fois plus de lancers, l’intervalle est quatre fois plus court.' },
      ],
      justifications: [
        { id: 'j-ec', label: t`$\operatorname{Var}(F)=\frac{1/4}{1600}$.` },
        { id: 'j-tcl', label: 'Théorème central limite, à deux écarts-types.', theorem: 'theoreme-central-limite' },
      ],
      rules: [
        { from: ['h'], to: 'ecart', by: 'j-ec' },
        { from: ['h', 'ecart'], to: 'fin', by: 'j-tcl' },
      ],
      traps: [
        {
          conclusion: 'x-quatre',
          verdict: 'incorrect',
          concept: 'calcul-exact',
          message: t`Les fluctuations sont de taille $\frac1{\sqrt n}$ : multiplier $n$ par $4$ les divise par $2$.`,
          counterexample: t`De $n=400$ à $n=1600$, l'écart-type passe de $\frac1{40}$ à $\frac1{80}$.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'theoreme-central-limite.intermediaire',
  theoremId: 'theoreme-central-limite',
  level: 'intermediaire',
  title: 'La démonstration par les fonctions caractéristiques',
  statement: t`Soit $(X_i)$ des variables indépendantes de même loi, d'espérance $\mu$ et de variance $\sigma^2>0$ finie. Montrer que $Z_n=\sqrt n\,\frac{\bar X_n-\mu}\sigma$ converge en loi vers $\mathcal N(0,1)$.`,
  source: complement('Complément : théorème central limite'),
  prerequisites: [],
  concepts: ['proba-convergences', 'hypotheses-theoreme', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-iid', kind: 'hypothese', text: t`Les $X_i$ sont indépendantes et de même loi.` },
      { id: 'h-L2', kind: 'hypothese', text: t`$\mathbb E[X_1^2]<\infty$, $\mathbb E[X_1]=\mu$ et $\operatorname{Var}(X_1)=\sigma^2>0$.` },
      { id: 'def', kind: 'definition', text: t`$Y_i=\frac{X_i-\mu}\sigma$, $Z_n=\frac{Y_1+\dots+Y_n}{\sqrt n}$ et $\varphi(s)=\mathbb E\big[e^{isY_1}\big]$.` },
      { id: 'prod', kind: 'egalite', text: t`$\mathbb E\big[e^{i\xi Z_n}\big]=\varphi\big(\frac\xi{\sqrt n}\big)^n$ pour tout $\xi\in\mathbb R$.` },
      { id: 'dl', kind: 'egalite', text: t`$\varphi(s)=1-\frac{s^2}2+s^2\varepsilon(s)$, avec $\varepsilon(s)\to0$ quand $s\to0$.` },
      { id: 'lim', kind: 'consequence', text: t`$\mathbb E\big[e^{i\xi Z_n}\big]\to e^{-\xi^2/2}$ pour tout $\xi\in\mathbb R$.` },
      { id: 'fin', kind: 'conclusion', text: t`$Z_n$ converge en loi vers $\mathcal N(0,1)$.` },
      { id: 'x-exacte', kind: 'consequence', distractor: true, after: ['prod'], text: t`Dès que $n$ est assez grand, $Z_n$ suit la loi $\mathcal N(0,1)$.` },
      { id: 'x-ps', kind: 'consequence', distractor: true, after: ['lim'], text: t`$Z_n$ converge presque sûrement vers une variable gaussienne.` },
    ],
    justifications: [
      { id: 'j-prod', label: t`Indépendance et même loi : l'espérance du produit est le produit des espérances.` },
      { id: 'j-dl', label: t`Développer $e^{isY_1}$ à l'ordre $2$, avec $\mathbb E[Y_1]=0$ et $\mathbb E[Y_1^2]=1$ ; le reste est dominé par $Y_1^2$.`, theorem: 'convergence-dominee' },
      { id: 'j-lim', label: t`$\big(1+\frac{z_n}n\big)^n\to e^z$ dès que $z_n\to z$ dans $\mathbb C$.` },
      { id: 'j-levy', label: 'Théorème de continuité de Lévy.', theorem: 'continuite-levy' },
      { id: 'j-lgn', label: 'Loi des grands nombres.', theorem: 'grands-nombres' },
      { id: 'j-thm', label: 'Théorème central limite.', theorem: 'theoreme-central-limite' },
    ],
    rules: [
      { from: ['h-iid', 'def'], to: 'prod', by: 'j-prod' },
      { from: ['h-L2', 'def'], to: 'dl', by: 'j-dl' },
      { from: ['prod', 'dl'], to: 'lim', by: 'j-lim' },
      { from: ['lim'], to: 'fin', by: 'j-levy' },
    ],
    traps: [
      {
        conclusion: 'x-exacte',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: 'Une limite n’est pas atteinte : les lois se rapprochent, elles ne deviennent pas égales.',
        counterexample: t`$X_i=\pm1$ équiprobables : $Z_n$ ne prend que $n+1$ valeurs, quel que soit $n$.`,
      },
      {
        conclusion: 'x-ps',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: t`La convergence en loi ne dit rien des trajectoires. Ici elles ne se stabilisent pas.`,
        counterexample: t`$\operatorname{Var}(Z_{2n}-Z_n)=2-\sqrt2$ pour tout $n$ : l'écart entre $Z_n$ et $Z_{2n}$ ne tend pas vers $0$.`,
      },
      {
        conclusion: 'fin',
        by: 'j-lgn',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: t`La loi des grands nombres dit que $\bar X_n-\mu\to0$. Elle ne voit pas ce qui reste après multiplication par $\sqrt n$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est le résultat à démontrer.' },
    ],
    removable: [
      {
        hypothesis: 'h-L2',
        label: 'Ne plus supposer la variance finie',
        necessary: true,
        explanation: t`Le développement à l'ordre $2$ de $\varphi$ n'existe plus.`,
        counterexample: t`Loi de Cauchy : $\bar X_n$ a la même loi que $X_1$, donc rien ne se concentre à l'échelle $\frac1{\sqrt n}$.`,
      },
      {
        hypothesis: 'h-iid',
        label: 'Ne plus supposer les variables indépendantes',
        necessary: true,
        explanation: 'La fonction caractéristique de la somme n’est plus un produit.',
        counterexample: t`$X_i=X_1$ pour tout $i$ : $Z_n=\sqrt n\,Y_1$, qui n'a pas de limite en loi.`,
      },
    ],
  },
  solution: t`On pose $Y_i=\frac{X_i-\mu}\sigma$ et $\varphi(s)=\mathbb E[e^{isY_1}]$. Par indépendance, $\mathbb E[e^{i\xi Z_n}]=\varphi(\frac\xi{\sqrt n})^n$. Comme $\mathbb E[Y_1]=0$ et $\mathbb E[Y_1^2]=1$, $\varphi(s)=1-\frac{s^2}2+s^2\varepsilon(s)$ avec $\varepsilon(s)\to0$ : le reste du développement de $e^{isY_1}$, divisé par $s^2$, tend vers $0$ et reste dominé par $Y_1^2$.

À $\xi$ fixé, $\varphi(\frac\xi{\sqrt n})^n=\big(1+\frac{z_n}n\big)^n$ avec $z_n\to-\frac{\xi^2}2$, donc la limite est $e^{-\xi^2/2}$, qui est la fonction caractéristique de $\mathcal N(0,1)$. Le théorème de continuité de Lévy conclut.`,
  steps: ['Centrer et réduire.', 'Écrire la fonction caractéristique de la somme comme une puissance.', 'Développer à l’ordre 2 en 0.', 'Passer à la limite, puis revenir aux lois.'],
  commonErrors: [
    { id: 'e-ps', description: 'Annoncer une convergence presque sûre.', concept: 'proba-convergences' },
    { id: 'e-dl', description: 'Écrire le développement sans dire que la variance est finie.', concept: 'hypotheses-theoreme' },
  ],
  hints: [t`Que devient $\mathbb E[e^{i\xi(Y_1+\dots+Y_n)/\sqrt n}]$ quand les $Y_i$ sont indépendantes ?`, t`Développe $\varphi$ près de $0$ : les deux premiers moments de $Y_1$ suffisent.`, t`$\big(1-\frac{\xi^2}{2n}+\frac{o(1)}n\big)^n\to e^{-\xi^2/2}$.`],
  rubric: rubric({
    hypotheses: 'Indépendance et variance finie sont utilisées au bon endroit.',
    methode: 'Passage par les fonctions caractéristiques.',
    validite: 'Le développement et la limite de la puissance sont corrects.',
    justifications: 'Le théorème de continuité de Lévy est cité.',
    conclusion: 'La convergence annoncée est une convergence en loi.',
  }),
  variant: {
    statement: t`On suppose en plus $\mu\ne0$. Montrer que $\sqrt n\,(\bar X_n^2-\mu^2)$ converge en loi vers $\mathcal N(0,4\mu^2\sigma^2)$.`,
    solution: t`$\sqrt n(\bar X_n^2-\mu^2)=\sqrt n(\bar X_n-\mu)\,(\bar X_n+\mu)$. Le premier facteur converge en loi vers $\mathcal N(0,\sigma^2)$, le second tend vers $2\mu$ en probabilité (loi des grands nombres). Le produit converge en loi vers $2\mu\,\mathcal N(0,\sigma^2)=\mathcal N(0,4\mu^2\sigma^2)$ (lemme de Slutsky).`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'theoreme-central-limite.difficile',
  theoremId: 'theoreme-central-limite',
  level: 'difficile',
  title: 'Remplacer les variables une par une',
  statement: t`Soit $(Y_i)$ des variables indépendantes de même loi, centrées, de variance $1$, avec $M=\mathbb E|Y_1|^3<\infty$, et $(G_i)$ des gaussiennes $\mathcal N(0,1)$ indépendantes entre elles et des $Y_i$. On note $S_n=\frac{Y_1+\dots+Y_n}{\sqrt n}$ et $c=\mathbb E|G_1|^3$. Montrer que, pour $f$ de classe $C^3$ bornée ainsi que ses dérivées, $\big|\mathbb E f(S_n)-\mathbb E f(G_1)\big|\le\frac{\sup|f'''|\,(M+c)}{6\sqrt n}$.`,
  source: complement('Complément : méthode de Lindeberg'),
  prerequisites: [],
  concepts: ['proba-convergences', 'calcul-exact', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-Y', kind: 'hypothese', text: t`Les $Y_i$ sont indépendantes, de même loi, avec $\mathbb E[Y_1]=0$, $\mathbb E[Y_1^2]=1$ et $\mathbb E|Y_1|^3=M<\infty$.` },
      { id: 'h-G', kind: 'hypothese', text: t`Les $G_i$ sont indépendantes entre elles et des $Y_i$, de loi $\mathcal N(0,1)$, et $c=\mathbb E|G_1|^3$.` },
      { id: 'h-f', kind: 'hypothese', text: t`$f$ est de classe $C^3$, bornée ainsi que ses dérivées, et $K=\sup|f'''|$.` },
      { id: 'def', kind: 'definition', text: t`$S_k=\frac{Y_1+\dots+Y_k+G_{k+1}+\dots+G_n}{\sqrt n}$, et $R_k$ est la même somme sans son $k$-ième terme.` },
      { id: 'bouts', kind: 'consequence', text: t`$S_0\sim\mathcal N(0,1)$, et $S_n$ est la somme étudiée.` },
      { id: 'tele', kind: 'egalite', text: t`$\mathbb E f(S_n)-\mathbb E f(S_0)=\sum_{k=1}^n\big(\mathbb E f(S_k)-\mathbb E f(S_{k-1})\big)$.` },
      { id: 'taylor', kind: 'inegalite', text: t`$\big|f(r+h)-f(r)-hf'(r)-\frac{h^2}2f''(r)\big|\le\frac K6|h|^3$ pour tous $r,h\in\mathbb R$.` },
      { id: 'ordres', kind: 'egalite', text: t`Avec $r=R_k$, les termes d'ordre $0$, $1$ et $2$ ont la même espérance pour $h=\frac{Y_k}{\sqrt n}$ et pour $h=\frac{G_k}{\sqrt n}$.` },
      { id: 'borne', kind: 'inegalite', text: t`$\big|\mathbb E f(S_k)-\mathbb E f(S_{k-1})\big|\le\frac{K(M+c)}{6\,n^{3/2}}$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\big|\mathbb E f(S_n)-\mathbb E f(G_1)\big|\le\frac{K(M+c)}{6\sqrt n}$, donc $S_n$ converge en loi vers $\mathcal N(0,1)$.` },
      { id: 'x-moyenne', kind: 'consequence', distractor: true, after: ['taylor'], text: t`Il suffit que $Y_k$ et $G_k$ aient la même espérance : l'ordre $1$ de Taylor suffit.` },
      { id: 'x-petits', kind: 'consequence', distractor: true, after: ['tele'], text: t`Chaque remplacement change $\mathbb E f$ d'une quantité qui tend vers $0$, donc la somme des $n$ changements tend vers $0$.` },
    ],
    justifications: [
      { id: 'j-bouts', label: 'Lire la définition aux deux bouts ; une somme de gaussiennes indépendantes est gaussienne.' },
      { id: 'j-tele', label: 'Somme télescopique.' },
      { id: 'j-taylor', label: t`Formule de Taylor avec reste à l'ordre $3$.` },
      { id: 'j-ordres', label: t`$R_k$ est indépendante de $Y_k$ et de $G_k$, qui ont les mêmes moments d'ordre $1$ et $2$.` },
      { id: 'j-borne', label: t`Appliquer Taylor deux fois en $R_k$ et soustraire : il ne reste que les termes d'ordre $3$.` },
      { id: 'j-fin', label: t`$n\times n^{-3/2}=n^{-1/2}$, et ces fonctions $f$ suffisent à tester la convergence en loi.` },
      { id: 'j-thm', label: 'Théorème central limite.', theorem: 'theoreme-central-limite' },
    ],
    rules: [
      { from: ['h-G', 'def'], to: 'bouts', by: 'j-bouts' },
      { from: ['def'], to: 'tele', by: 'j-tele' },
      { from: ['h-f'], to: 'taylor', by: 'j-taylor' },
      { from: ['h-Y', 'h-G', 'def'], to: 'ordres', by: 'j-ordres' },
      { from: ['taylor', 'ordres', 'h-Y', 'h-G'], to: 'borne', by: 'j-borne' },
      { from: ['tele', 'borne', 'bouts'], to: 'fin', by: 'j-fin' },
    ],
    traps: [
      {
        conclusion: 'x-moyenne',
        verdict: 'incorrect',
        concept: 'proba-convergences',
        message: t`Le terme d'ordre $2$ est de taille $\frac1n$ : après $n$ remplacements il en reste une quantité fixe. Il doit s'annuler, donc les variances doivent coïncider.`,
        counterexample: t`$Y_k=\pm2$ équiprobables : même espérance que $G_k$, mais $S_n$ tend vers $\mathcal N(0,4)$.`,
      },
      {
        conclusion: 'x-petits',
        verdict: 'incorrect',
        concept: 'justification-absente',
        message: t`Il y a $n$ changements : il faut que chacun soit négligeable devant $\frac1n$. C'est ce que donne l'ordre $3$.`,
        counterexample: t`$n$ termes égaux à $\frac1n$ : chacun tend vers $0$, leur somme vaut toujours $1$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est ce que cette méthode redémontre, avec une borne en plus.' },
    ],
    removable: [
      {
        hypothesis: 'h-Y',
        label: t`Ne plus demander $\mathbb E[Y_1^2]=1$`,
        necessary: true,
        explanation: t`Les termes d'ordre $2$ ne s'annulent plus entre $Y_k$ et $G_k$.`,
        counterexample: t`$Y_k=\pm2$ équiprobables : $S_n$ tend vers $\mathcal N(0,4)$, pas vers $\mathcal N(0,1)$.`,
      },
    ],
  },
  solution: t`On passe de $S_0$, gaussienne, à $S_n$ en remplaçant $G_k$ par $Y_k$ l'un après l'autre. On écrit $S_k=R_k+\frac{Y_k}{\sqrt n}$ et $S_{k-1}=R_k+\frac{G_k}{\sqrt n}$, où $R_k$ est indépendante de $Y_k$ et de $G_k$.

Par la formule de Taylor, $\mathbb E f(S_k)=\mathbb E f(R_k)+\frac{\mathbb E[Y_k]}{\sqrt n}\mathbb E f'(R_k)+\frac{\mathbb E[Y_k^2]}{2n}\mathbb E f''(R_k)$, à $\frac{KM}{6n^{3/2}}$ près. La même formule vaut pour $S_{k-1}$, avec $c$ à la place de $M$. Les moments d'ordre $1$ et $2$ coïncident, donc $|\mathbb E f(S_k)-\mathbb E f(S_{k-1})|\le\frac{K(M+c)}{6n^{3/2}}$. En sommant $n$ termes, on obtient $\frac{K(M+c)}{6\sqrt n}\to0$.`,
  steps: ['Introduire les sommes mixtes.', 'Écrire l’écart comme une somme télescopique.', 'Développer à l’ordre 2 et comparer les moments.', 'Sommer les restes d’ordre 3.'],
  commonErrors: [
    { id: 'e-ordre', description: t`S'arrêter à l'ordre $1$, où les erreurs s'accumulent.`, concept: 'proba-convergences' },
    { id: 'e-indep', description: t`Oublier de dire que $R_k$ est indépendante des deux variables échangées.`, concept: 'justification-absente' },
  ],
  hints: [t`Compare $S_k$ et $S_{k-1}$ : une seule variable a changé.`, t`Développe $f$ autour de $R_k$. Quels moments interviennent ?`, t`Chaque remplacement coûte $n^{-3/2}$, et il y en a $n$.`],
  rubric: rubric({
    hypotheses: 'Les deux premiers moments et le moment d’ordre 3 sont utilisés.',
    methode: 'Remplacement terme à terme.',
    validite: 'La somme des erreurs est bien contrôlée.',
    justifications: 'L’indépendance de la partie commune est signalée.',
    conclusion: 'La borne et la convergence en loi sont données.',
  }),
  variant: {
    statement: t`Où la preuve utilise-t-elle que les $Y_i$ ont toutes la même loi ? Énoncer une version pour des variables indépendantes, centrées, de variance $1$, avec $\mathbb E|Y_i|^3\le M$ pour tout $i$.`,
    solution: t`Elle ne l'utilise pas : le calcul se fait terme à terme, et seuls $\mathbb E[Y_k]=0$, $\mathbb E[Y_k^2]=1$ et $\mathbb E|Y_k|^3\le M$ interviennent. La même borne $\frac{K(M+c)}{6\sqrt n}$ vaut donc pour des variables indépendantes de lois différentes : la limite gaussienne ne dépend pas de la loi de départ.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'theoreme-central-limite',
    spaces: [t`$(X_i)_{i\ge1}$ : variables aléatoires réelles indépendantes, de même loi ; $\bar X_n=\frac1n\sum_{i\le n}X_i$ : leur moyenne empirique.`],
    hypotheses: [
      { id: 'iid', text: t`Les $X_i$ sont indépendantes et de même loi.`, whenRemoved: t`Si toutes les $X_i$ sont égales à $X_1$, la somme réduite est $\sqrt n\,Y_1$ : elle n'a pas de limite.` },
      { id: 'L2', text: t`$\mathbb E[X_1]=\mu$ et $\operatorname{Var}(X_1)=\sigma^2$, finie et non nulle.`, whenRemoved: t`Pour la loi de Cauchy, $\bar X_n$ garde la loi de $X_1$.` },
    ],
    statement: t`$\sqrt n\,\frac{\bar X_n-\mu}\sigma$ converge en loi vers $\mathcal N(0,1)$ : pour tous $a<b$, $\mathbb P\big(\mu+\frac{a\sigma}{\sqrt n}\le\bar X_n\le\mu+\frac{b\sigma}{\sqrt n}\big)\to\int_a^b\frac{e^{-x^2/2}}{\sqrt{2\pi}}\,dx$.`,
    conclusions: { autre: t`La limite ne dépend de la loi de départ que par $\mu$ et $\sigma$.` },
    sourceProof: 'complete',
    proofOutline: ['Centrer, réduire, et écrire la fonction caractéristique de la somme comme une puissance.', 'Développer à l’ordre 2 près de 0.', 'Passer à la limite et conclure par le théorème de continuité de Lévy.'],
    warnings: ['C’est une convergence en loi : les valeurs observées, elles, continuent de fluctuer.', t`Le théorème ne dit pas à partir de quel $n$ l'approximation est bonne : cela dépend de la loi de départ.`],
    usefulFor: 'Intervalles de confiance, erreurs de Monte-Carlo, et passage de la marche aléatoire au mouvement brownien.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-tcl-cauchy',
      theoremId: 'theoreme-central-limite',
      title: 'Des moyennes qui ne se resserrent jamais',
      claim: 'La moyenne de variables indépendantes de même loi se concentre toujours, avec des fluctuations gaussiennes.',
      correctStatement: 'Il faut que la variance soit finie.',
      task: t`$X_1,\dots,X_{100}$ sont indépendantes, de loi de Cauchy, de fonction caractéristique $e^{-|\xi|}$. La fonction caractéristique de $\bar X_{100}$ s'écrit $e^{-c|\xi|}$. Calculer $c$.`,
      check: { kind: 'rational', prompt: t`Valeur de $c$`, expected: '1' },
      explanation: t`$\big(e^{-|\xi|/100}\big)^{100}=e^{-|\xi|}$ : la moyenne de cent tirages a exactement la loi d'un seul. La loi de Cauchy n'a pas de variance, ni même d'espérance.`,
      concept: 'hypotheses-theoreme',
      source: complement('Complément : loi de Cauchy'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
