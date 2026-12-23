/**
 * Fiches de la galerie de formes : nom et liens vers les notions, résultats et scènes. Séparées
 * de la géométrie (`src/formes/galerie.ts`) : le dictionnaire les lit sans charger l'atelier.
 */
export interface FicheForme {
  id: string;
  nom: string;
  notions: string[];
  resultats: string[];
  scenes: string[];
}

export const FORME_FICHES: FicheForme[] = [
  { id: 'sphere', nom: 'Sphère', notions: ['variete', 'sous-variete', 'valeur-reguliere', 'geodesique', 'caracteristique-euler'], resultats: ['niveau-regulier', 'levi-civita'], scenes: ['cartes-sphere', 'geodesiques', 'peigner'] },
  { id: 'ellipsoide', nom: 'Ellipsoïde', notions: ['diffeomorphisme', 'courbure-sectionnelle', 'gauss-bonnet'], resultats: ['niveau-regulier'], scenes: ['gauss-bonnet'] },
  { id: 'tore', nom: 'Tore', notions: ['quotient', 'caracteristique-euler', 'gauss-bonnet'], resultats: ['niveau-regulier', 'orbite-stabilisateur'], scenes: ['gauss-bonnet', 'droite-tore', 'recollements'] },
  { id: 'deux-trous', nom: 'Surface à deux trous', notions: ['valeur-reguliere', 'caracteristique-euler', 'gauss-bonnet'], resultats: ['niveau-regulier'], scenes: ['niveaux', 'gauss-bonnet'] },
  { id: 'klein', nom: 'Bouteille de Klein', notions: ['action-groupe', 'orientation', 'immersion', 'plongement'], resultats: ['stokes'], scenes: ['recollements'] },
  { id: 'boy', nom: 'Plan projectif (Boy)', notions: ['espace-projectif', 'action-groupe', 'orientation', 'immersion'], resultats: ['revetement-su2'], scenes: ['recollements'] },
  { id: 'cylindre', nom: 'Cylindre', notions: ['variete-a-bord', 'courbure-moyenne', 'geodesique'], resultats: ['stokes', 'courbure-moyenne'], scenes: ['recollements', 'geodesiques'] },
  { id: 'moebius', nom: 'Ruban de Möbius', notions: ['orientation', 'variete-a-bord', 'fibre-vectoriel'], resultats: ['stokes'], scenes: ['recollements'] },
  { id: 'paraboloide', nom: 'Paraboloïde', notions: ['carte', 'courbure-sectionnelle', 'seconde-forme-fondamentale'], resultats: ['niveau-regulier'], scenes: ['courbure-moyenne'] },
  { id: 'selle', nom: 'Selle', notions: ['carte', 'courbure-sectionnelle', 'point-critique'], resultats: ['niveau-regulier'], scenes: ['geodesiques'] },
  { id: 'catenoide', nom: 'Caténoïde', notions: ['surface-minimale', 'courbure-moyenne', 'metrique-riemannienne'], resultats: ['courbure-moyenne'], scenes: ['plier'] },
  { id: 'helicoide', nom: 'Hélicoïde', notions: ['surface-minimale', 'plongement', 'courbure-moyenne'], resultats: ['courbure-moyenne'], scenes: ['plier'] },
  { id: 'enneper', nom: 'Surface d’Enneper', notions: ['surface-minimale', 'immersion', 'plongement'], resultats: ['courbure-moyenne'], scenes: ['plier'] },
  { id: 'pseudosphere', nom: 'Pseudosphère', notions: ['courbure-sectionnelle', 'geodesique', 'metrique-riemannienne'], resultats: ['levi-civita'], scenes: ['geodesiques'] },
  { id: 'cube', nom: 'Cube', notions: ['variete', 'homeomorphisme', 'diffeomorphisme', 'caracteristique-euler'], resultats: ['niveau-regulier'], scenes: ['loupe', 'gauss-bonnet'] },
  { id: 'cone', nom: 'Cône', notions: ['homeomorphisme', 'espace-tangent', 'sous-variete'], resultats: ['niveau-regulier'], scenes: ['loupe'] },
  { id: 'double-cone', nom: 'Double cône', notions: ['variete', 'voisinage', 'connexe', 'point-critique', 'valeur-reguliere'], resultats: ['niveau-regulier'], scenes: ['niveaux'] },
  { id: 'deux-plans', nom: 'Deux plans qui se croisent', notions: ['voisinage', 'sous-variete', 'point-critique'], resultats: ['niveau-regulier'], scenes: ['niveaux'] },
  { id: 'antenne', nom: 'Sphère et son fil', notions: ['voisinage', 'variete'], resultats: [], scenes: ['loupe'] },
  { id: 'parapluie', nom: 'Parapluie de Whitney', notions: ['immersion', 'point-critique', 'sous-variete'], resultats: ['niveau-regulier'], scenes: ['niveaux'] },
];

export const formesPourNotion = (id: string): FicheForme[] => FORME_FICHES.filter((f) => f.notions.includes(id));
export const formesPourResultat = (id: string): FicheForme[] => FORME_FICHES.filter((f) => f.resultats.includes(id));
export const formesPourScene = (id: string): FicheForme[] => FORME_FICHES.filter((f) => f.scenes.includes(id));
