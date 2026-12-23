/**
 * Registre des panneaux : quelle figure accompagne quelle preuve. Les figures (et Three.js pour
 * celles qui sont en relief) ne sont chargées qu'à l'ouverture d'une preuve concernée.
 */
import type { Panneau } from './types';

/** Fichier de `figures/` → preuves accompagnées (exercice, `exercice:variante`, `demonstration:résultat`). */
export const PANNEAUX: Record<string, readonly string[]> = {
  'projection-convexe': ['demonstration:projection'],
  riesz: ['demonstration:riesz'],
  'niveau-regulier': ['demonstration:niveau-regulier'],
  crochet: ['crochet-lie.difficile'],
  'champ-de-plans': ['frobenius.intermediaire'],
  rodrigues: ['rodrigues.difficile'],
  orbites: ['orbite-stabilisateur.intermediaire'],
  'groupe-matriciel': ['demonstration:algebre-lie-matricielle'],
  'levi-civita': ['levi-civita.difficile'],
  quaternions: ['revetement-su2.intermediaire'],
  stokes: ['stokes.difficile'],
  aire: ['courbure-moyenne.difficile'],
  'deux-miroirs': ['clifford.difficile'],
  'clifford-normes': ['clifford.intermediaire'],
  exponentielle: ['demonstration:exponentielle'],
  'espace-des-phases': ['demonstration:flot-hamiltonien'],
  noether: ['demonstration:noether'],
  'symetries-edo': ['demonstration:symetries-edo'],
  'crochet-so3': ['rodrigues.intermediaire'],
  'tcl-fourier': ['theoreme-central-limite.intermediaire'],
  'tcl-lindeberg': ['theoreme-central-limite.difficile'],
  arret: ['arret-martingales.intermediaire', 'arret-martingales.intermediaire:variante'],
  'doob-maximale': ['arret-martingales.difficile'],
  'variation-quadratique': ['variation-brownienne.intermediaire'],
  'variation-totale': ['variation-brownienne.difficile'],
  'isometrie-escalier': ['isometrie-ito.intermediaire'],
  'isometrie-prolongement': ['isometrie-ito.difficile'],
  'ito-taylor': ['formule-ito.intermediaire'],
  girsanov: ['girsanov.intermediaire', 'girsanov.difficile'],
  'feynman-kac': ['feynman-kac.intermediaire'],
  monotone: ['minty.intermediaire', 'minty.intermediaire:variante'],
  'browder-minty': ['browder-minty.difficile'],
  stampacchia: ['stampacchia.intermediaire'],
  'point-fixe': ['lax-milgram.difficile:variante'],
  'lax-milgram': ['lax-milgram.difficile'],
  'hahn-banach': ['demonstration:hahn-banach'],
  gronwall: ['gronwall.intermediaire'],
  poincare: ['poincare.facile', 'poincare.facile:variante'],
  'poincare-wirtinger': ['poincare-wirtinger.intermediaire'],
  trace: ['trace.intermediaire'],
  rellich: ['rellich.intermediaire'],
  'extraction-reflexive': ['demonstration:extraction-reflexive'],
  'aubin-lions': ['demonstration:aubin-lions'],
  'regularite-elliptique': ['regularite-elliptique.intermediaire'],
  distributions: ['demonstration:distributions'],
  friedrichs: ['friedrichs.intermediaire'],
  'lions-magenes': ['demonstration:lions-magenes'],
  'graphe-ferme': ['graphe-ferme.intermediaire'],
  'graphe-symetrique': ['graphe-ferme.intermediaire:variante'],
  'banach-steinhaus': ['banach-steinhaus.difficile:variante'],
  'application-ouverte': ['application-ouverte.difficile:variante'],
  'banach-alaoglu': ['banach-alaoglu.intermediaire:variante'],
  'spectral-general': ['demonstration:spectral-general'],
  adjoint: ['demonstration:adjoint'],
  fredholm: ['fredholm.intermediaire'],
  'multiplicite-finie': ['spectral-compact.intermediaire'],
  'valeurs-propres': ['spectral-compact.intermediaire:variante'],
  'lumer-phillips': ['lumer-phillips.intermediaire'],
  'resolvante-prolongee': ['lumer-phillips.intermediaire:variante'],
  'hille-yosida': ['hille-yosida.difficile'],
  'yosida-diagonal': ['hille-yosida.difficile:variante'],
  'formes-fermees': ['formes-fermees.intermediaire'],
  galerkin: ['galerkin.intermediaire'],
  'galerkin-non-lineaire': ['galerkin.difficile'],
  'fourier-derivee': ['plancherel.facile'],
  'fourier-coin': ['plancherel.facile:variante'],
  'gagliardo-glissement': ['gagliardo.intermediaire'],
  'gagliardo-constante': ['gagliardo.difficile'],
  'interpolation-sobolev': ['dualite-interpolation.intermediaire'],
  'interpolation-homogene': ['dualite-interpolation.intermediaire:variante'],
  'injection-continue': ['injections-fractionnaires.intermediaire'],
  'injection-holder': ['injections-fractionnaires.intermediaire:variante'],
  'variance-totale': ['esperance-conditionnelle.intermediaire'],
  tour: ['esperance-conditionnelle.difficile'],
  'loi-faible': ['grands-nombres.intermediaire'],
  'loi-forte': ['grands-nombres.difficile'],
  'gauss-signe': ['vecteurs-gaussiens.intermediaire'],
  'gauss-tranche': ['vecteurs-gaussiens.difficile'],
  'bande-fermee': ['dirac-cercle.difficile'],
  'spineur-transporte': ['lichnerowicz.difficile'],
  'rideau-chiral': ['conditions-bord.intermediaire'],
  'moitie-au-bord': ['conditions-bord.difficile'],
  'reilly-disque': ['reilly-spinorielle.difficile'],
  'remplir-bord': ['borne-bord.difficile'],
  'cone-dominant': ['donnees-initiales.intermediaire'],
  'chemin-mu-j': ['donnees-initiales.difficile'],
  'champ-paye': ['raulot.difficile'],
};

const PAR_CLE = new Map(Object.entries(PANNEAUX).flatMap(([fichier, cles]) => cles.map((c) => [c, fichier] as const)));

const chargeurs = import.meta.glob<{ default: Panneau }>('./figures/*.tsx');

export const fichierDuPanneau = (cle: string | undefined): string | undefined => (cle ? PAR_CLE.get(cle) : undefined);
export const chargerPanneau = (fichier: string): Promise<{ default: Panneau }> => chargeurs[`./figures/${fichier}.tsx`]?.() ?? Promise.reject(new Error(`Figure absente : ${fichier}`));
export const FICHIERS_DESSINES: string[] = Object.keys(chargeurs).map((k) => /figures\/(.+)\.tsx$/.exec(k)![1]!);

/** Preuves illustrées d'un résultat. */
export const clesDuResultat = (theoremId: string): string[] => [...PAR_CLE.keys()].filter((c) => c === `demonstration:${theoremId}` || c.startsWith(`${theoremId}.`));

const NIVEAUX = ['facile', 'intermediaire', 'difficile'];
const niveau = (cle: string): number => NIVEAUX.indexOf(/\.(\w+)/.exec(cle)?.[1] ?? 'intermediaire');
/**
 * Preuve dont la figure peut accompagner une preuve qui n'a pas la sienne : l'exercice dont celle-ci est
 * la variante, sinon la preuve illustrée du même résultat la plus proche par sa difficulté.
 */
export function cleVoisine(cle: string | undefined): string | undefined {
  if (!cle || PAR_CLE.has(cle)) return undefined;
  const base = cle.replace(':variante', '');
  if (PAR_CLE.has(base)) return base;
  const ecart = (c: string) => Math.abs(niveau(c) - niveau(base)) + (c.endsWith(':variante') ? NIVEAUX.length : 0);
  return clesDuResultat(base.split('.')[0]!).sort((a, b) => ecart(a) - ecart(b))[0];
}
