/**
 * Trois gestes pour commencer sur chaque planche de l'atlas des opérateurs. Mêmes règles que
 * les guides des laboratoires : un nom entre guillemets est celui du réglage, recopié tel
 * quel ; les valeurs annoncées sont recalculées par les tests.
 */
import type { GesteDeLabo } from './guides-labos';

export const GUIDES_OPERATEURS: Record<string, GesteDeLabo[]> = {
  'norme-operateur': [
    {
      faire: 'Fais faire un tour complet à « Direction θ ».',
      voir: '$u$ reste sur le cercle, $Au$ parcourt l’ellipse. Sa longueur varie entre $1$ et $2$, les deux coefficients de $A$.',
    },
    {
      faire: 'Cherche une direction où $Au$ est le plus long possible.',
      voir: 'À $0°$ ou à $180°$, sur l’axe du plus grand coefficient. Cette longueur maximale est la norme : $\\|A\\|=2$.',
    },
    {
      faire: 'Donne la même valeur à « Premier coefficient $a$ » et à « Second coefficient b ».',
      voir: 'L’ellipse devient un cercle : toutes les longueurs sont multipliées par le même nombre, et chaque direction atteint la norme.',
    },
  ],
  'domaine-adjoint': [
    {
      faire: 'Fais tourner « Direction de v ».',
      voir: 'La valeur affichée change, mais c’est toujours à la fois $\\langle Au,v\\rangle$, lue à gauche, et $\\langle u,A^*v\\rangle$, lue à droite.',
    },
    {
      faire: 'Règle « Coefficient s » à $0$.',
      voir: 'À droite, $A^*v$ devient exactement le $v$ de gauche : $A=A^*$. Dès que $s\\neq0$, les deux flèches se séparent.',
    },
    {
      faire: 'Remets $s=1$ et place « Direction de v » à $90°$.',
      voir: 'Ici $A^*v=v$, alors que $Av=(1,1)$ : l’adjoint n’est pas l’opérateur. Et ce ne sont que des matrices, sans question de domaine.',
    },
  ],
  'spectre-resolvante': [
    {
      faire: 'Descends « Partie imaginaire de z » jusqu’à $0$, sans toucher à la partie réelle.',
      voir: 'La distance au spectre tombe à $0$ et la norme de la résolvante explose. En $z=1$, $zI-A$ n’est plus inversible.',
    },
    {
      faire: 'Garde la partie imaginaire nulle et règle « Partie réelle de z » à $2$.',
      voir: 'Entre deux valeurs propres, la résolvante existe de nouveau. Sa norme vaut $1$, l’inverse de la distance à $1$ et à $3$.',
    },
    {
      faire: 'Règle « Partie imaginaire de z » à $1{,}5$, puis promène la partie réelle.',
      voir: 'La norme ne dépasse jamais $\\frac1{1{,}5}\\approx0{,}67$. Pour un opérateur auto-adjoint, $\\|(zI-A)^{-1}\\|\\le\\frac1{|\\operatorname{Im}z|}$.',
    },
  ],
  'compacite-fredholm': [
    {
      faire: 'Augmente « Rang de troncature N ».',
      voir: 'L’erreur exacte est la hauteur de la première barre orange, $\\frac1{N+1}$. Elle tend vers $0$ : $K$ est limite, en norme, d’opérateurs de rang fini.',
    },
    {
      faire: 'Coche « Comparer avec l’identité » et recommence.',
      voir: 'L’erreur reste égale à $1$ : chaque direction omise garde toute sa taille. En dimension infinie, l’identité n’est pas compacte.',
    },
    {
      faire: 'Décoche la case et règle $N=9$.',
      voir: 'L’erreur vaut $\\frac1{10}$. Cette valeur compte toutes les directions, même celles qui ne sont pas dessinées : c’est la formule qui prouve, pas le dessin.',
    },
  ],
  'spectral-compact': [
    {
      faire: 'Tourne « Direction du vecteur θ » jusqu’à aligner $u$ et $Au$.',
      voir: 'Cela n’arrive que sur les deux axes orange, les directions propres : $Au=u$ sur l’un, $Au=3u$ sur l’autre.',
    },
    {
      faire: 'Fais faire un tour complet à $u$ en surveillant le quotient de Rayleigh.',
      voir: 'Il reste entre $1$ et $3$ et n’atteint ces bornes que sur les axes propres. Les valeurs propres extrêmes sont un minimum et un maximum.',
    },
    {
      faire: 'Change « Rotation de la base propre φ ».',
      voir: 'Les axes tournent, les valeurs propres restent $1$ et $3$ : le spectre ne dépend pas du repère.',
    },
  ],
  'operateurs-integraux': [
    {
      faire: 'Passe de « u(x) = 1 » à « u(x) = x ».',
      voir: 'L’image, en bleu, est toujours une droite qui passe par l’origine : $K_au$ est proportionnelle à $x$. L’opérateur est de rang un.',
    },
    {
      faire: 'Choisis « u(x) = 1 − 3x/2 ».',
      voir: 'Son image est nulle, alors que la fonction ne l’est pas : elle est orthogonale à $x$ dans $L^2(0,1)$.',
    },
    {
      faire: 'Reviens à « u(x) = x » et fais varier « Coefficient du noyau $a$ ».',
      voir: 'L’image est $\\frac a3\\,x$ : $x$ est une fonction propre, de valeur propre $\\frac a3$. Pour $a<0$, l’opérateur reste auto-adjoint, mais il n’est plus positif.',
    },
  ],
  'modes-dirichlet': [
    {
      faire: 'Augmente « Nombre de modes conservés N » de $1$ à $3$.',
      voir: 'La courbe orange rejoint la bleue. Avec trois modes elle est exacte, parce que $f$ n’en contient que trois.',
    },
    {
      faire: 'Fais varier « Coefficient du deuxième mode $a$ ».',
      voir: 'La courbe grise $f$ bouge beaucoup, la solution bien moins : le coefficient du mode $n$ est divisé par $n^2$, ici par $4$. Résoudre l’équation lisse.',
    },
    {
      faire: 'Règle « Coefficient du troisième mode b » à $0$ et $N=2$.',
      voir: 'L’erreur est nulle : aucun mode ne manque. Pour un $f$ quelconque il en faudrait une infinité, et c’est Parseval qui borne le reste.',
    },
  ],
  'spectral-general': [
    {
      faire: 'Diminue « Demi-largeur ε ».',
      voir: 'La fonction se concentre près de $c$ en gardant la norme $1$, et le résidu $\\|(M_x-c)u\\|$ tend vers $0$ : $c$ est presque une valeur propre.',
    },
    {
      faire: 'Promène « Valeur spectrale c » de $0$ à $1$.',
      voir: 'Le même argument marche pour chaque $c$ : tout l’intervalle $[0,1]$ est dans le spectre.',
    },
    {
      faire: 'Ramène « Demi-largeur ε » à sa plus petite valeur et regarde la hauteur de la fonction.',
      voir: 'Elle monte comme $\\frac1{\\sqrt{2\\varepsilon}}$ sans converger dans $L^2$ : aucune fonction de norme $1$ ne vit sur le seul point $c$. Le spectre est continu, sans vecteur propre.',
    },
  ],
  'calcul-fonctionnel': [
    {
      faire: 'Dans « Fonction f », choisis « Racine carrée : √λ ».',
      voir: 'La coordonnée de valeur propre $\\lambda$ est multipliée par $\\sqrt\\lambda$ : on lit $1$, $\\frac{\\sqrt2}2$ et $\\frac12$. Les directions propres n’ont pas changé.',
    },
    {
      faire: 'Choisis « Projecteur : indicatrice de [1,2] ».',
      voir: 'Les deux premières coordonnées sont gardées, la troisième disparaît : c’est la projection spectrale sur les valeurs propres de $[1,2]$.',
    },
    {
      faire: 'Reviens à « Carré : λ² » et lis la deuxième coordonnée.',
      voir: 'Elle vaut $2^2\\cdot\\frac12=2$, et non $(Au)_2^2=1$ : on applique $f$ aux valeurs propres, pas aux coordonnées.',
    },
  ],
  'formes-friedrichs': [
    {
      faire: 'Augmente « Nombre de termes N » jusqu’à $200$.',
      voir: 'La courbe orange monte sans fin, car $\\sum n^{-1/2}$ diverge. Les deux autres séries convergent : $u$ est dans le domaine de forme, pas dans celui de l’opérateur.',
    },
    {
      faire: 'Monte « Exposant p » au-delà de $1{,}5$.',
      voir: 'Les trois séries convergent et $u$ entre dans $D(A)$. Plus $u_n$ décroît vite, plus $A$ peut agir dessus.',
    },
    {
      faire: 'Descends « Exposant p » sous $1$.',
      voir: 'La série de la forme diverge à son tour. Ces seuils viennent du critère des séries $\\sum n^{-r}$ ; aucune somme partielle ne pourrait les prouver.',
    },
  ],
  'semi-groupes': [
    {
      faire: 'Mets « Paramètre t » à $0$, puis augmente-le.',
      voir: 'Toutes les barres bleues partent de $1$ et diminuent, d’autant plus vite que $n$ est grand : $T(t)$ multiplie le mode $n$ par $e^{-nt}$.',
    },
    {
      faire: 'Donne la même valeur à « Paramètre t » et à « Paramètre s ».',
      voir: 'Chaque barre verte est le carré de la bleue : la loi $T(t+s)=T(t)T(s)$ se lit mode par mode.',
    },
    {
      faire: 'Ramène « Paramètre t » tout près de $0$, sans l’atteindre.',
      voir: 'Les barres dessinées sont proches de $1$, et pourtant $\\|T(t)-I\\|=1$ : il existe toujours un mode très grand, hors du dessin, déjà presque éteint.',
    },
  ],
  'spectral-generalise': [
    {
      faire: 'Monte « Coefficient positif b » jusqu’à $4$.',
      voir: 'À gauche, la boule unité de $B$ s’aplatit ; à droite, le cercle ne change pas. La valeur propre $\\frac1b$ descend à $0{,}25$, l’autre reste $4$.',
    },
    {
      faire: 'Fais tourner « Direction sur le cercle transformé ».',
      voir: '$v$ suit le cercle et $u$ suit l’ellipse : $v=B^{1/2}u$ ramène la géométrie de $B$ à la géométrie usuelle.',
    },
    {
      faire: 'Règle « Coefficient positif b » à $0{,}25$.',
      voir: 'Les deux valeurs propres valent $4$. Une valeur double n’empêche pas de choisir deux vecteurs propres orthogonaux pour $B$.',
    },
  ],
};
