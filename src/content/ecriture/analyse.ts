import { formule, nombre, nombres, TROU, type Ecriture } from './types';

const t = String.raw;

/** Analyse fonctionnelle, EDP et opérateurs. */
export const ECRITURE_ANALYSE: Ecriture = {
  'demonstration:projection': [
    {
      node: 's-para',
      masque: t`$\|p_n-p_m\|^2=\alpha\,\|x-p_n\|^2+\beta\,\|x-p_m\|^2+\gamma\,\big\|x-\frac{p_n+p_m}2\big\|^2$, avec trois nombres à trouver.`,
      check: nombres(
        t`Pose $a=x-p_n$ et $b=x-p_m$. Développe $\|a+b\|^2+\|a-b\|^2$, puis isole $\|a-b\|^2=\|p_n-p_m\|^2$.`,
        ['α', 'β', 'γ'],
        ['2', '2', '-4'],
      ),
    },
    {
      node: 's-cauchy',
      masque: t`$\|p_n-p_m\|^2\le$ $${TROU}$ $\to 0$ : la suite $(p_n)$ est de Cauchy.`,
      check: formule(t`On note $a=\|x-p_n\|$ et $b=\|x-p_m\|$. Remplace la distance au milieu par sa borne $d$.`, t`\|p_n-p_m\|^2\le`, '2a^2+2b^2-4d^2', {
        vars: ['a', 'b', 'd'],
        pieges: [
          { valeur: '2a^2+2b^2+4d^2', message: t`Le milieu est à distance **au moins** $d$ : $-4\|\cdot\|^2\le-4d^2$. Le signe reste négatif.` },
          { valeur: '2a^2+2b^2-d^2', message: t`Le coefficient $4$ de l'identité du parallélogramme a disparu.` },
          { valeur: '2a^2+2b^2-4d', message: t`La borne porte sur la distance : c'est son carré, $d^2$, qui entre ici.` },
        ],
      }),
    },
  ],
  'demonstration:riesz': [
    {
      node: 'decomp',
      masque: t`Pour tout $v\in H$ : $v-\lambda z\in F$, pour un nombre $\lambda$ à trouver.`,
      check: formule(t`$F$ est le noyau de $\ell$ : cherche $\lambda$ tel que $\ell(v-\lambda z)=0$.`, t`\lambda=`, 'ell(v)/ell(z)', {
        vecteurs: ['v', 'z'],
        formes: [{ nom: 'ell', type: 'lineaire' }],
        noms: { ell: t`\ell` },
        pieges: [
          { valeur: 'ell(v)', message: t`$\ell(v-\ell(v)z)=\ell(v)\,(1-\ell(z))$ : ce n'est nul pour tout $v$ que si $\ell(z)=1$.` },
          { valeur: '<v,z>/|z|^2', juste: true, message: t`Ces deux nombres sont égaux, mais c'est justement ce qu'on cherche à démontrer. Ici, sers-toi seulement de $\ell$.` },
        ],
      }),
    },
    {
      node: 'c1-w',
      masque: t`Dans le cas 2, $w=$ $${TROU}$ convient : $\ell(v)=\langle v,w\rangle$ pour tout $v$.`,
      check: formule(t`D'après la ligne précédente, $\ell(v)=\frac{\ell(z)}{\|z\|^2}\langle v,z\rangle$. Fais entrer le nombre dans le produit scalaire.`, 'w=', 'ell(z)/|z|^2 z', {
        vecteurs: ['z'],
        formes: [{ nom: 'ell', type: 'lineaire' }],
        noms: { ell: t`\ell` },
        pieges: [
          { valeur: 'ell(z) z', message: t`Teste $v=z$ : $\langle z,\ell(z)z\rangle=\ell(z)\|z\|^2$. Il manque une division par $\|z\|^2$.` },
          { valeur: 'z/|z|^2', message: t`Teste $v=z$ : tu trouves $1$ au lieu de $\ell(z)$.` },
        ],
      }),
    },
  ],
  'stampacchia.intermediaire': [
    {
      node: 'contr',
      masque: t`$\|T_\rho u-T_\rho v\|^2\le q\,\|u-v\|^2$ pour tous $u,v\in K$, avec un facteur $q$ à trouver.`,
      check: formule(
        t`Pose $w=u-v$ et développe $\|w-\rho Bw\|^2$. Utilise ensuite $\langle Bw,w\rangle\ge\alpha\|w\|^2$ et $\|Bw\|\le M\|w\|$.`,
        'q=',
        '1-2rho*alpha+rho^2*M^2',
        {
          vars: ['rho', 'alpha', 'M'],
          positifs: ['rho', 'alpha', 'M'],
          pieges: [
            { valeur: '(1-rho*alpha)^2', message: t`Le carré $\rho^2\|Bw\|^2$ se majore avec $M$, pas avec $\alpha$ : la coercivité minore $\langle Bw,w\rangle$, elle ne majore pas $\|Bw\|$.` },
            { valeur: '1+2rho*alpha+rho^2*M^2', message: t`Le double produit de $\|w-\rho Bw\|^2$ est $-2\rho\langle Bw,w\rangle$ : c'est lui qui fait baisser la norme.` },
            { valeur: '1+rho^2*M^2', message: t`Il manque le double produit $-2\rho\langle Bw,w\rangle\le-2\rho\alpha\|w\|^2$.` },
          ],
        },
      ),
    },
    {
      node: 'cond',
      masque: t`Ce facteur est strictement inférieur à $1$ si et seulement si $0<\rho<\rho_{\max}$, avec une borne à trouver.`,
      check: formule(t`Résous $-2\rho\alpha+\rho^2M^2<0$ pour $\rho>0$.`, t`\rho_{\max}=`, '2alpha/M^2', {
        vars: ['alpha', 'M'],
        positifs: ['alpha', 'M'],
        pieges: [
          { valeur: '2alpha/M', message: t`C'est $M^2$ qui multiplie $\rho^2$ : après simplification par $\rho$, il reste $\rho M^2<2\alpha$.` },
          { valeur: 'alpha/M^2', message: t`C'est la valeur de $\rho$ qui rend le facteur le plus petit, pas la borne au-delà de laquelle il dépasse $1$.` },
        ],
      }),
    },
  ],
  'banach-steinhaus.difficile:variante': [
    {
      node: 'h-homog',
      masque: t`$\|T_ix\|_Y=\frac{\|x\|_X}r\|T_iz\|_Y\le$ $${TROU}$.`,
      check: formule(t`On a $\|T_iz\|_Y\le2m$ pour $z=\frac{r}{\|x\|}x$, de norme $r$. On note $N=\|x\|_X$.`, t`\|T_ix\|_Y\le`, '2m*N/r', {
        vars: ['m', 'N', 'r'],
        positifs: ['N', 'r'],
        noms: { m: 'm_0' },
        pieges: [{ valeur: '2m*r/N', message: t`Le rapport est inversé : $x=\frac{\|x\|}rz$, donc $\|T_ix\|=\frac{\|x\|}r\|T_iz\|$.` }],
      }),
    },
  ],
  'application-ouverte.difficile:variante': [
    {
      node: 'i-serie',
      masque: t`La série $\sum_nx_n$ converge dans $X$ vers un point $x$ tel que $\|x\|_X<C$, avec une constante à trouver.`,
      check: nombre(t`On a $\|x_n\|_X<2^{-n}$ pour $n\ge1$. Que vaut $C=\sum_{n\ge1}2^{-n}$ ?`, '1'),
    },
  ],
  'poincare.facile': [
    {
      node: 'cs',
      masque: t`Pour tout $x\in[0,1]$ : $|\varphi(x)|^2\le$ $${TROU}$.`,
      check: formule(t`Applique Cauchy–Schwarz à $\varphi(x)=\int_0^x1\cdot\varphi'(s)\,ds$. On note $N=\|\varphi'\|^2_{L^2}$.`, t`|\varphi(x)|^2\le`, 'x*N', {
        vars: ['x', 'N'],
        positifs: ['x', 'N'],
        pieges: [
          { valeur: 'N', juste: true, message: t`C'est vrai aussi, mais tu perds le facteur $\int_0^x1^2\,ds$, qui donnera une meilleure constante.` },
          { valeur: 'sqrt(x)*N', message: t`La racine $\sqrt x$ apparaît avant d'élever au carré. Ici, tout est au carré.` },
          { valeur: 'x^2*N', message: t`$\int_0^x1^2\,ds=x$, et non $x^2$.` },
        ],
      }),
    },
  ],
  'poincare.facile:variante': [
    {
      node: 'cs',
      masque: t`Pour tout $x\in[0,L]$ : $|\varphi(x)|^2\le x\int_0^x|\varphi'(s)|^2\,ds\le$ $${TROU}$.`,
      check: formule(t`Majore $x$ et l'intégrale par leur valeur sur tout $[0,L]$. On note $N=\|\varphi'\|^2_{L^2}$.`, t`|\varphi(x)|^2\le`, 'L*N', {
        vars: ['L', 'N'],
        positifs: ['L', 'N'],
        pieges: [{ valeur: 'N', message: t`Sur $]0,L[$, le facteur $x$ peut dépasser $1$ : il se majore par $L$.` }],
      }),
    },
    {
      node: 'int',
      masque: t`Pour tout $\varphi\in C^\infty_c(]0,L[)$ : $\|\varphi\|_{L^2}\le C\,\|\varphi'\|_{L^2}$, avec une constante à trouver.`,
      check: formule(t`Intègre $|\varphi(x)|^2\le L\,\|\varphi'\|^2_{L^2}$ sur $]0,L[$, puis prends la racine.`, 'C=', 'L', {
        vars: ['L'],
        positifs: ['L'],
        pieges: [
          { valeur: 'sqrt(L)', message: t`L'intégration sur $]0,L[$ apporte un second facteur $L$ : $\|\varphi\|^2\le L\cdot L\,\|\varphi'\|^2$.` },
          { valeur: 'L^2', message: t`C'est la constante des carrés : il reste à prendre la racine.` },
        ],
      }),
    },
  ],
  'poincare-wirtinger.intermediaire': [
    {
      node: 'vn',
      masque: t`$v_n=\frac{u_n-(u_n)_\Omega}{\|u_n-(u_n)_\Omega\|_{L^2}}$ est bien défini, et $(v_n)_\Omega=0$, $\|v_n\|_{L^2}=1$, $\|\nabla v_n\|_{L^2}<\frac1n$ ; donc $\|v_n\|^2_{H^1}<$ $${TROU}$ $\le2$.`,
      check: formule(t`Additionne les carrés des deux normes.`, t`\|v_n\|^2_{H^1}<`, '1+1/n^2', {
        vars: ['n'],
        positifs: ['n'],
        pieges: [{ valeur: '1+1/n', message: t`La norme de $H^1$ additionne des carrés : $\|\nabla v_n\|^2<\frac1{n^2}$.` }],
      }),
    },
  ],
  'lax-milgram.difficile': [
    {
      node: 'estim',
      masque: t`Cette solution vérifie $\|u\|_V\le$ $${TROU}$.`,
      check: formule(t`Prends $v=u$ dans l'équation : $\alpha\|u\|^2\le a(u,u)=\langle f,u\rangle\le N\|u\|$, avec $N=\|f\|_{V'}$.`, t`\|u\|_V\le`, 'N/alpha', {
        vars: ['N', 'alpha'],
        positifs: ['N', 'alpha'],
        pieges: [{ valeur: 'N/alpha^2', message: t`Une seule division par $\alpha$ : on simplifie par $\|u\|$, pas par $\alpha$.` }],
      }),
    },
  ],
  'lax-milgram.difficile:variante': [
    {
      node: 'dev',
      masque: t`$\|T(u)-T(v)\|_V^2=$ $${TROU}$.`,
      check: formule(t`Développe $\|w-\rho Bw\|^2$.`, t`\|w-\rho Bw\|^2=`, '|w|^2-2rho<B(w),w>+rho^2|B(w)|^2', {
        vars: ['rho'],
        vecteurs: ['w'],
        formes: [{ nom: 'B', type: 'operateur' }],
        evite: [{ motif: '|w-rho B(w)|', message: 'C’est le membre de gauche, recopié. Développe le carré.' }],
        pieges: [
          { valeur: '|w|^2+rho^2|B(w)|^2', message: t`Il manque le double produit $-2\rho\langle Bw,w\rangle$ : c'est là que sert la coercivité.` },
          { valeur: '|w|^2-rho<B(w),w>+rho^2|B(w)|^2', message: t`Le double produit compte deux fois : $\langle w,\rho Bw\rangle$ et $\langle\rho Bw,w\rangle$.` },
        ],
      }),
    },
  ],
  'trace.intermediaire': [
    {
      node: 'borne',
      masque: t`Pour tout $w\in H^1(]0,1[)$ et tout $x\in[0,1]$ : $|w(x)|\le C\,\|w\|_{H^1}$, avec une constante à trouver.`,
      check: formule(t`On a $|w(x)|\le a+b$, avec $a=\|w\|_{L^2}$ et $b=\|w'\|_{L^2}$. Quel est le plus petit $C$ tel que $a+b\le C\sqrt{a^2+b^2}$ ?`, 'C=', 'sqrt(2)', {
        pieges: [
          { valeur: '2', juste: true, message: t`C'est vrai, mais trop large : Cauchy–Schwarz avec les poids $(1,1)$ donne mieux.` },
          { valeur: '1', message: t`Avec $a=b=1$ : $a+b=2$ dépasse $\sqrt{a^2+b^2}=\sqrt2$.` },
        ],
      }),
    },
  ],
  'rellich.intermediaire': [
    {
      node: 'aa',
      masque: t`Pour $v\in H^1_0(]0,1[)$ et $x,y\in[0,1]$ : $|v(x)-v(y)|\le$ $${TROU}$ et $|v(x)|\le\|v'\|_{L^2}$.`,
      check: formule(t`Écris $v(x)-v(y)=\int_y^xv'$ et applique Cauchy–Schwarz. On note $d=|x-y|$ et $N=\|v'\|_{L^2}$.`, t`|v(x)-v(y)|\le`, 'sqrt(d)*N', {
        vars: ['d', 'N'],
        positifs: ['d', 'N'],
        pieges: [
          { valeur: 'd*N', message: t`$N$ est une norme $L^2$, pas un maximum de $|v'|$ : Cauchy–Schwarz ne donne que $\sqrt d$.` },
          { valeur: 'N', message: t`Cette borne ne tend pas vers $0$ quand $x\to y$ : elle ne donne pas l'équicontinuité.` },
        ],
      }),
    },
  ],
  'regularite-elliptique.intermediaire': [
    {
      node: 'estim',
      masque: t`$\|u\|_{H^2}^2=\|u\|_{L^2}^2+\|u'\|_{L^2}^2+\|u''\|_{L^2}^2\le C\,\|f\|_{L^2}^2$, avec une constante à trouver.`,
      check: nombre(t`Chacun des trois termes se majore par $\|f\|^2_{L^2}$, d'après les lignes précédentes et $u''=-f$.`, '3'),
    },
  ],
  'plancherel.facile': [
    {
      node: 'res',
      masque: t`$\widehat{u'}(\xi)=$ $${TROU}$.`,
      check: formule(t`On note $U=\hat u(\xi)$. L'intégration par parties a donné $\int e^{-ix\xi}u'=i\xi\int e^{-ix\xi}u$.`, t`\widehat{u'}(\xi)=`, 'i*xi*U', {
        vars: ['xi', 'U'],
        noms: { U: t`\hat u(\xi)` },
        complexe: true,
        pieges: [
          { valeur: '-i*xi*U', message: t`Le signe change deux fois : une fois par l'intégration par parties, une fois en dérivant $e^{-ix\xi}$.` },
          { valeur: '2*pi*i*xi*U', message: t`Avec cette normalisation, l'exponentielle est $e^{-ix\xi}$, sans $2\pi$.` },
        ],
      }),
    },
  ],
  'plancherel.facile:variante': [
    {
      node: 'res',
      masque: t`$(\hat u)'(\xi)=$ $${TROU}$ pour tout $\xi\in\mathbb R$.`,
      check: formule(t`Dériver sous l'intégrale fait descendre $-ix$. On note $W=\widehat{xu}(\xi)$.`, t`(\hat u)'(\xi)=`, '-i*W', {
        vars: ['W'],
        noms: { W: t`\widehat{xu}(\xi)` },
        complexe: true,
        pieges: [{ valeur: 'i*W', message: t`$\partial_\xi e^{-ix\xi}=-ix\,e^{-ix\xi}$ : le signe moins reste.` }],
      }),
    },
  ],
  'gagliardo.intermediaire': [
    {
      node: 'e-echelle',
      masque: t`Pour $\xi\neq0$ et $\omega=\xi/|\xi|$ : $\Phi(\xi)=|\xi|^{\beta}\displaystyle\int_{\mathbb R^d}\frac{|e^{i\omega\cdot z}-1|^2}{|z|^{d+2s}}\,dz$, avec un exposant à trouver.`,
      check: formule(t`Pose $z=|\xi|h$ : le dénominateur donne $|\xi|^{d+2s}$ et $dh=|\xi|^{-d}\,dz$.`, t`\beta=`, '2s', {
        vars: ['s', 'd'],
        pieges: [
          { valeur: 'd+2s', message: t`Tu oublies le jacobien : $dh=|\xi|^{-d}\,dz$ retire $d$ à l'exposant.` },
          { valeur: 'd-2s', message: t`Le dénominateur $|h|^{d+2s}=|z|^{d+2s}/|\xi|^{d+2s}$ apporte $|\xi|^{+(d+2s)}$.` },
        ],
      }),
    },
  ],
  'gagliardo.difficile': [
    {
      node: 'c-zero',
      masque: t`$\displaystyle\int_0^1r^{-1-2s}F(r)\,dr\le A\int_0^1r^{1-2s}\,dr=$ $${TROU}$ $<+\infty$.`,
      check: formule(t`Intègre la puissance $r^{1-2s}$ entre $0$ et $1$, avec $0<s<1$.`, t`A\int_0^1r^{1-2s}\,dr=`, 'A/(2-2s)', {
        vars: ['A', 's'],
        pieges: [
          { valeur: 'A/(1-2s)', message: t`La primitive de $r^{1-2s}$ est $\frac{r^{2-2s}}{2-2s}$ : l'exposant augmente de $1$.` },
          { valeur: 'A', message: t`Il faut diviser par le nouvel exposant, $2-2s$.` },
        ],
      }),
    },
    {
      node: 'c-inf',
      masque: t`$\displaystyle\int_1^{+\infty}r^{-1-2s}F(r)\,dr\le4|S^{d-1}|\int_1^{+\infty}r^{-1-2s}\,dr=$ $${TROU}$ $<+\infty$.`,
      check: formule(t`Intègre $r^{-1-2s}$ entre $1$ et $+\infty$. On note $S=|S^{d-1}|$.`, t`4S\int_1^{+\infty}r^{-1-2s}\,dr=`, '2S/s', {
        vars: ['S', 's'],
        pieges: [
          { valeur: '4S/s', message: t`$\int_1^{+\infty}r^{-1-2s}\,dr=\frac1{2s}$ : il reste un facteur $2$ à simplifier.` },
          { valeur: '-2S/s', message: t`Le signe moins de la primitive disparaît : la borne basse compte négativement.` },
        ],
      }),
    },
  ],
  'dualite-interpolation.intermediaire': [
    {
      node: 'e-conj',
      masque: t`$p$ et $q=\frac1\theta$ appartiennent à $]1,+\infty[$ et vérifient $\frac1p+\frac1q=1$, avec $p$ à trouver.`,
      check: formule(t`Résous $\frac1p+\theta=1$.`, 'p=', '1/(1-theta)', {
        vars: ['theta'],
        pieges: [{ valeur: '1-theta', message: t`C'est $\frac1p$ qui vaut $1-\theta$.` }],
      }),
    },
  ],
  'dualite-interpolation.intermediaire:variante': [
    {
      node: 'e-conj',
      masque: t`$p$ et $q=\frac1\theta$ sont finis et conjugués, avec $p$ à trouver.`,
      check: formule(t`Résous $\frac1p+\theta=1$.`, 'p=', '1/(1-theta)', {
        vars: ['theta'],
        pieges: [{ valeur: '1-theta', message: t`C'est $\frac1p$ qui vaut $1-\theta$.` }],
      }),
    },
    {
      node: 'e-gn',
      masque: t`Pour $u\in H^2(\mathbb R)$ : $\|u'\|_{L^2}\le\|u\|^{1-\theta}_{L^2}\|u''\|^{\theta}_{L^2}$, pour un $\theta$ à trouver.`,
      check: nombre(t`Ici $a=0$, $b=2$, et $c=(1-\theta)a+\theta b$ doit valoir $1$ (une dérivée).`, '1/2'),
    },
  ],
  'injections-fractionnaires.intermediaire': [
    {
      node: 'c-sup',
      masque: t`$\sup|v|\le$ $${TROU}$.`,
      check: formule(t`Combine la définition de $v$ et $\int|\hat u|\le I_s^{1/2}\|u\|_{H^s}$. On note $N=\|u\|_{H^s}$.`, t`\sup|v|\le`, '(2pi)^(-d/2)*sqrt(I)*N', {
        vars: ['d', 'I', 'N'],
        positifs: ['d', 'I', 'N'],
        noms: { I: 'I_s' },
        pieges: [
          { valeur: 'sqrt(I)*N', message: t`Il manque le facteur $(2\pi)^{-d/2}$ de la transformée inverse.` },
          { valeur: '(2pi)^(-d/2)*I*N', message: t`Cauchy–Schwarz donne la racine de $I_s$.` },
        ],
      }),
    },
  ],
  'injections-fractionnaires.intermediaire:variante': [
    {
      node: 'c-phase',
      masque: t`Pour $a,b\in\mathbb R$ : $|e^{ia}-e^{ib}|\le\min(2,|a-b|)\le$ $${TROU}$.`,
      check: formule(t`Écris $m=m^{1-\alpha}m^{\alpha}$ pour $m=\min(2,\delta)$, avec $\delta=|a-b|$ ; majore le premier facteur par $2$, le second par $\delta$.`, t`\min(2,\delta)\le`, '2^(1-alpha)*delta^alpha', {
        vars: ['alpha', 'delta'],
        positifs: ['alpha', 'delta'],
        pieges: [
          { valeur: 'delta^alpha', message: t`Pour $\delta=2$, le minimum vaut $2$ alors que $2^\alpha<2$ : le facteur $2^{1-\alpha}$ est nécessaire.` },
          { valeur: '2^alpha*delta^(1-alpha)', juste: true, message: t`Vrai aussi, mais on veut la puissance $\alpha$ sur $\delta$, pour obtenir la régularité höldérienne d'ordre $\alpha$.` },
        ],
      }),
    },
  ],
  'gronwall.intermediaire': [
    {
      node: 'l-log',
      masque: t`Si $a>0$ : $z\ge a>0$, $\log z$ est absolument continue et $(\log z)'=$ $${TROU}$ $\le b$ presque partout, d'où $z(t)\le a\,e^{B(t)}$.`,
      check: formule(t`Dérive le logarithme, sachant que $z'=by$.`, t`(\log z)'=`, 'b*y/z', {
        vars: ['b', 'y', 'z'],
        positifs: ['z'],
        pieges: [
          { valeur: 'b*y', message: t`C'est $z'$ : la dérivée du logarithme divise encore par $z$.` },
          { valeur: 'b', message: t`C'est la majoration, pas l'égalité : on n'a que $y\le z$.` },
        ],
      }),
    },
  ],
  'spectral-compact.intermediaire': [
    {
      node: 'boule',
      masque: t`La boule unité fermée $B$ de $E_\lambda$ vérifie $B=c\,K(B)$, avec un nombre à trouver.`,
      check: formule(t`Sur $E_\lambda$, $Ku=\lambda u$ : exprime $u$ à partir de $Ku$.`, 'c=', '1/lambda', {
        vars: ['lambda'],
        pieges: [{ valeur: 'lambda', message: t`$K(B)=\lambda B$, donc $B=\frac1\lambda K(B)$ : c'est ici que sert $\lambda\ne0$.` }],
      }),
    },
  ],
  'spectral-compact.intermediaire:variante': [
    {
      node: 'ecart',
      masque: t`Pour $n\neq m$ : $\|Ke_n-Ke_m\|^2=$ $${TROU}$ $\ge2\varepsilon^2$.`,
      check: formule(t`$Ke_n=\lambda_ne_n$, et $e_n,e_m$ sont unitaires et orthogonaux. On note $a=\lambda_n$ et $b=\lambda_m$.`, t`\|\lambda_ne_n-\lambda_me_m\|^2=`, 'a^2+b^2', {
        vars: ['a', 'b'],
        noms: { a: t`\lambda_n`, b: t`\lambda_m` },
        pieges: [
          { valeur: '(a-b)^2', message: t`Le double produit contient $\langle e_n,e_m\rangle=0$ : il disparaît.` },
          { valeur: 'a^2-b^2', message: t`Pythagore additionne les carrés, même pour une différence.` },
        ],
      }),
    },
  ],
  'hille-yosida.difficile': [
    {
      node: 'a-expr',
      masque: t`$A_n=$ $${TROU}$ ; en particulier $A_n\in\mathcal L(X)$.`,
      check: formule(t`On note $R=R(n,A)$. De $(nI-A)R=I$, tire $AR$, puis multiplie par $n$. Écris le résultat avec $n$, $R$ et $I$.`, 'A_n=nAR=', 'n^2*R-n*I', {
        vars: ['n', 'R', 'I'],
        pieges: [
          { valeur: 'n^2*R-I', message: t`$AR=nR-I$ : la multiplication par $n$ porte aussi sur $I$.` },
          { valeur: 'n*I-n^2*R', message: t`$(nI-A)R=I$ donne $AR=nR-I$, et non l'opposé.` },
          { valeur: 'n*R-I', message: t`C'est $AR$ : il reste à multiplier par $n$.` },
        ],
      }),
    },
    {
      node: 'r-dom',
      masque: t`Pour $x\in D(A)$ : $\|nR(n,A)x-x\|\le$ $${TROU}$.`,
      check: formule(t`$nRx-x=R\,Ax$, et $\|R(n,A)\|\le\frac1n$. On note $N=\|Ax\|$.`, t`\|nR(n,A)x-x\|\le`, 'N/n', {
        vars: ['N', 'n'],
        positifs: ['N', 'n'],
        pieges: [{ valeur: 'N', message: t`$\|R\,Ax\|\le\|R\|\,\|Ax\|$, et $\|R\|\le\frac1n$ : c'est ce facteur qui tend vers $0$.` }],
      }),
    },
  ],
  'lumer-phillips.intermediaire': [
    {
      node: 'dev',
      masque: t`$\mathrm{Re}\langle(\lambda I-A)u,u\rangle=$ $${TROU}$.`,
      check: formule(t`On note $N=\|u\|$ et $D=\mathrm{Re}\langle Au,u\rangle$.`, t`\mathrm{Re}\langle(\lambda I-A)u,u\rangle=`, 'lambda*N^2-D', {
        vars: ['lambda', 'N', 'D'],
        positifs: ['lambda', 'N'],
        pieges: [
          { valeur: 'lambda*N^2+D', message: t`On retranche $Au$ : le signe devant $D$ est négatif. C'est ce qui permet d'utiliser $D\le0$.` },
          { valeur: 'lambda*N-D', message: t`$\langle u,u\rangle=\|u\|^2$.` },
        ],
      }),
    },
  ],
  'minty.intermediaire': [
    {
      node: 'dec',
      masque: t`$\langle Au_n-Av,u_n-v\rangle=$ $${TROU}$.`,
      check: formule(t`On note $a=Au_n$, $b=Av$ et $p=u_n$. Fais apparaître $\langle a,p-u\rangle$, dont on connaît la limite supérieure.`, t`\langle a-b,p-v\rangle=`, '<a,p-u>+<a,u-v>-<b,p-v>', {
        vecteurs: ['a', 'b', 'p', 'u', 'v'],
        evite: [{ motif: '<a-b,p-v>', message: 'C’est le membre de gauche, recopié. Sépare les termes, en passant par u.' }],
        pieges: [
          { valeur: '<a,p-u>+<a,u-v>+<b,p-v>', message: t`Le terme en $b$ se retranche : $\langle a-b,\cdot\rangle=\langle a,\cdot\rangle-\langle b,\cdot\rangle$.` },
          { valeur: '<a,p-u>-<b,p-v>', message: t`$p-v=(p-u)+(u-v)$ : il manque $\langle a,u-v\rangle$.` },
        ],
      }),
    },
  ],
  'galerkin.intermediaire': [
    {
      node: 'young',
      masque: t`$\langle f,u_n\rangle\le$ $${TROU}$.`,
      check: formule(t`Inégalité de Young, $ab\le\frac{a^2+b^2}2$. On note $F=\|f\|_{V'}$ et $U=\|u_n\|_V$.`, t`FU\le`, 'F^2/2+U^2/2', {
        vars: ['F', 'U'],
        positifs: ['F', 'U'],
        pieges: [{ valeur: 'F^2+U^2', juste: true, message: t`C'est vrai, mais trop large : on ne pourrait plus absorber $\|u_n\|_V^2$ dans le membre de gauche.` }],
      }),
    },
  ],
  'demonstration:lions-magenes': [
    {
      node: 'injec',
      masque: t`$\frac1T\int_0^T\|u(s)\|_H^2\,ds\le$ $${TROU}$.`,
      check: formule(t`On a $\|u(s)\|_H\le c\,\|u(s)\|_V$. On note $N=\|u\|_{L^2(0,T;V)}$.`, t`\frac1T\int_0^T\|u(s)\|_H^2\,ds\le`, 'c^2*N^2/T', {
        vars: ['c', 'N', 'T'],
        positifs: ['c', 'N', 'T'],
        pieges: [
          { valeur: 'c*N^2/T', message: t`La constante d'injection est élevée au carré, comme la norme.` },
          { valeur: 'c^2*N^2', message: t`Le facteur $\frac1T$ de la moyenne reste.` },
        ],
      }),
    },
  ],
  'demonstration:spectral-general': [
    {
      node: 'est',
      masque: t`Pour $u\in D(A)$ : $\|(A-\lambda)u\|\,\|u\|\ge\big|\operatorname{Im}\langle(A-\lambda)u,u\rangle\big|=$ $${TROU}$.`,
      check: formule(t`$\langle Au,u\rangle$ est réel et $\lambda=a+ib$. On note $N=\|u\|$.`, t`\big|\operatorname{Im}\langle(A-\lambda)u,u\rangle\big|=`, '|b|*N^2', {
        vars: ['a', 'b', 'N'],
        positifs: ['N'],
        pieges: [
          { valeur: 'b*N^2', message: t`$b$ peut être négatif : il faut sa valeur absolue.` },
          { valeur: '|b|*N', message: t`$\langle u,u\rangle=\|u\|^2$.` },
          { valeur: '|a|*N^2', message: t`La partie réelle $a$ disparaît quand on prend la partie imaginaire.` },
        ],
      }),
    },
    {
      node: 'inv',
      masque: t`$(A-\lambda)^{-1}$ est défini sur $H$ et $\|(A-\lambda)^{-1}f\|\le$ $${TROU}$ pour tout $f\in H$.`,
      check: formule(t`Pose $u=(A-\lambda)^{-1}f$ dans $\|(A-\lambda)u\|\ge|b|\,\|u\|$. On note $F=\|f\|$.`, t`\|(A-\lambda)^{-1}f\|\le`, 'F/|b|', {
        vars: ['b', 'F'],
        positifs: ['F'],
        pieges: [{ valeur: '|b|*F', message: t`$|b|\,\|u\|\le F$ donne $\|u\|\le\frac F{|b|}$ : plus $\lambda$ est près de l'axe réel, plus l'inverse peut être grand.` }],
      }),
    },
  ],
};
