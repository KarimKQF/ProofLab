import { formule, nombre, nombres, TROU, type Ecriture } from './types';

const t = String.raw;

/** Géométrie différentielle, groupes de Lie, courbure et spineurs. */
export const ECRITURE_GEOMETRIE: Ecriture = {
  'crochet-lie.difficile': [
    {
      node: 'b',
      masque: t`$b:=\Phi^Y_t(a)=p+t(X+Y)+t^2\big(\alpha\,X'X+\beta\,Y'X+\gamma\,Y'Y\big)+O(t^3)$, avec trois nombres à trouver.`,
      check: nombres(
        t`Remplace $q$ par $a=p+tX+\frac{t^2}2X'X$ dans $q+tY(q)+\frac{t^2}2Y'(q)Y(q)$. Attention : $Y(a)=Y+t\,Y'X+O(t^2)$.`,
        ['α', 'β', 'γ'],
        ['1/2', '1', '1/2'],
      ),
    },
    {
      node: 'c',
      masque: t`$c:=\Phi^X_{-t}(b)=p+tY+t^2\big(\alpha\,Y'X+\beta\,X'Y+\gamma\,Y'Y\big)+O(t^3)$, avec trois nombres à trouver.`,
      check: nombres(
        t`Calcule $b-tX(b)+\frac{t^2}2X'X$, avec $X(b)=X+t\,X'(X+Y)+O(t^2)$. Les termes en $X'X$ se compensent.`,
        ['α', 'β', 'γ'],
        ['1', '-1', '1/2'],
      ),
    },
  ],
  'frobenius.intermediaire': [
    {
      node: 'courbe',
      masque: t`$c(s)=C_{\sqrt s}(p)$, $s\ge0$, est tracée dans $S$, avec $c(s)=p+s\,[X,Y]_p+O(s^\alpha)$ : donc $c(0)=p$ et $c'(0^+)=[X,Y]_p$.`,
      check: nombre(t`Remplace $t$ par $\sqrt s$ dans $C_t(p)=p+t^2[X,Y]_p+O(t^3)$. Que vaut $\alpha$ ?`, '3/2'),
    },
  ],
  'rodrigues.intermediaire': [
    {
      node: 'double',
      masque: t`$\omega\times(\eta\times v)-\eta\times(\omega\times v)=$ $${TROU}$.`,
      check: formule(t`Développe chaque double produit vectoriel, $a\times(b\times c)=b\,\langle a,c\rangle-c\,\langle a,b\rangle$, et simplifie.`, t`\omega\times(\eta\times v)-\eta\times(\omega\times v)=`, '<w,v>h-<h,v>w', {
        vecteurs: ['w', 'h', 'v'],
        noms: { w: t`\omega`, h: t`\eta` },
        pieges: [
          { valeur: '<h,v>w-<w,v>h', message: t`Le signe est inversé : dans $a\times(b\times c)$, c'est $b$ qui vient avec un signe plus.` },
          { valeur: '<w,v>h-2<w,h>v-<h,v>w', message: t`Les deux termes en $v$ ont des signes opposés : ils se compensent.` },
        ],
      }),
    },
  ],
  'rodrigues.difficile': [
    {
      node: 'carre',
      masque: t`$\widehat u^{\,2}v=u\times(u\times v)=$ $${TROU}$, donc $\widehat u^{\,2}=uu^{\mathsf T}-I$.`,
      check: formule(t`Double produit vectoriel, avec $\|u\|=1$.`, t`u\times(u\times v)=`, '<u,v>u-v', {
        vecteurs: ['u', 'v'],
        pieges: [
          { valeur: 'v-<u,v>u', message: t`C'est la projection de $v$ sur $u^\perp$ : $\widehat u^2$ en est l'opposé, comme deux quarts de tour.` },
          { valeur: '<u,v>u+v', message: t`$a\times(b\times c)=b\,\langle a,c\rangle-c\,\langle a,b\rangle$ : le terme en $v$ est négatif.` },
        ],
      }),
    },
    {
      node: 'vecteur',
      masque: t`$R_{u,\theta}v=$ $${TROU}$.`,
      check: formule(
        t`Applique $I+\sin\theta\,\widehat u+(1-\cos\theta)\,\widehat u^{\,2}$ à $v$, avec $\widehat u^{\,2}v=\langle u,v\rangle u-v$. On note $n=u\times v$.`,
        t`R_{u,\theta}v=`,
        'cos(theta)v+(1-cos(theta))<u,v>u+sin(theta)n',
        {
          vars: ['theta'],
          vecteurs: ['u', 'v', 'n'],
          noms: { n: t`(u\times v)` },
          pieges: [
            { valeur: 'v+(1-cos(theta))<u,v>u+sin(theta)n', message: t`$(1-\cos\theta)\widehat u^2v$ contient aussi $-(1-\cos\theta)v$ : le coefficient de $v$ devient $\cos\theta$.` },
            { valeur: 'cos(theta)v+sin(theta)n', message: t`Sans le terme en $u$, l'axe n'est pas fixe : teste $v=u$.` },
          ],
        },
      ),
    },
  ],
  'revetement-su2.intermediaire': [
    {
      node: 'coef',
      masque: t`$qi-iq=$ $${TROU}$ : l'égalité $qi=iq$ impose $c=d=0$ ; de même, $qj=jq$ impose $b=d=0$.`,
      check: formule(t`$q=a+bi+cj+dk$, avec $ij=k$, $jk=i$, $ki=j$, et le signe opposé dans l'autre sens.`, 'qi-iq=', '2d*j-2c*k', {
        vars: ['a', 'b', 'c', 'd'],
        vecteurs: ['i', 'j', 'k'],
        pieges: [
          { valeur: '2c*k-2d*j', message: t`$ji=-k$ et $ki=j$ : dans $qi$, le terme en $c$ donne $-ck$ et le terme en $d$ donne $+dj$.` },
          { valeur: 'd*j-c*k', message: t`$iq$ apporte les mêmes termes avec le signe opposé : la différence les double.` },
        ],
      }),
    },
  ],
  'stokes.difficile': [
    {
      node: 'domega',
      masque: t`$d\omega=\big($ $${TROU}$ $\big)\,dx\wedge dy$.`,
      check: formule(t`$d\omega=dP\wedge dx+dQ\wedge dy$, avec $dy\wedge dx=-dx\wedge dy$.`, t`\text{coefficient}=`, 'Qx-Py', {
        vars: ['Qx', 'Py'],
        noms: { Qx: t`\partial_xQ`, Py: t`\partial_yP` },
        pieges: [
          { valeur: 'Py-Qx', message: t`$dP\wedge dx=\partial_yP\,dy\wedge dx=-\partial_yP\,dx\wedge dy$ : c'est $\partial_yP$ qui prend le signe moins.` },
          { valeur: 'Qx+Py', message: t`$dy\wedge dx=-dx\wedge dy$ : le terme en $P$ change de signe.` },
        ],
      }),
    },
    {
      node: 'p-bord',
      masque: t`$-\int_0^{+\infty}\partial_yP(x,y)\,dy=$ $${TROU}$ pour chaque $x$, donc $-\int_{\mathbb H}\partial_yP\,dx\,dy=\int_{\mathbb R}P(x,0)\,dx$.`,
      check: formule(t`$P$ est à support compact : elle est nulle pour $y$ grand. On note $P_0=P(x,0)$.`, t`-\int_0^{+\infty}\partial_yP\,dy=`, 'P_0', {
        vars: ['P_0'],
        pieges: [{ valeur: '-P_0', message: t`$\int_0^{+\infty}\partial_yP\,dy=0-P(x,0)$ ; avec le signe moins devant, il reste $+P(x,0)$.` }],
      }),
    },
  ],
  'levi-civita.difficile': [
    {
      node: 'axiomes',
      masque: t`$K(fX,Y,Z)=f\,K(X,Y,Z)$ et $K(X,fY,Z)=$ $${TROU}$ : $\nabla$ est une connexion.`,
      check: formule(t`Règle de Leibniz dans les termes $X\langle fY,Z\rangle$ et $\langle[X,fY],Z\rangle$. On note $K=K(X,Y,Z)$, $D=X(f)$ et $S=\langle Y,Z\rangle$.`, 'K(X,fY,Z)=', 'f*K+2D*S', {
        vars: ['f', 'K', 'D', 'S'],
        noms: { D: 'X(f)', S: t`\langle Y,Z\rangle` },
        pieges: [
          { valeur: 'f*K', message: t`Une connexion n'est pas un tenseur en $Y$ : $\nabla_X(fY)=f\nabla_XY+X(f)Y$.` },
          { valeur: 'f*K+D*S', message: t`Deux termes de $K$ font apparaître $X(f)\langle Y,Z\rangle$ : la formule donne $2\langle\nabla_XY,Z\rangle$.` },
        ],
      }),
    },
  ],
  'courbure-moyenne.difficile': [
    {
      node: 'jac',
      masque: t`$J_t=\sqrt{\det\big(\langle dF_te_a,dF_te_b\rangle\big)}=$ $${TROU}$ $+\,O(t^2)$, uniformément sur $\Sigma$.`,
      check: formule(t`La matrice est $I+2t\eta S+O(t^2)$ : son déterminant vaut $1+2t\eta\operatorname{tr}S$, à l'ordre $1$. On note $H=\operatorname{tr}S$.`, t`J_t=`, '1+t*eta*H', {
        vars: ['t', 'eta', 'H'],
        pieges: [
          { valeur: '1+2t*eta*H', message: t`C'est le déterminant : la racine carrée divise le terme d'ordre $1$ par deux.` },
          { valeur: 't*eta*H', message: t`Pour $t=0$, l'aire n'a pas changé : $J_0=1$.` },
        ],
      }),
    },
  ],
  'demonstration:algebre-lie-matricielle': [
    {
      node: 'inverse',
      masque: t`$\frac{d}{dt}\big|_{t=0}Q(t)^{-1}=$ $${TROU}$.`,
      check: formule(t`Dérive $Q(t)\,Q(t)^{-1}=I$ en $t=0$, avec $Q(0)=I$ et $Q'(0)=A$.`, t`\frac{d}{dt}\Big|_{t=0}Q(t)^{-1}=`, '-A', {
        vars: ['A'],
        pieges: [
          { valeur: 'A', message: t`La dérivée du produit est nulle : les deux dérivées sont opposées.` },
          { valeur: '1/A', message: t`On dérive l'inverse, on n'inverse pas la dérivée ($A$ n'est pas forcément inversible).` },
        ],
      }),
    },
  ],
  'demonstration:exponentielle': [
    {
      node: 'det-edo',
      masque: t`$\delta(t)=\det e^{tA}$ vérifie $\delta'(t)=$ $${TROU}$ et $\delta(0)=1$.`,
      check: formule(t`$\det e^{(t+h)A}=\det e^{tA}\,\det e^{hA}$, et $\det(I+hA)=1+h\operatorname{tr}A+O(h^2)$. On note $T=\operatorname{tr}A$ et $D=\delta(t)$.`, t`\delta'(t)=`, 'T*D', {
        vars: ['T', 'D'],
        noms: { T: t`\operatorname{tr}(A)`, D: t`\delta(t)` },
        pieges: [{ valeur: 'T', message: t`C'est la dérivée en $t=0$ seulement : ailleurs, le facteur $\det e^{tA}$ reste.` }],
      }),
    },
    {
      node: 'det',
      masque: t`$\det e^{A}=$ $${TROU}$.`,
      check: formule(t`Résous $\delta'=\operatorname{tr}(A)\,\delta$, $\delta(0)=1$, puis prends $t=1$. On note $T=\operatorname{tr}A$.`, t`\det e^{A}=`, 'exp(T)', {
        vars: ['T'],
        noms: { T: t`\operatorname{tr}A` },
        pieges: [{ valeur: '1+T', message: t`C'est le développement à l'ordre $1$, pas la solution de l'équation.` }],
      }),
    },
  ],
  'demonstration:noether': [
    {
      node: 'leibniz',
      masque: t`$p_i\frac{d\eta^i}{dt}=\frac{d}{dt}\big(p_i\eta^i\big)$ $${TROU}$.`,
      check: formule(t`On note $F=\frac{d}{dt}(p_i\eta^i)$, $\eta=\eta^i$ et $P=\frac{dp_i}{dt}$. Écris tout le membre de droite.`, t`p_i\frac{d\eta^i}{dt}=`, 'F-P*eta', {
        vars: ['F', 'P', 'eta'],
        noms: { F: t`\tfrac{d}{dt}(p_i\eta^i)`, P: t`\tfrac{dp_i}{dt}`, eta: t`\eta^i` },
        pieges: [{ valeur: 'F+P*eta', message: t`$(p\eta)'=p'\eta+p\eta'$ : en isolant $p\eta'$, le terme $p'\eta$ passe avec un signe moins.` }],
      }),
    },
  ],
  'demonstration:flot-hamiltonien': [
    {
      node: 'pb',
      masque: t`Pour $f$ lisse et $\gamma$ courbe intégrale (un degré de liberté) : $\frac{d}{dt}f(\gamma(t))=\{f,H\}=$ $${TROU}$ ; de même en sommant sur $i$.`,
      check: formule(t`Dérive $f(q(t),p(t))$ avec $q'=\partial_pH$ et $p'=-\partial_qH$.`, t`\{f,H\}=`, 'fq*Hp-fp*Hq', {
        vars: ['fq', 'fp', 'Hq', 'Hp'],
        noms: { fq: t`\partial_qf`, fp: t`\partial_pf`, Hq: t`\partial_qH`, Hp: t`\partial_pH` },
        pieges: [
          { valeur: 'fp*Hq-fq*Hp', message: t`Le signe est inversé : teste $f=q$, qui doit donner $q'=\partial_pH$.` },
          { valeur: 'fq*Hp+fp*Hq', message: t`$p'=-\partial_qH$ : avec un signe plus, $H$ ne serait pas conservée.` },
        ],
      }),
    },
  ],
  'demonstration:symetries-edo': [
    {
      node: 'flot',
      masque: t`Dans les coordonnées $(r,s)$, $X=\partial_s$ : le flot est $(r,s)\mapsto(r,\,$ $${TROU}$ $)$.`,
      check: formule(t`$X(r)=0$ et $X(s)=1$ : suis le champ pendant une durée $\varepsilon$.`, t`s\mapsto`, 's+epsilon', {
        vars: ['r', 's', 'epsilon'],
        noms: { epsilon: t`\varepsilon` },
        pieges: [{ valeur: 'epsilon*s', message: t`$s'=1$ donne une translation ; une dilatation viendrait de $s'=s$.` }],
      }),
    },
  ],

  /* Spineurs */
  'clifford.intermediaire': [
    {
      node: 'polar',
      masque: t`$v\cdot w+w\cdot v=$ $${TROU}$.`,
      check: formule(t`Développe $(v+w)\cdot(v+w)=-|v+w|^2$ et retranche $v\cdot v=-|v|^2$ et $w\cdot w=-|w|^2$.`, t`v\cdot w+w\cdot v=`, '-2<v,w>', {
        vecteurs: ['v', 'w'],
        pieges: [
          { valeur: '2<v,w>', message: t`Dans cette convention, un vecteur a un carré **négatif** : $v\cdot v=-|v|^2$.` },
          { valeur: '-<v,w>', message: t`$|v+w|^2=|v|^2+2\langle v,w\rangle+|w|^2$ : le double produit garde son facteur $2$.` },
        ],
      }),
    },
    {
      node: 'norme',
      masque: t`$|v\cdot\psi|^2=-\langle\psi,v\cdot v\cdot\psi\rangle=$ $${TROU}$.`,
      check: formule(t`Utilise $v\cdot v\cdot\psi=-|v|^2\psi$. On note $V=|v|$ et $P=|\psi|$.`, t`|v\cdot\psi|^2=`, 'V^2*P^2', {
        vars: ['V', 'P'],
        positifs: ['V', 'P'],
        noms: { V: '|v|', P: t`|\psi|` },
        pieges: [{ valeur: '-V^2*P^2', message: t`Deux signes moins se compensent : celui de l'antiadjonction et celui de $v\cdot v$. Un carré de norme est positif.` }],
      }),
    },
  ],
  'clifford.difficile': [
    {
      node: 'refl',
      masque: t`$a\cdot x\cdot a=$ $${TROU}$ : c'est la réflexion par rapport à $a^\perp$.`,
      check: formule(t`Écris $a\cdot x=-x\cdot a-2\langle x,a\rangle$, puis multiplie à droite par $a$, avec $a\cdot a=-1$.`, t`a\cdot x\cdot a=`, 'x-2<x,a>a', {
        vecteurs: ['x', 'a'],
        pieges: [
          { valeur: 'x-<x,a>a', message: t`C'est la projection sur $a^\perp$. La réflexion va deux fois plus loin, de l'autre côté du miroir.` },
          { valeur: '2<x,a>a-x', message: t`C'est le demi-tour d'axe $a$ : $a$ y reste fixe, alors qu'une réflexion par rapport à $a^\perp$ envoie $a$ sur $-a$.` },
        ],
      }),
    },
    {
      node: 'rot',
      masque: t`$g\cdot x\cdot g^{-1}=b\cdot(a\cdot x\cdot a)\cdot b$ est la rotation d'angle $\beta$ dans le plan $(a,b)$, avec $\beta$ à trouver.`,
      check: formule(t`Deux réflexions successives, dont les miroirs font un angle $\alpha$.`, t`\beta=`, '2alpha', {
        vars: ['alpha'],
        pieges: [{ valeur: 'alpha', message: t`Suis l'image de $a$ : le premier miroir l'envoie sur $-a$, le second sur un vecteur à l'angle $2\alpha$.` }],
      }),
    },
    {
      node: 'g',
      masque: t`$g=b\cdot a=$ $${TROU}$.`,
      check: formule(t`Développe $(\cos\alpha\,a+\sin\alpha\,c)\cdot a$, avec $a\cdot a=-1$. On note $m=c\cdot a$.`, t`b\cdot a=`, '-cos(alpha)+sin(alpha)*m', {
        vars: ['alpha', 'm'],
        noms: { m: t`(c\cdot a)` },
        pieges: [{ valeur: 'cos(alpha)+sin(alpha)*m', message: t`$a\cdot a=-1$, et non $+1$.` }],
      }),
    },
  ],
  'dirac-cercle.difficile': [
    {
      node: 'vp',
      masque: t`$e_\lambda(s)=L^{-1/2}e^{-i\lambda s}$ est vecteur propre pour $\lambda=\frac kr$ si $\varepsilon=1$, et $\lambda=$ $${TROU}$ si $\varepsilon=-1$, $k\in\mathbb Z$.`,
      check: formule(t`La condition $e_\lambda(L)=-e_\lambda(0)$, avec $L=2\pi r$, s'écrit $2\pi r\lambda=2\pi k+\pi$ (au signe de $k$ près).`, t`\lambda=`, '(k+1/2)/r', {
        vars: ['k', 'r'],
        positifs: ['r'],
        pieges: [
          { valeur: 'k/r', message: t`C'est le cas $\varepsilon=+1$ : pour $\varepsilon=-1$, la phase doit valoir $\pi$ de plus.` },
          { valeur: '(2k+1)/r', message: t`Divise par $2\pi r$, et non par $\pi r$.` },
        ],
      }),
    },
  ],
  'lichnerowicz.difficile': [
    {
      node: 'scal',
      masque: t`$\sum_{i,l}\operatorname{Ric}_{il}\,e_i\cdot e_l=$ $${TROU}$.`,
      check: formule(t`$\operatorname{Ric}$ est symétrique : pour $i\ne l$, $e_i\cdot e_l+e_l\cdot e_i=0$. Il reste $e_i\cdot e_i=-1$. On note $R=\sum_i\operatorname{Ric}_{ii}$.`, t`\sum_{i,l}\operatorname{Ric}_{il}\,e_i\cdot e_l=`, '-R', {
        vars: ['R'],
        pieges: [{ valeur: 'R', message: t`$e_i\cdot e_i=-1$ : chaque terme diagonal change de signe.` }],
      }),
    },
  ],
  'conditions-bord.difficile': [
    {
      node: 'forme',
      masque: t`$\langle\nu\cdot\psi,\psi\rangle=-i\langle s\psi,\psi\rangle=$ $${TROU}$.`,
      check: formule(t`$s$ vaut $+1$ sur l'image de $P_+$ et $-1$ sur celle de $P_-$, et ces images sont orthogonales. On note $a=|P_+\psi|$ et $b=|P_-\psi|$.`, t`\langle\nu\cdot\psi,\psi\rangle=`, '-i*(a^2-b^2)', {
        vars: ['a', 'b'],
        positifs: ['a', 'b'],
        noms: { a: t`|P_+\psi|`, b: t`|P_-\psi|` },
        complexe: true,
        pieges: [
          { valeur: '-i*(a^2+b^2)', message: t`$s=-1$ sur l'image de $P_-$ : les deux carrés se retranchent.` },
          { valeur: 'a^2-b^2', message: t`C'est $\langle s\psi,\psi\rangle$ : comme $s=i\nu\cdot$, on a $\nu\cdot=-i\,s$.` },
        ],
      }),
    },
  ],
  'reilly-spinorielle.difficile': [
    {
      node: 'bord',
      masque: t`$\nu\cdot D\psi+\nabla_\nu\psi=$ $${TROU}$.`,
      check: formule(t`Reporte la formule de Gauss dans la somme : le terme de courbure fait apparaître $\sum_ae_a\cdot S(e_a)=-H$. On note $E=\mathcal D\psi$ et $p=\psi$.`, t`\nu\cdot D\psi+\nabla_\nu\psi=`, 'E-H/2 p', {
        vars: ['H'],
        vecteurs: ['E', 'p'],
        noms: { E: t`\mathcal D\psi`, p: t`\psi` },
        pieges: [
          { valeur: 'E+H/2 p', message: t`Teste la boule unité et un spineur constant : le membre de gauche est nul, $H=n$, et $\mathcal D\psi=\frac n2\psi$. Il faut donc un signe moins.` },
          { valeur: 'E-H p', message: t`La formule de Gauss porte un facteur $\frac12$.` },
        ],
      }),
    },
  ],
  'borne-bord.difficile': [
    {
      node: 'moitie',
      masque: t`$\|P_-\psi\|=\|P_+\psi\|=\|\varphi_+\|$, donc $\int_\Sigma|\psi|^2=$ $${TROU}$.`,
      check: formule(t`$P_+\psi$ et $P_-\psi$ sont orthogonaux en chaque point. On note $N=\|\varphi_+\|$.`, t`\int_\Sigma|\psi|^2=`, '2N^2', {
        vars: ['N'],
        positifs: ['N'],
        noms: { N: t`\|\varphi_+\|` },
        pieges: [
          { valeur: '4N^2', message: t`Pythagore additionne les carrés : $N^2+N^2$, et non $(N+N)^2$.` },
          { valeur: 'N^2', message: t`Il y a deux moitiés de même norme, $P_+\psi$ et $P_-\psi$.` },
        ],
      }),
    },
  ],
  'donnees-initiales.intermediaire': [
    {
      node: 'vpA',
      masque: t`Les valeurs propres de $A$ sont $\frac12(\mu+|J|)$ et $${TROU}$.`,
      check: formule(t`$A=\frac12(\mu+J\cdot\tau)$, et les valeurs propres de $J\cdot\tau$ sont $|J|$ et $-|J|$. On note $j=|J|$.`, t`\text{seconde valeur propre}=`, '(mu-j)/2', {
        vars: ['mu', 'j'],
        positifs: ['j'],
        noms: { j: '|J|' },
        pieges: [{ valeur: 'mu-j', message: t`Le facteur $\frac12$ de $A$ porte sur les deux termes.` }],
      }),
    },
    {
      node: 'valeur',
      masque: t`Pour $\mu=5$ et $J=(3,4,0)$, les deux valeurs propres se calculent.`,
      check: nombres(t`Calcule $|J|$, puis $\frac12(\mu-|J|)$ et $\frac12(\mu+|J|)$.`, ['la plus petite', 'la plus grande'], ['0', '5']),
    },
  ],
  'donnees-initiales.difficile': [
    {
      node: 'Dt',
      masque: t`$\widetilde D=D+c\,\tau$, avec un coefficient à trouver.`,
      check: formule(t`$\widetilde D\psi=\sum_ie_i\cdot\big(\nabla_i\psi+\frac12K(e_i)\cdot\tau\psi\big)$, et $\sum_ie_i\cdot K(e_i)=-\operatorname{tr}K$ car $K$ est symétrique. On note $k=\operatorname{tr}K$.`, 'c=', '-k/2', {
        vars: ['k'],
        pieges: [
          { valeur: 'k/2', message: t`$e_i\cdot e_i=-1$ : la trace apparaît avec un signe moins.` },
          { valeur: '-k', message: t`Le tenseur $K$ entre avec un facteur $\frac12$ dans la connexion modifiée.` },
        ],
      }),
    },
  ],
  'raulot.difficile': [
    {
      node: 'carre',
      masque: t`$\frac12|\nabla\psi+X\otimes\psi|^2=$ $${TROU}$.`,
      check: formule(
        t`Développe le carré ; le double produit $2\operatorname{Re}\langle\nabla_X\psi,\psi\rangle$ est la dérivée de $|\psi|^2$ dans la direction $X$. On note $a=|\nabla\psi|^2$, $b=|X|^2|\psi|^2$ et $c=X(|\psi|^2)$.`,
        t`\tfrac12|\nabla\psi+X\otimes\psi|^2=`,
        'a/2+b/2+c/2',
        {
          vars: ['a', 'b', 'c'],
          noms: { a: t`|\nabla\psi|^2`, b: t`|X|^2|\psi|^2`, c: t`X(|\psi|^2)` },
          pieges: [
            { valeur: 'a/2+b/2+c', message: t`$X(|\psi|^2)=2\operatorname{Re}\langle\nabla_X\psi,\psi\rangle$ contient déjà le facteur $2$ du double produit.` },
            { valeur: 'a/2+b/2', message: t`Le double produit n'est pas nul : c'est lui qui fera apparaître $\operatorname{div}X$ et $\langle X,\nu\rangle$.` },
          ],
        },
      ),
    },
  ],
};
