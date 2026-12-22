/**
 * Résultat 51 — Formule de (Schrödinger–)Lichnerowicz : D² = ∇*∇ + R/4.
 * Conventions : R(X,Y) = [∇_X,∇_Y] − ∇_[X,Y], R^S(X,Y) = ¼ Σ ⟨R(X,Y)e_k,e_l⟩ e_k·e_l·.
 */
import { t, rubric, complement, COMPLEMENT } from '@/content/authoring';
import type { Exercise } from '@/content/schema';
import type { TheoremModule } from '../types';

const facile: Exercise = {
  id: 'lichnerowicz.facile',
  theoremId: 'lichnerowicz',
  level: 'facile',
  title: 'Dans le plan, le carré de Dirac est le laplacien',
  statement: t`Sur $\mathbb R^2$, $D=e_1\partial_1+e_2\partial_2$ agit sur les fonctions à valeurs dans $\mathbb C^2$, avec $e_1=i\sigma_1$ et $e_2=i\sigma_2$. Écrire $D$ comme une matrice, calculer $D^2$, puis la première composante de $D^2\psi$ pour $\psi=(x^2+3y^2,\,0)$.`,
  source: complement('Cas plat'),
  prerequisites: [],
  concepts: ['calcul-exact', 'spin-spectre-dirac', 'spin-clifford-signe'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-D', kind: 'hypothese', text: t`$D=e_1\partial_1+e_2\partial_2$, avec $e_1=i\sigma_1$ et $e_2=i\sigma_2$.` },
      { id: 'mat', kind: 'egalite', text: t`$D=i\begin{pmatrix}0&\partial_1-i\partial_2\\\partial_1+i\partial_2&0\end{pmatrix}$.` },
      { id: 'carre', kind: 'egalite', text: t`$D^2=-(\partial_1-i\partial_2)(\partial_1+i\partial_2)\,I=-\Delta\,I$, où $\Delta=\partial_1^2+\partial_2^2$.` },
      {
        id: 'valeur',
        kind: 'egalite',
        text: t`Pour $\psi=(x^2+3y^2,0)$ : la première composante de $D^2\psi$ vaut $-(2+6)=-8$.`,
        masked: t`Pour $\psi=(x^2+3y^2,0)$ : première composante de $D^2\psi$ à calculer.`,
        check: { kind: 'rational', prompt: t`Première composante de $D^2\psi$`, expected: '-8' },
      },
      { id: 'harm', kind: 'egalite', text: t`Pour $\psi=(z^3,0)$ avec $z=x+iy$ : $(\partial_1+i\partial_2)z^3=0$, donc $D\psi=0$.` },
      { id: 'fin', kind: 'conclusion', text: t`Dans le plan, $D$ est une racine carrée matricielle de $-\Delta$ : c'est la formule de Lichnerowicz avec $R=0$.` },
      { id: 'x-plus', kind: 'egalite', distractor: true, after: ['mat'], text: t`$D^2=+\Delta\,I$.` },
      { id: 'x-racine', kind: 'consequence', distractor: true, after: ['carre'], text: t`$D=\sqrt{-\Delta}$ : c'est donc un opérateur positif.` },
    ],
    justifications: [
      { id: 'j-mat', label: t`$i\sigma_1\partial_1+i\sigma_2\partial_2$, avec les matrices de Pauli.` },
      { id: 'j-carre', label: 'Produit de matrices ; les dérivées partielles commutent.', theorem: 'schwarz' },
      { id: 'j-eval', label: t`$\Delta(x^2+3y^2)=2+6$.` },
      { id: 'j-holo', label: t`$z^3$ vérifie les équations de Cauchy–Riemann.` },
      { id: 'j-syn', label: 'Bilan.' },
    ],
    rules: [
      { from: ['h-D'], to: 'mat', by: 'j-mat' },
      { from: ['mat'], to: 'carre', by: 'j-carre' },
      { from: ['carre'], to: 'valeur', by: 'j-eval' },
      { from: ['mat'], to: 'harm', by: 'j-holo' },
      { from: ['carre', 'valeur', 'harm'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-plus',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`Le facteur $i^2=-1$ compte : $e_1^2=e_2^2=-1$ donne $D^2=-\Delta$, opérateur positif.`,
      },
      {
        conclusion: 'x-racine',
        verdict: 'incorrect',
        concept: 'spin-spectre-dirac',
        message: t`$D$ et $\sqrt{-\Delta}$ ont le même carré, mais $D$ a un spectre symétrique, positif et négatif. De plus, $D$ est un opérateur différentiel ; $\sqrt{-\Delta}$ ne l'est pas.`,
        counterexample: t`$\psi=(e^{ix},-e^{ix})$ : $D\psi=\psi$, et pour $(e^{ix},e^{ix})$ : $D\psi=-\psi$.`,
      },
    ],
    removable: [],
  },
  solution: t`$i\sigma_1\partial_1+i\sigma_2\partial_2=i\begin{pmatrix}0&\partial_1-i\partial_2\\\partial_1+i\partial_2&0\end{pmatrix}$. Le carré est diagonal, de coefficient $i^2(\partial_1-i\partial_2)(\partial_1+i\partial_2)=-(\partial_1^2+\partial_2^2)$. Pour $x^2+3y^2$, $\Delta=8$ : la première composante de $D^2\psi$ vaut $-8$. Enfin $(z^3,0)$ est dans le noyau de $D$, car $(\partial_1+i\partial_2)z^3=0$.`,
  steps: ['Écrire D sous forme de matrice.', 'Élever au carré.', 'Appliquer au spineur donné.'],
  commonErrors: [
    { id: 'e-signe', description: 'Oublier le facteur i² = −1.', concept: 'calcul-exact' },
    { id: 'e-racine', description: 'Croire que D est un opérateur positif.', concept: 'spin-spectre-dirac' },
  ],
  hints: [t`Remplace $\sigma_1$ et $\sigma_2$ par leurs matrices.`, t`$(\partial_1-i\partial_2)(\partial_1+i\partial_2)$ : que deviennent les termes croisés ?`, t`Calcule $\Delta(x^2+3y^2)$, puis change le signe.`],
  rubric: rubric({
    hypotheses: 'La convention e = iσ est respectée.',
    methode: 'Écriture matricielle, puis carré.',
    validite: 'Le signe du laplacien est exact.',
    justifications: 'La commutation des dérivées est mentionnée.',
    conclusion: 'Le lien avec le laplacien est énoncé.',
  }),
  variant: {
    statement: t`Sur une sphère ronde de courbure scalaire $R=2$, soit $D\psi=\lambda\psi$ avec $\psi\ne0$. Montrer que $\lambda^2\ge\frac12$.`,
    solution: t`On intègre la formule de Lichnerowicz contre $\psi$ : $\lambda^2\int|\psi|^2=\int|\nabla\psi|^2+\frac R4\int|\psi|^2\ge\frac12\int|\psi|^2$. La vraie première valeur propre est $\pm1$ : l'inégalité de Friedrich donne la constante optimale.`,
    proof: {
      purpose: 'application',
      goal: 'fin',
      nodes: [
        { id: 'h', kind: 'hypothese', text: t`$D\psi=\lambda\psi$ avec $\psi\neq0$, sur la sphère ronde, compacte sans bord, de courbure scalaire $R=2$.` },
        { id: 'int', kind: 'application-theoreme', text: t`$\lambda^2\int|\psi|^2=\int|\nabla\psi|^2+\frac R4\int|\psi|^2$.` },
        {
          id: 'fin',
          kind: 'conclusion',
          text: t`$\lambda^2\ge\frac R4=\frac12$.`,
          masked: t`Minorant de $\lambda^2$ donné par $\frac R4$ : à calculer.`,
          check: { kind: 'rational', prompt: t`Minorant de $\lambda^2$`, expected: '1/2' },
        },
        { id: 'x-parallele', kind: 'consequence', distractor: true, after: ['int'], text: t`L'égalité $\lambda^2=\frac12$ est atteinte.` },
      ],
      justifications: [
        { id: 'j-lich', label: 'Formule de Lichnerowicz, intégrée contre ψ.', theorem: 'lichnerowicz' },
        { id: 'j-pos', label: t`$\int|\nabla\psi|^2\ge0$, puis diviser par $\int|\psi|^2>0$.` },
      ],
      rules: [
        { from: ['h'], to: 'int', by: 'j-lich' },
        { from: ['int', 'h'], to: 'fin', by: 'j-pos' },
      ],
      traps: [
        {
          conclusion: 'x-parallele',
          verdict: 'incorrect',
          concept: 'justification-absente',
          message: t`L'égalité demanderait $\nabla\psi=0$. Or un spineur parallèle non nul vérifie $D\psi=0$, donc $\lambda=0$ : impossible.`,
        },
      ],
      removable: [],
    },
  },
  verification: COMPLEMENT,
};

const intermediaire: Exercise = {
  id: 'lichnerowicz.intermediaire',
  theoremId: 'lichnerowicz',
  level: 'intermediaire',
  title: 'Courbure positive, pas de spineur harmonique',
  statement: t`Soit $M$ une variété spinorielle compacte sans bord, connexe, de courbure scalaire $R\ge0$, avec $R(p)>0$ en un point $p$. Montrer que $D\psi=0$ entraîne $\psi=0$.`,
  source: complement('Théorème d’annulation de Lichnerowicz'),
  prerequisites: [],
  concepts: ['hypotheses-theoreme', 'justification-absente'],
  proof: {
    purpose: 'application',
    goal: 'fin',
    nodes: [
      { id: 'h-M', kind: 'hypothese', text: t`$M$ est une variété spinorielle compacte sans bord, connexe, et $R\ge0$.` },
      { id: 'h-p', kind: 'hypothese', text: t`$R(p)>0$ en un point $p$.` },
      { id: 'h-psi', kind: 'hypothese', text: t`$D\psi=0$.` },
      { id: 'int', kind: 'application-theoreme', text: t`$0=\int_M|D\psi|^2=\int_M|\nabla\psi|^2+\frac14\int_MR\,|\psi|^2$.` },
      { id: 'nuls', kind: 'consequence', text: t`$\nabla\psi=0$ et $R\,|\psi|^2=0$ partout.` },
      { id: 'const', kind: 'consequence', text: t`$|\psi|$ est constante sur $M$.` },
      { id: 'zero', kind: 'egalite', text: t`$\psi(p)=0$.` },
      { id: 'fin', kind: 'conclusion', text: t`$\psi=0$ : il n'y a pas de spineur harmonique non nul.` },
      { id: 'x-recip', kind: 'consequence', distractor: true, text: t`Réciproquement, si $D$ n'a pas de noyau, alors $R>0$ quelque part.` },
      { id: 'x-local', kind: 'consequence', distractor: true, after: ['nuls'], text: t`$R\,|\psi|^2=0$ suffit pour affirmer que $\psi=0$ partout, sans utiliser $\nabla\psi=0$.` },
    ],
    justifications: [
      { id: 'j-lich', label: 'Formule de Lichnerowicz, intégrée sur une variété sans bord.', theorem: 'lichnerowicz' },
      { id: 'j-pos', label: 'Une somme de fonctions continues positives d’intégrale nulle est nulle.' },
      { id: 'j-par', label: t`$d|\psi|^2=2\operatorname{Re}\langle\nabla\psi,\psi\rangle=0$ et $M$ est connexe.` },
      { id: 'j-p', label: t`$R(p)\,|\psi(p)|^2=0$ avec $R(p)>0$.` },
      { id: 'j-syn', label: 'Une constante nulle en un point est nulle.' },
    ],
    rules: [
      { from: ['h-M', 'h-psi'], to: 'int', by: 'j-lich' },
      { from: ['int', 'h-M'], to: 'nuls', by: 'j-pos' },
      { from: ['nuls', 'h-M'], to: 'const', by: 'j-par' },
      { from: ['nuls', 'h-p'], to: 'zero', by: 'j-p' },
      { from: ['const', 'zero'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-recip',
        verdict: 'incorrect',
        concept: 'hypotheses-theoreme',
        message: 'La réciproque est fausse : le noyau peut être nul sur un espace plat.',
        counterexample: t`Le tore plat, avec la condition $\psi\mapsto-\psi$ après un tour dans une direction : $D$ n'a pas de noyau, et $R=0$.`,
      },
      {
        conclusion: 'x-local',
        verdict: 'incorrect',
        concept: 'justification-absente',
        message: t`$R$ peut s'annuler sur une grande partie de $M$ : là, $R|\psi|^2=0$ ne dit rien. C'est la constance de $|\psi|$ qui propage la nullité depuis $p$.`,
      },
    ],
    removable: [
      {
        hypothesis: 'h-p',
        label: t`Ne plus supposer $R>0$ en un point`,
        necessary: true,
        explanation: t`Si $R=0$ partout, on obtient seulement $\nabla\psi=0$.`,
        counterexample: t`Le tore plat $\mathbb R^n/\mathbb Z^n$ avec sa structure spin périodique : les spineurs constants vérifient $D\psi=0$.`,
      },
    ],
  },
  solution: t`On intègre $\langle D^2\psi,\psi\rangle$ avec la formule de Lichnerowicz : comme $M$ n'a pas de bord, $0=\int|D\psi|^2=\int|\nabla\psi|^2+\frac14\int R|\psi|^2$. Les deux termes sont positifs, donc nuls : $\nabla\psi=0$ et $R|\psi|^2=0$. La première égalité donne $d|\psi|^2=0$, donc $|\psi|$ est constante. En $p$, $R(p)>0$ impose $\psi(p)=0$. Donc $\psi=0$.`,
  steps: ['Intégrer la formule de Lichnerowicz.', 'Annuler séparément les deux termes positifs.', 'Montrer que |ψ| est constante.', 'Utiliser le point où R > 0.'],
  commonErrors: [
    { id: 'e-reciproque', description: 'Énoncer la réciproque.', concept: 'hypotheses-theoreme' },
    { id: 'e-connexe', description: 'Oublier la connexité.', concept: 'justification-absente' },
  ],
  hints: [t`Intègre $\langle D^2\psi,\psi\rangle$ sur $M$.`, 'Deux termes positifs de somme nulle sont nuls.', t`Un spineur parallèle a une norme constante : regarde ce qui se passe en $p$.`],
  rubric: rubric({
    hypotheses: 'Compacité, absence de bord et connexité sont utilisées.',
    methode: 'Formule intégrée, puis séparation des termes.',
    validite: 'La positivité des deux termes est justifiée.',
    justifications: 'La constance de la norme est démontrée.',
    conclusion: 'Le noyau est réduit à zéro.',
  }),
  variant: {
    statement: t`Montrer que si $R=0$ partout sur $M$ compacte sans bord, les spineurs harmoniques sont exactement les spineurs parallèles.`,
    solution: t`Si $D\psi=0$, la formule donne $\int|\nabla\psi|^2=0$, donc $\nabla\psi=0$. Réciproquement, $\nabla\psi=0$ entraîne $D\psi=\sum e_i\cdot\nabla_{e_i}\psi=0$.`,
  },
  verification: COMPLEMENT,
};

const difficile: Exercise = {
  id: 'lichnerowicz.difficile',
  theoremId: 'lichnerowicz',
  level: 'difficile',
  title: 'Démontrer D² = ∇*∇ + R/4',
  statement: t`Sur une variété spinorielle, la courbure des spineurs est $R^S(X,Y)\psi=\frac14\sum_{k,l}\langle R(X,Y)e_k,e_l\rangle\,e_k\cdot e_l\cdot\psi$. Montrer que $D^2=\nabla^*\nabla+\frac R4$, où $R$ est la courbure scalaire.`,
  source: complement('Démonstration classique'),
  prerequisites: [],
  concepts: ['calcul-exact', 'spin-clifford-signe', 'justification-absente'],
  proof: {
    purpose: 'demonstration',
    goal: 'fin',
    nodes: [
      { id: 'h-rep', kind: 'hypothese', text: t`Au point $p$, $(e_i)$ est un repère orthonormé avec $\nabla e_i=0$ en $p$ ; $\nabla_i=\nabla_{e_i}$.` },
      { id: 'h-RS', kind: 'hypothese', text: t`$R^S(e_i,e_j)\psi=\frac14\sum_{k,l}R_{ijkl}\,e_k\cdot e_l\cdot\psi$, avec $R_{ijkl}=\langle R(e_i,e_j)e_k,e_l\rangle$.` },
      { id: 'carre', kind: 'egalite', text: t`En $p$ : $D^2\psi=\sum_{i,j}e_i\cdot e_j\cdot\nabla_i\nabla_j\psi=-\sum_i\nabla_i\nabla_i\psi+\frac12\sum_{i\ne j}e_i\cdot e_j\cdot R^S(e_i,e_j)\psi$.` },
      { id: 'laplacien', kind: 'egalite', text: t`En $p$ : $-\sum_i\nabla_i\nabla_i\psi=\nabla^*\nabla\psi$.` },
      { id: 'quatre', kind: 'egalite', text: t`Le terme de courbure vaut $\frac18\sum_{i,j,k,l}R_{ijkl}\,e_i\cdot e_j\cdot e_k\cdot e_l\cdot\psi$.` },
      { id: 'bianchi', kind: 'egalite', text: t`Les termes où $i,j,k$ sont distincts se compensent.` },
      { id: 'ricci', kind: 'egalite', text: t`Il reste $k=i$ ou $k=j$ : $-\frac14\sum_{i,l}\operatorname{Ric}_{il}\,e_i\cdot e_l\cdot\psi$.` },
      { id: 'scal', kind: 'egalite', text: t`$\sum_{i,l}\operatorname{Ric}_{il}\,e_i\cdot e_l=-\sum_i\operatorname{Ric}_{ii}=-R$.` },
      { id: 'fin', kind: 'conclusion', text: t`$D^2\psi=\nabla^*\nabla\psi+\frac R4\psi$.` },
      { id: 'x-commute', kind: 'egalite', distractor: true, after: ['carre'], text: t`$\nabla_i\nabla_j\psi=\nabla_j\nabla_i\psi$, donc le terme de courbure est nul.` },
      { id: 'x-signe', kind: 'egalite', distractor: true, after: ['ricci'], text: t`$\sum_{i,l}\operatorname{Ric}_{il}\,e_i\cdot e_l=+R$.` },
    ],
    justifications: [
      { id: 'j-carre', label: t`Séparer $i=j$, où $e_i\cdot e_i=-1$, et $i\neq j$, où $e_i\cdot e_j=-e_j\cdot e_i$.`, theorem: 'clifford' },
      { id: 'j-lap', label: t`Définition de $\nabla^*\nabla$ dans un repère parallèle au point $p$.` },
      { id: 'j-RS', label: t`Remplacer $R^S$ par son expression.` },
      { id: 'j-bianchi', label: t`Pour $i,j,k$ distincts, $e_i\cdot e_j\cdot e_k$ est invariant par permutation circulaire ; la somme circulaire de $R_{ijkl}$ est nulle (première identité de Bianchi).`, theorem: 'levi-civita' },
      { id: 'j-ricci', label: t`$e_i\cdot e_j\cdot e_i=e_j$ et $e_j\cdot e_j=-1$ ; $\sum_jR_{ijjl}=\operatorname{Ric}_{il}$.` },
      { id: 'j-scal', label: t`$\operatorname{Ric}$ est symétrique et $e_i\cdot e_l+e_l\cdot e_i=-2\delta_{il}$.` },
      { id: 'j-syn', label: t`Assembler : $-\frac14\times(-R)=\frac R4$.` },
      { id: 'j-thm', label: 'Formule de Lichnerowicz.', theorem: 'lichnerowicz' },
    ],
    rules: [
      { from: ['h-rep'], to: 'carre', by: 'j-carre' },
      { from: ['h-rep'], to: 'laplacien', by: 'j-lap' },
      { from: ['carre', 'h-RS'], to: 'quatre', by: 'j-RS' },
      { from: ['quatre'], to: 'bianchi', by: 'j-bianchi' },
      { from: ['quatre', 'bianchi'], to: 'ricci', by: 'j-ricci' },
      { from: ['ricci'], to: 'scal', by: 'j-scal' },
      { from: ['carre', 'laplacien', 'ricci', 'scal'], to: 'fin', by: 'j-syn' },
    ],
    traps: [
      {
        conclusion: 'x-commute',
        verdict: 'incorrect',
        concept: 'spin-connexion',
        message: 'Les dérivées covariantes ne commutent pas : leur défaut de commutation est justement la courbure.',
      },
      {
        conclusion: 'x-signe',
        verdict: 'incorrect',
        concept: 'spin-clifford-signe',
        message: t`$e_i\cdot e_i=-1$ : la somme vaut $-R$. C'est ce signe qui rend le terme final positif quand $R>0$.`,
      },
      { conclusion: 'fin', by: 'j-thm', verdict: 'incorrect', concept: 'circularite', message: 'C’est la formule à démontrer.' },
    ],
    removable: [],
  },
  solution: t`On se place en $p$ avec $\nabla e_i=0$. Alors $D^2\psi=\sum_{i,j}e_i\cdot e_j\cdot\nabla_i\nabla_j\psi$. Les termes $i=j$ donnent $-\sum\nabla_i\nabla_i\psi=\nabla^*\nabla\psi$. Pour $i\neq j$, on regroupe $(i,j)$ et $(j,i)$ : $\frac12\sum e_i\cdot e_j\cdot R^S(e_i,e_j)\psi=\frac18\sum R_{ijkl}\,e_i\cdot e_j\cdot e_k\cdot e_l\cdot\psi$.

Si $i,j,k$ sont distincts, $e_i\cdot e_j\cdot e_k$ ne change pas par permutation circulaire, et $R_{ijkl}+R_{jkil}+R_{kijl}=0$ : ces termes disparaissent. Pour $k=i$, $e_i\cdot e_j\cdot e_i=e_j$ et $\sum_iR_{ijil}=-\operatorname{Ric}_{jl}$. Pour $k=j$, $e_i\cdot e_j\cdot e_j=-e_i$ et $\sum_jR_{ijjl}=\operatorname{Ric}_{il}$. Le total est $-\frac14\sum\operatorname{Ric}_{il}e_i\cdot e_l$, et la symétrie de $\operatorname{Ric}$ donne $\sum\operatorname{Ric}_{il}e_i\cdot e_l=-R$. Il reste $\frac R4$.`,
  steps: ['Choisir un repère parallèle au point p.', 'Séparer i = j et i ≠ j.', 'Remplacer la courbure des spineurs.', 'Utiliser Bianchi, puis reconnaître Ricci et la courbure scalaire.'],
  commonErrors: [
    { id: 'e-commute', description: 'Faire commuter les dérivées covariantes.', concept: 'spin-connexion' },
    { id: 'e-bianchi', description: 'Oublier les termes où trois indices sont distincts.', concept: 'justification-absente' },
  ],
  hints: [t`Développe $D(D\psi)$ au point $p$, où les $e_i$ sont parallèles.`, t`Pour $i\ne j$, regroupe les termes $(i,j)$ et $(j,i)$ : la courbure apparaît.`, 'Sépare trois cas : i, j, k distincts ; k = i ; k = j.'],
  rubric: rubric({
    hypotheses: 'Le repère est parallèle au point considéré.',
    methode: 'Séparation des termes diagonaux et croisés.',
    validite: 'Les signes de Clifford sont exacts.',
    justifications: 'La première identité de Bianchi est citée.',
    conclusion: 'Le coefficient 1/4 est obtenu.',
  }),
  variant: {
    statement: t`Montrer que sur une variété compacte sans bord $\int_M\langle\nabla^*\nabla\psi,\psi\rangle=\int_M|\nabla\psi|^2$.`,
    solution: t`Soit $X$ le champ défini par $\langle X,Y\rangle=\operatorname{Re}\langle\nabla_Y\psi,\psi\rangle$. Alors $\operatorname{div}X=-\operatorname{Re}\langle\nabla^*\nabla\psi,\psi\rangle+|\nabla\psi|^2$, et $\int_M\operatorname{div}X=0$ par Stokes. La partie imaginaire se traite de la même façon.`,
  },
  verification: COMPLEMENT,
};

const mod: TheoremModule = {
  theorem: {
    id: 'lichnerowicz',
    spaces: [t`$(M,g)$ variété riemannienne munie d'une structure spin ; $\psi$ spineur ; $D=\sum_ie_i\cdot\nabla_{e_i}$ l'opérateur de Dirac.`],
    hypotheses: [
      { id: 'spin', text: t`$M$ est une variété spinorielle, et $\nabla$ est la connexion induite par celle de Levi-Civita.`, whenRemoved: 'Avec un autre fibré, un terme de courbure supplémentaire apparaît.' },
      { id: 'compacte', text: t`Pour la formule intégrée : $M$ est compacte sans bord.`, whenRemoved: 'S’il y a un bord, des termes de bord s’ajoutent : c’est la formule de Reilly.' },
    ],
    statement: t`$D^2=\nabla^*\nabla+\frac R4$, où $R$ est la courbure scalaire. Si $M$ est compacte sans bord, $\displaystyle\int_M|D\psi|^2=\int_M|\nabla\psi|^2+\frac14\int_MR\,|\psi|^2$.`,
    conclusions: { autre: t`Si $R\ge0$ et $R>0$ en un point, il n'y a pas de spineur harmonique non nul.` },
    sourceProof: 'complete',
    proofOutline: ['Développer D² dans un repère parallèle au point.', 'Les termes croisés font apparaître la courbure des spineurs.', 'La première identité de Bianchi ne laisse que la courbure scalaire.'],
    warnings: ['Seule la courbure scalaire apparaît : ni Ricci, ni la courbure sectionnelle.', 'L’annulation du noyau n’a pas de réciproque.'],
    usefulFor: 'Transformer une hypothèse de signe sur la courbure en information sur les solutions de Dψ = 0.',
    verification: COMPLEMENT,
  },
  definitions: [],
  concepts: [],
  counterexamples: [
    {
      id: 'ce-lichnerowicz-racine',
      theoremId: 'lichnerowicz',
      title: 'Dirac n’est pas positif',
      claim: t`Comme $D^2=-\Delta$ dans $\mathbb R^2$, toutes les valeurs propres de $D$ sont positives.`,
      correctStatement: t`$D^2$ est positif ; $D$ a des valeurs propres des deux signes.`,
      task: t`Pour $\psi=(e^{2ix},e^{2ix})$, avec $e_1=i\sigma_1$ et $e_2=i\sigma_2$, trouver $\lambda$ tel que $D\psi=\lambda\psi$.`,
      check: { kind: 'rational', prompt: t`Valeur de $\lambda$`, expected: '-2' },
      explanation: t`$D\psi=i\sigma_1\partial_1\psi=i\cdot2i\,\sigma_1\psi=-2\psi$. Avec $(e^{2ix},-e^{2ix})$, on trouve $+2$.`,
      concept: 'spin-spectre-dirac',
      source: complement('Calcul direct'),
    },
  ],
  exercises: [facile, intermediaire, difficile],
};

export default mod;
