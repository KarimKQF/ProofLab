/** Cours des résultats, planches, leçons, laboratoires et scènes guidées (le principal d'abord). */

export const COURS_DES_RESULTATS: Record<string, string> = {
  projection: 'hilbert variations',
  riesz: 'hilbert analyse-fonctionnelle',
  'hahn-banach': 'analyse-fonctionnelle variations',
  stampacchia: 'variations hilbert edp',
  'banach-steinhaus': 'analyse-fonctionnelle',
  'application-ouverte': 'analyse-fonctionnelle',
  'graphe-ferme': 'analyse-fonctionnelle spectral',
  distributions: 'distributions',
  poincare: 'distributions edp',
  'poincare-wirtinger': 'distributions edp',
  'lax-milgram': 'edp hilbert variations',
  trace: 'distributions edp',
  rellich: 'distributions analyse-fonctionnelle',
  'regularite-elliptique': 'edp',
  plancherel: 'fourier hilbert',
  gagliardo: 'fourier distributions',
  'dualite-interpolation': 'fourier distributions',
  'injections-fractionnaires': 'fourier distributions',
  'banach-alaoglu': 'analyse-fonctionnelle topologie',
  'extraction-reflexive': 'analyse-fonctionnelle',
  'aubin-lions': 'edp analyse-fonctionnelle',
  'lions-magenes': 'edp analyse-fonctionnelle',
  gronwall: 'edo edp',
  adjoint: 'spectral hilbert',
  fredholm: 'spectral algebre-lineaire',
  'spectral-compact': 'spectral hilbert algebre-lineaire',
  'spectral-general': 'spectral mesure',
  'hille-yosida': 'spectral edp',
  'lumer-phillips': 'spectral edp',
  'formes-fermees': 'spectral hilbert',
  friedrichs: 'spectral',
  'browder-minty': 'variations edp',
  minty: 'variations edp',
  galerkin: 'edp numerique',
  'niveau-regulier': 'varietes calcul-differentiel',
  'crochet-lie': 'varietes lie edo',
  frobenius: 'varietes',
  'orbite-stabilisateur': 'groupes',
  'algebre-lie-matricielle': 'lie algebre-lineaire',
  exponentielle: 'lie edo algebre-lineaire',
  rodrigues: 'lie algebre-lineaire',
  'revetement-su2': 'lie spin topologie',
  'symetries-edo': 'edo lie',
  noether: 'variations lie',
  'flot-hamiltonien': 'symplectique edo numerique',
  stokes: 'formes varietes mesure',
  'levi-civita': 'riemann',
  'courbure-moyenne': 'riemann variations',
  clifford: 'spin algebre-lineaire lie',
  'dirac-cercle': 'spin spectral fourier',
  lichnerowicz: 'spin riemann',
  'conditions-bord': 'spin edp spectral',
  'reilly-spinorielle': 'spin riemann',
  'borne-bord': 'spin spectral riemann',
  'donnees-initiales': 'spin algebre-lineaire',
  raulot: 'spin riemann spectral',
  'esperance-conditionnelle': 'probabilites hilbert mesure',
  'grands-nombres': 'probabilites mesure statistique',
  'vecteurs-gaussiens': 'probabilites statistique algebre-lineaire',
  'theoreme-central-limite': 'probabilites fourier statistique',
  'arret-martingales': 'processus probabilites',
  'variation-brownienne': 'processus probabilites',
  'isometrie-ito': 'processus hilbert',
  'formule-ito': 'processus calcul-differentiel',
  girsanov: 'processus probabilites mesure',
  'feynman-kac': 'processus edp probabilites',
};

/** Les 90 planches de l'atlas de géométrie de Lie, dans l'ordre (indice 0 = planche 1). */
export const COURS_DES_PLANCHES: string[] = [
  'varietes topologie', // 1 tore
  'varietes', // 2 cartes et atlas
  'calcul-differentiel varietes', // 3 différentielle
  'varietes', // 4 espaces tangents
  'varietes fibres', // 5 fibré tangent
  'calcul-differentiel riemann varietes', // 6 covecteur, gradient
  'edo varietes', // 7 flots
  'varietes lie', // 8 crochet
  'varietes', // 9 immersion, plongement
  'calcul-differentiel varietes', // 10 fonction implicite
  'algebre-lineaire varietes', // 11 tenseurs
  'varietes', // 12 Frobenius
  'formes', // 13 produit extérieur
  'formes varietes', // 14 orientation, bord
  'varietes mesure', // 15 partition de l'unité
  'formes', // 16 Stokes
  'riemann', // 17 métrique
  'riemann', // 18 connexion
  'riemann', // 19 holonomie
  'riemann', // 20 courbures
  'varietes variations', // 21 contraintes
  'varietes algebre-lineaire', // 22 projectifs, Grassmanniennes
  'varietes', // 23 carte des objets
  'groupes', // 24 actions
  'groupes', // 25 orbites
  'groupes lie', // 26 espaces homogènes
  'groupes statistique', // 27 invariance et équivariance
  'lie', // 28 groupes de Lie
  'lie algebre-lineaire', // 29 groupes matriciels
  'lie', // 30 algèbre de Lie
  'lie', // 31 champs invariants
  'lie edo', // 32 sous-groupes à un paramètre
  'lie', // 33 exponentielle
  'lie', // 34 SO(2)
  'lie algebre-lineaire', // 35 Rodrigues
  'lie spin topologie', // 36 revêtement double
  'lie groupes', // 37 SE(3)
  'lie representations', // 38 Ad
  'lie representations', // 39 ad
  'lie', // 40 BCH
  'representations', // 41 représentations
  'lie edo', // 42 générateur d'une symétrie
  'edo', // 43 symétries des EDO
  'edo', // 44 jets
  'edo', // 45 contact
  'edo', // 46 critère infinitésimal
  'edo', // 47 réduction d'ordre
  'edp', // 48 jets d'EDP
  'edp', // 49 advection
  'edp', // 50 autosimilarité
  'edp', // 51 autres symétries
  'edp', // 52 ondes
  'edp', // 53 Burgers
  'edp', // 54 solutions invariantes
  'edp edo', // 55 méthode de Lie
  'riemann edp', // 56 Laplace–Beltrami
  'formes riemann', // 57 Hodge
  'variations', // 58 Euler–Lagrange
  'variations edp', // 59 champs
  'variations lie', // 60 Noether
  'edp variations', // 61 symétries brisées
  'symplectique varietes', // 62 cotangent
  'symplectique edo', // 63 Poisson
  'symplectique groupes', // 64 moment
  'variations symplectique', // 65 Legendre
  'numerique symplectique', // 66 Verlet
  'statistique numerique', // 67 pénalité, projection
  'statistique groupes representations', // 68 architectures équivariantes
  'statistique symplectique', // 69 modèles hamiltoniens
  'statistique edp numerique', // 70 résidus
  'edp', // 71 Saint-Venant
  'statistique numerique', // 72 choix de structure
  'formes topologie', // 73 de Rham
  'formes topologie', // 74 Poincaré
  'formes hilbert', // 75 formes harmoniques
  'formes', // 76 Hodge et Betti
  'fibres', // 77 fibré principal
  'fibres lie', // 78 connexion principale
  'fibres lie spin', // 79 Hopf
  'fibres', // 80 Chern–Weil
  'riemann fibres topologie', // 81 Gauss–Bonnet
  'representations', // 82 Schur, Haar
  'representations fourier', // 83 Peter–Weyl
  'representations lie', // 84 racines et poids
  'symplectique', // 85 Marsden–Weinstein
  'symplectique lie', // 86 orbites coadjointes
  'symplectique edo', // 87 tores invariants
  'symplectique edo', // 88 action-angle
  'symplectique edo', // 89 pendule
  'riemann edp numerique', // 90 pont vers l'analyse
];

/** Planches d'opérateurs (et leçons du cours accompagné, repérées par leur planche). */
export const COURS_DES_PLANCHES_OPERATEURS: Record<string, string> = {
  'norme-operateur': 'analyse-fonctionnelle spectral',
  'domaine-adjoint': 'spectral',
  'spectre-resolvante': 'spectral',
  'compacite-fredholm': 'spectral analyse-fonctionnelle',
  'spectral-compact': 'spectral hilbert',
  'operateurs-integraux': 'spectral mesure',
  'modes-dirichlet': 'spectral edp',
  'spectral-general': 'spectral mesure',
  'calcul-fonctionnel': 'spectral',
  'formes-friedrichs': 'spectral hilbert',
  'semi-groupes': 'spectral edp',
  'spectral-generalise': 'spectral algebre-lineaire',
};

export const COURS_DES_LABOS: Record<string, string> = {
  projection: 'hilbert variations',
  'riesz-lax-milgram': 'hilbert edp',
  convergences: 'analyse-fonctionnelle mesure',
  compacite: 'analyse-fonctionnelle edp',
  galerkin: 'edp numerique',
  'sobolev-trace': 'distributions edp',
  'groupes-lie': 'lie groupes edo symplectique',
  demonstration: 'logique',
};
