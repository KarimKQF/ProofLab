/** Exercices à nombres nouveaux : probabilités et calcul d'Itô (résultats 57 à 66). */
import { t } from '../authoring';
import { formule, nombre, nombres } from '../ecriture/types';
import { base, comb, combSrc, expSrc, expTex, fac, fois, moins, num, plafond, plus, r, rep, reps, somme, tex, type Entrainement } from './outils';

const moyenne = (xs: readonly number[]) => r(xs.reduce((s, x) => s + x, 0), xs.length);
/** « 0,42 » : seulement pour situer une valeur exacte. */
const env = (x: number, n = 2) => x.toFixed(n).replace('.', '{,}');

export const ENTRAINEMENT_PROBABILITES: Entrainement[] = [
  {
    theoremId: 'esperance-conditionnelle',
    titre: 'Prédire en ne sachant qu’une partie',
    tirer(a) {
      const n1 = a.entier(2, 3);
      const n2 = a.entier(2, 4);
      const A = Array.from({ length: n1 }, () => a.entier(0, 6));
      const B = Array.from({ length: n2 }, () => a.entier(3, 10));
      if (A.every((x) => x === A[0])) A[0] = A[0]! + 1;
      let mB = moyenne(B);
      if (num(moyenne(A)) === num(mB)) B[0] = B[0]! + n2;
      mB = moyenne(B);
      const mA = moyenne(A);
      const n = n1 + n2;
      const EX = r([...A, ...B].reduce((s, x) => s + x, 0), n);
      const ecart = fois(r(1, n), plus(...A.map((x) => fois(moins(x, mA), moins(x, mA))), ...B.map((x) => fois(moins(x, mB), moins(x, mB)))));
      const varM = plus(fois(r(n1, n), moins(mA, EX), moins(mA, EX)), fois(r(n2, n), moins(mB, EX), moins(mB, EX)));
      return {
        enonce: t`$X$ prend une des $${n}$ valeurs ci-dessous, toutes équiprobables. On sait seulement si on est dans le groupe $A$, où $X\in\{${A.join(',\\ ')}\}$, ou dans le groupe $B$, où $X\in\{${B.join(',\\ ')}\}$.`,
        etapes: [
          {
            check: nombres(t`Donne $m=\mathbb E[X\mid\mathcal G]$ sur chaque groupe.`, ['sur $A$', 'sur $B$'], reps([mA, mB])),
            correction: t`C'est la moyenne du groupe : $\frac{${A.reduce((s, x) => s + x, 0)}}{${n1}}${Number(mA.d) === n1 ? '' : `=${tex(mA)}`}$ sur $A$ et $\frac{${B.reduce((s, x) => s + x, 0)}}{${n2}}${Number(mB.d) === n2 ? '' : `=${tex(mB)}`}$ sur $B$.`,
          },
          {
            check: nombre(t`Vérifie : que vaut $\mathbb E[m]$ ?`, rep(EX)),
            correction: t`$\frac{${n1}}{${n}}\times${tex(mA)}+\frac{${n2}}{${n}}\times${tex(mB)}=${tex(EX)}=\mathbb E[X]$.`,
          },
          {
            check: nombre(t`Calcule l'erreur moyenne $\mathbb E[(X-m)^2]$.`, rep(ecart)),
            aide: t`Additionne les carrés des écarts à la moyenne du groupe, puis divise par $${n}$.`,
            correction: t`$${tex(ecart)}$. Avec $\operatorname{Var}(m)=${tex(varM)}$, la somme donne $\operatorname{Var}(X)=${tex(plus(ecart, varM))}$ : c'est Pythagore.`,
          },
        ],
        bilan: t`Parmi toutes les prédictions qui ne dépendent que du groupe, $m$ est celle dont l'erreur moyenne est la plus petite.`,
        donnees: { A, B },
      };
    },
  },
  {
    theoremId: 'grands-nombres',
    titre: 'Combien d’essais faut-il ?',
    tirer(a) {
      const p = a.parmi([r(1, 2), r(1, 3), r(1, 4), r(1, 5), r(2, 5), r(3, 10), r(1, 10)]);
      const e = a.parmi([5, 10, 20]);
      const d = a.parmi([5, 10, 20]);
      const n = a.parmi([100, 200, 500, 1000]);
      const s2 = fois(p, moins(1, p));
      const borne = fois(s2, r(e * e, n));
      const seuil = plafond(fois(s2, e * e * d));
      return {
        enonce: t`On répète une expérience qui réussit avec probabilité $p=${tex(p)}$. $\bar X_n$ est la proportion de réussites après $n$ essais.`,
        etapes: [
          {
            check: nombre(t`Calcule la variance $\sigma^2$ d'un seul essai.`, rep(s2)),
            correction: t`$p(1-p)=${tex(p)}\times${tex(moins(1, p))}=${tex(s2)}$.`,
          },
          {
            check: nombre(t`Quelle borne Tchebychev donne-t-il sur $\mathbb P\big(|\bar X_{${n}}-p|\ge\frac1{${e}}\big)$ ?`, rep(borne)),
            correction: t`$\frac{\sigma^2}{n\varepsilon^2}=\frac{${tex(s2)}\times${e * e}}{${n}}=${tex(borne)}$${num(borne) >= 1 ? ' : au-dessus de $1$, cette borne ne dit rien' : ''}.`,
          },
          {
            check: nombre(t`À partir de quel $n$ cette borne est-elle inférieure ou égale à $\frac1{${d}}$ ?`, rep(seuil)),
            aide: t`Résous $\frac{\sigma^2}{n\varepsilon^2}\le\frac1{${d}}$, et arrondis vers le haut.`,
            correction: t`$n\ge${tex(s2)}\times${e * e}\times${d}=${tex(fois(s2, e * e * d))}$, donc $n=${seuil}$.`,
          },
        ],
        bilan: t`Diviser l'écart toléré par $2$ demande $4$ fois plus d'essais : la variance ne baisse qu'en $\frac1n$.`,
        donnees: { p: num(p), e, d, n },
      };
    },
  },
  {
    theoremId: 'vecteurs-gaussiens',
    titre: 'Mettre à jour une prévision gaussienne',
    tirer(a) {
      const B = a.entier(1, 5);
      const C = a.nonNul(4);
      const A = Math.floor((C * C) / B) + a.entier(1, 5);
      const [mx, my] = [a.entier(-3, 3), a.entier(-3, 3)];
      const y = my + a.nonNul(4);
      const pente = r(C, B);
      const moy = plus(mx, fois(pente, y - my));
      const va = moins(A, r(C * C, B));
      return {
        enonce: t`$(X,Y)$ est gaussien, de moyennes $m_X=${mx}$ et $m_Y=${my}$, avec $\operatorname{Var}(X)=${A}$, $\operatorname{Var}(Y)=${B}$ et $\operatorname{Cov}(X,Y)=${C}$. On observe $Y=${y}$.`,
        etapes: [
          {
            check: nombre(t`Quelle est la nouvelle moyenne de $X$ ?`, rep(moy)),
            aide: t`$m_X+\frac CB(y-m_Y)$.`,
            correction: t`$${mx}+${fac(pente)}\times${fac(y - my)}=${tex(moy)}$.`,
          },
          {
            check: nombre(t`Quelle est sa nouvelle variance ?`, rep(va)),
            correction: t`$A-\frac{C^2}B=${A}-\frac{${C * C}}{${B}}=${tex(va)}$. Elle ne dépend pas de la valeur observée.`,
          },
          {
            check: nombre(t`Quelle part de la variance de $X$ l'observation a-t-elle retirée ?`, rep(r(C * C, A * B))),
            aide: t`C'est $\frac{C^2}{AB}$, le carré de la corrélation.`,
            correction: t`$\frac{${C * C}}{${A}\times${B}}=${tex(r(C * C, A * B))}$, soit environ $${env((100 * C * C) / (A * B), 0)}\,\%$.`,
          },
        ],
        bilan: t`On aurait pu calculer la nouvelle variance avant même d'observer $Y$ : c'est propre au cas gaussien.`,
        donnees: { A, B, C, mx, my, y },
      };
    },
  },
  {
    theoremId: 'theoreme-central-limite',
    titre: 'Se ramener à la loi normale',
    tirer(a) {
      const rac = a.parmi([5, 10, 20, 30]);
      const n = rac * rac;
      const mu = a.entier(-5, 20);
      const s = a.entier(1, 8);
      const z = a.parmi([r(-2), r(-1), r(1), r(2), r(3, 2), r(-3, 2), r(1, 2)]);
      const x = plus(mu, fois(z, r(s, rac)));
      const k = a.entier(2, 5);
      return {
        enonce: t`On fait la moyenne $\bar X_n$ de $n=${n}$ variables indépendantes de même loi, d'espérance $${mu}$ et d'écart type $${s}$.`,
        etapes: [
          {
            check: nombre(t`$\mathbb P(\bar X_n\le${tex(x)})\approx\Phi(z)$, où $\Phi$ est la fonction de répartition de $\mathcal N(0,1)$. Trouve $z$.`, rep(z)),
            aide: t`$z=\sqrt n\,\frac{x-\mu}\sigma$, avec $\sqrt n=${rac}$.`,
            correction: t`$${rac}\times\frac{${tex(moins(x, mu))}}{${s}}=${tex(z)}$.`,
          },
          {
            check: nombre(t`$\bar X_n$ est dans $[${mu}-h,\,${mu}+h]$ avec probabilité $\approx0{,}954$ si $h$ vaut deux écarts types de $\bar X_n$. Calcule $h$.`, rep(r(2 * s, rac))),
            correction: t`$\frac{2\sigma}{\sqrt n}=\frac{${2 * s}}{${rac}}${Number(r(2 * s, rac).d) === rac ? '' : `=${tex(r(2 * s, rac))}`}$.`,
          },
          {
            check: nombre(t`Quelle taille d'échantillon faut-il pour diviser $h$ par $${k}$ ?`, rep(k * k * n)),
            correction: t`Il faut multiplier $n$ par $${k}^2$ : $${k * k * n}$.`,
          },
        ],
        bilan: t`La loi de départ n'intervient que par $\mu$ et $\sigma$. L'approximation, elle, est d'autant meilleure que $n$ est grand.`,
        donnees: { rac, mu, s, z: num(z), k },
      };
    },
  },
  {
    theoremId: 'arret-martingales',
    titre: 'Gagner avant de tout perdre',
    tirer(a) {
      const A = a.entier(1, 9);
      const b = a.entier(1, 9);
      const c = a.entier(1, 4);
      return {
        enonce: t`On joue à pile ou face équitable : $S_n$ avance ou recule de $1$, en partant de $0$. On s'arrête à $\tau$, dès que $S_n$ atteint $-${A}$ ou $${b}$.`,
        etapes: [
          {
            check: nombre(t`Calcule $p=\mathbb P(S_\tau=${b})$.`, rep(r(A, A + b))),
            aide: t`$S$ est une martingale et reste bornée jusqu'à $\tau$ : $\mathbb E[S_\tau]=0$.`,
            correction: t`$${b === 1 ? '' : b}p-${A === 1 ? '' : A}(1-p)=0$, donc $p=\frac{${A}}{${A + b}}${Number(r(A, A + b).d) === A + b ? '' : `=${tex(r(A, A + b))}`}$.`,
          },
          {
            check: nombre(t`$S_n^2-n$ est aussi une martingale. Calcule $\mathbb E[\tau]$.`, rep(A * b)),
            aide: t`$\mathbb E[\tau]=\mathbb E[S_\tau^2]$.`,
            correction: t`$${b * b}\,p+${A * A}\,(1-p)=${tex(fois(b * b, r(A, A + b)))}+${tex(fois(A * A, r(b, A + b)))}=${A * b}$.`,
          },
          {
            check: nombre(t`On multiplie les deux seuils par $${c + 1}$. Par combien la durée moyenne est-elle multipliée ?`, rep((c + 1) ** 2)),
            correction: t`$\mathbb E[\tau]$ est le produit des seuils : il est multiplié par $${(c + 1) ** 2}$.`,
          },
        ],
        bilan: t`Aucune règle d'arrêt bornée ne rend le jeu favorable : on gagne souvent peu, ou rarement beaucoup, mais $\mathbb E[S_\tau]=0$.`,
        donnees: { A, b, c },
      };
    },
  },
  {
    theoremId: 'variation-brownienne',
    titre: 'Mesurer la somme des carrés',
    tirer(a) {
      const d = [a.entier(1, 4), a.entier(1, 4), a.entier(1, 4)];
      const u = a.parmi([1, 2, 4]);
      const pas = d.map((x) => r(x, u));
      const T = plus(...pas);
      const t1 = pas[0]!;
      const t2 = plus(pas[0]!, pas[1]!);
      const V = fois(2, plus(...pas.map((x) => fois(x, x))));
      const n = a.parmi([10, 20, 50, 100]);
      const e = a.parmi([10, 100, 1000]);
      const seuil = plafond(fois(2, T, T, e));
      return {
        enonce: t`$B$ est un mouvement brownien. On découpe $[0,${tex(T)}]$ aux instants $${tex(t1)}$ et $${tex(t2)}$, et $Q=\sum_i(B_{t_{i+1}}-B_{t_i})^2$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\mathbb E\big[(Q-${tex(T)})^2\big]$.`, rep(V)),
            aide: t`$\mathbb E[Q]=T$, et la variance de chaque carré est $2(t_{i+1}-t_i)^2$.`,
            correction: t`$2\big(${pas.map((x) => `${base(x)}^2`).join('+')}\big)=${tex(V)}$.`,
          },
          {
            check: nombre(t`Même question avec $${n}$ intervalles de même longueur.`, rep(fois(2, T, T, r(1, n)))),
            correction: t`$${n}\times2\big(\frac Tn\big)^2=\frac{2T^2}{n}=${tex(fois(2, T, T, r(1, n)))}$.`,
          },
          {
            check: nombre(t`Combien d'intervalles égaux faut-il pour passer sous $\frac1{${e}}$, au sens large ?`, rep(seuil)),
            correction: t`$n\ge2T^2\times${e}=${tex(fois(2, T, T, e))}$, donc $n=${seuil}$.`,
          },
        ],
        bilan: t`$Q$ se concentre sur $T$ quand le découpage s'affine. Pour une fonction $C^1$, la même somme tendrait vers $0$.`,
        donnees: { d, u, n, e },
      };
    },
  },
  {
    theoremId: 'isometrie-ito',
    titre: 'La variance d’une intégrale stochastique',
    tirer(a) {
      const [c1, c2] = [a.nonNul(4), a.nonNul(4)];
      const t1 = a.entier(1, 3);
      const T = t1 + a.entier(1, 3);
      const al = a.entier(-3, 3);
      const be = a.nonNul(3);
      const T2 = a.entier(1, 3);
      const V1 = c1 * c1 * t1 + c2 * c2 * (T - t1);
      const V2 = plus(r(al * al * T2 ** 3, 3), r(be * be * T2 * T2, 2));
      return {
        enonce: t`$H$ vaut $${c1}$ sur $[0,${t1}[$, puis $${c2}$ sur $[${t1},${T}]$. Plus loin, $G_t=${comb([[al, 't'], [be, 'B_t']])}$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\mathbb E\Big[\big(\int_0^{${T}}H\,dB\big)^2\Big]$.`, rep(V1)),
            correction: t`$${c1 * c1}\times${t1}+${c2 * c2}\times${T - t1}=${V1}$ : les deux morceaux sont indépendants, leurs variances s'ajoutent.`,
          },
          {
            check: formule(t`Calcule $\mathbb E[G_t^2]$.`, t`\mathbb E[G_t^2]=`, combSrc([[al * al, 't^2'], [be * be, 't']]), { vars: ['t'], positifs: ['t'] }),
            aide: t`$\mathbb E[B_t]=0$ et $\mathbb E[B_t^2]=t$.`,
            correction: t`Le terme croisé est nul : $${comb([[al * al, 't^2'], [be * be, 't']])}$.`,
          },
          {
            check: nombre(t`Déduis-en $\mathbb E\Big[\big(\int_0^{${T2}}G\,dB\big)^2\Big]$.`, rep(V2)),
            correction: t`$\int_0^{${T2}}\big(${comb([[al * al, 't^2'], [be * be, 't']])}\big)\,dt=${tex(V2)}$.`,
          },
        ],
        bilan: t`On ne connaît pas la loi de l'intégrale, mais on connaît exactement sa variance : c'est l'isométrie.`,
        donnees: { c1, c2, t1, T, al, be, T2 },
      };
    },
  },
  {
    theoremId: 'formule-ito',
    titre: 'Ne pas oublier le terme en plus',
    tirer(a) {
      const n = a.entier(3, 6);
      const mu = a.nonNul(4);
      const s = a.entier(1, 4);
      const T = a.entier(1, 3);
      const k = (n * (n - 1)) / 2;
      const xp = n - 2 === 1 ? 'x' : `x^{${n - 2}}`;
      return {
        enonce: t`$B$ est un mouvement brownien, et $dX_t=${comb([[mu, t`\,dt`], [s, t`\,dB_t`]])}$ avec $X_0=0$.`,
        etapes: [
          {
            check: formule(t`$d(B_t^{${n}})=${n}B_t^{${n - 1}}\,dB_t+g(B_t)\,dt$. Trouve $g(x)$.`, 'g(x)=', combSrc([[k, `x^${n - 2}`]]), {
              vars: ['x'],
              pieges: [
                { valeur: `${2 * k}*x^${n - 2}`, message: t`N'oublie pas le facteur $\frac12$ devant la dérivée seconde.` },
                { valeur: '0', message: t`Ce serait la règle usuelle. Ici $(dB_t)^2=dt$ ajoute un terme.` },
              ],
            }),
            correction: t`$\frac12f''(x)=\frac{${n}\times${n - 1}}2${xp}=${k}${xp}$.`,
          },
          {
            check: formule(t`$d(X_t^2)=${2 * s}\,X_t\,dB_t+h(X_t)\,dt$. Trouve $h(x)$.`, 'h(x)=', combSrc([[2 * mu, 'x'], [s * s, '']]), {
              vars: ['x'],
              pieges: [{ valeur: combSrc([[2 * mu, 'x']]), message: t`Il manque $\frac12f''\sigma^2$, avec $f''=2$.` }],
            }),
            aide: t`$\partial_xf\cdot\mu+\frac12\,\partial_{xx}f\cdot\sigma^2$, avec $f(x)=x^2$.`,
            correction: t`$2x\times${fac(mu)}+\frac12\times2\times${s}^2=${comb([[2 * mu, 'x'], [s * s, '']])}$.`,
          },
          {
            check: nombre(t`En prenant l'espérance, calcule $\mathbb E[X_{${T}}^2]$.`, rep(mu * mu * T * T + s * s * T)),
            aide: t`$\mathbb E[X_t]=${comb([[mu, 't']])}$ : intègre $\mathbb E[h(X_t)]$ entre $0$ et $${T}$.`,
            correction: t`$\int_0^{${T}}\big(${comb([[2 * mu * mu, 't'], [s * s, '']])}\big)\,dt=${mu * mu * T * T + s * s * T}$.`,
          },
        ],
        bilan: t`Le terme en plus ne vient pas d'une dérivée oubliée, mais de la variation quadratique : $(dB_t)^2=dt$.`,
        donnees: { n, mu, s, T },
      };
    },
  },
  {
    theoremId: 'girsanov',
    titre: 'Changer de probabilité pour effacer une dérive',
    tirer(a) {
      const mu = a.nonNul(6);
      const s = a.entier(1, 4);
      const T = a.entier(1, 4);
      const th = r(mu, s);
      return {
        enonce: t`Sous $\mathbb P$, $dX_t=${comb([[mu, t`\,dt`], [s, t`\,dB_t`]])}$. On cherche une probabilité $\mathbb Q$ sous laquelle $X$ n'a plus de dérive.`,
        etapes: [
          {
            check: nombre(t`On écrit $dX_t=${s === 1 ? t`dB_t+\theta\,dt` : t`${s}(dB_t+\theta\,dt)`}$. Trouve $\theta$.`, rep(th)),
            correction: t`$\theta=\frac\mu\sigma=${tex(th)}$. Sous $\mathbb Q$, $W_t=B_t+\theta t$ est brownien et $dX_t=${s === 1 ? '' : s}\,dW_t$.`,
          },
          {
            check: formule(t`$Z_T=e^{-\theta B_T-\theta^2T/2}$ avec $T=${T}$. Calcule $\mathbb E_{\mathbb P}[Z_T^2]$.`, t`\mathbb E_{\mathbb P}[Z_T^2]=`, expSrc(fois(th, th, T))),
            aide: t`$\mathbb E[e^{cB_T}]=e^{c^2T/2}$, ici avec $c=-2\theta$.`,
            correction: t`$e^{2\theta^2T-\theta^2T}=e^{\theta^2T}=${expTex(fois(th, th, T))}$.`,
          },
          {
            check: nombre(t`Que vaut $\mathbb E_{\mathbb Q}[B_{${T}}]$ ?`, rep(fois(-1, th, T))),
            aide: t`$B_T=W_T-\theta T$.`,
            correction: t`$-\theta T=${tex(fois(-1, th, T))}$ : sous $\mathbb Q$, c'est $B$ qui a une dérive.`,
          },
        ],
        bilan: t`Les trajectoires sont les mêmes. Seul leur poids change : $Z_T$ favorise celles qui partent à l'opposé de la dérive.`,
        donnees: { mu, s, T },
      };
    },
  },
  {
    theoremId: 'feynman-kac',
    titre: 'Résoudre une équation par une moyenne',
    tirer(a) {
      const s = a.entier(1, 3);
      const c = a.entier(-3, 3);
      const k = a.nonNul(3);
      const T = a.entier(1, 4);
      const x0 = a.entier(-3, 3);
      const R = a.entier(1, 3);
      const g = comb([[k, 'x^2'], [c, 'x']]);
      const u = [[k, 'x^2'], [c, 'x'], [k * s * s, 'h']] as const;
      const val = k * x0 * x0 + c * x0 + k * s * s * T;
      return {
        enonce: t`On résout $\partial_tu+\frac{${s * s}}2\,\partial_{xx}u=0$ avec la donnée finale $u(${T},x)=${g}$. On note $h=${T}-t$ le temps restant.`,
        etapes: [
          {
            check: formule(t`Calcule $u(t,x)=\mathbb E\big[g(x+${s === 1 ? '' : s}B_h)\big]$.`, 'u(t,x)=', combSrc(u), {
              vars: ['x', 'h'],
              positifs: ['h'],
              pieges: [{ valeur: combSrc([[k, 'x^2'], [c, 'x']]), message: t`$\mathbb E[B_h]=0$, mais $\mathbb E[B_h^2]=h$ : le carré apporte un terme.` }],
            }),
            aide: t`Développe $g(x+\sigma B_h)$, avec $\mathbb E[B_h]=0$ et $\mathbb E[B_h^2]=h$.`,
            correction: t`$${comb(u)}$. On vérifie : $\partial_tu=${comb([[-k * s * s, '']])}$ et $\frac{${s * s}}2\,\partial_{xx}u=${comb([[k * s * s, '']])}$.`,
          },
          {
            check: nombre(t`Que vaut $u(0,${x0})$ ?`, rep(val)),
            correction: t`$${somme([k * x0 * x0, c * x0, k * s * s * T])}=${val}$.`,
          },
          {
            check: formule(t`On ajoute un terme $-${R === 1 ? '' : R}u$ dans l'équation. Que devient $u(0,${x0})$ ?`, `u(0,${x0})=`, combSrc([[val, expSrc(-R * T)]])),
            aide: t`Chaque trajectoire est escomptée de $e^{-\int_0^Tr\,ds}$, avec $r=${R}$.`,
            correction: t`$${val}\,e^{-${R * T}}$.`,
          },
        ],
        bilan: t`Une équation aux dérivées partielles résolue sans la discrétiser : il suffit de savoir faire une moyenne.`,
        donnees: { s, c, k, T, x0, R },
      };
    },
  },
];
