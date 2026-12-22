/**
 * Consignes des planches en mode guidé : un geste à la fois. Beaucoup d'observations sont
 * déjà écrites « geste : constat » ; elles sont alors coupées en deux par `separer`. Les
 * autres reçoivent ici leur consigne (clé « planche.observation »).
 */
export const GESTES: Record<string, string> = {
  '1.cylindre': 'Règle « Recoller » à mi-chemin.',
  '1.tache-tore': 'Recolle jusqu’au bout, puis pousse la tache à travers un bord.',
  '2.transition': 'Choisis un point dans la moitié inférieure du cercle et compare les deux angles.',
  '3.courbe': 'Rapproche la sécante de la tangente en diminuant le pas $t$.',
  '4.cercle': 'Tourne $u$ jusqu’à ce qu’il soit tangent au cercle.',
  '6.euclide': 'Règle $a=1$ : la métrique ordinaire.',
  '6.g-orth': 'Change $a$ et surveille le produit $g(\\operatorname{grad}_gf,(1,-1))$.',
  '7.groupe': 'Donne une durée à $t$, puis une autre à $s$.',
  '7.tour': 'Règle $t=2\\pi$.',
  '8.ecart': 'Allonge la durée $t$ de chaque déplacement.',
  '8.derivee': 'Garde $t>0$ et déplace le point $p$ horizontalement.',
  '9.derivee-non-nulle': 'Fais glisser le point le long du huit.',
  '10.orthogonal': 'Déplace $p$ sur sa courbe de niveau.',
  '10.droite': 'Emmène $p$ plus loin sur le niveau et regarde la carte adaptée.',
  '11.non-sym': 'Choisis deux vecteurs $v$ et $w$ dans des directions différentes.',
  '12.monte': 'Prends $\\ker(dz-x\\,dy)$ et agrandis la boucle.',
  '12.ferme': 'Prends un champ de plans intégrable.',
  '12.feuille': 'Prends $\\ker(dz-y\\,dx-x\\,dy)$ et change de feuille.',
  '14.indirect': 'Renverse la tangente $t$.',
  '14.mobius': 'Prends le ruban de Möbius et fais un tour complet.',
  '14.cylindre': 'Prends le cylindre et fais le même tour.',
  '15.somme': 'Déplace une borne du recouvrement.',
  '15.integrale': 'Élargis le recouvrement.',
  '16.annulation': 'Découpe le domaine en au moins $3\\times3$ cellules.',
  '16.somme': 'Découpe encore plus finement.',
  '17.deux': 'Change le coefficient $a$ de la seconde métrique et compare les deux normes.',
  '18.equateur': 'Place le chemin sur l’équateur (90°) et avance.',
  '18.latitude': 'Quitte l’équateur et fais un tour complet.',
  '18.court': 'Éloigne les deux points en longitude, loin de l’équateur.',
  '19.quart': 'Règle $\\alpha=90°$ et fais tout le tour du triangle.',
  '20.negatif': 'Règle une courbure $K$ négative.',
  '20.conjugue': 'Règle une courbure $K$ positive et augmente $s$.',
  '20.plat': 'Règle $K=0$.',
  '21.cone': 'Trace trois génératrices au sommet du cône.',
  '23.chaine': 'Clique les cases « directions », puis « mesures ».',
  '23.evaluer': 'Change le coefficient $c$ du vecteur.',
  '24.compose': 'Tourne $h$ ou $g$ et compare avec le produit calculé d’un seul coup.',
  '24.ordre': 'Donne à $g$ et à $h$ deux angles bien différents de zéro.',
  '25.stab': 'Déplace le point fixé $q$.',
  '26.point': 'Change le lacet, puis le tangage.',
  '26.pole': 'Annule le tangage.',
  '27.eq': 'Prends l’application radiale et tourne $R$.',
  '27.non': 'Prends l’autre application et tourne $R$.',
  '28.discret': 'Augmente l’ordre $n$ du groupe discret.',
  '28.tour': 'Augmente $a$ et $b$ jusqu’à dépasser un tour.',
  '29.module': 'Tourne $z$ en changeant $\\theta$.',
  '30.sous-groupe': 'Change la longueur du vecteur $X$.',
  '30.ferme': 'Prends une pente rationnelle et une durée assez longue.',
  '30.dense': 'Prends une pente irrationnelle et une très longue durée.',
  '31.differe': 'Prends la translation et tourne $g$ d’un quart de tour.',
  '31.abelien': 'Garde la translation et règle $\\alpha=0$.',
  '31.rotation': 'Prends la rotation et avance dans le temps.',
  '33.quadratique': 'Prends un petit $\\theta$.',
  '33.grand': 'Prends un grand $\\theta$.',
  '34.negatif': 'Prends un $\\theta$ négatif.',
  '35.tangent': 'Déplace l’axe $\\omega$ et regarde la flèche violette.',
  '35.tour': 'Règle $\\theta=2\\pi$.',
  '36.moins-un': 'Fais exactement un tour : $\\theta=2\\pi$.',
  '36.un': 'Fais deux tours : $\\theta=4\\pi$.',
  '37.pas-nul': 'Annule le pas de l’hélice.',
  '37.tour': 'Règle l’angle parcouru sur un tour.',
  '38.meme': 'Change le temps $t$ et compare les deux points.',
  '38.identite': 'Annule la rotation $R$ : $\\rho=0$.',
  '39.cone': 'Avance dans le temps et suis la flèche $b(t)$.',
  '40.ordre': 'Augmente $\\varepsilon$ et compare les deux poses.',
  '40.correction': 'Prends un $\\varepsilon$ moyen, vers $0{,}5$.',
  '41.trivial': 'Choisis le poids $0$.',
  '41.negatif': 'Choisis un poids négatif.',
  '42.champ': 'Change $\\omega$, la taille du générateur.',
  '43.auto': 'Prends $u\'=u/2$ et translate la solution.',
  '43.non': 'Prends $u\'=xu$ et translate la solution.',
  '43.zero': 'Règle $\\varepsilon=0$.',
  '44.courbure': 'Donne deux dérivées secondes différentes et élargis la fenêtre.',
  '45.tangent': 'Déplace le point $x_0$ le long du graphe.',
  '45.retourne': 'Règle un étirement $b$ négatif.',
  '46.tangent': 'Prends $X_1$ ou $X_2$ et suis le flot.',
  '46.quitte': 'Prends $X_3$ et suis le flot.',
  '47.droite': 'Fais varier l’abscisse $x$.',
  '47.constante': 'Règle $C=0$.',
  '48.solution': 'Sur la surface solution, déplace le point.',
  '48.non': 'Passe à l’autre surface.',
  '48.pentes': 'Déplace le point $x_0$ et regarde les deux flèches.',
  '49.constante': 'Avance dans le temps en gardant l’œil sur le point.',
  '49.inverse': 'Règle une célérité $c$ négative.',
  '49.arret': 'Règle $c=0$.',
  '50.superpose': 'Change le temps $t$ et regarde le profil remis à l’échelle.',
  '50.tot': 'Reviens vers un temps court.',
  '51.solution': 'Change $\\varepsilon$ et surveille le résidu.',
  '51.identite': 'Règle $\\varepsilon=0$.',
  '52.debut': 'Reviens à $t=0$.',
  '53.large': 'Augmente $\\nu$.',
  '54.contenue': 'Choisis un autre point et augmente $\\varepsilon$.',
  '54.quitte': 'Augmente encore $\\varepsilon$ et regarde à droite.',
  '54.origine': 'Amène le point à l’origine.',
  '55.test': 'Va jusqu’à l’étape « test sur le niveau ».',
  '55.toutes': 'Parcours les six étapes jusqu’à la solution réduite.',
  '56.dilate': 'Prends la dilatation et avance dans le temps.',
  '56.conserve': 'Prends la rotation ou le cisaillement et avance dans le temps.',
  '56.mode': 'Choisis un mode $k$ d’au moins $3$.',
  '58.pente-nulle': 'Prends la droite et essaie plusieurs variations.',
  '58.pente': 'Prends la courbe non critique.',
  '58.extremites': 'Pousse $\\varepsilon$ loin de $0$.',
  '59.harmonique': 'Prends $u$ harmonique et change $\\varepsilon$.',
  '59.non': 'Prends $u=x^2+y^2$.',
  '59.bord': 'Pousse $\\varepsilon$ loin de $0$ et surveille le bord.',
  '60.radial': 'Règle $\\varepsilon=0$ et prends une longue durée.',
  '60.brise': 'Règle $\\varepsilon>0$.',
  '60.orthogonal': 'Reviens à $\\varepsilon=0$ et change l’instant affiché.',
  '61.conserve': 'Règle $\\gamma=0$.',
  '61.decroit': 'Augmente $\\gamma$.',
  '65.quadratique': 'Prends $L=\\tfrac12v^2$ et une grande pente $p$.',
  '65.autre': 'Prends $L=\\tfrac14v^4$.',
  '66.spirale': 'Augmente le nombre de pas et regarde Euler explicite.',
  '66.ferme': 'Dépasse 150 pas et regarde Euler symplectique.',
  '66.petit': 'Réduis le pas $h$ sous $0{,}05$.',
  '67.zero': 'Règle $\\lambda=0$.',
  '68.eq': 'Prends le modèle équivariant et tourne $g$.',
  '68.non': 'Prends l’autre modèle et tourne $g$.',
  '68.identite': 'Ramène $g$ à l’identité.',
  '69.spirale': 'Donne une petite valeur à l’erreur $\\varepsilon$.',
  '69.ferme': 'Change l’écart $\\delta$ du modèle hamiltonien.',
  '69.nul': 'Règle $\\varepsilon=0$.',
  '70.loin': 'Éloigne $\\theta$ de $\\pi^2$.',
  '71.plat': 'Prends le fond plat et translate la bosse.',
  '71.obstacle': 'Prends le fond avec obstacle et amène l’eau dessus.',
  '72.contrainte': 'Choisis le cas « contrainte d’état ».',
  '72.symetrie': 'Choisis le cas « symétrie des données ».',
  '72.loi': 'Choisis le cas « quantité conservée ».',
  '73.deux': 'Fais un second tour dans le même sens.',
  '74.meridien': 'Prends le cycle $(m,n)=(0,1)$.',
  '74.mixte': 'Prends $m$ et $n$ tous deux non nuls.',
  '75.mode2': 'Augmente $c$, le poids de $\\sin2\\theta$.',
  '75.constante': 'Change la constante $a$.',
  '76.harm': 'Change $C$ ou $D$, la partie harmonique.',
  '76.ortho': 'Change $B$ et compare la somme des trois carrés.',
  '77.recouvrement': 'Place $x$ dans le recouvrement et change l’amplitude.',
  '78.retour': 'Change le côté $a$ de la boucle.',
  '79.phase': 'Change la longitude d’un des deux points.',
  '80.trivial': 'Règle le degré $k=0$.',
  '80.deux': 'Règle $k=2$ et parcours tout l’équateur.',
  '80.signe': 'Règle un degré $k$ négatif.',
  '81.euler': 'Change le rayon $R$ et étire l’ellipsoïde.',
  '82.deux': 'Règle l’ordre $n=2$.',
  '87.ferme': 'Prends le rapport $3/2$ et laisse passer deux tours.',
  '87.dense': 'Prends un rapport irrationnel et un temps très long.',
  '88.pente': 'Règle $\\varepsilon>0$, puis change l’action $I$.',
};

const IMPERATIFS = new Set(
  (
    'Active Affiche Agrandis Ajoute Aligne Allonge Amène Anime Annule Applique Approche Arrive Augmente Avance Bascule Change Cherche Choisis Clique Coche Compare Coupe ' +
    'Décale Décoche Découpe Déforme Dépasse Déplace Descends Diminue Donne Double Écarte Échange Élargis Éloigne Enroule Essaie Étire Fais Ferme Fixe Garde Glisse Impose ' +
    'Incline Inverse Joue Laisse Lance Lis Mène Mets Modifie Monte Multiplie Oriente Ouvre Parcours Pars Passe Place Pousse Prends Projette Quitte Raffine Ramène Rapproche ' +
    'Recolle Réduis Refais Regarde Règle Relie Remonte Remplace Rends Renverse Repère Resserre Rétrécis Retire Reviens Sépare Sors Suis Superpose Tire Tourne Translate ' +
    'Transporte Trouve Va Varie Vérifie Zoome'
  ).split(' '),
);

const majuscule = (s: string): string => (/^[a-zà-ÿ]/.test(s) ? s[0]!.toUpperCase() + s.slice(1) : s);

/** Sépare une observation en consigne et constat ; `source` dit d'où vient la consigne. */
export function separer(n: number, id: string, text: string): { geste: string; constat: string; source: 'table' | 'texte' | 'aucune' } {
  const written = GESTES[`${n}.${id}`];
  if (written) return { geste: written, constat: text, source: 'table' };
  const verb = /^([A-Za-zÀ-ÿ]+)/.exec(text)?.[1] ?? '';
  if (IMPERATIFS.has(verb)) {
    // Coupure au premier deux-points situé hors d'une formule.
    let math = false;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '$') math = !math;
      if (!math && text[i] === ':') {
        const geste = `${text.slice(0, i).trim()}.`;
        return { geste, constat: majuscule(text.slice(i + 1).trim()), source: 'texte' };
      }
    }
    return { geste: text, constat: text, source: 'texte' };
  }
  return { geste: text, constat: text, source: 'aucune' };
}
