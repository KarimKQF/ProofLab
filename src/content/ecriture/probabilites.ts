import { formule, nombres, TROU, type Ecriture } from './types';

const t = String.raw;

/** Probabilités, martingales et calcul d'Itô. */
export const ECRITURE_PROBABILITES: Ecriture = {
  'esperance-conditionnelle.intermediaire': [
    {
      node: 'de',
      masque: t`Dé et parité : $\mathbb E[\operatorname{Var}(X\mid\mathcal G)]=a$ et $\operatorname{Var}(m)=b$, de somme $\frac{35}{12}=\operatorname{Var}(X)$.`,
      check: nombres(
        t`Un dé équilibré, dont on n'apprend que la parité : $m$ vaut $3$ (impair : $1,3,5$) ou $4$ (pair : $2,4,6$).`,
        ['a, variance restante', 'b, variance expliquée'],
        ['8/3', '1/4'],
      ),
    },
  ],
  'grands-nombres.intermediaire': [
    {
      node: 'var',
      masque: t`$\operatorname{Var}(\bar X_n)=\frac1{n^2}\sum_i\operatorname{Var}(X_i)=$ $${TROU}$.`,
      check: formule(t`Il y a $n$ termes, tous égaux à $\sigma^2$.`, t`\operatorname{Var}(\bar X_n)=`, 'sigma^2/n', {
        vars: ['sigma', 'n'],
        positifs: ['sigma', 'n'],
        pieges: [
          { valeur: 'sigma^2', message: t`C'est la variance d'une seule variable : la moyenne de $n$ variables indépendantes fluctue moins.` },
          { valeur: 'sigma^2/n^2', message: t`La somme contient $n$ termes : elle compense l'un des deux facteurs $\frac1n$.` },
          { valeur: 'n*sigma^2', message: t`C'est la variance de la somme, pas de la moyenne.` },
        ],
      }),
    },
    {
      node: 'tcheb',
      masque: t`$\mathbb P(|\bar X_n-\mu|\ge\varepsilon)\le$ $${TROU}$ pour tout $\varepsilon>0$.`,
      check: formule(t`Inégalité de Tchebychev, avec la variance de la ligne précédente.`, t`\mathbb P(|\bar X_n-\mu|\ge\varepsilon)\le`, 'sigma^2/(n*epsilon^2)', {
        vars: ['sigma', 'n', 'epsilon'],
        positifs: ['sigma', 'n', 'epsilon'],
        noms: { epsilon: t`\varepsilon` },
        pieges: [
          { valeur: 'sigma^2/(n*epsilon)', message: t`Tchebychev divise la variance par le carré de l'écart.` },
          { valeur: 'sigma/(sqrt(n)*epsilon)', message: t`C'est la racine de la bonne borne : ici, on divise la variance, pas l'écart-type.` },
        ],
      }),
    },
  ],
  'grands-nombres.difficile': [
    {
      node: 'dev',
      masque: t`$\mathbb E[S_n^4]=$ $${TROU}$.`,
      check: formule(
        t`Dans $\sum\mathbb E[X_iX_jX_kX_l]$, seuls survivent les termes $X_i^4$ et $X_i^2X_j^2$ avec $i\ne j$. On note $m=m_4$.`,
        t`\mathbb E[S_n^4]=`,
        'n*m+3n*(n-1)*sigma^4',
        {
          vars: ['n', 'm', 'sigma'],
          positifs: ['n', 'm', 'sigma'],
          noms: { m: 'm_4' },
          pieges: [
            { valeur: 'n*m', message: t`Les termes $X_i^2X_j^2$ ont une espérance $\sigma^4$, qui n'est pas nulle.` },
            { valeur: 'n*m+n*(n-1)*sigma^4', message: t`Il y a trois façons d'apparier quatre places : $(ij)(kl)$, $(ik)(jl)$ et $(il)(jk)$.` },
            { valeur: 'n*m+6n*(n-1)*sigma^4', message: t`Le coefficient $6$ compte les paires non ordonnées $\{i,j\}$, et il y en a $\frac{n(n-1)}2$.` },
          ],
        },
      ),
    },
  ],
  'vecteurs-gaussiens.difficile': [
    {
      node: 'covR',
      masque: t`En dimension $1+1$, où $A$, $B$, $C$ sont des nombres : $\operatorname{Cov}(R)=$ $${TROU}$ ; en général, $\operatorname{Cov}(R)=A-CB^{-1}C^\top$.`,
      check: formule(t`$R=X-m_X-\frac CB(Y-m_Y)$, avec $\operatorname{Var}(X)=A$, $\operatorname{Var}(Y)=B$ et $\operatorname{Cov}(X,Y)=C$.`, t`\operatorname{Var}(R)=`, 'A-C^2/B', {
        vars: ['A', 'B', 'C'],
        positifs: ['A', 'B'],
        pieges: [
          { valeur: 'A+C^2/B', message: t`Observer $Y$ ne peut que réduire l'incertitude : le double produit $-2\frac{C^2}B$ l'emporte sur $+\frac{C^2}B$.` },
          { valeur: 'A-2C^2/B', message: t`N'oublie pas le carré $\frac{C^2}{B^2}\operatorname{Var}(Y)=+\frac{C^2}B$.` },
        ],
      }),
    },
  ],
  'theoreme-central-limite.intermediaire': [
    {
      node: 'dl',
      masque: t`$\varphi(s)=$ $${TROU}$ $+\,s^2\varepsilon(s)$, avec $\varepsilon(s)\to0$ quand $s\to0$.`,
      check: formule(t`Développe $\mathbb E[e^{isY_1}]$ à l'ordre $2$, avec $\mathbb E[Y_1]=0$ et $\mathbb E[Y_1^2]=1$.`, t`\varphi(s)\approx`, '1-s^2/2', {
        vars: ['s'],
        pieges: [
          { valeur: '1-s^2', message: t`Le terme d'ordre $2$ de l'exponentielle est $\frac{(isY)^2}2$.` },
          { valeur: '1+s^2/2', message: t`$(is)^2=-s^2$.` },
        ],
      }),
    },
    {
      node: 'lim',
      masque: t`$\mathbb E\big[e^{i\xi Z_n}\big]\to$ $${TROU}$ pour tout $\xi\in\mathbb R$.`,
      check: formule(t`$\big(1-\frac{\xi^2}{2n}+o(\frac1n)\big)^n$ : utilise $(1+\frac an)^n\to e^a$.`, t`\lim_n\varphi\big(\tfrac\xi{\sqrt n}\big)^n=`, 'exp(-xi^2/2)', {
        vars: ['xi'],
        pieges: [
          { valeur: 'exp(-xi^2)', message: t`Le facteur $\frac12$ de la variance reste dans l'exposant.` },
          { valeur: '1-xi^2/2', message: t`C'est le début du développement : la puissance $n$ en fait une exponentielle.` },
        ],
      }),
    },
  ],
  'theoreme-central-limite.difficile': [
    {
      node: 'borne',
      masque: t`$\big|\mathbb E f(S_k)-\mathbb E f(S_{k-1})\big|\le$ $${TROU}$.`,
      check: formule(
        t`Deux restes de Taylor : $\frac K6\,\mathbb E\big|\frac{Y_k}{\sqrt n}\big|^3+\frac K6\,\mathbb E\big|\frac{G_k}{\sqrt n}\big|^3$, avec $M=\mathbb E|Y_1|^3$ et $c=\mathbb E|G_1|^3$.`,
        t`\big|\mathbb E f(S_k)-\mathbb E f(S_{k-1})\big|\le`,
        'K*(M+c)/(6n^(3/2))',
        {
          vars: ['K', 'M', 'c', 'n'],
          positifs: ['K', 'M', 'c', 'n'],
          pieges: [
            { valeur: 'K*(M+c)/(6sqrt(n))', message: t`C'est le total des $n$ remplacements. Un seul coûte $n$ fois moins : $\big(\frac1{\sqrt n}\big)^3=n^{-3/2}$.` },
            { valeur: 'K*(M+c)/(6n)', message: t`Avec $n^{-1}$, la somme de $n$ termes ne tendrait pas vers $0$ : c'est l'ordre $3$ qui donne $n^{-3/2}$.` },
          ],
        },
      ),
    },
  ],
  'variation-brownienne.intermediaire': [
    {
      node: 'mom',
      masque: t`$\operatorname{Var}(\Delta_i^2)=\mathbb E[\Delta_i^4]-(t_{i+1}-t_i)^2=$ $${TROU}$.`,
      check: formule(t`$\Delta_i\sim\mathcal N(0,h)$ avec $h=t_{i+1}-t_i$, et $\mathbb E[\Delta_i^4]=3h^2$.`, t`\operatorname{Var}(\Delta_i^2)=`, '2h^2', {
        vars: ['h'],
        positifs: ['h'],
        noms: { h: '(t_{i+1}-t_i)' },
        pieges: [
          { valeur: '3h^2', message: t`C'est le moment d'ordre $4$ : il reste à retrancher le carré de $\mathbb E[\Delta_i^2]=h$.` },
          { valeur: '2h', message: t`$\Delta_i^2$ est de l'ordre de $h$, donc sa variance est de l'ordre de $h^2$.` },
        ],
      }),
    },
    {
      node: 'borne',
      masque: t`$2\sum_i(t_{i+1}-t_i)^2\le2\delta\sum_i(t_{i+1}-t_i)=$ $${TROU}$.`,
      check: formule(t`Le pas $\delta$ majore une des deux durées de chaque carré ; les durées restantes s'additionnent.`, t`2\delta\sum_i(t_{i+1}-t_i)=`, '2T*delta', {
        vars: ['T', 'delta'],
        positifs: ['T', 'delta'],
        pieges: [{ valeur: '2delta^2', message: t`Les durées $t_{i+1}-t_i$ s'additionnent : leur somme est $T$.` }],
      }),
    },
  ],
  'variation-brownienne.difficile': [
    {
      node: 'var',
      masque: t`$\mathbb E\big[(Q_n-T)^2\big]=$ $${TROU}$.`,
      check: formule(t`Applique $\operatorname{Var}(Q)=2\sum_i(t_{i+1}-t_i)^2$ à $2^n$ intervalles de même longueur $\frac T{2^n}$.`, t`\mathbb E\big[(Q_n-T)^2\big]=`, '2T^2*2^(-n)', {
        vars: ['T', 'n'],
        positifs: ['T', 'n'],
        pieges: [
          { valeur: '2T^2*2^(-2n)', message: t`Il y a $2^n$ intervalles : la somme de $2^n$ carrés $\frac{T^2}{2^{2n}}$ vaut $T^2\,2^{-n}$.` },
          { valeur: 'T^2*2^(-n)', message: t`Il manque le facteur $2$ de $\operatorname{Var}(\Delta_i^2)=2(t_{i+1}-t_i)^2$.` },
        ],
      }),
    },
  ],
  'isometrie-ito.intermediaire': [
    {
      node: 'diag',
      masque: t`$\mathbb E[H_i^2\Delta_i^2]=$ $${TROU}$.`,
      check: formule(t`$H_i$ est indépendante de $\Delta_i$. On note $m=\mathbb E[H_i^2]$ et $h=t_{i+1}-t_i$.`, t`\mathbb E[H_i^2\Delta_i^2]=`, 'm*h', {
        vars: ['m', 'h'],
        positifs: ['m', 'h'],
        noms: { m: t`\mathbb E[H_i^2]`, h: '(t_{i+1}-t_i)' },
        pieges: [
          { valeur: 'm*h^2', message: t`$\mathbb E[\Delta_i^2]$ est la variance, égale à la durée $h$, et non à son carré.` },
          { valeur: 'm*sqrt(h)', message: t`$\sqrt h$ est l'écart-type de $\Delta_i$ ; ici, c'est son carré qui compte.` },
        ],
      }),
    },
  ],
  'formule-ito.intermediaire': [
    {
      node: 'reste',
      masque: t`$\mathbb E|R_n|\le$ $${TROU}$ $\to0$.`,
      check: formule(t`$|R_n|\le\frac K6\sum_i|\Delta_i|^3$ : il y a $n$ termes, et $\mathbb E|\Delta_i|^3$ vaut une constante fois $\big(\frac tn\big)^{3/2}$. On regroupe les constantes dans $C$.`, t`\mathbb E|R_n|\le`, 'C*n*(t/n)^(3/2)', {
        vars: ['C', 'n', 't'],
        positifs: ['C', 'n', 't'],
        pieges: [
          { valeur: 'C*(t/n)^(3/2)', message: t`C'est un seul terme : il y en a $n$ dans la somme.` },
          { valeur: 'C*n*(t/n)', message: t`$|\Delta_i|$ est de l'ordre de $\sqrt{t/n}$ : son cube est de l'ordre de $(t/n)^{3/2}$.` },
          { valeur: 'C*n*(t/n)^3', message: t`$|\Delta_i|$ est de l'ordre de $\sqrt{t/n}$, pas de $t/n$ : c'est toute la différence avec une trajectoire lisse.` },
        ],
      }),
    },
  ],
  'girsanov.intermediaire': [
    {
      node: 'ito',
      masque: t`$dZ_t=Z_t\,dL_t+\frac12\theta_t^2Z_t\,dt=$ $${TROU}$.`,
      check: formule(t`Remplace $dL_t=-\theta_t\,dB_t-\frac12\theta_t^2\,dt$. On note $b=dB_t$ et $h=dt$.`, 'dZ_t=', '-theta*Z*b', {
        vars: ['theta', 'Z', 'b', 'h'],
        positifs: ['Z', 'h'],
        noms: { theta: t`\theta_t`, Z: 'Z_t', b: 'dB_t', h: 'dt' },
        pieges: [
          { valeur: '-theta*Z*b-theta^2*Z*h/2', message: t`C'est la règle de dérivation usuelle. Le terme d'Itô $+\frac12\theta^2Z\,dt$ compense exactement $-\frac12\theta^2Z\,dt$.` },
          { valeur: '-theta*Z*b+theta^2*Z*h/2', message: t`Compte les deux termes en $dt$ : $-\frac12\theta^2Z$ vient de $L$, $+\frac12\theta^2Z$ vient d'Itô.` },
        ],
      }),
    },
    {
      node: 'carre',
      masque: t`$\mathbb E\int_0^T\theta_s^2Z_s^2\,ds\le$ $${TROU}$ $<\infty$.`,
      check: formule(t`$\theta^2\le C^2$ et $\mathbb E[Z_s^2]\le e^{C^2s}\le e^{C^2T}$, sur une durée $T$.`, t`\mathbb E\int_0^T\theta_s^2Z_s^2\,ds\le`, 'C^2*T*exp(C^2*T)', {
        vars: ['C', 'T'],
        positifs: ['C', 'T'],
        pieges: [
          { valeur: 'C^2*exp(C^2*T)', message: t`L'intégrale porte sur une durée $T$ : ce facteur reste.` },
          { valeur: 'exp(C^2*T)-1', juste: true, message: t`C'est la valeur exacte de $\int_0^TC^2e^{C^2s}\,ds$, donc une borne encore meilleure. La preuve se contente d'une borne plus simple, où $e^{C^2s}\le e^{C^2T}$ : écris celle-là.` },
        ],
      }),
    },
  ],
  'girsanov.difficile': [
    {
      node: 'ito',
      masque: t`$dN_t=$ $${TROU}$ $dB_t$ : il n'y a pas de terme en $dt$.`,
      check: formule(t`$N=Z\,e^{iuW+u^2t/2}$, avec $dZ=-\theta Z\,dB$ et $dW=dB+\theta\,dt$. Écris le coefficient de $dB_t$, avec $N$, $u$ et $\theta$.`, t`\text{coefficient}=`, '(i*u-theta)*N', {
        vars: ['u', 'theta', 'N'],
        noms: { theta: t`\theta_t`, N: 'N_t' },
        complexe: true,
        pieges: [
          { valeur: 'i*u*N', message: t`$Z$ varie aussi : il apporte $-\theta N\,dB$.` },
          { valeur: '(i*u+theta)*N', message: t`$dZ=-\theta Z\,dB$ : le signe est négatif.` },
        ],
      }),
    },
    {
      node: 'cond',
      masque: t`$\mathbb E_{\mathbb Q}\big[e^{iu(W_t-W_s)}\mid\mathcal F_s\big]=$ $${TROU}$ pour tout $u$.`,
      check: formule(t`$N$ est une martingale, et $e^{u^2t/2}$ n'est pas aléatoire : fais-le passer de l'autre côté. On note $h=t-s$.`, t`\mathbb E_{\mathbb Q}\big[e^{iu(W_t-W_s)}\mid\mathcal F_s\big]=`, 'exp(-u^2*h/2)', {
        vars: ['u', 'h'],
        positifs: ['h'],
        noms: { h: '(t-s)' },
        pieges: [
          { valeur: 'exp(u^2*h/2)', message: t`Une fonction caractéristique est de module au plus $1$ : l'exposant est négatif.` },
          { valeur: 'exp(-u^2*h)', message: t`Le facteur $\frac12$ vient de $e^{u^2t/2}$ : c'est la loi $\mathcal N(0,t-s)$.` },
        ],
      }),
    },
  ],
  'feynman-kac.intermediaire': [
    {
      node: 'ito',
      masque: t`$dM_s=D_s\big($ $${TROU}$ $\big)(s,X_s)\,ds+D_s\,\sigma\,\partial_xu(s,X_s)\,dB_s$.`,
      check: formule(
        t`Itô pour $u(s,X_s)$, puis la règle du produit avec $dD_s=-r\,D_s\,ds$. Écris ce qui multiplie $D_s\,ds$.`,
        t`\text{terme en }ds\,:\quad`,
        'ut+b*ux+sigma^2*uxx/2-r*u',
        {
          vars: ['ut', 'ux', 'uxx', 'u', 'b', 'sigma', 'r'],
          noms: { ut: t`\partial_tu`, ux: t`\partial_xu`, uxx: t`\partial_{xx}u` },
          pieges: [
            { valeur: 'ut+b*ux-r*u', message: t`Il manque le terme d'Itô : $(dX)^2=\sigma^2\,ds$ apporte $\frac12\sigma^2\partial_{xx}u$.` },
            { valeur: 'ut+b*ux+sigma^2*uxx/2', message: t`$D_s$ dépend aussi de $s$ : $dD_s=-r\,D_s\,ds$ apporte $-ru$.` },
            { valeur: 'ut+b*ux+sigma^2*uxx-r*u', message: t`Le terme d'ordre $2$ de Taylor porte un facteur $\frac12$.` },
            { valeur: 'ut+b*ux+sigma*uxx/2-r*u', message: t`$(dX)^2=\sigma^2\,ds$ : c'est $\sigma^2$ qui apparaît.` },
          ],
        },
      ),
    },
  ],
};
