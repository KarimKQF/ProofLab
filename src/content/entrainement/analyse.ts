/** Exercices à nombres nouveaux : analyse fonctionnelle (résultats 1 à 34). */
import { t } from '../authoring';
import { formule, nombre, nombres } from '../ecriture/types';
import {
  base, carre, comb, combSrc, estNul, expSrc, expTex, fac, fois, mat, moins, num, opp, pDerive, pFois, pIntegre, pPlus, pSrc, pTex, plancher, plus, poly, puiss, r, rep, reps, scalTex, somme, sur, tex, vec,
  type Entrainement, type N,
} from './outils';

const NORMALES = [[1, 1], [1, 2], [2, 1], [1, -1], [3, 1], [1, 3], [2, -1], [3, 4], [-1, 2], [4, 3]] as const;
const PYTHAGORE = [[3, 4, 5], [4, 3, 5], [-3, 4, 5], [4, -3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, -6, 10]] as const;

export const ENTRAINEMENT_ANALYSE: Entrainement[] = [
  {
    theoremId: 'projection',
    titre: 'Projeter un point sur un demi-plan',
    tirer(a) {
      const [n1, n2] = a.parmi(NORMALES);
      const p = [a.entier(-3, 3), a.entier(-3, 3)] as const;
      const k = a.entier(1, 2);
      const c = n1 * p[0] + n2 * p[1];
      const x = [p[0] + k * n1, p[1] + k * n2] as const;
      const n2carre = n1 * n1 + n2 * n2;
      const m = a.entier(1, 2);
      const l = a.nonNul(2);
      const z = [p[0] - m * n1 - l * n2, p[1] - m * n2 + l * n1] as const;
      return {
        enonce: t`Dans $\mathbb R^2$ euclidien, $K=\{z:\langle n,z\rangle\le ${tex(c)}\}$ avec $n=${vec([n1, n2])}$. On projette le point $x=${vec(x)}$, qui n'est pas dans $K$.`,
        etapes: [
          {
            check: nombre(t`De combien $x$ dépasse-t-il la contrainte ? Calcule $\langle n,x\rangle-(${tex(c)})$.`, rep(k * n2carre)),
            correction: t`$\langle n,x\rangle=${scalTex([n1, n2], x)}=${tex(c + k * n2carre)}$, donc l'excès vaut $${tex(k * n2carre)}$.`,
          },
          {
            check: nombres(t`Coordonnées de la projection $p=P_Kx$.`, ['$p_1$', '$p_2$'], reps(p)),
            aide: t`On recule dans la direction de $n$ : $p=x-\lambda n$, avec $\lambda$ choisi pour que $\langle n,p\rangle=${tex(c)}$.`,
            correction: t`$\lambda=\frac{${tex(k * n2carre)}}{\|n\|^2}=\frac{${tex(k * n2carre)}}{${n2carre}}=${k}$, donc $p=${vec(x)}-${k === 1 ? '' : k}${vec([n1, n2])}=${vec(p)}$.`,
          },
          {
            check: nombre(t`Vérifie la caractérisation avec $z=${vec(z)}\in K$ : calcule $\langle x-p,z-p\rangle$.`, rep(-k * m * n2carre)),
            correction: t`$x-p=${vec([k * n1, k * n2])}$ et $z-p=${vec([z[0] - p[0], z[1] - p[1]])}$ : le produit scalaire vaut $${tex(-k * m * n2carre)}\le0$.`,
          },
        ],
        bilan: t`L'angle en $p$ est obtus pour tout $z\in K$ : c'est exactement ce qui caractérise la projection.`,
        donnees: { n: [n1, n2], c, x: [...x], z: [...z] },
      };
    },
  },
  {
    theoremId: 'riesz',
    titre: 'Trouver le représentant d’une forme linéaire',
    tirer(a) {
      const [p, s, u] = a.parmi([[2, 1, 2], [2, 1, 1], [3, 1, 1], [2, -1, 2], [3, 1, 2], [2, -1, 1], [5, 2, 1], [1, 1, 2], [1, -1, 3]] as const);
      const w = [a.nonNul(3), a.entier(-3, 3)] as const;
      const l = [p * w[0] + s * w[1], s * w[0] + u * w[1]] as const;
      const carreNorme = l[0] * w[0] + l[1] * w[1];
      return {
        enonce: t`$\mathbb R^2$ est muni du produit scalaire $\langle v,w\rangle_A=${comb([[p, 'v_1w_1'], [s, 'v_1w_2'], [s, 'v_2w_1'], [u, 'v_2w_2']])}$. On considère la forme linéaire $\ell(v)=${comb([[l[0], 'v_1'], [l[1], 'v_2']])}$.`,
        etapes: [
          {
            check: nombres(t`Trouve $w$ tel que $\ell(v)=\langle v,w\rangle_A$ pour tout $v$.`, ['$w_1$', '$w_2$'], reps(w)),
            aide: t`Prends $v=e_1$, puis $v=e_2$ : cela donne deux équations.`,
            correction: t`$v=e_1$ donne $${comb([[p, 'w_1'], [s, 'w_2']])}=${l[0]}$ et $v=e_2$ donne $${comb([[s, 'w_1'], [u, 'w_2']])}=${l[1]}$, donc $w=${vec(w)}$.`,
          },
          {
            check: nombre(t`Calcule $\|\ell\|^2$, la norme duale au carré.`, rep(carreNorme)),
            aide: t`$\|\ell\|=\|w\|_A$, et $\|w\|_A^2=\langle w,w\rangle_A=\ell(w)$.`,
            correction: t`$\|\ell\|^2=\ell(w)=${scalTex(l, w)}=${carreNorme}$.`,
          },
        ],
        bilan: t`Le représentant dépend du produit scalaire : ce n'est pas le vecteur des coefficients $${vec(l)}$ de $\ell$.`,
        donnees: { A: [p, s, s, u], l: [...l] },
      };
    },
  },
  {
    theoremId: 'hahn-banach',
    titre: 'Prolonger sans agrandir la norme',
    tirer(a) {
      const m = [a.nonNul(3), a.nonNul(3)] as const;
      const c = a.nonNul(6);
      const S = Math.abs(m[0]) + Math.abs(m[1]);
      const k = r(c, S);
      const L = [fois(k, Math.sign(m[0])), fois(k, Math.sign(m[1]))] as const;
      return {
        enonce: t`$\mathbb R^2$ est muni de la norme $\|(x,y)\|=|x|+|y|$. Sur la droite $M$ engendrée par $m=${vec(m)}$, la forme $\ell$ est définie par $\ell(m)=${c}$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\|\ell\|_{M'}$.`, rep(r(Math.abs(c), S))),
            aide: t`$\|\ell\|_{M'}=\frac{|\ell(m)|}{\|m\|}$, car $M$ est une droite.`,
            correction: t`$\|m\|=${Math.abs(m[0])}+${Math.abs(m[1])}=${S}$, donc $\|\ell\|_{M'}=${tex(r(Math.abs(c), S))}$.`,
          },
          {
            check: nombres(t`Trouve $L(x,y)=\alpha x+\beta y$ qui prolonge $\ell$ avec la même norme.`, [t`$\alpha$`, t`$\beta$`], reps(L)),
            aide: t`La norme de $L$ est $\max(|\alpha|,|\beta|)$, et il faut $${comb([[m[0], t`\alpha`], [m[1], t`\beta`]])}=${c}$.`,
            correction: t`$|${comb([[m[0], t`\alpha`], [m[1], t`\beta`]])}|\le\max(|\alpha|,|\beta|)\,\|m\|$, avec égalité seulement si $|\alpha|=|\beta|=${tex(r(Math.abs(c), S))}$ et des signes qui s'ajoutent : $(\alpha,\beta)=${vec(L)}$.`,
          },
        ],
        bilan: t`Les deux coordonnées de $m$ sont non nulles, et le prolongement est unique. Avec $m=(1,0)$, tout $\beta$ entre $-\|\ell\|$ et $\|\ell\|$ conviendrait.`,
        donnees: { m: [...m], c },
      };
    },
  },
  {
    theoremId: 'stampacchia',
    titre: 'Régler la contraction de Stampacchia',
    tirer(a) {
      const al = a.entier(1, 4);
      const be = a.nonNul(4);
      const M2 = al * al + be * be;
      const rho = r(al, M2);
      return {
        enonce: t`Dans $\mathbb R^2$, $a(u,v)=\langle Bu,v\rangle$ avec $B=${mat([[al, -be], [be, al]])}$. La preuve de Stampacchia utilise l'application $T_\rho u=P_K\big(u-\rho(Bu-f)\big)$.`,
        etapes: [
          {
            check: nombres(t`Trouve $\alpha$ et $M^2$ tels que $a(u,u)=\alpha\|u\|^2$ et $\|Bu\|^2=M^2\|u\|^2$.`, [t`$\alpha$`, '$M^2$'], reps([al, M2])),
            correction: t`Les termes croisés de $a(u,u)$ se compensent : $\alpha=${al}$. Chaque colonne de $B$ a pour norme au carré $${al}^2+${fac(be)}^2=${M2}$.`,
          },
          {
            check: nombre(t`Pour quel $\rho$ le facteur $q(\rho)=1-2\rho\alpha+\rho^2M^2$ est-il le plus petit ?`, rep(rho)),
            aide: t`C'est un trinôme en $\rho$ : annule sa dérivée.`,
            correction: t`$q'(\rho)=-${2 * al}+${2 * M2}\rho$ s'annule en $\rho=${tex(rho)}$.`,
          },
          {
            check: nombre(t`Que vaut alors ce facteur ?`, rep(r(be * be, M2))),
            correction: t`$q=1-\frac{\alpha^2}{M^2}=1-\frac{${al * al}}{${M2}}=${tex(r(be * be, M2))}<1$ : $T_\rho$ contracte, donc elle a un unique point fixe.`,
          },
        ],
        bilan: t`Plus $\frac\alpha M$ est petit, plus la contraction est faible. Sans coercivité, aucun $\rho$ ne ferait l'affaire.`,
        donnees: { al, be },
      };
    },
  },
  {
    theoremId: 'banach-steinhaus',
    titre: 'Des normes bornées, ou non',
    tirer(a) {
      const [p, d] = a.parmi([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]] as const);
      const z = r(p, d);
      const Nn = a.entier(2, 3);
      const norme = plus(...Array.from({ length: Nn }, (_, i) => puiss(z, i + 1)));
      const c = r(1, a.entier(2, 5));
      const B = a.entier(3, 12);
      const seuil = plancher(sur(B, c)) + 1;
      return {
        enonce: t`Sur $\ell^\infty$, on pose $T_nx=\sum_{k=1}^n\big(${tex(z)}\big)^kx_k$ et $S_nx=${tex(c)}\sum_{k=1}^nx_k$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\|T_{${Nn}}\|$.`, rep(norme)),
            aide: t`La norme d'une forme $x\mapsto\sum a_kx_k$ sur $\ell^\infty$ est $\sum|a_k|$, atteinte en $x=(1,1,\dots)$.`,
            correction: t`$\|T_{${Nn}}\|=${Array.from({ length: Nn }, (_, i) => tex(puiss(z, i + 1))).join('+')}=${tex(norme)}$.`,
          },
          {
            check: nombre(t`Calcule $\sup_n\|T_n\|$.`, rep(sur(z, moins(1, z)))),
            correction: t`Série géométrique : $\frac{${tex(z)}}{1-${tex(z)}}=${tex(sur(z, moins(1, z)))}$. Les normes sont bornées.`,
          },
          {
            check: nombre(t`Quel est le plus petit $n$ tel que $\|S_n\|>${B}$ ?`, rep(seuil)),
            correction: t`$\|S_n\|=${tex(c)}\,n$, qui dépasse $${B}$ dès que $n>${tex(sur(B, c))}$ : $n=${seuil}$.`,
          },
        ],
        bilan: t`Les normes $\|S_n\|$ ne sont pas bornées : d'après Banach–Steinhaus, il existe donc un $x$ où $(S_nx)$ ne l'est pas. Ici, $x=(1,1,\dots)$.`,
        donnees: { p, d, Nn, cInv: Number(c.d), B },
      };
    },
  },
  {
    theoremId: 'application-ouverte',
    titre: 'La plus grande boule dans l’image',
    tirer(a) {
      const A = a.entier(2, 6);
      const b = a.signe() * a.entier(1, A - 1);
      const petit = A - Math.abs(b);
      return {
        enonce: t`$T=${mat([[A, b], [b, A]])}$ agit sur $\mathbb R^2$ euclidien. On cherche la plus grande boule contenue dans l'image de la boule unité.`,
        etapes: [
          {
            check: nombres(t`$T(1,1)=\lambda\,(1,1)$ et $T(1,-1)=\mu\,(1,-1)$. Trouve $\lambda$ et $\mu$.`, [t`$\lambda$`, t`$\mu$`], reps([A + b, A - b])),
            correction: t`$T(1,1)=${vec([A + b, A + b])}$ et $T(1,-1)=${vec([A - b, b - A])}$.`,
          },
          {
            check: nombre(t`Quel est le plus grand $\rho$ tel que $B(0,\rho)\subset T\big(B(0,1)\big)$ ?`, rep(petit)),
            aide: t`L'image du disque est une ellipse, d'axes $(1,1)$ et $(1,-1)$, de demi-axes $\lambda$ et $\mu$.`,
            correction: t`C'est le plus petit demi-axe : $\min(${A + b},${A - b})=${petit}$.`,
          },
          {
            check: nombre(t`Que vaut $\|T^{-1}\|$ ?`, rep(r(1, petit))),
            correction: t`$T^{-1}$ étire au plus de $\frac1{${petit}}$ : $\|T^{-1}\|=${tex(r(1, petit))}$.`,
          },
        ],
        bilan: t`Dire que $T$ est ouverte, c'est dire que ce rayon n'est pas nul. Il vaut $\frac1{\|T^{-1}\|}$.`,
        donnees: { A, b },
      };
    },
  },
  {
    theoremId: 'graphe-ferme',
    titre: 'La dérivation n’est pas continue',
    tirer(a) {
      const L = a.entier(1, 4);
      const C = a.entier(4, 25);
      return {
        enonce: t`Sur $[0,${L}]$, on compare $u_n(x)=x^n$ et sa dérivée, avec la norme $\|u\|_\infty=\max|u|$ : c'est l'opérateur $Tu=u'$, défini sur $C^1([0,${L}])$.`,
        etapes: [
          {
            check: formule(t`Calcule le rapport $\frac{\|Tu_n\|_\infty}{\|u_n\|_\infty}$ en fonction de $n\ge1$.`, t`\frac{\|u_n'\|_\infty}{\|u_n\|_\infty}=`, `n/${L}`, { vars: ['n'], positifs: ['n'] }),
            aide: t`Les deux maxima sont atteints en $x=${L}$.`,
            correction: t`$\|u_n\|_\infty=${L}^n$ et $\|u_n'\|_\infty=n\,${L}^{n-1}$ : le rapport vaut $${L === 1 ? 'n' : t`\frac n{${L}}`}$.`,
          },
          {
            check: nombre(t`Quel est le plus petit $n$ pour lequel ce rapport dépasse strictement $${C}$ ?`, rep(C * L + 1)),
            correction: t`$${L === 1 ? 'n' : t`\frac n{${L}}`}>${C}$ équivaut à $n>${C * L}$.`,
          },
        ],
        bilan: t`Aucune constante ne borne $T$, alors que son graphe est fermé. Le théorème n'est pas contredit : $C^1$ muni de $\|\cdot\|_\infty$ n'est pas complet.`,
        donnees: { L, C },
      };
    },
  },
  {
    theoremId: 'distributions',
    titre: 'Dériver une fonction qui saute',
    tirer(a) {
      const c = a.entier(-1, 2);
      const p = a.entier(-3, 3);
      let s = a.entier(-3, 3);
      if (s === p) s += 1;
      const q0 = a.entier(-3, 3);
      let v = a.entier(-3, 3);
      if (s * c + v === p * c + q0) v += 2;
      const J = s * c + v - (p * c + q0);
      const A = a.nonNul(4);
      const B = a.nonNul(4);
      return {
        enonce: t`Sur $\mathbb R$, $u(x)=${comb([[p, 'x'], [q0, '']])}$ si $x<${c}$, et $u(x)=${comb([[s, 'x'], [v, '']])}$ si $x>${c}$.`,
        etapes: [
          {
            check: nombre(t`Dans $u'$, au sens des distributions, quel est le coefficient de $\delta_{${c}}$ ?`, rep(J)),
            aide: t`C'est le saut de $u$ : valeur à droite moins valeur à gauche.`,
            correction: t`À droite $${tex(s * c + v)}$, à gauche $${tex(p * c + q0)}$ : le saut vaut $${J}$.`,
          },
          {
            check: nombre(t`$u''=${comb([[J, t`\delta_{${c}}'`]])}+\kappa\,\delta_{${c}}$. Trouve $\kappa$.`, rep(s - p)),
            correction: t`La partie régulière de $u'$ passe de $${p}$ à $${s}$ : son saut est $${s - p}$.`,
          },
          {
            check: nombre(t`$\varphi$ est une fonction test avec $\varphi(${c})=${A}$ et $\varphi'(${c})=${B}$. Calcule $\langle u'',\varphi\rangle$.`, rep((s - p) * A - J * B)),
            aide: t`$\langle\delta_c',\varphi\rangle=-\varphi'(c)$.`,
            correction: t`$${comb([[J, `(-${fac(B)})`]])}+${fac(s - p)}\times${fac(A)}=${(s - p) * A - J * B}$.`,
          },
        ],
        bilan: t`Un saut de $u$ donne une masse ponctuelle dans $u'$, et un saut de pente une masse ponctuelle dans $u''$. Aucune des deux n'est une fonction.`,
        donnees: { c, p, q0, s, v, A, B },
      };
    },
  },
  {
    theoremId: 'poincare',
    titre: 'Tester l’inégalité de Poincaré',
    tirer(a) {
      const L = a.entier(1, 4);
      const k = a.entier(1, 3);
      const cube = a.entier(0, 1);
      // u = k·x^{1+cube}·(L−x)
      const u = pFois(cube ? poly(0, 0, k) : poly(0, k), poly(L, -1));
      const du = pDerive(u);
      const N1 = pIntegre(pFois(du, du), 0, L);
      const N0 = pIntegre(pFois(u, u), 0, L);
      const forme = `${k === 1 ? '' : k}x${cube ? '^2' : ''}(${L}-x)`;
      return {
        enonce: t`Sur $]0,${L}[$, on prend $u(x)=${forme}=${pTex(u)}$, nulle aux deux bords.`,
        etapes: [
          {
            check: nombre(t`Calcule $\|u'\|_{L^2}^2=\int_0^{${L}}u'(x)^2\,dx$.`, rep(N1)),
            correction: t`$u'(x)=${pTex(du)}$, donc $u'(x)^2=${pTex(pFois(du, du))}$, dont l'intégrale vaut $${tex(N1)}$.`,
          },
          {
            check: nombre(t`Calcule $\|u\|_{L^2}^2$.`, rep(N0)),
            correction: t`$u(x)^2=${pTex(pFois(u, u))}$, dont l'intégrale vaut $${tex(N0)}$.`,
          },
          {
            check: nombre(t`Calcule le quotient $\frac{\|u\|^2}{\|u'\|^2}$.`, rep(sur(N0, N1))),
            correction: t`$${tex(sur(N0, N1))}$, à comparer à la constante de la preuve, $L^2=${L * L}$.`,
          },
        ],
        bilan: t`Ce quotient reste sous $\frac{L^2}{\pi^2}\approx${(num(L * L) / Math.PI ** 2).toFixed(3).replace('.', '{,}')}$, la meilleure constante, atteinte par $\sin\frac{\pi x}{L}$.`,
        donnees: { L, k, cube },
      };
    },
  },
  {
    theoremId: 'poincare-wirtinger',
    titre: 'Retirer la moyenne',
    tirer(a) {
      const A = a.nonNul(3);
      const b = a.entier(-3, 3);
      const c = a.entier(-2, 2);
      const u = poly(c, b, A);
      const moy = pIntegre(u, 0, 1);
      const v = pPlus(u, [opp(moy)]);
      const N0 = pIntegre(pFois(v, v), 0, 1);
      const du = pDerive(u);
      const N1 = pIntegre(pFois(du, du), 0, 1);
      return {
        enonce: t`Sur $]0,1[$, on prend $u(x)=${pTex(u)}$, qui n'a aucune raison de s'annuler au bord.`,
        etapes: [
          {
            check: nombre(t`Calcule la moyenne $u_\Omega=\int_0^1u$.`, rep(moy)),
            correction: t`$${somme([sur(A, 3), sur(b, 2), c])}=${tex(moy)}$.`,
          },
          {
            check: nombre(t`Calcule $\|u-u_\Omega\|_{L^2}^2$.`, rep(N0)),
            aide: t`$\int(u-u_\Omega)^2=\int u^2-u_\Omega^2$, car l'intervalle est de longueur $1$.`,
            correction: t`$\int_0^1u^2=${tex(plus(N0, carre(moy)))}$, et on retranche $${base(moy)}^2$ : il reste $${tex(N0)}$.`,
          },
          {
            check: nombre(t`Calcule $\|u'\|_{L^2}^2$.`, rep(N1)),
            correction: t`$u'(x)=${pTex(du)}$, et $\int_0^1u'^2=${tex(N1)}$.`,
          },
        ],
        bilan: t`Le quotient vaut $${tex(sur(N0, N1))}\le\frac1{\pi^2}$. Sans retirer la moyenne, une constante donnerait un quotient infini.`,
        donnees: { A, b, c },
      };
    },
  },
  {
    theoremId: 'lax-milgram',
    titre: 'Résoudre sans symétrie',
    tirer(a) {
      const A = a.entier(2, 5);
      const b = a.signe() * a.entier(1, A - 1);
      const w = a.nonNul(3);
      const u = [a.nonNul(3), a.entier(-3, 3)] as const;
      const B = [[A, b + w], [b - w, A]] as const;
      const f = [B[0][0] * u[0] + B[0][1] * u[1], B[1][0] * u[0] + B[1][1] * u[1]] as const;
      const al = A - Math.abs(b);
      const f2 = f[0] ** 2 + f[1] ** 2;
      return {
        enonce: t`Dans $\mathbb R^2$, $a(u,v)=\langle Bu,v\rangle$ avec $B=${mat(B)}$, qui n'est pas symétrique, et $f=${vec(f)}$.`,
        etapes: [
          {
            check: nombre(t`Trouve la meilleure constante de coercivité $\alpha$ : le plus grand $\alpha$ tel que $a(u,u)\ge\alpha\|u\|^2$.`, rep(al)),
            aide: t`$a(u,u)$ ne voit que la partie symétrique $${mat([[A, b], [b, A]])}$ : prends sa plus petite valeur propre.`,
            correction: t`Les valeurs propres de la partie symétrique sont $${A + b}$ et $${A - b}$, donc $\alpha=${al}$.`,
          },
          {
            check: nombres(t`Résous $a(u,v)=\langle f,v\rangle$ pour tout $v$.`, ['$u_1$', '$u_2$'], reps(u)),
            correction: t`Cela revient à $Bu=f$ : $u=${vec(u)}$.`,
          },
          {
            check: nombre(t`Calcule $\frac{\|f\|^2}{\alpha^2}$, la borne du théorème sur $\|u\|^2$.`, rep(r(f2, al * al))),
            correction: t`$\|f\|^2=${f2}$, donc la borne vaut $${tex(r(f2, al * al))}$, et $\|u\|^2=${u[0] ** 2 + u[1] ** 2}$ est bien en dessous.`,
          },
        ],
        bilan: t`La partie antisymétrique de $B$ ne change pas $\alpha$ : le théorème s'en moque, là où Riesz exigerait la symétrie.`,
        donnees: { A, b, w, f: [...f] },
      };
    },
  },
  {
    theoremId: 'trace',
    titre: 'Relever des valeurs au bord',
    tirer(a) {
      const L = a.entier(1, 4);
      const g0 = a.entier(-4, 4);
      const g1 = g0 + a.nonNul(4);
      const c = a.nonNul(3);
      const pente = r(g1 - g0, L);
      const E = r((g1 - g0) ** 2, L);
      const plusBulle = plus(E, r(c * c * L ** 3, 3));
      return {
        enonce: t`Sur $]0,${L}[$, on veut une fonction de $H^1$ dont les traces sont $u(0)=${g0}$ et $u(${L})=${g1}$.`,
        etapes: [
          {
            check: formule(t`Donne le relèvement affine.`, 'u(x)=', combSrc([[pente, 'x'], [g0, '']]), { vars: ['x'] }),
            correction: t`La pente vaut $\frac{${g1}-${fac(g0)}}{${L}}=${tex(pente)}$, donc $u(x)=${comb([[pente, 'x'], [g0, '']])}$.`,
          },
          {
            check: nombre(t`Calcule $\int_0^{${L}}u'^2$ pour ce relèvement.`, rep(E)),
            correction: t`$u'$ est constante : $${L}\times${base(pente)}^2=${tex(E)}$.`,
          },
          {
            check: nombre(t`On ajoute $w(x)=${comb([[c, `x(${L}-x)`]])}$, nulle au bord. Calcule $\int_0^{${L}}(u+w)'^2$.`, rep(plusBulle)),
            aide: t`Le terme croisé $\int u'w'$ est nul : $u'$ est constante et $w$ s'annule aux deux bouts.`,
            correction: t`$\int w'^2=${tex(r(c * c * L ** 3, 3))}$, qui s'ajoute à $${tex(E)}$ : le total est $${tex(plusBulle)}$.`,
          },
        ],
        bilan: t`Toutes ces fonctions ont la même trace : elles diffèrent d'un élément de $H^1_0$. Le relèvement affine est celui dont la dérivée est la plus petite.`,
        donnees: { L, g0, g1, c },
      };
    },
  },
  {
    theoremId: 'rellich',
    titre: 'Compter un nombre fini de profils',
    tirer(a) {
      const Nn = a.entier(1, 4);
      const k = a.entier(2, 5);
      return {
        enonce: t`On considère toutes les fonctions $v$ sur $[0,1]$ avec $v(0)=0$ et $\|v'\|_{L^2}\le${Nn}$. On sait que $|v(x)-v(y)|\le${Nn === 1 ? '' : Nn}\sqrt{|x-y|}$. On veut les décrire à $\varepsilon=\frac1{${k}}$ près.`,
        etapes: [
          {
            check: nombre(t`Quel est le plus grand pas $\delta$ tel que $|x-y|\le\delta$ entraîne $|v(x)-v(y)|\le\varepsilon$ ?`, rep(r(1, (k * Nn) ** 2))),
            correction: t`$${Nn === 1 ? '' : Nn}\sqrt\delta\le\frac1{${k}}$ donne $\delta=\frac1{${(k * Nn) ** 2}}$.`,
          },
          {
            check: nombre(t`Combien d'intervalles de longueur $\delta$ faut-il pour couvrir $[0,1]$ ?`, rep((k * Nn) ** 2)),
            correction: t`$\frac1\delta=${(k * Nn) ** 2}$ colonnes.`,
          },
          {
            check: nombre(t`On a $|v|\le${Nn}$. Combien de niveaux d'épaisseur $\varepsilon$ faut-il pour couvrir $[-${Nn},${Nn}]$ ?`, rep(2 * Nn * k)),
            correction: t`La hauteur totale est $${2 * Nn}$, et $${2 * Nn}\div\frac1{${k}}=${2 * Nn * k}$.`,
          },
        ],
        bilan: t`Un nombre fini de colonnes et de niveaux décrit toute la famille : c'est cela, être précompact. Sans borne sur $v'$, aucun pas $\delta$ ne conviendrait à toutes les fonctions.`,
        donnees: { Nn, k },
      };
    },
  },
  {
    theoremId: 'regularite-elliptique',
    titre: 'Résoudre −u″ = f et mesurer u″',
    tirer(a) {
      const c = a.nonNul(4);
      const d = a.entier(-3, 3);
      const f = poly(2 * c, 6 * d);
      const u = poly(0, c + d, -c, -d);
      const F2 = pIntegre(pFois(f, f), 0, 1);
      const G = pIntegre(pFois(f, u), 0, 1);
      return {
        enonce: t`Sur $]0,1[$, on résout $-u''=f$ avec $u(0)=u(1)=0$ et $f(x)=${pTex(f)}$.`,
        etapes: [
          {
            check: formule(t`Trouve la solution.`, 'u(x)=', pSrc(u), { vars: ['x'] }),
            aide: t`Intègre deux fois $-f$, puis ajuste la partie affine pour annuler $u$ en $0$ et en $1$.`,
            correction: t`$u(x)=${pTex(u)}$ : on vérifie $u(0)=0$, $u(1)=${somme([-c, -d, c + d])}=0$ et $-u''=${pTex(f)}$.`,
          },
          {
            check: nombre(t`Calcule $\|u''\|_{L^2}^2$.`, rep(F2)),
            correction: t`$u''=-f$, donc $\|u''\|^2=\int_0^1f^2=${tex(F2)}$.`,
          },
          {
            check: nombre(t`Calcule $\|u'\|_{L^2}^2$.`, rep(G)),
            aide: t`Intègre par parties : $\int u'^2=\int f\,u$.`,
            correction: t`$\int_0^1fu=${tex(G)}$, et ce nombre est inférieur à $\|f\|^2=${tex(F2)}$.`,
          },
        ],
        bilan: t`L'équation donne $u''$ sans rien demander de plus : c'est la régularité elliptique, en dimension $1$.`,
        donnees: { c, d },
      };
    },
  },
  {
    theoremId: 'plancherel',
    titre: 'Une intégrale calculée par Plancherel',
    tirer(a) {
      const A = a.entier(1, 5);
      const c = a.entier(1, 4);
      return {
        enonce: t`$u$ vaut $${c}$ sur $[-${A},${A}]$ et $0$ ailleurs. On pose $\hat u(\xi)=\frac1{\sqrt{2\pi}}\int e^{-ix\xi}u(x)\,dx$.`,
        etapes: [
          {
            check: formule(t`Calcule $\int_{-${A}}^{${A}}${c === 1 ? '' : c}e^{-ix\xi}\,dx$ pour $\xi\ne0$.`, t`\sqrt{2\pi}\,\hat u(\xi)=`, `${2 * c}*sin(${combSrc([[A, 'xi']])})/xi`, { vars: ['xi'] }),
            aide: t`La partie imaginaire est nulle par symétrie : il reste $\int\cos(x\xi)\,dx$.`,
            correction: t`$${c === 1 ? '' : c}\Big[\frac{\sin x\xi}\xi\Big]_{-${A}}^{${A}}=\frac{${2 * c}\sin(${A === 1 ? '' : A}\xi)}\xi$.`,
          },
          {
            check: nombre(t`Que vaut $\|\hat u\|_{L^2}^2$ ?`, rep(2 * A * c * c)),
            correction: t`D'après Plancherel, $\|\hat u\|^2=\|u\|^2=${2 * A}\times${c}^2=${2 * A * c * c}$.`,
          },
          {
            check: formule(t`Déduis-en $\int_{\mathbb R}\frac{\sin^2(${A === 1 ? '' : A}\xi)}{\xi^2}\,d\xi$.`, t`\int_{\mathbb R}\frac{\sin^2(${A === 1 ? '' : A}\xi)}{\xi^2}\,d\xi=`, combSrc([[A, 'pi']])),
            correction: t`$\frac{${4 * c * c}}{2\pi}\int\frac{\sin^2(${A === 1 ? '' : A}\xi)}{\xi^2}\,d\xi=${2 * A * c * c}$, donc l'intégrale vaut $${A === 1 ? '' : A}\pi$.`,
          },
        ],
        bilan: t`Une intégrale difficile du côté des fréquences devient l'aire d'un rectangle du côté des positions.`,
        donnees: { A, c },
      };
    },
  },
  {
    theoremId: 'gagliardo',
    titre: 'Changer d’échelle, et mesurer un saut',
    tirer(a) {
      const d = a.entier(1, 3);
      const s = a.parmi([r(1, 4), r(1, 3), r(1, 2), r(2, 3), r(3, 4), r(1, 5)]);
      const m = a.parmi([3, 4, 5, 6, 8]);
      const s0 = r(1, m);
      const total = sur(2, fois(s0, moins(1, fois(2, s0))));
      return {
        enonce: t`On pose $[u]^2=\iint\frac{|u(x)-u(y)|^2}{|x-y|^{d+2s}}\,dx\,dy$.`,
        etapes: [
          {
            check: nombre(t`En dimension $d=${d}$ avec $s=${tex(s)}$, $u_\lambda(x)=u(\lambda x)$ vérifie $[u_\lambda]^2=\lambda^\beta[u]^2$. Trouve $\beta$.`, rep(moins(fois(2, s), d))),
            aide: t`Pose $x'=\lambda x$ et $y'=\lambda y$ : chaque mesure donne $\lambda^{-d}$, le noyau donne $\lambda^{d+2s}$.`,
            correction: t`$\beta=-2d+d+2s=2s-d=${tex(moins(fois(2, s), d))}$.`,
          },
          {
            check: nombre(t`En dimension $1$ avec $s=${tex(s0)}$ : $\int_1^{+\infty}\frac{dy}{(y-x)^{1+2s}}=\kappa\,(1-x)^{-2s}$ pour $x<1$. Trouve $\kappa$.`, rep(sur(1, fois(2, s0)))),
            correction: t`Une primitive est $-\frac{(y-x)^{-2s}}{2s}$ : $\kappa=\frac1{2s}=${tex(sur(1, fois(2, s0)))}$.`,
          },
          {
            check: nombre(t`Avec le même $s$, calcule $[\mathbf 1_{[0,1]}]^2$.`, rep(total)),
            aide: t`Il y a quatre morceaux égaux : $x$ dedans et $y$ à droite, puis à gauche, et les rôles échangés.`,
            correction: t`$4\kappa\int_0^1(1-x)^{-2s}\,dx=\frac{4}{2s(1-2s)}=${tex(total)}$.`,
          },
        ],
        bilan: t`Un saut est permis dans $H^s$ tant que $s<\frac12$ : au-delà, $\int_0^1(1-x)^{-2s}\,dx$ diverge.`,
        donnees: { d, s: num(s), m },
      };
    },
  },
  {
    theoremId: 'dualite-interpolation',
    titre: 'Interpoler entre deux normes',
    tirer(a) {
      const [j, k] = a.parmi([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]] as const);
      const s0 = r(a.entier(-4, 2), 2);
      const s1 = plus(s0, r(a.entier(1, 4), a.parmi([1, 2])));
      const s = plus(fois(moins(1, r(j, k)), s0), fois(r(j, k), s1));
      const p = a.entier(1, 3);
      let g = a.entier(1, 3);
      if (g === p) g = (g % 3) + 1;
      return {
        enonce: t`On sait que $\|u\|_{H^{${tex(s0)}}}=${p ** k}$ et $\|u\|_{H^{${tex(s1)}}}=${g ** k}$. On veut borner $\|u\|_{H^s}$ avec $s=${tex(s)}$.`,
        etapes: [
          {
            check: nombre(t`Trouve $\theta$ tel que $s=(1-\theta)s_0+\theta s_1$, avec $s_0=${tex(s0)}$ et $s_1=${tex(s1)}$.`, rep(r(j, k))),
            correction: t`$\theta=\frac{s-s_0}{s_1-s_0}=${tex(r(j, k))}$.`,
          },
          {
            check: nombre(t`Donne la borne $\|u\|_{H^{s_0}}^{1-\theta}\,\|u\|_{H^{s_1}}^\theta$.`, rep(p ** (k - j) * g ** j)),
            aide: t`$${p ** k}=${p}^{${k}}$ et $${g ** k}=${g}^{${k}}$.`,
            correction: t`$${p}^{${k - j}}\times${g}^{${j}}=${p ** (k - j) * g ** j}$.`,
          },
        ],
        bilan: t`La borne est toujours comprise entre les deux normes de départ : on interpole, on n'extrapole pas.`,
        donnees: { j, k, s0: num(s0), s1: num(s1), p, g },
      };
    },
  },
  {
    theoremId: 'injections-fractionnaires',
    titre: 'Où s’injecte l’espace de Sobolev ?',
    tirer(a) {
      const d = a.entier(1, 5);
      const s = a.parmi([r(1, 4), r(1, 3), r(1, 2), r(3, 4), r(1), r(5, 4), r(3, 2)].filter((x) => num(x) < d / 2));
      const d2 = a.entier(1, 5);
      const al = a.parmi([r(1, 4), r(1, 3), r(1, 2), r(2, 3), r(3, 4)]);
      const s2 = plus(r(d2, 2), al);
      const d3 = a.entier(1, 9);
      return {
        enonce: t`On regarde dans quel espace s'injecte $H^s(\mathbb R^d)$, selon la position de $s$ par rapport à $\frac d2$.`,
        etapes: [
          {
            check: nombre(t`Pour $d=${d}$ et $s=${tex(s)}$, dans quel $L^p$ s'injecte $H^s$, avec $p$ le plus grand possible ?`, rep(sur(2 * d, moins(d, fois(2, s))))),
            correction: t`$s<\frac d2$, et $p=\frac{2d}{d-2s}=\frac{${2 * d}}{${tex(moins(d, fois(2, s)))}}=${tex(sur(2 * d, moins(d, fois(2, s))))}$.`,
          },
          {
            check: nombre(t`Pour $d=${d2}$ et $s=${tex(s2)}$, les fonctions de $H^s$ sont hölderiennes d'exposant $\alpha$ pour tout $\alpha<\alpha_0$. Trouve $\alpha_0$.`, rep(al)),
            correction: t`$\alpha_0=s-\frac d2=${tex(s2)}-${tex(r(d2, 2))}=${tex(al)}$.`,
          },
          {
            check: nombre(t`En dimension $d=${d3}$, quel est le plus petit entier $s$ pour lequel toutes les fonctions de $H^s$ sont continues ?`, rep(Math.floor(d3 / 2) + 1)),
            correction: t`Il faut $s>\frac d2=${tex(r(d3, 2))}$ : le plus petit entier est $${Math.floor(d3 / 2) + 1}$.`,
          },
        ],
        bilan: t`Plus la dimension est grande, plus il faut de dérivées pour obtenir une fonction continue.`,
        donnees: { d, s: num(s), d2, s2: num(s2), d3 },
      };
    },
  },
  {
    theoremId: 'banach-alaoglu',
    titre: 'Extraire une sous-suite faible‑*',
    tirer(a) {
      const p = a.entier(-3, 3);
      const g = a.nonNul(3);
      const c = a.entier(-3, 3);
      const x = [a.nonNul(3), a.entier(-3, 3)] as const;
      const e = a.entier(1, 5);
      return {
        enonce: t`Sur $\ell^1$, on considère les formes bornées $L_n(x)=\big(${comb([[p, ''], [g, '(-1)^n']])}\big)x_1+\big(${comb([[c, ''], [e, t`\frac1n`]])}\big)x_2$, et le point $x=(${x[0]},${x[1]},0,\dots)$.`,
        etapes: [
          {
            check: nombre(t`Quelle est la limite de $L_n(x)$ le long des $n$ pairs ?`, rep((p + g) * x[0] + c * x[1])),
            correction: t`$${fac(p + g)}\times${fac(x[0])}+${fac(c)}\times${fac(x[1])}=${(p + g) * x[0] + c * x[1]}$.`,
          },
          {
            check: nombre(t`Et le long des $n$ impairs ?`, rep((p - g) * x[0] + c * x[1])),
            correction: t`$${fac(p - g)}\times${fac(x[0])}+${fac(c)}\times${fac(x[1])}=${(p - g) * x[0] + c * x[1]}$.`,
          },
        ],
        bilan: t`La suite entière ne converge pas, mais chacune des deux sous-suites converge en tout point $x$ : c'est la compacité faible-* de la boule de $(\ell^1)'=\ell^\infty$.`,
        donnees: { p, g, c, e, x: [...x] },
      };
    },
  },
  {
    theoremId: 'extraction-reflexive',
    titre: 'Ce que la limite faible perd',
    tirer(a) {
      const w = [a.nonNul(4), a.entier(-4, 4)] as const;
      const c = a.nonNul(4);
      const v = [a.entier(-3, 3), a.nonNul(3)] as const;
      const n0 = w[0] ** 2 + w[1] ** 2;
      return {
        enonce: t`Dans $\ell^2$, $u_n=w${c > 0 ? '+' : '-'}${Math.abs(c) === 1 ? '' : Math.abs(c)}e_n$ avec $w=(${w[0]},${w[1]},0,0,\dots)$, pour $n\ge3$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\lim_n\langle u_n,v\rangle$ pour $v=(${v[0]},${v[1]},\frac13,\frac14,\frac15,\dots)$.`, rep(w[0] * v[0] + w[1] * v[1])),
            aide: t`$\langle e_n,v\rangle=v_n\to0$ pour tout $v\in\ell^2$.`,
            correction: t`Il reste $\langle w,v\rangle=${scalTex(w, v)}=${w[0] * v[0] + w[1] * v[1]}$ : $u_n\rightharpoonup w$.`,
          },
          {
            check: nombre(t`Calcule $\|u_n\|^2$.`, rep(n0 + c * c)),
            correction: t`$e_n$ est orthogonal à $w$ : $${n0}+${c * c}=${n0 + c * c}$.`,
          },
          {
            check: nombre(t`Combien vaut $\lim\|u_n\|^2-\|w\|^2$ ?`, rep(c * c)),
            correction: t`$${n0 + c * c}-${n0}=${c * c}$ : ce morceau est parti à l'infini.`,
          },
        ],
        bilan: t`La norme ne peut que baisser à la limite faible. Si l'écart était nul, la convergence serait forte.`,
        donnees: { w: [...w], c, v: [...v] },
      };
    },
  },
  {
    theoremId: 'aubin-lions',
    titre: 'Contrôler le temps par l’espace faible',
    tirer(a) {
      const Q1 = a.parmi([r(2), r(3), r(4), r(3, 2), r(4, 3), r(5)]);
      const k = a.entier(2, 9);
      const R = a.entier(1, 5);
      const D = r(1, a.parmi([4, 8, 10, 20]));
      const total = plus(r(R, k), fois(r(k, 4), D));
      return {
        enonce: t`$(u_n)$ est bornée dans $L^p(0,T;X_0)$, et $(u_n')$ est bornée par $N$ dans $L^q(0,T;X_1)$ avec $q=${tex(Q1)}$. On suppose aussi $\|u\|_X\le\|u\|_{X_0}^{1/2}\|u\|_{X_1}^{1/2}$.`,
        etapes: [
          {
            check: nombre(t`Hölder donne $\|u_n(t+h)-u_n(t)\|_{X_1}\le h^\beta N$. Trouve $\beta$.`, rep(moins(1, sur(1, Q1)))),
            correction: t`$\big\|\int_t^{t+h}u_n'\big\|\le h^{1-\frac1q}\|u_n'\|_{L^q}$, donc $\beta=1-${tex(sur(1, Q1))}=${tex(moins(1, sur(1, Q1)))}$.`,
          },
          {
            check: nombre(t`Trouve le plus petit $C$ tel que $\|u\|_X\le\frac1{${k}}\|u\|_{X_0}+C\,\|u\|_{X_1}$ découle de l'inégalité supposée.`, rep(r(k, 4))),
            aide: t`$\sqrt{AB}\le\eta A+\frac B{4\eta}$, avec égalité possible.`,
            correction: t`Avec $\eta=\frac1{${k}}$ : $C=\frac1{4\eta}=${tex(r(k, 4))}$.`,
          },
          {
            check: nombre(t`Si $\|u_n-u_m\|_{X_0}\le${R}$ et $\|u_n-u_m\|_{X_1}\le${tex(D)}$, quelle borne obtient-on sur $\|u_n-u_m\|_X$ ?`, rep(total)),
            correction: t`$${tex(r(R, k))}+${tex(r(k, 4))}\times${tex(D)}=${tex(total)}$.`,
          },
        ],
        bilan: t`On choisit $\eta$ petit d'abord, puis $n$ et $m$ grands : la convergence dans l'espace faible $X_1$ remonte jusque dans $X$.`,
        donnees: { q: num(Q1), k, R, D: num(D) },
      };
    },
  },
  {
    theoremId: 'lions-magenes',
    titre: 'Dériver le carré de la norme',
    tirer(a) {
      const A = a.entier(-3, 3);
      const b = a.nonNul(3);
      const c = a.nonNul(3);
      const T = a.entier(1, 3);
      return {
        enonce: t`Dans $H=\mathbb R^2$ euclidien, $u(t)=\big(${comb([[A, ''], [b, 't']])},\,${comb([[c, 't']])}\big)$.`,
        etapes: [
          {
            check: formule(t`Calcule $\langle u'(t),u(t)\rangle$.`, t`\langle u'(t),u(t)\rangle=`, combSrc([[b * b + c * c, 't'], [A * b, '']]), { vars: ['t'] }),
            correction: t`$u'(t)=${vec([b, c])}$, donc $${fac(b)}\,(${comb([[A, ''], [b, 't']])})+${fac(c)}\,(${comb([[c, 't']])})=${comb([[A * b, ''], [b * b + c * c, 't']])}$.`,
          },
          {
            check: nombre(t`Déduis-en $\|u(${T})\|^2-\|u(0)\|^2$.`, rep(2 * A * b * T + (b * b + c * c) * T * T)),
            aide: t`$\frac12\frac d{dt}\|u\|^2=\langle u',u\rangle$ : intègre entre $0$ et $${T}$.`,
            correction: t`$2\int_0^{${T}}\langle u',u\rangle\,dt=${somme([2 * A * b * T, (b * b + c * c) * T * T])}=${2 * A * b * T + (b * b + c * c) * T * T}$.`,
          },
        ],
        bilan: t`En dimension finie c'est la règle de dérivation usuelle. Lions–Magenes dit qu'elle tient encore quand $u'(t)$ n'est que dans $V'$.`,
        donnees: { A, b, c, T },
      };
    },
  },
  {
    theoremId: 'gronwall',
    titre: 'Appliquer le lemme de Grönwall',
    tirer(a) {
      const k = a.entier(0, 3);
      const m = a.entier(1, 4);
      const c = m * (k + 1);
      const A = a.entier(1, 6);
      const T = a.entier(1, 2);
      const bs = comb([[c, k === 0 ? '' : k === 1 ? 's' : `s^${k}`]]);
      const Bt = comb([[m, k === 0 ? 't' : `t^${k + 1}`]]);
      return {
        enonce: t`$y$ est continue, positive, et $y(t)\le${A}+\int_0^t${bs}\,y(s)\,ds$ pour tout $t\ge0$.`,
        etapes: [
          {
            check: formule(t`Calcule $B(t)=\int_0^t${bs}\,ds$.`, 'B(t)=', combSrc([[m, `t^${k + 1}`]]), { vars: ['t'], positifs: ['t'] }),
            correction: t`$B(t)=${Bt}$.`,
          },
          {
            check: formule(t`Quelle borne le lemme donne-t-il ?`, t`y(t)\le`, combSrc([[A, `exp(${combSrc([[m, `t^${k + 1}`]])})`]]), {
              vars: ['t'],
              positifs: ['t'],
              pieges: [{ valeur: `${A}+exp(${combSrc([[m, `t^${k + 1}`]])})`, message: t`La donnée initiale multiplie l'exponentielle : $a\,e^{B(t)}$.` }],
            }),
            correction: t`$y(t)\le ${A === 1 ? '' : A}e^{${Bt}}$.`,
          },
          {
            check: formule(t`Que donne-t-elle en $t=${T}$ ?`, t`y(${T})\le`, combSrc([[A, expSrc(m * T ** (k + 1))]])),
            correction: t`$y(${T})\le ${A === 1 ? '' : A}${expTex(m * T ** (k + 1))}$.`,
          },
        ],
        bilan: t`La borne est atteinte quand l'inégalité de départ est une égalité, c'est-à-dire pour $y'=b\,y$ et $y(0)=${A}$.`,
        donnees: { k, m, A, T },
      };
    },
  },
  {
    theoremId: 'adjoint',
    titre: 'Le domaine de l’adjoint',
    tirer(a) {
      const c = a.parmi([r(2), r(3), r(-2), r(-1), r(1, 2), r(1, 3), r(-1, 2), r(-3), r(4), r(3, 2), r(5), r(-4), r(2, 3), r(-2, 3), r(1, 4), r(3, 4), r(-3, 2), r(-5)]);
      const be = sur(c, moins(1, c));
      const val = fois(r(-1, 2), plus(c, 1));
      return {
        enonce: t`Sur $L^2(0,1)$, $Au=u'$ avec $D(A)=\{u\in H^1(0,1):u(1)=${comb([[c, 'u(0)']])}\}$. On trouve que $A^*v=-v'$, avec une condition au bord à déterminer.`,
        etapes: [
          {
            check: nombre(t`$u(x)=1+\gamma x$ appartient à $D(A)$. Trouve $\gamma$.`, rep(moins(c, 1))),
            correction: t`$u(1)=1+\gamma$ doit valoir $${tex(c)}$, donc $\gamma=${tex(moins(c, 1))}$.`,
          },
          {
            check: nombre(t`$v(x)=x+\beta$ appartient à $D(A^*)$. Trouve $\beta$.`, rep(be)),
            aide: t`$\int u'v+\int uv'=u(1)v(1)-u(0)v(0)$ doit être nul pour tout $u\in D(A)$ : cela impose $v(0)=${comb([[c, 'v(1)']])}$.`,
            correction: t`$\beta=${tex(c)}\,(1+\beta)$ donne $\beta=\frac{${tex(c)}}{1-${fac(c)}}=${tex(be)}$.`,
          },
          {
            check: nombre(t`Vérifie l'adjonction : calcule $\langle Au,v\rangle$ pour ces deux fonctions.`, rep(val)),
            correction: t`$\int_0^1\gamma(x+\beta)\,dx=${tex(moins(c, 1))}\,\big(\tfrac12+${fac(be)}\big)=${tex(val)}$, et $-\int_0^1u\,v'=-\big(1+\frac\gamma2\big)$ donne le même nombre.`,
          },
        ],
        bilan: t`La condition au bord s'est retournée : $u(1)=c\,u(0)$ devient $v(0)=c\,v(1)$. Les deux domaines ne coïncident que si $c^2=1$.`,
        donnees: { c: num(c) },
      };
    },
  },
  {
    theoremId: 'fredholm',
    titre: 'Trouver la valeur qui bloque',
    tirer(a) {
      const p = a.entier(0, 2);
      const g = a.entier(0, 2);
      const crit = p + g + 1;
      let c = a.nonNul(5);
      if (c === crit) c = -c;
      const e = a.entier(0, 3);
      const m0 = r(1, g + e + 1);
      const m = sur(m0, moins(1, r(c, crit)));
      const h = a.entier(1, 3);
      const be = r(-(g + 1), g + h + 1);
      const xp = p === 0 ? '' : p === 1 ? 'x' : `x^${p}`;
      const yq = g === 0 ? '' : g === 1 ? 'y\\,' : `y^${g}\\,`;
      return {
        enonce: t`Sur $L^2(0,1)$, $Ku(x)=c\,${xp}\int_0^1${yq}u(y)\,dy$. C'est un opérateur de rang $1$, donc compact. On étudie $u-Ku=f$.`,
        etapes: [
          {
            check: nombre(t`Pour quelle valeur de $c$ l'opérateur $I-K$ n'est-il pas injectif ?`, rep(crit)),
            aide: t`Un $u$ tel que $u=Ku$ est un multiple de $${xp || '1'}$ : reporte-le.`,
            correction: t`$u=${xp || '1'}$ vérifie $Ku=c\,${xp}\int_0^1${p + g === 0 ? '' : p + g === 1 ? 'y' : `y^${p + g}`}\,dy=\frac c{${crit}}\,${xp || '1'}$ : il faut $c=${crit}$.`,
          },
          {
            check: nombre(t`Pour $c=${c}$ et $f(x)=${e === 0 ? '1' : e === 1 ? 'x' : `x^${e}`}$, calcule $m=\int_0^1${yq}u(y)\,dy$, où $u$ est la solution.`, rep(m)),
            aide: t`Multiplie $u=f+c\,m\,${xp || '1'}$ par $${g === 0 ? '1' : g === 1 ? 'x' : `x^${g}`}$ et intègre : tu obtiens une équation en $m$.`,
            correction: t`$m=${tex(m0)}+${fac(r(c, crit))}\,m$, donc $m=\frac{${tex(m0)}}{${tex(moins(1, r(c, crit)))}}=${tex(m)}$, et $u=f${c < 0 ? '-' : '+'}${Math.abs(c) === 1 ? '' : Math.abs(c)}m\,${xp}$.`,
          },
          {
            check: nombre(t`Pour $c=${crit}$, l'équation avec $f(x)=x${h === 1 ? '' : `^${h}`}+\beta$ n'a de solution que pour un seul $\beta$. Lequel ?`, rep(be)),
            aide: t`$f$ doit être orthogonale au noyau de $I-K^*$, engendré par $${g === 0 ? '1' : g === 1 ? 'x' : `x^${g}`}$.`,
            correction: t`$\int_0^1${g === 0 ? '' : g === 1 ? 'x' : `x^${g}`}(x${h === 1 ? '' : `^${h}`}+\beta)\,dx=${tex(r(1, g + h + 1))}+${g === 0 ? '' : tex(r(1, g + 1))}\beta=0$, donc $\beta=${tex(be)}$.`,
          },
        ],
        bilan: t`C'est l'alternative : ou bien $I-K$ est bijectif, ou bien $f$ doit satisfaire un nombre fini de conditions.`,
        donnees: { p, g, c, e, h },
      };
    },
  },
  {
    theoremId: 'spectral-compact',
    titre: 'Des valeurs propres qui s’écrasent sur zéro',
    tirer(a) {
      const cinq = a.entier(0, 1) === 1;
      const l2 = a.nonNul(4);
      const l1 = cinq ? l2 + 5 : l2 + 2 * a.entier(1, 3);
      // Vecteurs propres (1,2),(2,−1) ou (1,1),(1,−1).
      const M = cinq ? [[(l1 + 4 * l2) / 5, (2 * l1 - 2 * l2) / 5], [(2 * l1 - 2 * l2) / 5, (4 * l1 + l2) / 5]] : [[(l1 + l2) / 2, (l1 - l2) / 2], [(l1 - l2) / 2, (l1 + l2) / 2]];
      const c = a.entier(1, 5);
      const k = a.entier(2, 9);
      const Nn = a.entier(2, 9);
      return {
        enonce: t`On regarde la matrice symétrique $S=${mat(M)}$, puis l'opérateur compact de $\ell^2$ défini par $Ke_n=\frac{${c}}n\,e_n$ pour $n\ge1$.`,
        etapes: [
          {
            check: nombres(t`Donne les valeurs propres de $S$, la plus grande d'abord.`, [t`$\lambda_1$`, t`$\lambda_2$`], reps([l1, l2])),
            aide: t`Leur somme est la trace $${M[0]![0]! + M[1]![1]!}$, leur produit le déterminant $${l1 * l2}$.`,
            correction: t`Vecteurs propres $${cinq ? '(1,2)' : '(1,1)'}$ et $${cinq ? '(2,-1)' : '(1,-1)'}$, pour $${l1}$ et $${l2}$.`,
          },
          {
            check: nombre(t`Combien de valeurs propres de $K$ sont supérieures ou égales à $\frac1{${k}}$ ?`, rep(c * k)),
            correction: t`$\frac{${c}}n\ge\frac1{${k}}$ équivaut à $n\le${c * k}$ : il y en a $${c * k}$, un nombre fini.`,
          },
          {
            check: nombre(t`On garde les $${Nn}$ premiers termes : $K_{${Nn}}$. Calcule $\|K-K_{${Nn}}\|$.`, rep(r(c, Nn + 1))),
            correction: t`C'est la plus grande valeur propre oubliée : $\frac{${c}}{${Nn + 1}}${Number(r(c, Nn + 1).d) === Nn + 1 ? '' : `=${tex(r(c, Nn + 1))}`}$.`,
          },
        ],
        bilan: t`Au-dessus de tout seuil, il n'y a qu'un nombre fini de valeurs propres : $K$ est limite, en norme, d'opérateurs de rang fini.`,
        donnees: { M: M.flat(), c, k, Nn },
      };
    },
  },
  {
    theoremId: 'spectral-general',
    titre: 'Lire une mesure spectrale',
    tirer(a) {
      const [c, D] = a.parmi([[[1, 2, 2], 3], [[2, 3, 6], 7], [[2, 1, 2], 3], [[6, 2, 3], 7], [[1, 4, 8], 9]] as [number[], number][]);
      const l = [a.entier(-4, -1), a.entier(0, 2), a.entier(3, 6)] as const;
      const i = a.entier(0, 2);
      const z = a.parmi([l[0] - 1, l[2] + 1, l[2] + 2]);
      const poids = c.map((x) => r(x * x, D * D));
      const m1 = plus(...poids.map((w, j) => fois(w, l[j]!)));
      const res = plus(...poids.map((w, j) => sur(w, (l[j]! - z) ** 2)));
      return {
        enonce: t`$A$ est auto-adjoint, avec $Ae_1=${l[0]}\,e_1$, $Ae_2=${l[1]}\,e_2$, $Ae_3=${l[2]}\,e_3$ dans une base orthonormée. On prend $u=\frac1{${D}}(${c.join(',')})$, de norme $1$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\mu_u(\{${l[i]}\})$, le poids que $u$ donne à la valeur propre $${l[i]}$.`, rep(poids[i]!)),
            correction: t`$\mu_u(\{${l[i]}\})=|\langle u,e_${i + 1}\rangle|^2=${tex(poids[i]!)}$.`,
          },
          {
            check: nombre(t`Calcule $\langle Au,u\rangle=\int\lambda\,d\mu_u(\lambda)$.`, rep(m1)),
            correction: t`$${poids.map((w, j) => `${j ? '+' : ''}${fac(l[j]!)}\\times${tex(w)}`).join('')}=${tex(m1)}$.`,
          },
          {
            check: nombre(t`Calcule $\|(A-${fac(z)})^{-1}u\|^2$.`, rep(res)),
            aide: t`C'est $\int\frac{d\mu_u(\lambda)}{(\lambda-${fac(z)})^2}$.`,
            correction: t`$${poids.map((w, j) => `${j ? '+' : ''}\\frac{1}{${(l[j]! - z) ** 2}}\\times${tex(w)}`).join('')}=${tex(res)}$.`,
          },
        ],
        bilan: t`Toute fonction de $A$ se calcule avec la même mesure $\mu_u$ : il suffit de changer la fonction qu'on intègre.`,
        donnees: { c, D, l: [...l], i, z },
      };
    },
  },
  {
    theoremId: 'hille-yosida',
    titre: 'Résolvante et approximation de Yosida',
    tirer(a) {
      const c1 = a.entier(1, 4);
      const c2 = c1 + a.entier(1, 5);
      const la = a.entier(1, 6);
      const n = a.entier(2, 9);
      const k = a.entier(2, 6);
      // c1²/(m+c1) ≤ 1/k  ⟺  m ≥ k c1² − c1
      const seuil = Math.max(1, k * c1 * c1 - c1);
      return {
        enonce: t`Sur $\mathbb R^2$, $A=${mat([[-c1, 0], [0, -c2]])}$. On note $R(\lambda,A)=(\lambda I-A)^{-1}$ et $A_n=nAR(n,A)$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\|R(${la},A)\|$.`, rep(r(1, la + c1))),
            correction: t`$R(${la},A)$ est diagonale, de coefficients $\frac1{${la + c1}}$ et $\frac1{${la + c2}}$ : sa norme est $\frac1{${la + c1}}$, inférieure à $\frac1{${la}}$.`,
          },
          {
            check: nombre(t`$A_{${n}}e_1=\kappa\,e_1$. Trouve $\kappa$.`, rep(r(-n * c1, n + c1))),
            correction: t`$\kappa=${n}\times(-${c1})\times\frac1{${n + c1}}=${tex(r(-n * c1, n + c1))}$, à comparer à $-${c1}$.`,
          },
          {
            check: nombre(t`À partir de quel entier $m\ge1$ a-t-on $\|A_me_1-Ae_1\|\le\frac1{${k}}$ ?`, rep(seuil)),
            aide: t`$c-\frac{mc}{m+c}=\frac{c^2}{m+c}$, avec $c=${c1}$.`,
            correction: t`$\frac{${c1 * c1}}{m+${c1}}\le\frac1{${k}}$ équivaut à $m\ge${k * c1 * c1 - c1}$${k * c1 * c1 - c1 < 1 ? ', donc dès $m=1$' : ''}.`,
          },
        ],
        bilan: t`Les $A_n$ sont bornés et approchent $A$ : on construit $e^{tA}$ comme limite des $e^{tA_n}$, même quand $A$ n'est pas borné.`,
        donnees: { c1, c2, la, n, k },
      };
    },
  },
  {
    theoremId: 'lumer-phillips',
    titre: 'Quand la norme ne peut que baisser',
    tirer(a) {
      const A = a.entier(1, 5);
      const b = a.nonNul(4);
      const w = a.nonNul(3);
      const om = Math.abs(b) - A;
      return {
        enonce: t`Dans $\mathbb R^2$ euclidien, $A=${mat([[-A, b + w], [b - w, -A]])}$ et $u'(t)=Au(t)$.`,
        etapes: [
          {
            check: formule(t`Calcule $\langle Au,u\rangle$ pour $u=(x,y)$.`, t`\langle Au,u\rangle=`, combSrc([[-A, 'x^2'], [2 * b, 'x*y'], [-A, 'y^2']]), { vars: ['x', 'y'] }),
            correction: t`$${comb([[-A, 'x^2'], [2 * b, 'xy'], [-A, 'y^2']])}$ : la partie antisymétrique a disparu.`,
          },
          {
            check: nombre(t`Quel est le plus petit $\omega$ tel que $\langle Au,u\rangle\le\omega\|u\|^2$ pour tout $u$ ?`, rep(om)),
            aide: t`C'est la plus grande valeur propre de $${mat([[-A, b], [b, -A]])}$.`,
            correction: t`Ses valeurs propres sont $${-A + b}$ et $${-A - b}$, donc $\omega=${om}$.`,
          },
        ],
        bilan: om <= 0
          ? t`Ici $\omega\le0$ : $\frac d{dt}\|u\|^2=2\langle Au,u\rangle\le0$, et $e^{tA}$ est une contraction.`
          : t`Ici $\omega>0$ : $e^{tA}$ peut agrandir certains vecteurs. On sait seulement que $\|e^{tA}\|\le e^{${om === 1 ? '' : om}t}$.`,
        donnees: { A, b, w },
      };
    },
  },
  {
    theoremId: 'formes-fermees',
    titre: 'De la forme à l’opérateur',
    tirer(a) {
      const m = [a.entier(1, 4), a.entier(1, 4)] as const;
      const p = a.entier(2, 5);
      const g = a.nonNul(2);
      const s = a.entier(2, 5);
      const u = [a.nonNul(3), a.entier(-3, 3)] as const;
      const v = [a.entier(-3, 3), a.nonNul(3)] as const;
      const Su = [p * u[0] + g * u[1], g * u[0] + s * u[1]] as const;
      return {
        enonce: t`$H=\mathbb R^2$ est muni de $\langle u,v\rangle_H=${comb([[m[0], 'u_1v_1'], [m[1], 'u_2v_2']])}$. On considère la forme $a(u,v)=${comb([[p, 'u_1v_1'], [g, 'u_1v_2'], [g, 'u_2v_1'], [s, 'u_2v_2']])}$, et l'opérateur $A$ défini par $a(u,v)=\langle Au,v\rangle_H$.`,
        etapes: [
          {
            check: nombres(t`Calcule $Au$ pour $u=${vec(u)}$.`, ['$(Au)_1$', '$(Au)_2$'], reps([r(Su[0], m[0]), r(Su[1], m[1])])),
            aide: t`Prends $v=e_1$ : $a(u,e_1)=${m[0]}\,(Au)_1$.`,
            correction: t`$a(u,e_1)=${Su[0]}$ et $a(u,e_2)=${Su[1]}$ : $Au=${vec([r(Su[0], m[0]), r(Su[1], m[1])])}$.`,
          },
          {
            check: nombre(t`Vérifie avec $v=${vec(v)}$ : calcule $\langle Au,v\rangle_H$.`, rep(Su[0] * v[0] + Su[1] * v[1])),
            correction: t`$${scalTex(Su, v)}=${Su[0] * v[0] + Su[1] * v[1]}$, qui est bien $a(u,v)$.`,
          },
        ],
        bilan: t`L'opérateur dépend de la forme et du produit scalaire. En dimension infinie, il faut en plus que la forme soit fermée pour qu'il soit auto-adjoint.`,
        donnees: { m: [...m], S: [p, g, g, s], u: [...u], v: [...v] },
      };
    },
  },
  {
    theoremId: 'friedrichs',
    titre: 'Le minorant d’un opérateur symétrique',
    tirer(a) {
      const L = a.entier(1, 4);
      const c = a.entier(-4, 6);
      const quotient = plus(r(10, L * L), c);
      return {
        enonce: t`Sur les fonctions lisses à support compact dans $]0,${L}[$, $Su=-u''${c === 0 ? '' : comb([[1, ''], [c, 'u']]).slice(1)}$. On cherche le plus grand $m$ tel que $\langle Su,u\rangle\ge m\|u\|^2$.`,
        etapes: [
          {
            check: nombre(t`Essaie $u(x)=x(${L}-x)$, limite de telles fonctions : calcule $\frac{\int u'^2${c === 0 ? '' : `${c > 0 ? '+' : '-'}${Math.abs(c) === 1 ? '' : Math.abs(c)}\\int u^2`}}{\int u^2}$.`, rep(quotient)),
            aide: t`$\int_0^Lu'^2=\frac{L^3}3$ et $\int_0^Lu^2=\frac{L^5}{30}$.`,
            correction: t`$\frac{10}{L^2}${c === 0 ? '' : c > 0 ? `+${c}` : c}=${tex(quotient)}$.`,
          },
          {
            check: formule(t`Le minimum est atteint par $\sin\frac{\pi x}{${L}}$. Que vaut $m$ ?`, 'm=', `${L === 1 ? 'pi^2' : `pi^2/${L * L}`}${c < 0 ? c : `+${c}`}`),
            correction: t`$m=\frac{\pi^2}{${L * L}}${c === 0 ? '' : c > 0 ? `+${c}` : c}\approx${(Math.PI ** 2 / (L * L) + c).toFixed(3).replace('.', '{,}')}$, juste en dessous de $${tex(quotient)}$.`,
          },
        ],
        bilan: t`L'extension de Friedrichs garde ce minorant : c'est l'opérateur avec la condition $u=0$ au bord, dont la plus petite valeur propre est $m$.`,
        donnees: { L, c },
      };
    },
  },
  {
    theoremId: 'browder-minty',
    titre: 'Résoudre une équation non linéaire',
    tirer(a) {
      const [x, y, h] = a.parmi(PYTHAGORE);
      const c = a.entier(1, 9);
      const f = [x * (c + h * h), y * (c + h * h)] as const;
      return {
        enonce: t`Dans $\mathbb R^2$ euclidien, $A(u)=${comb([[c, 'u']])}+\|u\|^2u$. On résout $A(u)=f$ avec $f=${vec(f)}$.`,
        etapes: [
          {
            check: nombre(t`Donne une constante $c$, la plus grande possible, telle que $\langle A(u)-A(v),u-v\rangle\ge c\,\|u-v\|^2$ pour tous $u,v$.`, rep(c)),
            aide: t`$u\mapsto\|u\|^2u$ est monotone, et presque plate près de $0$.`,
            correction: t`La partie $${comb([[c, 'u']])}$ donne exactement $${c}$, et la partie cubique n'ajoute rien près de l'origine.`,
          },
          {
            check: nombre(t`$\rho=\|u\|$ vérifie $\rho^3+${c === 1 ? '' : c}\rho=\|f\|$. Trouve $\rho$, qui est entier.`, rep(h)),
            correction: t`$\|f\|=${h * (c + h * h)}$, et $${h}^3+${c}\times${h}=${h ** 3 + c * h}$ : $\rho=${h}$. Cette fonction de $\rho$ est croissante, donc c'est la seule solution.`,
          },
          {
            check: nombres(t`Trouve $u$.`, ['$u_1$', '$u_2$'], reps([x, y])),
            correction: t`$u=\frac f{${c}+${h}^2}=\frac{1}{${c + h * h}}${vec(f)}=${vec([x, y])}$.`,
          },
        ],
        bilan: t`Aucune matrice à inverser : c'est la monotonie, avec la coercivité, qui garantit une solution et une seule.`,
        donnees: { c, f: [...f] },
      };
    },
  },
  {
    theoremId: 'minty',
    titre: 'Une limite faible qui ne passe pas dans A',
    tirer(a) {
      const A = a.entier(-3, 2);
      const b = A + a.entier(1, 4);
      const th = a.parmi([r(1, 2), r(1, 3), r(2, 3), r(1, 4), r(3, 4)]);
      const co = moins(1, th);
      const u = plus(fois(th, A), fois(co, b));
      const chi = plus(fois(th, A ** 3), fois(co, b ** 3));
      const lim = plus(fois(th, A ** 3, moins(A, u)), fois(co, b ** 3, moins(b, u)));
      return {
        enonce: t`Sur $]0,1[$, $u_n$ oscille de plus en plus vite : elle vaut $${A}$ sur une proportion $${tex(th)}$ de chaque période, et $${b}$ le reste du temps. On prend $A(v)=v^3$.`,
        etapes: [
          {
            check: nombre(t`Quelle est la limite faible $u$ de $(u_n)$ ?`, rep(u)),
            aide: t`La limite faible d'une oscillation est sa moyenne.`,
            correction: t`$${tex(th)}\times${fac(A)}+${tex(co)}\times${fac(b)}=${tex(u)}$.`,
          },
          {
            check: nombre(t`Quelle est la limite faible $\chi$ de $u_n^3$ ?`, rep(chi)),
            correction: t`$${tex(th)}\times${fac(A ** 3)}+${tex(co)}\times${fac(b ** 3)}=${tex(chi)}$, alors que $u^3=${tex(puiss(u, 3))}$.`,
          },
          {
            check: nombre(t`Calcule $\lim_n\langle Au_n,u_n-u\rangle$.`, rep(lim)),
            aide: t`C'est encore une moyenne : $\int u_n^3(u_n-u)$.`,
            correction: t`$${tex(th)}\times${fac(A ** 3)}\times${fac(moins(A, u))}+${tex(co)}\times${fac(b ** 3)}\times${fac(moins(b, u))}=${tex(lim)}>0$.`,
          },
        ],
        bilan: t`La condition $\limsup\langle Au_n,u_n-u\rangle\le0$ est violée, et en effet $\chi\ne A(u)$. Cette hypothèse est exactement ce qui interdit ces oscillations.`,
        donnees: { A, b, th: num(th) },
      };
    },
  },
  {
    theoremId: 'galerkin',
    titre: 'Garder un seul mode',
    tirer(a) {
      const k = a.entier(2, 5);
      const A = a.nonNul(4);
      const b = a.nonNul(4);
      const T = a.entier(1, 3);
      const fac2 = (n: N) => (estNul(moins(n, 1)) ? '' : tex(n));
      return {
        enonce: t`Sur $]0,\pi[$, on résout $\partial_tu-\partial_{xx}u=0$, avec $u=0$ au bord et $u(0,x)=${comb([[A, t`\sin x`], [b, t`\sin ${k}x`]])}$.`,
        etapes: [
          {
            check: formule(t`$u(t,x)=\alpha(t)\sin x+\beta(t)\sin ${k}x$. Trouve $\beta(t)$.`, t`\beta(t)=`, combSrc([[b, `exp(-${k * k}*t)`]]), {
              vars: ['t'],
              pieges: [{ valeur: combSrc([[b, `exp(-${k}*t)`]]), message: t`On dérive deux fois en $x$ : $\partial_{xx}\sin ${k}x=-${k * k}\sin ${k}x$.` }],
            }),
            correction: t`$\beta'=-${k * k}\beta$ et $\beta(0)=${b}$, donc $\beta(t)=${b === 1 ? '' : b === -1 ? '-' : b}e^{-${k * k}t}$.`,
          },
          {
            check: formule(t`Calcule $\|u(0,\cdot)\|_{L^2}^2$.`, t`\|u_0\|^2=`, combSrc([[r(A * A + b * b, 2), 'pi']])),
            aide: t`$\sin x$ et $\sin ${k}x$ sont orthogonaux, et $\int_0^\pi\sin^2(jx)\,dx=\frac\pi2$.`,
            correction: t`$(${A * A}+${b * b})\frac\pi2=${fac2(r(A * A + b * b, 2))}\pi$.`,
          },
          {
            check: formule(t`On ne garde que le mode $\sin x$. Quelle est l'erreur $\|u-u_1\|_{L^2}^2$ à l'instant $t=${T}$ ?`, t`\|u(${T})-u_1(${T})\|^2=`, `${combSrc([[r(b * b, 2), 'pi']])}*exp(-${2 * k * k * T})`),
            correction: t`Il manque $\beta(${T})\sin ${k}x$, de carré $${b * b}\,e^{-${2 * k * k * T}}\times\frac\pi2$.`,
          },
        ],
        bilan: t`L'erreur est déjà minuscule en $t=${T}$ : les modes élevés s'effacent très vite, et un seul mode suffit presque.`,
        donnees: { k, A, b, T },
      };
    },
  },
];
