/**
 * Lecture guidée d'un article : S. Raulot, « Dirac eigenvalues and spacetime mean curvature
 * estimates for DEC spin fill-ins », arXiv 2609.08720v1. Les passages suivent l'ordre de
 * l'article ; chacun est raconté avec nos mots, gardé dans ses notations, et accompagné d'une
 * figure, d'une question, et de ce que le jeu en démontre ou en admet.
 */
import { t } from './authoring';

export const ARTICLE = {
  auteur: 'S. Raulot',
  titre: 'Dirac eigenvalues and spacetime mean curvature estimates for DEC spin fill-ins',
  reference: 'arXiv 2609.08720v1',
  lien: 'https://arxiv.org/abs/2609.08720v1',
  pages: 10,
  /** Résultat du jeu consacré à cet article. */
  resultat: 'raulot',
} as const;

/** Ce que le jeu fait du passage. */
export type Statut = 'cadre' | 'demontre' | 'compact' | 'admis';
export const STATUTS: Record<Statut, { label: string; color: string }> = {
  cadre: { label: 'Définitions', color: 'var(--text-2)' },
  demontre: { label: 'Démontré dans le jeu', color: 'var(--st-proved)' },
  compact: { label: 'Démontré dans le cas compact', color: 'var(--st-hyp)' },
  admis: { label: 'Admis', color: 'var(--st-miss)' },
};

export interface ChoixLecture {
  texte: string;
  juste?: boolean;
  /** Ce qu'on répond à ce choix. */
  retour: string;
}

export interface Passage {
  id: string;
  /** Première et dernière page dans l'article. */
  pages: readonly [number, number];
  /** Numéro de l'énoncé dans l'article, s'il en a un. */
  repere?: string;
  titre: string;
  /** L'idée du passage, en une phrase. */
  idee: string;
  /** La formule à garder (LaTeX seul). */
  formule: string;
  /** Le contenu, avec nos mots. */
  texte: readonly string[];
  /** Symboles de l'article, et leur sens. */
  notations: readonly (readonly [symbole: string, sens: string])[];
  /** Figure à manipuler (fichier de `src/lecture/figures`), et ce qu'il faut y faire. */
  figure?: { id: string; consigne: string };
  question: { enonce: string; choix: readonly ChoixLecture[] };
  /** Ce que le jeu en démontre, et où. */
  statut: { genre: Statut; texte: string; lien?: { to: string; label: string } };
  notions: readonly string[];
  resultats: readonly string[];
  scenes: readonly string[];
}

export interface PartieLecture {
  titre: string;
  pages: readonly [number, number];
  passages: readonly Passage[];
}

export const LECTURE: readonly PartieLecture[] = [
  {
    titre: 'La question et les résultats',
    pages: [1, 3],
    passages: [
      {
        id: 'question',
        pages: [1, 1],
        titre: 'Peut-on remplir ce bord ?',
        idee: 'On fixe un bord et ce qu’il doit voir de l’intérieur. Existe-t-il un intérieur raisonnable ?',
        formule: String.raw`\mu\ge|J|_g`,
        texte: [
          t`On se donne une variété fermée $\Sigma$, sa métrique $\gamma$, sa structure spin, et deux fonctions $H$ et $P$. Un *remplissage* est un triplet $(\Omega,g,K)$, compact et connexe, dont $\Sigma$ est le bord : $g$ y induit $\gamma$, la courbure moyenne du bord vaut $H$, et la trace de $K$ sur le bord vaut $P$.`,
          t`« Raisonnable » a un sens précis : la condition dominante $\mu\ge|J|$, avec $2\mu=R+(\operatorname{tr}K)^2-|K|^2$ et $J=\operatorname{div}K-\nabla(\operatorname{tr}K)$. Quand $K=0$, elle se réduit à $R\ge0$.`,
          t`L'article ne fabrique pas de remplissage. Il montre que certains bords n'en ont pas : dès qu'un remplissage existe, la courbure du bord ne peut pas être trop grande.`,
        ],
        notations: [
          [t`$(\Sigma^{n-1},\gamma)$`, 'le bord et sa métrique'],
          [t`$N$`, 'la normale unitaire sortante'],
          [t`$H$`, 'la courbure moyenne du bord, positive pour une boule'],
          [t`$K$`, 'un tenseur symétrique d’ordre 2 sur l’intérieur'],
          [t`$P$`, t`la trace de $K$ sur le plan tangent au bord`],
        ],
        figure: { id: 'remplir', consigne: t`Le bord ne bouge pas : c'est un cercle de longueur $2\pi$. Change l'intérieur, et regarde ce que devient $H$.` },
        question: {
          enonce: t`Si $K=0$, que demande la condition dominante ?`,
          choix: [
            { texte: t`$R\ge0$`, juste: true, retour: t`$K=0$ donne $J=0$ et $2\mu=R$ : il reste $R\ge0$.` },
            { texte: t`$H>0$`, retour: t`$H$ est une donnée du bord. La condition dominante porte sur l'intérieur.` },
            { texte: t`$R=0$`, retour: t`$J=0$ et $2\mu=R$ : on demande $\mu\ge0$, donc $R\ge0$, pas l'égalité.` },
          ],
        },
        statut: { genre: 'cadre', texte: t`Le résultat 55 pose ces définitions, et montre à quoi sert $\mu\ge|J|$.`, lien: { to: '/theoreme/donnees-initiales', label: 'Données initiales et condition dominante' } },
        notions: ['donnees-initiales', 'condition-dominante', 'courbure-scalaire', 'structure-spin'],
        resultats: ['courbure-moyenne', 'donnees-initiales'],
        scenes: ['cone-dec'],
      },
      {
        id: 'vecteur',
        pages: [1, 1],
        titre: t`Pourquoi $\sqrt{H^2-P^2}$`,
        idee: t`$H$ et $P$ dépendent de la tranche qu'on regarde. $\sqrt{H^2-P^2}$ ne dépend que du bord dans l'espace-temps.`,
        formule: String.raw`|\mathcal H|=\sqrt{H^2-P^2}`,
        texte: [
          t`Le bord $\Sigma$ vit dans un espace-temps, et par $\Sigma$ passent beaucoup de tranches d'espace. Si l'on incline la tranche, sa normale sortante $N$ et sa normale temporelle $\tau$ s'inclinent ensemble : le couple $(H,P)$ subit une rotation hyperbolique d'angle $\theta$.`,
          t`$H$ devient $H\cosh\theta+P\sinh\theta$, et $P$ devient $P\cosh\theta+H\sinh\theta$. Mais $H^2-P^2$ ne bouge pas. C'est le carré de la longueur d'un vecteur attaché à $\Sigma$ : sa courbure moyenne d'espace-temps $\mathcal H$.`,
          t`Si $H>|P|$, le bord est dit *non piégé* et $|\mathcal H|$ a un sens. C'est la bonne quantité à borner, puisqu'elle ne dépend pas d'un choix de tranche.`,
        ],
        notations: [
          [t`$\mathcal H$`, 'le vecteur courbure moyenne de Σ dans l’espace-temps'],
          [t`$H>|P|$`, 'bord non piégé'],
        ],
        figure: { id: 'tranches', consigne: 'Le cercle violet ne bouge pas. Incline la tranche qui s’appuie dessus, et compare les trois nombres.' },
        question: {
          enonce: t`Sur un bord, $H=\frac54$ et $P=\frac34$. Que vaut $|\mathcal H|$ ?`,
          choix: [
            { texte: t`$1$`, juste: true, retour: t`$\frac{25}{16}-\frac9{16}=1$, et $\sqrt1=1$.` },
            { texte: t`$\frac12$`, retour: t`C'est $H-|P|$. La longueur se calcule avec les carrés : $\sqrt{H^2-P^2}$.` },
            { texte: t`$\frac{\sqrt{34}}4$`, retour: t`C'est $\sqrt{H^2+P^2}$, la longueur euclidienne. Dans un espace-temps, le carré de $P$ se retranche.` },
          ],
        },
        statut: { genre: 'cadre', texte: 'L’exercice facile du résultat 56 fait ce calcul sur une sphère ronde.', lien: { to: '/preuve/raulot.facile', label: 'Appliquer le théorème 1 à une sphère ronde' } },
        notions: ['courbure-moyenne-espace-temps', 'courbure-moyenne', 'seconde-forme-fondamentale'],
        resultats: ['courbure-moyenne', 'raulot'],
        scenes: ['courbure-moyenne', 'cone-dec'],
      },
      {
        id: 'theoreme-1',
        pages: [1, 2],
        repere: 'Théorème 1',
        titre: 'Le théorème principal',
        idee: t`La première valeur propre de Dirac du bord vaut au moins la moitié du minimum de $|\mathcal H|$.`,
        formule: String.raw`\lambda(\Sigma_j)\ \ge\ \tfrac12\min_{\Sigma_j}|\mathcal H|`,
        texte: [
          t`$\lambda(\Sigma_j)$ est la plus petite valeur absolue du spectre de l'opérateur de Dirac de la composante $\Sigma_j$. À gauche, un nombre qui ne dépend que du bord ; à droite, une donnée fixée par l'intérieur. L'inégalité dit que l'intérieur ne peut pas demander trop.`,
          t`En 2013, l'auteur l'avait démontrée en dimension 3, pour un bord connexe, et en supposant qu'aucun horizon apparent ne se cache à l'intérieur. Ici cette hypothèse disparaît, le bord peut avoir plusieurs composantes, et la dimension va de 3 à 7.`,
          t`Si l'égalité a lieu, tout est rigide : $\Sigma$ est connexe, $|\mathcal H|$ est constante, et $(\Omega,g,K)$ se place localement dans un produit lorentzien Ricci-plat. En dimension 3, c'est l'espace-temps de Minkowski.`,
        ],
        notations: [
          [t`$\Sigma_j$`, 'une composante connexe du bord'],
          [t`$\lambda(\Sigma_j)$`, t`la plus petite valeur absolue du spectre de $D^{\Sigma_j}$`],
          [t`$D^{\Sigma_j}$`, t`l'opérateur de Dirac de $\Sigma_j$, vu tout seul`],
        ],
        figure: { id: 'region', consigne: t`Le bord est une sphère ronde de rayon $r$, en dimension $n=3$. Déplace le point $(P,H)$ : dans la zone rouge, aucun remplissage n'existe.` },
        question: {
          enonce: t`En dimension 3, $\Sigma$ est la sphère ronde de rayon 1, donc $\lambda(\Sigma)=1$. On demande $H=3$ et $P=0$. Y a-t-il un remplissage ?`,
          choix: [
            { texte: 'Non', juste: true, retour: t`Il faudrait $1\ge\frac12\cdot3$. C'est faux : aucun remplissage vérifiant la condition dominante n'existe.` },
            { texte: 'Oui, une boule plus petite', retour: 'Une petite boule a bien une grande courbure moyenne, mais son bord n’est pas la sphère de rayon 1. Le bord est fixé.' },
            { texte: 'Le théorème ne permet pas de le savoir', retour: t`Il donne une condition nécessaire, et elle est violée ici : $\frac12\min|\mathcal H|=\frac32>1$. Cela suffit pour dire non.` },
          ],
        },
        statut: { genre: 'admis', texte: 'Le jeu en démontre le cœur, le théorème 4, dans le cas compact. L’équation de Jang et le cas complet sont admis.', lien: { to: '/theoreme/raulot', label: 'Résultat 56 du jeu' } },
        notions: ['operateur-dirac-bord', 'spectre', 'courbure-moyenne-espace-temps'],
        resultats: ['dirac-cercle', 'borne-bord', 'raulot'],
        scenes: ['cercle-dirac', 'balance-reilly'],
      },
      {
        id: 'rayon',
        pages: [2, 2],
        repere: 'Corollaire 2',
        titre: 'Une borne sans spineurs',
        idee: t`La plus grande sphère sur laquelle on peut poser le bord sans l'étirer borne $\lambda$ par le haut.`,
        formule: String.raw`\min_{\Sigma_j}|\mathcal H|\ \le\ \frac{n-1}{\operatorname{Rad}(\Sigma_j)}`,
        texte: [
          t`On cherche les applications $\Sigma_j\to S^{n-1}(r)$ qui n'allongent aucune longueur et qui font vraiment le tour de la sphère (degré non nul). Le rayon hypersphérique $\operatorname{Rad}(\Sigma_j)$ est la borne supérieure des $r$ possibles.`,
          t`Bär a démontré $\lambda(\Sigma_j)\le\frac{n-1}{2\operatorname{Rad}(\Sigma_j)}$. Avec le théorème 1, $\lambda$ se trouve coincée entre deux nombres, puis disparaît : il ne reste que de la géométrie.`,
          t`Pour $K=cg$, on a $P=(n-1)c$, et la condition dominante devient $R\ge-n(n-1)c^2$. Le corollaire donne $\min H\le(n-1)\sqrt{c^2+\operatorname{Rad}(\Sigma_j)^{-2}}$. Le cas $c=0$ est l'inégalité de Gromov ; $c=1$, celle de Brendle, Tsiamis et Wang.`,
        ],
        notations: [
          [t`$\operatorname{Rad}(\Sigma_j)$`, 'le rayon hypersphérique de la composante'],
          [t`$S^{n-1}(r)$`, t`la sphère ronde de rayon $r$`],
        ],
        figure: { id: 'rayon', consigne: 'Étire la surface. La sphère orange est la plus grande sur laquelle on puisse la poser sans rien allonger.' },
        question: {
          enonce: t`Pour $K=cg$, pourquoi a-t-on $P=(n-1)c$, et pas $nc$ ?`,
          choix: [
            { texte: t`$P$ est la trace de $K$ sur l'espace tangent au bord, de dimension $n-1$`, juste: true, retour: t`La direction normale ne compte pas dans $P$. Sur tout l'espace, on aurait $\operatorname{tr}K=nc$.` },
            { texte: t`On a retranché la courbure $H$`, retour: t`$H$ ne dépend pas de $K$. La trace qui définit $P$ se prend seulement sur les directions tangentes au bord.` },
            { texte: 'C’est une convention de signe', retour: t`Le signe n'est pas en cause : $P$ est une trace sur un espace de dimension $n-1$.` },
          ],
        },
        statut: { genre: 'admis', texte: 'La majoration de Bär est admise. La combiner avec le théorème 1 prend une ligne.' },
        notions: ['lipschitz', 'operateur-dirac-bord', 'courbure-scalaire'],
        resultats: ['borne-bord', 'raulot'],
        scenes: ['plier'],
      },
      {
        id: 'total',
        pages: [2, 3],
        repere: 'Théorème 3',
        titre: 'Borner la courbure totale',
        idee: t`Pas seulement le minimum : l'intégrale de $|\mathcal H|$ est bornée, par un nombre qui ne dépend que du bord.`,
        formule: String.raw`\int_{\Sigma_j}|\mathcal H|\ \le\ C(\Sigma_j)`,
        texte: [
          t`La constante $C(\Sigma_j)$ est fixée par la métrique et la structure spin du bord. Elle est la même pour tous les remplissages. En général, l'article prouve qu'elle existe sans en donner la valeur.`,
          t`Il y a une exception, en dimension 3. Si $\Sigma$ est une sphère de courbure de Gauss positive, le théorème de Weyl la place dans $\mathbb R^3$, d'une seule façon à déplacement près. Notons $H_0$ la courbure moyenne qu'elle y prend.`,
          t`Un théorème de Liu et Yau donne alors $\int_\Sigma|\mathcal H|\le\int_\Sigma H_0$. Autrement dit, $C(\Sigma)=\int_\Sigma H_0$ convient, et ce nombre se calcule.`,
        ],
        notations: [
          [t`$C(\Sigma_j)$`, 'une constante qui ne dépend que du bord'],
          [t`$H_0$`, t`la courbure moyenne de $\Sigma$ une fois placée dans $\mathbb R^3$`],
        ],
        figure: { id: 'oeuf', consigne: t`Déforme la surface : sa couleur montre $H_0$, et le nombre affiché est la borne $\int_\Sigma H_0$.` },
        question: {
          enonce: t`De quoi dépend la constante $C(\Sigma_j)$ du théorème 3 ?`,
          choix: [
            { texte: 'De la métrique et de la structure spin du bord, et de rien d’autre', juste: true, retour: 'C’est ce qui rend l’énoncé fort : une seule borne pour tous les remplissages du même bord.' },
            { texte: 'Du remplissage choisi', retour: 'Une borne qui changerait avec le remplissage n’exclurait rien.' },
            { texte: t`Du minimum de $H$`, retour: t`L'estimation de Bär, dans son cadre plus général, dépend aussi d'une borne inférieure de $H$. Ici le bord est non piégé, et ce n'est pas le cas.` },
          ],
        },
        statut: { genre: 'admis', texte: 'Le théorème 3 est admis. Sa preuve est racontée plus loin (théorème 6).' },
        notions: ['courbure-moyenne', 'structure-spin', 'immersion'],
        resultats: ['courbure-moyenne', 'raulot'],
        scenes: ['gauss-bonnet', 'courbure-moyenne'],
      },
    ],
  },
  {
    titre: 'Une borne sur les variétés complètes',
    pages: [3, 8],
    passages: [
      {
        id: 'theoreme-4',
        pages: [3, 3],
        repere: 'Théorème 4',
        titre: 'Le cœur de l’article',
        idee: t`La même borne, sans supposer $M$ compacte, et avec un champ $X$ qui paie pour la courbure négative.`,
        formule: String.raw`\mathcal E\ge0\ \text{ et }\ \beta>0\ \Longrightarrow\ \lambda(\Sigma_j)\ge\tfrac12\min_{\Sigma_j}\beta`,
        texte: [
          t`On oublie $K$. $(M,h)$ est une variété complète à bord compact, et $X$ un champ de vecteurs sur $M$. Deux quantités corrigées remplacent la courbure scalaire et la courbure moyenne : $\mathcal E=R_h-2|X|^2+2\operatorname{div}X$ à l'intérieur, $\beta=H-h(X,N)$ au bord.`,
          t`Avec $X=0$ et $M$ compacte, on retrouve la borne de Hijazi–Montiel–Zhang. Ce qui est nouveau : $M$ peut partir à l'infini, sans aucune hypothèse sur ses bouts.`,
          t`$X$ autorise une courbure $R_h$ négative, là où $\operatorname{div}X$ compense. Le prix se paie au bord : un champ qui s'étale à l'intérieur finit par sortir, et $\beta$ devient plus petit que $H$.`,
        ],
        notations: [
          [t`$(M,h)$`, 'une variété complète à bord compact'],
          [t`$X$`, t`un champ de vecteurs sur $M$, choisi plus tard`],
          [t`$\mathcal E$`, t`$R_h-2|X|^2+2\operatorname{div}X$`],
          [t`$\beta$`, t`$H-h(X,N)$, notée $\eta$ dans le jeu`],
        ],
        figure: { id: 'budget', consigne: t`Baisse la courbure $R$ jusqu'à rougir l'intérieur, puis fais grandir $X$ pour compenser. Regarde $\beta$.` },
        question: {
          enonce: t`Sur la boule plate de rayon 1, on prend $X=ax$ avec $a>0$. Le bord a $H=n-1$. Que vaut $\beta$ ?`,
          choix: [
            { texte: t`$n-1-a$`, juste: true, retour: t`Au bord, $N=x$ et $|x|=1$, donc $h(X,N)=a$.` },
            { texte: t`$n-1+a$`, retour: t`$X$ sort de la boule, donc $h(X,N)=a>0$, et ce terme se retranche.` },
            { texte: t`$n-1-na$`, retour: t`$na$ est la divergence de $X$, une quantité de l'intérieur. Au bord, on prend $h(X,N)=a$.` },
          ],
        },
        statut: { genre: 'compact', texte: t`Le jeu démontre ce théorème pour $M$ compacte à bord connexe.`, lien: { to: '/preuve/raulot.difficile', label: 'Le cœur de l’article, dans le cas compact' } },
        notions: ['variete-a-bord', 'complet', 'divergence', 'courbure-scalaire'],
        resultats: ['borne-bord', 'raulot'],
        scenes: ['balance-reilly'],
      },
      {
        id: 'mit',
        pages: [4, 4],
        repere: 'Formules (5) à (7)',
        titre: 'La moitié d’un spineur',
        idee: 'Au bord, on n’impose qu’une moitié du spineur. L’opérateur du bord échange les deux moitiés.',
        formule: String.raw`P^\pm=\tfrac12(\mathrm{Id}\pm s),\qquad \mathcal D^\Sigma P^\pm=P^\mp\mathcal D^\Sigma`,
        texte: [
          t`$\nu=-N$ est la normale intérieure et $s=i\,c(\nu)$. On a $s^2=1$ et $s^*=s$ : tout spineur du bord se coupe en deux moitiés orthogonales, $P^+\psi$ et $P^-\psi$.`,
          t`$s$ anticommute avec $\mathcal D^\Sigma$. L'opérateur du bord envoie donc une moitié dans l'autre. Deux conséquences : son spectre est symétrique, et un vecteur propre a deux moitiés de même norme.`,
          t`La formule de Green devient un bilan entre l'intérieur et les deux moitiés du bord : $2\operatorname{Im}\int_M\langle D\psi,\psi\rangle=\|P^+\psi\|^2-\|P^-\psi\|^2$.`,
          t`Attention aux conventions : le jeu coupe avec la normale sortante. Le $P_+$ du jeu est donc le $P^-$ de l'article.`,
        ],
        notations: [
          [t`$\nu=-N$`, 'la normale intérieure'],
          [t`$c(\nu)$`, t`la multiplication de Clifford par $\nu$`],
          [t`$P^\pm$`, 'les deux moitiés du spineur au bord'],
          [t`$\mathcal D^\Sigma$`, 'l’opérateur de Dirac du bord'],
        ],
        figure: { id: 'moities', consigne: 'Tourne le spineur : ses deux moitiés sont ses ombres sur deux axes. Applique ensuite l’opérateur du bord.' },
        question: {
          enonce: t`$\mathcal D^\Sigma\Phi=\lambda\Phi$ avec $\lambda\neq0$. Que sait-on de $P^+\Phi$ et $P^-\Phi$ ?`,
          choix: [
            { texte: t`Elles ont la même norme $L^2$`, juste: true, retour: t`$\mathcal D^\Sigma$ envoie $P^+\Phi$ sur $\lambda P^-\Phi$. Il est auto-adjoint, donc $\lambda\|P^+\Phi\|^2=\lambda\|P^-\Phi\|^2$.` },
            { texte: 'L’une des deux est nulle', retour: t`Si $P^-\Phi=0$, alors $\lambda P^+\Phi=\mathcal D^\Sigma P^-\Phi=0$, donc $\Phi=0$. Impossible.` },
            { texte: t`Ce sont deux vecteurs propres de $\mathcal D^\Sigma$`, retour: t`Non : $\mathcal D^\Sigma P^+\Phi=\lambda P^-\Phi$, qui n'est pas un multiple de $P^+\Phi$.` },
          ],
        },
        statut: { genre: 'demontre', texte: 'Le résultat 52 démontre l’échange des moitiés et le bilan de Green.', lien: { to: '/theoreme/conditions-bord', label: 'Conditions au bord pour l’opérateur de Dirac' } },
        notions: ['spineur', 'algebre-clifford', 'operateur-dirac-bord', 'projecteur'],
        resultats: ['clifford', 'conditions-bord'],
        scenes: ['projecteurs-bord', 'clifford'],
      },
      {
        id: 'decalage',
        pages: [4, 5],
        repere: 'Proposition 8',
        titre: 'Un petit décalage pour tenir à l’infini',
        idee: t`On résout $(D-i\varepsilon)\Psi=0$ au lieu de $D\Psi=0$. Sur une variété non compacte, c'est ce qui garde la solution dans $L^2$.`,
        formule: String.raw`\|P^-\Psi\|^2=\|\varphi\|^2-2\varepsilon\,\|\Psi\|^2`,
        texte: [
          t`On impose une moitié au bord, $P^+\Psi=\varphi$, et on cherche $\Psi$ à l'intérieur. Sur un bout infini, une solution de $D\Psi=0$ peut s'étaler sans jamais décroître : elle n'est pas dans $L^2$, et la méthode s'arrête.`,
          t`Avec le décalage, $\|(D\pm i\varepsilon)\Phi\|^2=\|D\Phi\|^2+\varepsilon^2\|\Phi\|^2$ pour tout $\Phi$ à support compact à l'intérieur. L'opérateur contrôle la norme, même loin du bord. La théorie de Bär et Ballmann s'applique alors : l'opérateur est de Fredholm.`,
          t`Le bilan de Green montre ensuite que son noyau et son conoyau sont nuls. Il y a donc une solution, et une seule. Elle rend au bord un peu moins que ce qu'on lui a donné : la différence est $2\varepsilon\|\Psi\|^2$ (formule 9).`,
        ],
        notations: [
          [t`$\varepsilon>0$`, 'le décalage, qui tendra vers 0 à la fin'],
          [t`$\varphi$`, t`la moitié imposée au bord`],
          [t`$\Psi$`, 'la solution du problème décalé'],
        ],
        figure: { id: 'cylindre', consigne: t`Un demi-cylindre infini. Choisis le mode constant, puis fais tendre $\varepsilon$ vers 0 : la solution s'étale jusqu'à l'infini.` },
        question: {
          enonce: t`Sur le demi-cylindre, sans décalage, quel mode pose problème ?`,
          choix: [
            { texte: 'Le mode constant', juste: true, retour: t`Il ne décroît pas du tout. Sur un cylindre infini, il n'est pas dans $L^2$.` },
            { texte: 'Les modes qui oscillent vite', retour: t`Ce sont les meilleurs : un mode $k$ décroît comme $e^{-|k|t}$.` },
            { texte: 'Aucun, puisque le bord est compact', retour: 'La compacité du bord ne dit rien de l’autre bout du cylindre, où le mode constant ne décroît pas.' },
          ],
        },
        statut: { genre: 'admis', texte: 'L’existence est admise : elle vient de la théorie de Bär et Ballmann. L’unicité est démontrée dans le cas compact.', lien: { to: '/preuve/conditions-bord.difficile', label: 'La condition MIT : unicité' } },
        notions: ['coercivite', 'noyau', 'elliptique', 'complet'],
        resultats: ['fredholm', 'lax-milgram', 'conditions-bord'],
        scenes: ['projecteurs-bord'],
      },
      {
        id: 'coupure',
        pages: [5, 6],
        repere: 'Proposition 9',
        titre: 'Couper loin du bord',
        idee: 'L’identité de Reilly est vraie pour les spineurs à support compact. Des coupures très étalées l’étendent à la solution.',
        formule: String.raw`\int_\Sigma\!\Big(\operatorname{Re}\langle\mathcal D^\Sigma\Psi,\Psi\rangle-\tfrac\beta2|\Psi|^2\Big)=\underbrace{\ \cdots\ }_{\text{trois termes}\,\ge0}-\ \varepsilon^2\!\int_M|\Psi|^2`,
        texte: [
          t`L'identité de Reilly modifiée (formule 10) relie le bord à l'intérieur. À droite, trois termes positifs, $\frac12\int|\nabla\psi|^2$, $\frac12\int|\nabla\psi+X^\flat\otimes\psi|^2$ et $\frac14\int\mathcal E|\psi|^2$, moins $\int|D\psi|^2$. Elle est établie pour $\psi$ lisse à support compact.`,
          t`$\Psi$ n'est pas à support compact. Mais $M$ est complète : il existe des coupures $\chi_R$, égales à 1 près du bord, nulles très loin, et de pente aussi petite qu'on veut. On applique l'identité à $\chi_R\Psi$.`,
          t`L'erreur est portée par la pente de $\chi_R$, donc elle disparaît quand $R\to\infty$. Comme $D\Psi=i\varepsilon\Psi$, le terme négatif vaut $\varepsilon^2\int|\Psi|^2$ : lui aussi disparaîtra.`,
        ],
        notations: [
          [t`$\chi_R$`, 'une fonction de coupure : 1 près du bord, 0 très loin'],
          [t`$X^\flat$`, t`la forme associée au champ $X$`],
        ],
        figure: { id: 'coupure', consigne: t`Étale la coupure : sa pente baisse, et l'erreur avec elle. Raccourcis ensuite le bout de la variété.` },
        question: {
          enonce: t`Où sert l'hypothèse « $M$ est complète » ?`,
          choix: [
            { texte: 'À trouver des coupures de pente aussi petite qu’on veut', juste: true, retour: t`Si $M$ s'arrêtait à distance $L$, une coupure devrait descendre de 1 à 0 sur une longueur $L$ : sa pente vaudrait au moins $\frac1L$.` },
            { texte: t`À avoir $\mathcal E\ge0$`, retour: t`$\mathcal E\ge0$ est une hypothèse séparée, sur la courbure et sur $X$.` },
            { texte: 'À avoir un bord compact', retour: 'La compacité du bord est aussi supposée à part. Une variété complète peut avoir un bord non compact.' },
          ],
        },
        statut: { genre: 'compact', texte: t`Si $M$ est compacte, il n'y a rien à couper : l'identité est démontrée dans le jeu.`, lien: { to: '/theoreme/reilly-spinorielle', label: 'Formule de Reilly spinorielle' } },
        notions: ['complet', 'operateur-dirac', 'laplacien-connexion', 'connexion'],
        resultats: ['stokes', 'lichnerowicz', 'reilly-spinorielle'],
        scenes: ['balance-reilly'],
      },
      {
        id: 'borne',
        pages: [6, 7],
        repere: 'Preuve du théorème 4',
        titre: 'La borne tient en une ligne',
        idee: 'On donne au bord la moitié d’un vecteur propre, puis on lit les signes.',
        formule: String.raw`0\ \le\ \Big(\lambda-\frac{b_j}2\Big)\big(a+p\big)+\frac\varepsilon2\,a`,
        texte: [
          t`$\Phi$ est un vecteur propre du bord, $\mathcal D^\Sigma\Phi=\lambda\Phi$ avec $\lambda=\lambda(\Sigma_j)$. On résout le problème décalé avec $\Phi_+=P^+\Phi$ sur $\Sigma_j$, et 0 sur les autres composantes. On note $a=\|\Phi_+\|^2$, $p=\|P^-\Psi\|^2$, et $b_j=\min_{\Sigma_j}\beta$.`,
          t`Le terme de Dirac au bord vaut au plus $\lambda(a+p)$. Le terme de courbure y vaut au moins $\frac{b_j}2(a+p)$. À l'intérieur, tout est positif, sauf un reste d'au plus $\frac\varepsilon2a$. On obtient la ligne ci-dessus.`,
          t`On divise par $a+p\ge a>0$ et on fait tendre $\varepsilon$ vers 0 : $\lambda\ge\frac{b_j}2$. Le même calcul, avec un spineur du noyau de $D^{\Sigma_j}$, montre d'abord que ce noyau est nul.`,
        ],
        notations: [
          [t`$a$`, t`$\|P^+\Phi\|^2=\|P^-\Phi\|^2$`],
          [t`$p$`, t`$\|P^-\Psi\|^2$, au plus égal à $a$`],
          [t`$b_j$`, t`le minimum de $\beta$ sur $\Sigma_j$`],
        ],
        figure: { id: 'balance', consigne: t`Descends $\lambda$ sous $\frac{b_j}2$ : le total devient négatif, ce qui est impossible. Puis réduis $\varepsilon$.` },
        question: {
          enonce: t`Pourquoi ne pas prendre $\varepsilon=0$ dès le début ?`,
          choix: [
            { texte: t`Parce que, sur $M$ non compacte, rien ne garantit alors une solution dans $L^2$`, juste: true, retour: t`Le décalage sert à résoudre le problème. Une fois l'inégalité obtenue, il a fini son travail et on le fait tendre vers 0.` },
            { texte: t`Parce que $a$ serait nul`, retour: t`$a=\|P^+\Phi\|^2$ ne dépend pas de $\varepsilon$, et il est strictement positif.` },
            { texte: t`Parce que la borne serait moins bonne`, retour: t`Au contraire : $\varepsilon$ affaiblit la borne de $\frac\varepsilon2$ au plus. On le supprime à la fin.` },
          ],
        },
        statut: { genre: 'compact', texte: t`Dans le cas compact, la même preuve se fait avec $\varepsilon=0$. Elle est dans le jeu, avec et sans $X$.`, lien: { to: '/preuve/borne-bord.difficile', label: 'Démontrer la borne avec le problème MIT' } },
        notions: ['operateur-dirac-bord', 'spectre', 'auto-adjoint'],
        resultats: ['reilly-spinorielle', 'borne-bord'],
        scenes: ['balance-reilly'],
      },
      {
        id: 'egalite',
        pages: [7, 7],
        repere: 'Cas d’égalité',
        titre: 'Quand la borne est atteinte',
        idee: 'Tous les termes positifs s’annulent d’un coup, et la géométrie se fige.',
        formule: String.raw`\nabla\Psi_0=0,\quad X=0,\quad \operatorname{Ric}_h=0,\quad H\equiv b_j`,
        texte: [
          t`Si $\lambda=\frac{b_j}2$, l'inégalité donne $\|\nabla\Psi_\varepsilon\|^2\le\varepsilon a$. Sur chaque partie compacte, le théorème de Rellich extrait une limite quand $\varepsilon\to0$ : un spineur $\Psi_0$ parallèle, et non nul grâce à la donnée au bord.`,
          t`Un spineur parallèle a une norme constante, donc il ne s'annule nulle part. On en tire $X=0$, $\operatorname{Ric}_h=0$, et $\beta=H=b_j$ sur $\Sigma_j$. S'il y avait une autre composante $\Sigma_k$, l'intégrale de $\beta|\Psi_0|^2$ y serait à la fois nulle et strictement positive : le bord est donc connexe.`,
          t`Enfin, $M$ est complète, Ricci-plate, et la courbure moyenne de son bord est une constante positive. Un théorème de Kasue borne alors la distance au bord : $M$ est compacte. Si $M$ n'est pas compacte, l'inégalité est donc stricte.`,
        ],
        notations: [
          [t`$\Psi_0$`, t`la limite des solutions $\Psi_\varepsilon$`],
          [t`$\operatorname{Ric}_h$`, 'la courbure de Ricci'],
        ],
        figure: { id: 'couronne', consigne: 'Une couronne plate a deux bords. Regarde vers où pointe la normale sortante sur chacun, et le signe de la courbure moyenne.' },
        question: {
          enonce: t`La couronne plate $\{\rho\le|x|\le1\}$ a un spineur parallèle et deux composantes de bord. Contredit-elle le théorème ?`,
          choix: [
            { texte: t`Non : sur le petit bord, $H<0$`, juste: true, retour: t`Vers l'extérieur du domaine, la normale y pointe vers le centre. L'hypothèse $\beta>0$ est fausse sur cette composante.` },
            { texte: 'Non : elle n’est pas complète', retour: 'Elle est compacte, bords compris, donc complète. C’est une autre hypothèse qui manque.' },
            { texte: 'Oui, l’article se trompe', retour: t`Vérifie toutes les hypothèses : $\beta>0$ est demandé sur chaque composante. Sur le petit bord, $H=-\frac{n-1}\rho$.` },
          ],
        },
        statut: { genre: 'compact', texte: 'Le jeu traite le cas d’égalité pour une variété compacte.', lien: { to: '/preuve/borne-bord.intermediaire', label: 'Que se passe-t-il quand la borne est atteinte ?' } },
        notions: ['spineur-parallele', 'courbure-ricci', 'injection-compacte', 'convergence-faible'],
        resultats: ['rellich', 'borne-bord'],
        scenes: ['transport'],
      },
      {
        id: 'partition',
        pages: [8, 8],
        repere: 'Théorème 6',
        titre: 'Toute la courbure à la fois',
        idee: 'Au lieu d’un vecteur propre, une famille de spineurs dont les carrés s’additionnent à 1 en chaque point.',
        formule: String.raw`\sum_\alpha|P^\pm\varphi_\alpha|^2=1\ \Longrightarrow\ \int_{\Sigma_j}\beta\le4\sum_\alpha\|\mathcal D^{\Sigma_j}\varphi_\alpha\|\,\|\varphi_\alpha\|`,
        texte: [
          t`Un seul spineur pèse $\beta$ avec des poids $|\Psi|^2$ qu'on ne contrôle pas. Avec une famille $\varphi_1,\dots,\varphi_r$ telle que $\sum_\alpha|P^+\varphi_\alpha|^2=1$ partout, les poids s'additionnent à 1.`,
          t`On résout le problème décalé pour chaque $\varphi_\alpha$, puis on ajoute les inégalités. À gauche apparaît $\frac12\int_{\Sigma_j}\beta$, la courbure totale. À droite, il ne reste que des normes calculées sur le bord, et un terme en $\varepsilon$ qui disparaît.`,
          t`La famille se choisit une fois pour toutes sur $\Sigma_j$. La constante $C(\Sigma_j)$ ne dépend donc que du bord.`,
        ],
        notations: [
          [t`$\varphi_1,\dots,\varphi_r$`, t`une famille de spineurs sur $\Sigma_j$`],
          [t`$C(\Sigma_j)$`, t`$4\sum_\alpha\|\mathcal D^{\Sigma_j}\varphi_\alpha\|\,\|\varphi_\alpha\|$`],
        ],
        figure: { id: 'poids', consigne: t`Deux spineurs se partagent le bord. Déplace le pic de courbure : leur somme retrouve toujours $\beta$ entier.` },
        question: {
          enonce: t`Pourquoi demander que la somme des carrés vaille 1 en chaque point ?`,
          choix: [
            { texte: t`Pour retrouver $\int\beta$ sans aucun poids`, juste: true, retour: t`$\sum_\alpha\int\beta|P^+\varphi_\alpha|^2=\int\beta\cdot1$. Aucune zone du bord n'est oubliée.` },
            { texte: 'Pour que les spineurs soient des vecteurs propres', retour: t`Ils ne le sont pas en général : c'est pour cela que $\|\mathcal D\varphi_\alpha\|$ apparaît dans la constante.` },
            { texte: 'Pour que le problème décalé ait une solution', retour: 'La proposition 8 donne une solution pour n’importe quelle donnée au bord, même toute seule.' },
          ],
        },
        statut: { genre: 'admis', texte: 'Cette preuve n’est pas dans le jeu. Elle utilise les mêmes outils que la borne sur le minimum.' },
        notions: ['partition-unite', 'operateur-dirac-bord'],
        resultats: ['reilly-spinorielle', 'borne-bord'],
        scenes: ['balance-reilly'],
      },
    ],
  },
  {
    titre: 'Retour aux données initiales',
    pages: [8, 10],
    passages: [
      {
        id: 'jang',
        pages: [8, 9],
        repere: 'Équation (17)',
        titre: 'L’équation de Jang',
        idee: t`On remplace $\Omega$ par un graphe au-dessus de $\Omega$, choisi pour absorber $K$.`,
        formule: String.raw`\Big(g^{ij}-\frac{u^iu^j}{1+|Du|^2}\Big)\Big(\frac{\nabla^2_{ij}u}{\sqrt{1+|Du|^2}}-K_{ij}\Big)=0`,
        texte: [
          t`On cherche une fonction $u$ sur $\Omega$, nulle au bord. Son graphe est une hypersurface de $\Omega\times\mathbb R$. L'équation demande que la courbure moyenne du graphe soit égale à la trace de $K$ sur ce graphe.`,
          t`La solution n'existe pas toujours partout. Elle peut s'envoler vers $+\infty$ ou $-\infty$ le long d'un horizon apparent : une surface fermée $S$ où $H_S=\pm\operatorname{tr}_SK$. Au-dessus de $S$, le graphe devient un cylindre sans fin.`,
          t`C'est la raison d'être de toute la partie précédente. En 2013, on supposait qu'il n'y avait pas d'horizon. Ici, on accepte le cylindre : le graphe est complet, non compact, et le théorème 4 est écrit pour lui.`,
        ],
        notations: [
          [t`$u$`, t`la fonction cherchée, nulle sur $\Sigma$`],
          [t`$\Omega_0$`, t`la partie de $\Omega$ où $u$ est finie`],
          [t`$\widehat g=g+du^2$`, 'la métrique du graphe'],
        ],
        figure: { id: 'jang', consigne: 'Choisis des données avec ou sans horizon. Le graphe est calculé en résolvant l’équation, une dimension en moins.' },
        question: {
          enonce: t`Que se passe-t-il près d'un horizon où $u\to+\infty$ ?`,
          choix: [
            { texte: 'Le graphe devient un cylindre sans fin, et reste complet', juste: true, retour: 'On peut monter indéfiniment sans jamais atteindre de bord : rien ne manque à la variété.' },
            { texte: 'Le graphe a un trou, donc il n’est pas complet', retour: t`Pour atteindre ce trou, il faudrait parcourir une longueur infinie. C'est $\Omega$ privée de l'horizon qui n'est pas complète, pas le graphe.` },
            { texte: 'L’équation n’est plus vérifiée', retour: t`Elle l'est partout où $u$ est finie. C'est la solution qui n'est pas bornée.` },
          ],
        },
        statut: { genre: 'admis', texte: 'L’existence du graphe est admise. L’article la tire lui-même de travaux antérieurs, valables pour les dimensions 3 à 7.' },
        notions: ['donnees-initiales', 'courbure-moyenne', 'complet', 'elliptique'],
        resultats: ['courbure-moyenne', 'donnees-initiales'],
        scenes: ['cone-dec', 'courbure-moyenne'],
      },
      {
        id: 'gain',
        pages: [9, 9],
        repere: 'Formules (18) et (19)',
        titre: 'Ce que le graphe apporte',
        idee: t`Sur le graphe, la condition dominante devient exactement $\mathcal E\ge0$. Au bord, $\beta$ dépasse $|\mathcal H|$.`,
        formule: String.raw`\beta=\sqrt{1+s^2}\,H-s\,P\ \ge\ \sqrt{H^2-P^2}`,
        texte: [
          t`On prend $X=q^\sharp$, où $q$ mesure l'écart entre la seconde forme $\widehat h$ du graphe et $K$. L'identité de Schoen et Yau dit $\mathcal E=2\big(\mu-J(w)\big)+|\widehat h-K|^2$, avec $|w|<1$. Comme $\mu\ge|J|$, on a $\mathcal E\ge0$.`,
          t`Au bord, $u=0$ : seule compte la pente $s=N(u)$ dans la direction normale. Un calcul de Yau donne $\beta=\sqrt{1+s^2}\,H-sP$.`,
          t`On ne connaît pas $s$, mais peu importe. Écris $s=\sinh\theta$ : $\beta=H\cosh\theta-P\sinh\theta$. C'est la rotation hyperbolique du deuxième passage, et cette expression n'est jamais plus petite que $\sqrt{H^2-P^2}$.`,
        ],
        notations: [
          [t`$\widehat h$`, 'la seconde forme fondamentale du graphe'],
          [t`$w=\frac{Du}{\sqrt{1+|Du|^2}}$`, 'la pente, ramenée à une norme plus petite que 1'],
          [t`$q$`, t`$q_i=\frac{u^j}{\sqrt{1+|Du|^2}}(\widehat h_{ij}-K_{ij})$`],
          [t`$s=N(u)$`, 'la pente du graphe au bord'],
        ],
        figure: { id: 'pente', consigne: t`Change la pente $s$. La courbe de $\beta$ touche $|\mathcal H|$ en un seul point, et ne passe jamais dessous.` },
        question: {
          enonce: t`Pour quelle pente a-t-on exactement $\beta=|\mathcal H|$ ?`,
          choix: [
            { texte: t`$s=\frac P{\sqrt{H^2-P^2}}$`, juste: true, retour: t`La dérivée $\frac{s}{\sqrt{1+s^2}}H-P$ s'annule là, et $\beta$ y vaut $\frac{H^2-P^2}{\sqrt{H^2-P^2}}=|\mathcal H|$.` },
            { texte: t`$s=0$`, retour: t`On trouve $\beta=H$, qui est plus grand que $|\mathcal H|$ dès que $P\ne0$.` },
            { texte: t`$s=\frac PH$`, retour: t`C'est $\frac s{\sqrt{1+s^2}}$ qui doit valoir $\frac PH$, pas $s$.` },
          ],
        },
        statut: { genre: 'admis', texte: 'L’identité de Schoen et Yau et le calcul de Yau sont admis. L’inégalité, elle, se vérifie en deux lignes : c’est la question.' },
        notions: ['condition-dominante', 'seconde-forme-fondamentale', 'courbure-moyenne-espace-temps'],
        resultats: ['donnees-initiales', 'raulot'],
        scenes: ['cone-dec'],
      },
      {
        id: 'assembler',
        pages: [9, 9],
        repere: 'Preuve du théorème 1',
        titre: 'Assembler les morceaux',
        idee: 'Le théorème 4, appliqué au graphe, donne le théorème 1. Le cas d’égalité mène à Minkowski.',
        formule: String.raw`\lambda(\Sigma_j)\ \ge\ \tfrac12\min_{\Sigma_j}\beta\ \ge\ \tfrac12\min_{\Sigma_j}|\mathcal H|`,
        texte: [
          t`Le graphe est complet, il est spin, et son bord a la même métrique que $\Sigma$, car $u$ y est nulle. Toutes les hypothèses du théorème 4 sont là : les deux inégalités s'enchaînent.`,
          t`En cas d'égalité, le théorème 4 dit que le graphe est compact. Donc $u$ ne s'envole nulle part : le graphe couvre tout $\Omega$. De plus $q=0$, $\widehat h=K$, et $\widehat g$ est Ricci-plate.`,
          t`On pose alors $F(x)=(x,u(x))$ dans le produit $M_j\times\mathbb R$, muni de $\widehat g-dt^2$. $F$ conserve la métrique $g$, et sa seconde forme fondamentale est $K$. En dimension 3, une métrique Ricci-plate est plate : on est dans l'espace-temps de Minkowski.`,
        ],
        notations: [
          [t`$M_j$`, t`la composante du graphe qui touche $\Sigma_j$`],
          [t`$F(x)=(x,u(x))$`, t`l'immersion de $\Omega$ dans l'espace-temps`],
        ],
        figure: { id: 'hyperboloide', consigne: 'Le même bord porte un disque plat et une calotte d’hyperboloïde. Dans les deux cas, l’égalité a lieu.' },
        question: {
          enonce: t`La boule hyperbolique, avec $K=g$, réalise l'égalité. Que devient-elle dans l'espace-temps de Minkowski ?`,
          choix: [
            { texte: t`Une calotte de l'hyperboloïde $t^2=1+|x|^2$`, juste: true, retour: t`L'hyperboloïde a pour métrique l'espace hyperbolique et pour seconde forme fondamentale $K=g$. Son bord est une sphère ronde.` },
            { texte: 'Un disque plat', retour: t`Un disque plat a $K=0$ et $R=0$. C'est l'autre exemple d'égalité, pour la boule euclidienne.` },
            { texte: 'Un morceau du cône de lumière', retour: 'Le cône n’est pas une hypersurface d’espace : la métrique y dégénère.' },
          ],
        },
        statut: { genre: 'compact', texte: 'Le jeu vérifie l’égalité sur la boule hyperbolique. Le passage par le graphe est admis.', lien: { to: '/preuve/raulot.intermediaire', label: 'La boule hyperbolique : égalité, grâce à K' } },
        notions: ['immersion', 'seconde-forme-fondamentale', 'isometrie', 'spineur-parallele'],
        resultats: ['borne-bord', 'raulot'],
        scenes: ['plier'],
      },
      {
        id: 'bilan',
        pages: [10, 10],
        repere: 'Remarque 10',
        titre: 'Ce qui est acquis, ce qui est admis',
        idee: 'Une dernière comparaison, puis le bilan de ta lecture.',
        formule: String.raw`\mathfrak h=H-\sqrt{|\alpha|^2+P^2}\ \le\ H-|P|\ \le\ |\mathcal H|`,
        texte: [
          t`Les données de Bartnik gardent aussi $\alpha=K(N,\cdot)|_{T\Sigma}$. L'article ne l'impose pas : ses remplissages sont donc plus nombreux, et ses bornes s'appliquent à eux tous.`,
          t`Dans un travail de 2022, la quantité utilisée était $\mathfrak h=H-\sqrt{|\alpha|^2+P^2}$. Quand elle est positive, elle est plus petite que $|\mathcal H|$. Les bornes de l'article valent donc aussi pour elle.`,
          t`Dans le jeu, tu peux démontrer toute la chaîne pour une variété compacte : Clifford, Lichnerowicz, les conditions au bord, la formule de Reilly, puis la borne avec $X$. Restent admis : le cas complet, l'équation de Jang, la majoration de Bär, et la borne sur la courbure totale.`,
        ],
        notations: [
          [t`$\alpha$`, t`$K(N,\cdot)$ restreinte aux directions tangentes au bord`],
          [t`$\mathfrak h$`, 'la courbure moyenne généralisée du travail de 2022'],
        ],
        question: {
          enonce: 'Laquelle de ces étapes le jeu ne démontre-t-il pas ?',
          choix: [
            { texte: 'L’existence du graphe de Jang', juste: true, retour: 'Elle est admise, comme le passage aux variétés complètes. C’est écrit dans chaque énoncé concerné.' },
            { texte: 'L’échange des deux moitiés du spineur par l’opérateur du bord', retour: 'C’est démontré dans le résultat 52.' },
            { texte: t`La borne $\lambda\ge\frac12\min\beta$ pour $M$ compacte`, retour: 'C’est l’exercice difficile du résultat 56.' },
          ],
        },
        statut: { genre: 'cadre', texte: 'Pour aller au bout, démontre la version compacte du théorème 4.', lien: { to: '/preuve/raulot.difficile', label: 'Le cœur de l’article, dans le cas compact' } },
        notions: ['donnees-initiales', 'courbure-moyenne-espace-temps'],
        resultats: ['raulot'],
        scenes: ['cone-dec', 'balance-reilly'],
      },
    ],
  },
];

export const PASSAGES: readonly Passage[] = LECTURE.flatMap((p) => p.passages);
export const PASSAGE_BY_ID = new Map(PASSAGES.map((p) => [p.id, p]));
export const partieDuPassage = (id: string): PartieLecture => LECTURE.find((p) => p.passages.some((x) => x.id === id))!;
/** « p. 4 » ou « p. 4–5 », insécable. */
export const pagesDe = ([a, b]: readonly [number, number]): string => (a === b ? `p.\u00a0${a}` : `p.\u00a0${a}\u2060–\u2060${b}`);
/** Passages qui s'appuient sur un résultat du jeu, sur une scène ou sur une notion. */
export const passagesPourResultat = (id: string): Passage[] => PASSAGES.filter((p) => p.resultats.includes(id));
export const passagesPourScene = (id: string): Passage[] => PASSAGES.filter((p) => p.scenes.includes(id));
export const passagesPourNotion = (id: string): Passage[] => PASSAGES.filter((p) => p.notions.includes(id));
