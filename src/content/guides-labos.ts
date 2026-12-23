/**
 * Trois gestes pour commencer dans un laboratoire : quoi faire, puis ce qu'il faut remarquer.
 * Un laboratoire est un bac à sable, rien n'est validé automatiquement. Un nom entre
 * guillemets est celui du bouton ou de la vue, recopié tel quel (vérifié par les tests).
 * Clé : identifiant du laboratoire, ou « groupes-lie:scène ».
 */
export interface GesteDeLabo {
  /** La consigne : un seul geste (texte mixte). */
  faire: string;
  /** Ce qu'il faut remarquer, affiché sur demande. */
  voir: string;
}

export const GUIDES_LABOS: Record<string, GesteDeLabo[]> = {
  projection: [
    {
      faire: 'Coche « Exploration libre », en bas de la colonne de droite, puis déplace $x$ autour du demi-plan.',
      voir: 'Le segment qui joint $x$ à son projeté reste perpendiculaire au bord. Dès que $x$ entre dans $K$, les deux points se confondent.',
    },
    {
      faire: 'Dans « Retirer une hypothèse », choisis « Fermeture », puis place $x$ hors du disque.',
      voir: 'La distance s’approche de $\\|x\\|-2$ sans jamais l’atteindre, car le bord n’appartient pas au disque ouvert. Sans fermeture, aucun point n’est le plus proche.',
    },
    {
      faire: 'Choisis « Convexité », puis « Cercle », et place $x$ au centre.',
      voir: 'Tous les points du cercle sont à égale distance de $x$. Un point le plus proche existe encore, mais il n’est plus unique.',
    },
  ],
  'riesz-lax-milgram': [
    {
      faire: 'Coche « Exploration libre », puis fais glisser $G_{12}$ entre $-1$ et $1$.',
      voir: 'La boule unité s’incline et le vecteur de Riesz $w=G^{-1}c$ se déplace, alors que la forme $\\ell$ n’a pas changé : $w$ dépend du produit scalaire choisi.',
    },
    {
      faire: 'Ouvre la vue « Changement de base » et lance la lecture.',
      voir: 'À la fin, la boule unité est un disque et $w$ est perpendiculaire aux droites de niveau de $\\ell$. Dans de bonnes coordonnées, tout produit scalaire est le produit scalaire usuel.',
    },
    {
      faire: 'Choisis la configuration « Forme dégénérée ».',
      voir: '$a(x,x)$ s’annule en $x=(1,-1)$ : la coercivité est perdue, et l’équation $a(u,\\cdot)=\\ell$ n’a ici aucune solution.',
    },
  ],
  convergences: [
    {
      faire: 'Garde « Oscillation » et augmente l’indice $n$.',
      voir: 'Le graphe oscille de plus en plus, mais $\\|u_n\\|^2$ reste égal à $\\frac12$. Les intégrales contre les fonctions tests tendent vers $0$ : la convergence est faible, pas forte.',
    },
    {
      faire: 'Choisis « Concentration » et recommence.',
      voir: 'La bosse se resserre près de $0$ et grandit : $\\|u_n\\|^2=1$ pour tout $n$. La norme se concentre en un point, et la limite faible est encore $0$.',
    },
    {
      faire: 'Choisis « Perturbation », augmente $n$, puis réponds à la question du « Mode déduction ».',
      voir: 'L’oscillation est écrasée par le facteur $\\frac1n$ : $\\|u_n-1\\|^2=\\frac1{2n^2}$ tend vers $0$. Osciller n’empêche pas de converger ; c’est l’amplitude qui compte.',
    },
  ],
  compacite: [
    {
      faire: 'Garde « Oscillation en espace » et augmente l’indice $n$.',
      voir: 'Les rayures se resserrent et la norme dans $L^2$ ne bouge pas. Aucune borne ne tient dans $H^1_0$ : il manque l’ingrédient « espace ».',
    },
    {
      faire: 'Choisis « Oscillation en temps » et augmente $n$.',
      voir: 'Cette fois la borne en espace est vraie, mais la dérivée $\\partial_tu_n$ grandit comme $n$ : il manque l’ingrédient « temps ».',
    },
    {
      faire: 'Choisis « Oscillations croisées, facteur 1/n ».',
      voir: 'Le facteur $\\frac1n$ rend les deux bornes vraies. Aubin–Lions s’applique, et $\\|u_n\\|^2=\\frac{\\pi}{2n^2}$ tend vers $0$.',
    },
  ],
  galerkin: [
    {
      faire: 'Descends jusqu’à « Exploration », règle « Instant t » à $0$, puis augmente « Dimension n de Vₙ » depuis $1$.',
      voir: 'Chaque nouveau sinus corrige l’approximation : l’écart $\\|u_n-u\\|_H$ ne remonte jamais.',
    },
    {
      faire: 'Garde $n$ fixé et fais avancer l’instant $t$.',
      voir: 'Le mode $k$ est multiplié par $e^{-k^2\\pi^2t}$ : les oscillations les plus fines s’effacent en premier, et l’écart entre $u_n$ et $u$ devient minuscule.',
    },
    {
      faire: 'Choisis la donnée initiale « u₀ = 1 (dans L², hors de H¹₀) » et reviens à $t=0$.',
      voir: 'Les sinus s’annulent au bord, $u_0$ non : l’approximation oscille près de $0$ et de $1$ pour tout $n$. Pourtant $\\|u_n-u_0\\|_H$ tend vers $0$ : la convergence a lieu dans $L^2$, pas uniformément.',
    },
  ],
  'sobolev-trace': [
    {
      faire: 'Choisis $u(x,y)=xy$ et lis la trace sur les quatre côtés.',
      voir: 'La trace vaut $0$ sur $x=0$ et sur $y=0$, puis $y$ sur $x=1$ et $x$ sur $y=1$ : une seule fonction, définie sur tout le bord.',
    },
    {
      faire: 'Fais varier « Ajouter $t\\,u_0$ ».',
      voir: 'La surface gonfle au milieu et la trace ne bouge pas : $u_0$ appartient à $H^1_0(\\Omega)$, le noyau de la trace.',
    },
    {
      faire: 'Choisis le dernier exemple, celui du logarithme.',
      voir: 'La fonction tend vers l’infini au centre, et pourtant elle est dans $H^1(\\Omega)$ : en dimension $2$, $H^1$ n’est pas inclus dans $L^\\infty$.',
    },
  ],
  'groupes-lie:commutateur': [
    {
      faire: 'Fais varier « Temps t ».',
      voir: 'Suivre $X$, puis $Y$, puis $X$ et $Y$ à rebours ne ramène pas au départ : le défaut vaut ici exactement $t^2$, dans la direction $[X,Y]=\\partial_y$.',
    },
    {
      faire: 'Choisis « Rotations et homothéties ».',
      voir: 'Le chemin se referme pour toute durée : ces deux flots commutent, et leur crochet est nul.',
    },
    {
      faire: 'Choisis $y\\,\\partial_x$ et $x\\,\\partial_y$, ouvre la vue « Ordre du reste » et divise $t$ par deux.',
      voir: 'L’écart entre $C_t(p)$ et $p+t^2[X,Y]_p$ est divisé par $8$ environ : il est d’ordre $3$.',
    },
  ],
  'groupes-lie:exponentielle': [
    {
      faire: 'Garde « Rotation » et fais défiler $s$.',
      voir: 'Le cercle unité tourne sur lui-même et chaque point suit un cercle : $e^{sJ}$ est la rotation d’angle $s$.',
    },
    {
      faire: 'Choisis $\\operatorname{diag}(1,-1)$ et recommence.',
      voir: 'Le cercle s’étire d’un côté et se resserre de l’autre, mais son aire reste $\\pi$ : la trace de $A$ est nulle, donc $\\det e^{sA}=1$.',
    },
    {
      faire: 'Choisis « Spirale ».',
      voir: 'La trace vaut $-0{,}3$ et l’aire est multipliée par $e^{-0{,}3s}$. C’est la formule $\\det e^{sA}=e^{s\\operatorname{tr}A}$.',
    },
  ],
  'groupes-lie:rodrigues': [
    {
      faire: 'Règle l’angle à $0°$, puis avance jusqu’à $120°$ avec l’axe $(1,1,1)$.',
      voir: '$e_1$ arrive exactement sur $e_2$ : ce tiers de tour permute les trois axes de coordonnées.',
    },
    {
      faire: 'Avance jusqu’à $360°$.',
      voir: 'Retour à l’identité : la rotation ne dépend que de l’angle modulo un tour.',
    },
    {
      faire: 'Choisis « v = (1, 0, 1) » et l’axe $e_3$, puis tourne.',
      voir: 'La composante de $v$ le long de l’axe ne bouge jamais ; seule la partie orthogonale tourne. La formule de Rodrigues ne dit rien d’autre.',
    },
  ],
  'groupes-lie:revetement': [
    {
      faire: 'Prends un tour et clique « Aller au bout ».',
      voir: 'Dans $SO(3)$ le lacet est refermé, mais son relevé dans $S^3$ s’arrête en $-1$ : un tour complet ne se déforme pas en un lacet constant.',
    },
    {
      faire: 'Prends deux tours et clique « Aller au bout ».',
      voir: 'Le relevé revient en $1$ : le double tour, lui, se déforme en un lacet constant.',
    },
    {
      faire: 'Change d’axe et recommence.',
      voir: 'Même verdict : l’axe ne compte pas, seule compte la parité du nombre de tours.',
    },
  ],
  'groupes-lie:orbites': [
    {
      faire: 'Déplace $x$ sur la sphère avec ses deux angles.',
      voir: 'Le stabilisateur de $x$ est formé des rotations d’axe $x$, de dimension $1$. L’orbite est la sphère entière, de dimension $2$, et $3=2+1$.',
    },
    {
      faire: 'Choisis « GL(2) par conjugaison », puis « Égaliser λ₂ = λ₁ ».',
      voir: 'L’orbite passe de la dimension $2$ à un seul point : $\\lambda I$ commute avec toutes les matrices, et son stabilisateur est le groupe entier.',
    },
    {
      faire: 'Choisis « ℝ sur le tore » et une longue durée, puis compare les pentes $\\frac12$ et $\\sqrt2-1$.',
      voir: 'Pente rationnelle : la trajectoire se referme. Pente irrationnelle : elle passe aussi près qu’on veut de tout point du tore, sans jamais se refermer.',
    },
  ],
  'groupes-lie:symplectique': [
    {
      faire: 'Augmente « Nombre de pas N ».',
      voir: 'L’Euler explicite s’éloigne en spirale ; l’Euler symplectique reste près du cercle.',
    },
    {
      faire: 'Change « Pas h » et lis la vue « Aires et dérive ».',
      voir: 'Un pas d’Euler explicite multiplie les aires par $1+h^2$ ; un pas d’Euler symplectique les conserve exactement.',
    },
    {
      faire: 'Choisis le pendule, $H=\\frac12p^2-\\cos q$, avec un petit pas.',
      voir: 'Le schéma symplectique conserve toujours les aires. Il ne conserve pas $H$ exactement, mais il en reste proche sur la durée affichée.',
    },
  ],
};
