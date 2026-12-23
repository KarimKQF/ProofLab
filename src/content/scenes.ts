/**
 * Scènes guidées : une question, un seul geste à la fois, la formule colorée comme la figure,
 * puis le lien vers la preuve. Ce fichier ne contient que les fiches (titre, matières,
 * résultats liés) ; les figures vivent dans `src/scenes/`, chargées à la demande.
 */
export interface SceneInfo {
  id: string;
  title: string;
  /** La question posée au début (texte mixte). */
  question: string;
  /** Cours concernés, le principal d'abord. */
  cours: string;
  /** Résultats du jeu que la scène éclaire. */
  theorems: string[];
  /** Notions du dictionnaire à relire avant ou après. */
  notions: string[];
  /** Vignette (par défaut : l'identifiant de la scène ou du premier résultat). */
  vignette: string;
  /** Planches de l'atlas sur le même sujet. */
  plates?: number[];
  /** Vue 3D. */
  relief?: boolean;
}

export const SCENES: SceneInfo[] = [
  {
    id: 'ceinture',
    title: 'La ceinture : un tour, puis deux',
    question: 'Après un tour complet, est-ce que tout est revenu comme avant ?',
    cours: 'lie spin topologie',
    theorems: ['revetement-su2'],
    notions: ['so3', 'su2', 'revetement', 'lacet', 'simplement-connexe'],
    vignette: 'revetement-su2',
    plates: [36],
    relief: true,
  },
  {
    id: 'transport',
    title: 'Un vecteur qui revient tourné',
    question: 'On transporte un vecteur autour d’un triangle sans jamais le faire tourner. Revient-il à l’identique ?',
    cours: 'riemann',
    theorems: ['levi-civita'],
    notions: ['transport-parallele', 'connexion-levi-civita', 'courbure-riemann', 'geodesique'],
    vignette: 'transport-sphere',
    plates: [18, 19],
    relief: true,
  },
  {
    id: 'courbure-moyenne',
    title: 'Pousser une surface le long de sa normale',
    question: 'On décale une surface d’une petite distance vers l’extérieur. Son aire augmente-t-elle toujours ?',
    cours: 'riemann variations',
    theorems: ['courbure-moyenne'],
    notions: ['courbure-moyenne', 'seconde-forme-fondamentale', 'normale-unitaire', 'surface-minimale'],
    vignette: 'courbure-moyenne',
    plates: [20],
    relief: true,
  },
  {
    id: 'clifford',
    title: 'Deux miroirs font une rotation',
    question: 'On applique deux réflexions l’une après l’autre. Quelle transformation obtient-on ?',
    cours: 'spin algebre-lineaire groupes',
    theorems: ['clifford'],
    notions: ['algebre-clifford', 'matrices-pauli', 'groupe-spin'],
    vignette: 'clifford',
  },
  {
    id: 'cercle-dirac',
    title: 'Le cercle de Dirac',
    question: 'Quand un spineur fait le tour du cercle, dans quel état revient-il ?',
    cours: 'spin spectral',
    theorems: ['dirac-cercle'],
    notions: ['structure-spin', 'operateur-dirac', 'spineur', 'spectre'],
    vignette: 'dirac-cercle',
    plates: [5, 79],
  },
  {
    id: 'projecteurs-bord',
    title: 'Couper un spineur en deux au bord',
    question: 'Un problème de Dirac a-t-il assez de place pour fixer tout le spineur au bord ?',
    cours: 'spin algebre-lineaire',
    theorems: ['conditions-bord'],
    notions: ['condition-bord-chirale', 'projecteur', 'operateur-dirac-bord'],
    vignette: 'conditions-bord',
  },
  {
    id: 'balance-reilly',
    title: 'La balance de Reilly',
    question: 'Le bord sait-il ce qui se passe à l’intérieur ?',
    cours: 'spin riemann spectral',
    theorems: ['reilly-spinorielle', 'borne-bord'],
    notions: ['formule-reilly', 'courbure-moyenne', 'operateur-dirac-bord', 'spineur-harmonique'],
    vignette: 'reilly-spinorielle',
  },
  {
    id: 'cone-dec',
    title: 'Rester dans le cône',
    question: 'À quelle condition sur μ et J la matrice de courbure est-elle positive ?',
    cours: 'spin algebre-lineaire',
    theorems: ['donnees-initiales', 'raulot'],
    notions: ['donnees-initiales', 'condition-dominante', 'matrice-definie-positive'],
    vignette: 'donnees-initiales',
  },
  {
    id: 'moyenne-conditionnelle',
    title: 'Conditionner, c’est projeter',
    question: 'On connaît seulement la case où tombe $x$. Quelle est la meilleure prédiction de $f(x)$ ?',
    cours: 'probabilites hilbert mesure',
    theorems: ['esperance-conditionnelle', 'projection'],
    notions: ['esperance-conditionnelle', 'tribu', 'projecteur', 'orthogonalite'],
    vignette: 'esperance-conditionnelle',
  },
  {
    id: 'loi-des-sommes',
    title: 'Ajouter des dés',
    question: 'On additionne de plus en plus de dés. Quelle forme prend la loi de la somme ?',
    cours: 'probabilites fourier',
    theorems: ['grands-nombres'],
    notions: ['theoreme-central-limite', 'loi-grands-nombres', 'convergence-loi', 'variance'],
    vignette: 'theoreme-central-limite',
  },
  {
    id: 'coupe-gaussienne',
    title: 'Couper un nuage gaussien',
    question: 'On apprend la valeur de $x$. L’incertitude sur $y$ dépend-elle de la valeur apprise ?',
    cours: 'probabilites statistique algebre-lineaire',
    theorems: ['vecteurs-gaussiens'],
    notions: ['vecteur-gaussien', 'covariance', 'loi-conditionnelle', 'matrice-definie-positive'],
    vignette: 'vecteurs-gaussiens',
  },
  {
    id: 'loupe',
    title: 'Zoomer sur une surface',
    question: 'On zoome sans fin sur un point d’une surface. Finit-elle toujours par ressembler à un plan ?',
    cours: 'varietes calcul-differentiel',
    theorems: ['niveau-regulier'],
    notions: ['variete', 'sous-variete', 'espace-tangent', 'differentielle', 'lisse'],
    vignette: 'loupe',
    relief: true,
  },
  {
    id: 'niveaux',
    title: 'Un niveau qui se pince',
    question: 'On fait varier $c$ dans l’équation $x^2+y^2-z^2=c$. Obtient-on toujours une surface lisse ?',
    cours: 'varietes calcul-differentiel',
    theorems: ['niveau-regulier'],
    notions: ['valeur-reguliere', 'point-critique', 'submersion', 'sous-variete', 'espace-tangent'],
    vignette: 'niveaux',
    relief: true,
  },
  {
    id: 'cartes-sphere',
    title: 'Deux cartes pour une sphère',
    question: 'Peut-on dessiner toute la sphère sur une seule feuille plane, sans la déchirer ni oublier un point ?',
    cours: 'varietes topologie',
    theorems: ['niveau-regulier'],
    notions: ['carte', 'variete', 'diffeomorphisme', 'homeomorphisme', 'compact'],
    vignette: 'cartes-sphere',
    relief: true,
  },
  {
    id: 'recollements',
    title: 'Coller les bords d’une feuille',
    question: 'On colle les deux bouts d’une bande après un demi-tour. Combien de faces a l’objet obtenu ?',
    cours: 'varietes topologie formes',
    theorems: ['stokes'],
    notions: ['orientation', 'variete-a-bord', 'quotient', 'caracteristique-euler', 'normale-unitaire'],
    vignette: 'recollements',
    relief: true,
  },
  {
    id: 'geodesiques',
    title: 'Deux fourmis marchent tout droit',
    question: 'Deux fourmis partent côte à côte, dans des directions parallèles, et marchent tout droit. Restent-elles à la même distance ?',
    cours: 'riemann varietes',
    theorems: ['levi-civita'],
    notions: ['geodesique', 'courbure-sectionnelle', 'connexion-levi-civita', 'transport-parallele'],
    vignette: 'geodesiques',
    relief: true,
  },
  {
    id: 'gauss-bonnet',
    title: 'La somme de toutes les courbures',
    question: 'On cabosse une sphère comme on veut, sans la déchirer. Sa courbure totale change-t-elle ?',
    cours: 'riemann varietes topologie',
    theorems: ['levi-civita', 'courbure-moyenne'],
    notions: ['gauss-bonnet', 'courbure-sectionnelle', 'caracteristique-euler', 'seconde-forme-fondamentale'],
    vignette: 'gauss-bonnet',
    relief: true,
  },
  {
    id: 'plier',
    title: 'Plier sans étirer',
    question: 'On déforme un caténoïde en hélicoïde. Faut-il étirer la surface pour y arriver ?',
    cours: 'riemann varietes',
    theorems: ['levi-civita', 'courbure-moyenne'],
    notions: ['metrique-riemannienne', 'courbure-moyenne', 'surface-minimale', 'seconde-forme-fondamentale'],
    vignette: 'plier',
    relief: true,
  },
  {
    id: 'peigner',
    title: 'Peigner une sphère',
    question: 'On veut coucher un cheveu en chaque point d’une sphère, sans aucun épi. Est-ce possible ?',
    cours: 'varietes lie topologie',
    theorems: ['exponentielle', 'crochet-lie'],
    notions: ['champ-vecteurs', 'caracteristique-euler', 'fibre-tangent', 'champ-invariant-gauche', 'groupe-lie'],
    vignette: 'peigner',
    relief: true,
  },
  {
    id: 'droite-tore',
    title: 'Une droite qui remplit un tore',
    question: 'Une droite de pente $\\sqrt2$ s’enroule sur un tore. Repasse-t-elle par son point de départ ?',
    cours: 'lie groupes varietes',
    theorems: ['algebre-lie-matricielle', 'exponentielle'],
    notions: ['sous-groupe', 'sous-groupe-un-parametre', 'immersion', 'plongement', 'densite'],
    vignette: 'droite-tore',
    relief: true,
  },
  {
    id: 'hopf',
    title: 'Des cercles enlacés',
    question: 'À chaque point d’une sphère on associe un cercle. Pour deux points différents, comment sont placés les deux cercles ?',
    cours: 'lie fibres topologie',
    theorems: ['revetement-su2', 'orbite-stabilisateur'],
    notions: ['fibration-hopf', 'su2', 'orbite', 'stabilisateur', 'fibre-principal'],
    vignette: 'hopf',
    relief: true,
  },
  {
    id: 'brownien-loupe',
    title: 'Zoomer sur un mouvement brownien',
    question: 'On zoome sans fin sur une trajectoire brownienne. Que voit-on de tout près ?',
    cours: 'processus probabilites',
    theorems: ['variation-brownienne', 'formule-ito'],
    notions: ['mouvement-brownien', 'variation-quadratique', 'formule-ito'],
    vignette: 'brownien-loupe',
  },
  {
    id: 'poids-girsanov',
    title: 'Changer les poids, pas les chemins',
    question: 'Un mouvement brownien a une dérive vers le haut. Peut-on l’annuler sans toucher à une seule trajectoire ?',
    cours: 'processus probabilites',
    theorems: ['girsanov'],
    notions: ['changement-probabilite', 'mouvement-brownien', 'exponentielle-stochastique', 'martingale'],
    vignette: 'girsanov',
  },
];

export const SCENE_BY_ID = new Map(SCENES.map((s) => [s.id, s]));

/** Scènes qui éclairent un résultat. */
export const scenesForTheorem = (theoremId: string): SceneInfo[] => SCENES.filter((s) => s.theorems.includes(theoremId));
/** Scènes sur le sujet d'une planche de l'atlas. */
export const scenesForPlate = (n: number): SceneInfo[] => SCENES.filter((s) => s.plates?.includes(n));
/** Scènes qui montrent une notion. */
export const scenesForNotion = (id: string): SceneInfo[] => SCENES.filter((s) => s.notions.includes(id));
