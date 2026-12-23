/** Exercices à nombres nouveaux : géométrie, groupes de Lie, spin (résultats 35 à 56). */
import { t } from '../authoring';
import { formule, nombre, nombres } from '../ecriture/types';
import { comb, combSrc, expSrc, expTex, fac, factorielle, fois, mat, min2, moins, num, plancher, plus, r, rep, reps, scalTex, somme, sur, tex, vec, type Entrainement, type N } from './outils';

const croix = (a: readonly N[], b: readonly N[]) => [moins(fois(a[1]!, b[2]!), fois(a[2]!, b[1]!)), moins(fois(a[2]!, b[0]!), fois(a[0]!, b[2]!)), moins(fois(a[0]!, b[1]!), fois(a[1]!, b[0]!))] as const;
const scal = (a: readonly N[], b: readonly N[]) => plus(...a.map((x, i) => fois(x, b[i]!)));
/** Puissance de t, x… telle qu'on l'écrit : « », « x », « x^3 ». */
const pw = (x: string, n: number) => (n === 0 ? '' : n === 1 ? x : `${x}^{${n}}`);

/** Axes unitaires à coordonnées rationnelles. */
const AXES = [[[1, 2, 2], 3], [[2, -1, 2], 3], [[2, 2, -1], 3], [[2, 3, 6], 7], [[0, 3, 4], 5], [[3, 0, 4], 5], [[-1, 2, 2], 3]] as [number[], number][];
/** (cos, sin) rationnels. */
const ANGLES = [[3, 4, 5], [4, 3, 5], [-3, 4, 5], [5, 12, 13], [-4, 3, 5]] as const;
/** H² − P² carré parfait : (H, P, |H|). */
const TRIPLETS = [[5, 3, 4], [5, 4, 3], [13, 5, 12], [13, 12, 5], [10, 6, 8], [10, 8, 6], [17, 8, 15], [17, 15, 8], [15, 9, 12], [15, 12, 9]] as const;

export const ENTRAINEMENT_GEOMETRIE: Entrainement[] = [
  {
    theoremId: 'niveau-regulier',
    titre: 'Le plan tangent d’une surface de niveau',
    tirer(a) {
      const c = [a.entier(1, 3), a.entier(1, 3), a.nonNul(3)] as const;
      const p = [a.nonNul(3), a.nonNul(3), a.nonNul(3)] as const;
      const d = c.map((x, i) => 2 * x * p[i]!);
      const w = [a.nonNul(3), a.entier(-3, 3)] as const;
      const w3 = r(-(d[0]! * w[0] + d[1]! * w[1]), d[2]!);
      const q0 = c.reduce((s, x, i) => s + x * p[i]! ** 2, 0);
      const m = a.entier(4, 9);
      const n = a.entier(1, m - 1);
      return {
        enonce: t`$F(x,y,z)=${comb([[c[0], 'x^2'], [c[1], 'y^2'], [c[2], 'z^2']])}$, et la surface $S=F^{-1}(${q0})$ passe par $p=${vec(p)}$.`,
        etapes: [
          {
            check: nombres(t`Calcule $dF_p$, c'est-à-dire le gradient de $F$ en $p$.`, [t`$\partial_xF$`, t`$\partial_yF$`, t`$\partial_zF$`], reps(d)),
            correction: t`$dF=${`(${comb([[2 * c[0], 'x']])},${comb([[2 * c[1], 'y']])},${comb([[2 * c[2], 'z']])})`}$, donc $dF_p=${vec(d)}$, qui n'est pas nul.`,
          },
          {
            check: nombre(t`Le vecteur $w=(${w[0]},${w[1]},\tau)$ est tangent à $S$ en $p$. Trouve $\tau$.`, rep(w3)),
            aide: t`$T_pS=\operatorname{Ker}dF_p$.`,
            correction: t`$${scalTex(d.slice(0, 2), w)}+${fac(d[2]!)}\,\tau=0$ donne $\tau=${tex(w3)}$.`,
          },
          {
            check: nombre(t`$G:\mathbb R^{${m}}\to\mathbb R^{${n}}$ a une différentielle surjective en tout point de $G^{-1}(0)$. Quelle est la dimension de $G^{-1}(0)$ ?`, rep(m - n)),
            correction: t`$${m}-${n}=${m - n}$ : chaque équation indépendante enlève une dimension.`,
          },
        ],
        bilan: t`Le seul point où $dF$ s'annule est l'origine : seul le niveau $0$ peut mal se passer.`,
        donnees: { c: [...c], p: [...p], w: [...w], m, n },
      };
    },
  },
  {
    theoremId: 'crochet-lie',
    titre: 'Calculer un crochet, puis le voir',
    tirer(a) {
      const A = a.nonNul(3);
      const b = a.nonNul(3);
      const k = a.entier(1, 3);
      const c = a.nonNul(2);
      let d = a.entier(-3, 3);
      if (d === k * c) d += 1;
      const x0 = a.nonNul(2);
      const y0 = a.entier(-2, 2);
      const g = b * (d - k * c);
      const B = [A * c, g * x0 ** k] as const;
      return {
        enonce: t`Dans le plan, $X=${comb([[A, t`\partial_x`], [b, t`${pw('x', k)}\,\partial_y`]])}$ et $Y=${comb([[c, t`x\,\partial_x`], [d, t`y\,\partial_y`]])}$.`,
        etapes: [
          {
            check: formule(t`Calcule la deuxième composante de $[X,Y]$, celle de $\partial_y$.`, t`[X,Y]^y=`, combSrc([[g, `x^${k}`]]), {
              vars: ['x', 'y'],
              pieges: [{ valeur: combSrc([[-g, `x^${k}`]]), message: t`C'est $[Y,X]$ : $[X,Y]^y=X(Y^y)-Y(X^y)$.` }],
            }),
            aide: t`$[X,Y]^y=X(Y^y)-Y(X^y)$ : dérive chaque composante le long de l'autre champ.`,
            correction: t`$X(${comb([[d, 'y']])})-Y(${comb([[b, pw('x', k)]])})=${comb([[d * b, pw('x', k)]])}-${fac(b * k * c)}${pw('x', k)}=${comb([[g, pw('x', k)]])}$.`,
          },
          {
            check: nombres(t`Donne $[X,Y]$ au point $p=${vec([x0, y0])}$.`, [t`$\partial_x$`, t`$\partial_y$`], reps(B)),
            correction: t`$[X,Y]^x=X(${comb([[c, 'x']])})-Y(${A})=${A * c}$, donc $[X,Y]_p=${vec(B)}$.`,
          },
          {
            check: nombres(t`On suit $X$, $Y$, $-X$, $-Y$ pendant $t=\frac1{10}$ chacun. De combien s'est-on déplacé, à l'ordre $t^2$ ?`, [t`$\Delta x$`, t`$\Delta y$`], reps([r(B[0], 100), r(B[1], 100)])),
            correction: t`$t^2[X,Y]_p=\frac1{100}${vec(B)}$.`,
          },
        ],
        bilan: t`La boucle ne se referme pas : le crochet mesure ce défaut, qui est d'ordre $t^2$ et non $t$.`,
        donnees: { A, b, k, c, d, p: [x0, y0] },
      };
    },
  },
  {
    theoremId: 'frobenius',
    titre: 'Une famille de plans est-elle intégrable ?',
    tirer(a) {
      const type = a.entier(0, 2);
      const b = type === 2 ? 2 * a.nonNul(2) : a.nonNul(4);
      const bon = type === 0 ? b : type === 1 ? 2 * b : b / 2;
      let A = a.nonNul(4);
      if (A === bon) A = -A;
      const P = [t`y`, t`xy`, t`y^2`][type]!;
      const Q = [t`x`, t`x^2`, t`xy`][type]!;
      const attendu = [combSrc([[b - A, '']]), combSrc([[2 * b - A, 'x']]), combSrc([[b - 2 * A, 'y']])][type]!;
      const attenduTex = [comb([[b - A, '']]), comb([[2 * b - A, 'x']]), comb([[b - 2 * A, 'y']])][type]!;
      const surface = [comb([[b, 'xy']]), comb([[b, 'x^2y']]), comb([[bon, 'xy^2']])][type]!;
      const surfaceSrc = [combSrc([[b, 'x*y']]), combSrc([[b, 'x^2*y']]), combSrc([[bon, 'x*y^2']])][type]!;
      return {
        enonce: t`Dans $\mathbb R^3$, les plans $D$ sont engendrés par $X=\partial_x${A > 0 ? '+' : '-'}${Math.abs(A) === 1 ? '' : Math.abs(A)}${P}\,\partial_z$ et $Y=\partial_y${b > 0 ? '+' : '-'}${Math.abs(b) === 1 ? '' : Math.abs(b)}${Q}\,\partial_z$.`,
        etapes: [
          {
            check: formule(t`$[X,Y]=g(x,y)\,\partial_z$. Trouve $g$.`, 'g(x,y)=', attendu, { vars: ['x', 'y'] }),
            aide: t`$g=X(${comb([[b, Q]])})-Y(${comb([[A, P]])})$.`,
            correction: t`$g=${attenduTex}$, qui n'est pas identiquement nul : $[X,Y]$ sort de $D$.`,
          },
          {
            check: nombre(t`On remplace le coefficient $${A}$ de $${P}$ par $\alpha$. Pour quel $\alpha$ les plans deviennent-ils intégrables ?`, rep(bon)),
            correction: t`Il faut $[X,Y]=0$, donc $\alpha=${bon}$.`,
          },
          {
            check: formule(t`Pour cette valeur, donne la surface $z=h(x,y)$ qui passe par l'origine et reste tangente aux plans.`, 'h(x,y)=', surfaceSrc, { vars: ['x', 'y'] }),
            aide: t`$\partial_xh$ et $\partial_yh$ sont les coefficients de $\partial_z$ dans $X$ et $Y$.`,
            correction: t`$h=${surface}$ : ses dérivées partielles sont bien $${comb([[bon, P]])}$ et $${comb([[b, Q]])}$.`,
          },
        ],
        bilan: t`Une fonction $h$ existe seulement si ses dérivées croisées coïncident : c'est le théorème de Frobenius en petit.`,
        donnees: { type, A, b },
      };
    },
  },
  {
    theoremId: 'orbite-stabilisateur',
    titre: 'Compter avec une orbite',
    tirer(a) {
      const n = a.entier(4, 7);
      const k = a.entier(2, n - 2);
      const m = a.entier(3, 8);
      const st = factorielle(k) * factorielle(n - k);
      return {
        enonce: t`Le groupe $\mathfrak S_{${n}}$ des permutations de $${n}$ objets agit sur les parties à $${k}$ éléments. Plus loin, $SO(${m})$ agit sur la sphère $S^{${m - 1}}$.`,
        etapes: [
          {
            check: nombre(t`Quel est l'ordre du stabilisateur d'une partie à $${k}$ éléments ?`, rep(st)),
            aide: t`On peut permuter librement à l'intérieur de la partie, et à l'intérieur de son complémentaire.`,
            correction: t`$${k}!\times${n - k}!=${st}$.`,
          },
          {
            check: nombre(t`Combien d'éléments l'orbite a-t-elle ?`, rep(factorielle(n) / st)),
            correction: t`$\frac{${n}!}{${st}}=\frac{${factorielle(n)}}{${st}}=${factorielle(n) / st}$ : on retrouve le coefficient binomial.`,
          },
          {
            check: nombres(t`Donne la dimension de $SO(${m})$ et celle du stabilisateur d'un point de $S^{${m - 1}}$, qui est $SO(${m - 1})$.`, [t`$\dim SO(${m})$`, t`$\dim SO(${m - 1})$`], reps([(m * (m - 1)) / 2, ((m - 1) * (m - 2)) / 2])),
            aide: t`$\dim SO(n)=\frac{n(n-1)}2$.`,
            correction: t`$${(m * (m - 1)) / 2}-${((m - 1) * (m - 2)) / 2}=${m - 1}$, la dimension de la sphère.`,
          },
        ],
        bilan: t`Pour un groupe fini on divise des cardinaux ; pour un groupe de Lie on soustrait des dimensions.`,
        donnees: { n, k, m },
      };
    },
  },
  {
    theoremId: 'algebre-lie-matricielle',
    titre: 'Un crochet de matrices',
    tirer(a) {
      const [p, g, s] = [a.entier(-2, 2), a.nonNul(3), a.entier(-3, 3)];
      const [u, v, w] = [a.entier(-2, 2), a.entier(-3, 3), a.nonNul(3)];
      const C = [g * w - s * v, 2 * (p * v - g * u), 2 * (s * u - p * w), s * v - g * w];
      const n = a.entier(2, 7);
      return {
        enonce: t`Dans $\mathfrak{sl}(2)$, $A=${mat([[p, g], [s, -p]])}$ et $B=${mat([[u, v], [w, -u]])}$.`,
        etapes: [
          {
            check: nombres(t`Calcule $[A,B]=AB-BA$, ligne par ligne.`, ['$c_{11}$', '$c_{12}$', '$c_{21}$', '$c_{22}$'], reps(C)),
            correction: t`$AB=${mat([[p * u + g * w, p * v - g * u], [s * u - p * w, s * v + p * u]])}$ et $BA=${mat([[u * p + v * s, u * g - v * p], [w * p - u * s, w * g + u * p]])}$, donc $[A,B]=${mat([[C[0]!, C[1]!], [C[2]!, C[3]!]])}$.`,
          },
          {
            check: nombres(t`Donne les dimensions de $\mathfrak{so}(${n})$ et de $\mathfrak{sl}(${n})$.`, [t`$\mathfrak{so}(${n})$`, t`$\mathfrak{sl}(${n})$`], reps([(n * (n - 1)) / 2, n * n - 1])),
            aide: t`Antisymétrique : on choisit les coefficients au-dessus de la diagonale. Trace nulle : une seule contrainte.`,
            correction: t`$\frac{${n}\times${n - 1}}2=${(n * (n - 1)) / 2}$ et $${n}^2-1=${n * n - 1}$.`,
          },
        ],
        bilan: t`La trace de $[A,B]$ est nulle : le crochet reste dans $\mathfrak{sl}(2)$, alors que le produit $AB$ en sort en général.`,
        donnees: { A: [p, g, s, -p], B: [u, v, w, -u], n },
      };
    },
  },
  {
    theoremId: 'exponentielle',
    titre: 'Une exponentielle qui s’arrête',
    tirer(a) {
      const [x, y, z] = [a.nonNul(4), a.entier(-4, 4), a.nonNul(4)];
      const [p, g, s, u] = [a.entier(-4, 4), a.nonNul(4), a.nonNul(4), a.entier(-4, 4)];
      return {
        enonce: t`$N=${mat([[0, x, y], [0, 0, z], [0, 0, 0]])}$ et $M=${mat([[p, g], [s, u]])}$.`,
        etapes: [
          {
            check: nombre(t`$N^2$ n'a qu'un coefficient non nul, en ligne $1$, colonne $3$. Lequel ?`, rep(x * z)),
            correction: t`$${fac(x)}\times${fac(z)}=${x * z}$, et $N^3=0$.`,
          },
          {
            check: nombre(t`Que vaut le coefficient $(1,3)$ de $e^N$ ?`, rep(plus(y, r(x * z, 2)))),
            aide: t`$e^N=I+N+\frac{N^2}2$ : la série s'arrête.`,
            correction: t`$${tex(y)}+\frac{${x * z}}2=${tex(plus(y, r(x * z, 2)))}$.`,
          },
          {
            check: formule(t`Calcule $\det e^M$, sans calculer $e^M$.`, t`\det e^M=`, expSrc(p + u)),
            correction: t`$\det e^M=e^{\operatorname{tr}M}=${expTex(p + u)}$${p + u === 0 ? ' : ici $M\\in\\mathfrak{sl}(2)$ et $e^M\\in SL(2)$' : ''}.`,
          },
        ],
        bilan: t`Les coefficients hors diagonale de $M$ n'interviennent pas dans le déterminant : seule la trace compte.`,
        donnees: { N: [x, y, z], M: [p, g, s, u] },
      };
    },
  },
  {
    theoremId: 'rodrigues',
    titre: 'Faire tourner un vecteur',
    tirer(a) {
      const [axe, D] = a.parmi(AXES);
      const u = axe.map((x) => r(x, D));
      const v = [a.entier(-3, 3), a.nonNul(3), a.entier(-3, 3)];
      const [cx, sx, h] = a.parmi([[0, 1, 1], [-1, 0, 1], [3, 4, 5], [4, 3, 5], [-3, 4, 5]] as const);
      const co = r(cx, h);
      const si = r(sx, h);
      const uv = scal(u, v);
      const x = croix(u, v);
      const Rv = u.map((ui, i) => plus(fois(co, v[i]!), fois(moins(1, co), uv, ui), fois(si, x[i]!)));
      const angle = cx === 0 ? t`d'angle $\frac\pi2$` : sx === 0 ? t`d'angle $\pi$` : t`d'angle $\theta$, avec $\cos\theta=${tex(co)}$ et $\sin\theta=${tex(si)}$`;
      return {
        enonce: t`$R$ est la rotation d'axe $u=\frac1{${D}}${vec(axe)}$ et ${angle}. On fait tourner $v=${vec(v)}$.`,
        etapes: [
          {
            check: nombre(t`Calcule $u\cdot v$.`, rep(uv)),
            correction: t`$\frac1{${D}}\big(${scalTex(axe, v)}\big)=${tex(uv)}$.`,
          },
          {
            check: nombres(t`Calcule $u\times v$.`, ['$x$', '$y$', '$z$'], reps(x)),
            correction: t`$u\times v=${vec(x)}$.`,
          },
          {
            check: nombres(t`Calcule $Rv$.`, ['$x$', '$y$', '$z$'], reps(Rv)),
            aide: t`$Rv=\cos\theta\,v+(1-\cos\theta)(u\cdot v)\,u+\sin\theta\,(u\times v)$.`,
            correction: t`$Rv=${vec(Rv)}$. Sa norme au carré est restée $${v.reduce((s, c) => s + c * c, 0)}$.`,
          },
        ],
        bilan: t`La composante de $v$ sur l'axe ne bouge pas ; seule la partie orthogonale à $u$ tourne.`,
        donnees: { axe, D, v, cs: [cx, sx, h] },
      };
    },
  },
  {
    theoremId: 'revetement-su2',
    titre: 'Multiplier des quaternions, puis tourner',
    tirer(a) {
      const x = [a.entier(-2, 2), a.nonNul(2), a.entier(-2, 2), a.entier(-2, 2)];
      const y = [a.entier(-2, 2), a.entier(-2, 2), a.nonNul(2), a.entier(-2, 2)];
      const P = [
        x[0]! * y[0]! - x[1]! * y[1]! - x[2]! * y[2]! - x[3]! * y[3]!,
        x[0]! * y[1]! + x[1]! * y[0]! + x[2]! * y[3]! - x[3]! * y[2]!,
        x[0]! * y[2]! - x[1]! * y[3]! + x[2]! * y[0]! + x[3]! * y[1]!,
        x[0]! * y[3]! + x[1]! * y[2]! - x[2]! * y[1]! + x[3]! * y[0]!,
      ];
      const [c, s, h] = a.parmi(ANGLES);
      const cos = r(2 * c * c - h * h, h * h);
      const sin = r(2 * c * s, h * h);
      const quat = (z: number[]) => comb([[z[0]!, ''], [z[1]!, 'i'], [z[2]!, 'j'], [z[3]!, 'k']]);
      return {
        enonce: t`On rappelle $ij=k$, $jk=i$, $ki=j$ et $i^2=j^2=k^2=-1$. On pose $p=${quat(x)}$, $p'=${quat(y)}$ et le quaternion unitaire $q=${tex(r(c, h))}+${tex(r(s, h))}\,i$.`,
        etapes: [
          {
            check: nombres(t`Calcule le produit $pp'$.`, ['$1$', '$i$', '$j$', '$k$'], reps(P)),
            correction: t`$pp'=${quat(P)}$. L'ordre compte : $p'p$ a la même partie réelle, mais pas forcément la même partie vectorielle.`,
          },
          {
            check: nombre(t`$v\mapsto qv\bar q$ est une rotation d'angle $\theta$ autour de $i$. Calcule $\cos\theta$.`, rep(cos)),
            aide: t`La partie réelle de $q$ est $\cos\frac\theta2$, et non $\cos\theta$.`,
            correction: t`$\cos\theta=2\cos^2\frac\theta2-1=2\times${tex(r(c * c, h * h))}-1=${tex(cos)}$.`,
          },
          {
            check: nombres(t`Donne l'image de $j$ par cette rotation.`, ['$i$', '$j$', '$k$'], reps([0, cos, sin])),
            correction: t`$qj\bar q=\cos\theta\,j+\sin\theta\,k$, avec $\sin\theta=2\sin\frac\theta2\cos\frac\theta2=${tex(sin)}$.`,
          },
        ],
        bilan: t`$-q$ donne la même rotation : les deux signes se compensent dans $qv\bar q$. C'est le revêtement à deux feuillets.`,
        donnees: { x, y, q: [c, s, h] },
      };
    },
  },
  {
    theoremId: 'symetries-edo',
    titre: 'Trouver l’échelle qui conserve une équation',
    tirer(a) {
      const n = a.entier(2, 3);
      const m = a.entier(0, 4);
      const k = r(m + 1, 1 - n);
      const c = a.nonNul(4);
      const val = sur(k, c);
      return {
        enonce: t`On étudie $y'=${comb([[c, `${pw('x', m)}y^{${n}}`]])}$ pour $x>0$, et les changements d'échelle $(x,y)\mapsto(\lambda x,\lambda^ky)$.`,
        etapes: [
          {
            check: nombre(t`Pour quel $k$ l'équation est-elle conservée ?`, rep(k)),
            aide: t`$y'$ est multiplié par $\lambda^{k-1}$, et le membre de droite par $\lambda^{${m === 0 ? '' : `${m}+`}${n}k}$.`,
            correction: t`$k-1=${m === 0 ? '' : `${m}+`}${n}k$ donne $k=${tex(k)}$.`,
          },
          {
            check: nombre(t`On cherche une solution qui se conserve elle-même : $y=Bx^k$. Que vaut $B^{${n - 1}}$ ?`.replace('B^{1}', 'B'), rep(val)),
            correction: t`$kBx^{k-1}=${comb([[c, `B^{${n}}x^{k-1}`]])}$, donc $B${n === 2 ? '' : '^2'}=\frac k{${c}}=${tex(val)}$${n === 3 && num(val) < 0 ? ' : il n’y a pas de solution réelle de cette forme' : ''}.`,
          },
        ],
        bilan: t`$r=\frac{y}{x^k}$ ne change pas quand on change d'échelle : en prenant $r$ et $s=\ln x$ comme coordonnées, l'équation ne dépend plus de $s$ et s'intègre.`,
        donnees: { n, m, c },
      };
    },
  },
  {
    theoremId: 'noether',
    titre: 'Une quantité qui ne bouge pas',
    tirer(a) {
      const m = a.entier(1, 4);
      const [x, y, u, v] = [a.nonNul(4), a.entier(-4, 4), a.entier(-4, 4), a.nonNul(4)];
      let I = m * (x * v - y * u);
      const vv = I === 0 ? v + 1 : v;
      I = m * (x * vv - y * u);
      const R = a.entier(1, 5);
      return {
        enonce: t`$L=\frac{${m}}2\big(x'^2+y'^2\big)-V\big(\sqrt{x^2+y^2}\big)$ ne change pas par rotation du plan. À $t=0$ : $(x,y)=${vec([x, y])}$ et $(x',y')=${vec([u, vv])}$.`,
        etapes: [
          {
            check: nombre(t`Calcule la quantité conservée associée aux rotations.`, rep(I)),
            aide: t`Le générateur est $\eta=(-y,x)$, et $I=p_x\eta^x+p_y\eta^y$ avec $p_x=${m === 1 ? '' : m}x'$, $p_y=${m === 1 ? '' : m}y'$.`,
            correction: t`$I=${m === 1 ? '' : m}(xy'-yx')=${m === 1 ? '' : `${m}\\times`}(${x * vv}-${fac(y * u)})=${I}$.`,
          },
          {
            check: nombre(t`Plus tard, la trajectoire passe en $(${R},0)$. Que vaut $y'$ à cet instant ?`, rep(r(I, m * R))),
            aide: t`En ce point $y=0$, donc $I=${m === 1 ? '' : m}\,x\,y'$.`,
            correction: t`$y'=\frac{${I}}{${m * R}}=${tex(r(I, m * R))}$, quel que soit $V$.`,
          },
        ],
        bilan: t`On n'a pas résolu le mouvement, ni même choisi $V$ : la symétrie suffit.`,
        donnees: { m, e: [x, y, u, vv], R },
      };
    },
  },
  {
    theoremId: 'flot-hamiltonien',
    titre: 'Un crochet de Poisson et un pas symplectique',
    tirer(a) {
      const k = a.entier(1, 4);
      const [q0, p0] = [a.nonNul(3), a.nonNul(3)];
      const h = r(1, a.parmi([2, 4, 5, 10]));
      const p1 = moins(p0, fois(h, k, q0));
      const q1 = plus(q0, fois(h, p1));
      return {
        enonce: t`$H(q,p)=\frac{p^2}2+\frac{${k === 1 ? '' : k}q^2}2$, et on part de $(q_0,p_0)=${vec([q0, p0])}$.`,
        etapes: [
          {
            check: nombres(t`Donne $X_H$ en ce point, c'est-à-dire $(q',p')$.`, ["$q'$", "$p'$"], reps([p0, -k * q0])),
            correction: t`$q'=\partial_pH=p=${p0}$ et $p'=-\partial_qH=${comb([[-k, 'q']])}=${-k * q0}$.`,
          },
          {
            check: nombre(t`Calcule $\{f,H\}$ en ce point pour $f(q,p)=qp$.`, rep(p0 * p0 - k * q0 * q0)),
            aide: t`$\{f,H\}=\partial_qf\,\partial_pH-\partial_pf\,\partial_qH$.`,
            correction: t`$p\cdot p-q\cdot ${k === 1 ? '' : k}q=${p0 * p0}-${k * q0 * q0}=${p0 * p0 - k * q0 * q0}$ : c'est la dérivée de $qp$ le long du flot.`,
          },
          {
            check: nombres(t`Fais un pas d'Euler symplectique : $p_1=p_0-h\,\partial_qH(q_0)$, puis $q_1=q_0+h\,p_1$, avec $h=${tex(h)}$.`, ['$q_1$', '$p_1$'], reps([q1, p1])),
            correction: t`$p_1=${tex(p0)}-${tex(h)}\times${fac(k * q0)}=${tex(p1)}$, puis $q_1=${tex(q0)}+${tex(h)}\times${fac(p1)}=${tex(q1)}$.`,
          },
        ],
        bilan: t`On utilise $p_1$, déjà mis à jour, pour avancer $q$ : la matrice du pas est alors de déterminant $1$, et les aires sont conservées.`,
        donnees: { k, q0, p0, hInv: Number(h.d) },
      };
    },
  },
  {
    theoremId: 'stokes',
    titre: 'Faire le tour, ou remplir',
    tirer(a) {
      const A = a.nonNul(3);
      const b = a.nonNul(3);
      const L = a.entier(1, 4);
      const l = a.entier(1, 4);
      const total = b * L * L * l - A * L * l * l;
      return {
        enonce: t`Sur le rectangle $M=[0,${L}]\times[0,${l}]$, orienté dans le sens direct, on prend $\omega=${comb([[A, t`y^2\,dx`], [b, t`x^2\,dy`]])}$.`,
        etapes: [
          {
            check: formule(t`$d\omega=g(x,y)\,dx\wedge dy$. Trouve $g$.`, 'g(x,y)=', combSrc([[2 * b, 'x'], [-2 * A, 'y']]), {
              vars: ['x', 'y'],
              pieges: [{ valeur: combSrc([[2 * b, 'x'], [2 * A, 'y']]), message: t`$dy\wedge dx=-dx\wedge dy$ : le terme en $y$ change de signe.` }],
            }),
            correction: t`$g=\partial_x(${comb([[b, 'x^2']])})-\partial_y(${comb([[A, 'y^2']])})=${comb([[2 * b, 'x'], [-2 * A, 'y']])}$.`,
          },
          {
            check: nombre(t`Calcule $\int_Md\omega$.`, rep(total)),
            correction: t`$${tex(b)}\times${L}^2\times${l}-${fac(A)}\times${L}\times${l}^2=${total}$.`,
          },
          {
            check: nombre(t`Quelle est la part du côté droit, $x=${L}$, dans $\int_{\partial M}\omega$ ?`, rep(b * L * L * l)),
            aide: t`Sur ce côté $dx=0$ et $y$ monte de $0$ à $${l}$.`,
            correction: t`$\int_0^{${l}}${comb([[b * L * L, '']])}\,dy=${b * L * L * l}$. Le côté haut donne $${-A * L * l * l}$, les deux autres donnent $0$ : le total est bien $${total}$.`,
          },
        ],
        bilan: t`Le bord et l'intérieur donnent le même nombre : c'est la formule de Stokes.`,
        donnees: { A, b, L, l },
      };
    },
  },
  {
    theoremId: 'levi-civita',
    titre: 'Symboles de Christoffel d’une surface de révolution',
    tirer(a) {
      const A = a.entier(1, 4);
      const n = a.entier(1, 4);
      const f = comb([[A, pw('r', n)]]);
      return {
        enonce: t`Sur une surface, la métrique est $g=dr^2+f(r)^2\,d\theta^2$ avec $f(r)=${f}$, pour $r>0$.`,
        etapes: [
          {
            check: formule(t`Calcule $\Gamma^r_{\theta\theta}$.`, t`\Gamma^r_{\theta\theta}=`, combSrc([[-A * A * n, `r^${2 * n - 1}`]]), {
              vars: ['r'],
              positifs: ['r'],
              pieges: [{ valeur: `${A * A * n}*r^${2 * n - 1}`, message: t`Le signe est négatif : $\Gamma^r_{\theta\theta}=-\frac12\partial_rg_{\theta\theta}$.` }],
            }),
            aide: t`$\Gamma^r_{\theta\theta}=-\frac12g^{rr}\partial_rg_{\theta\theta}=-f\,f'$.`,
            correction: t`$-ff'=-${f}\times${comb([[A * n, pw('r', n - 1)]])}=${comb([[-A * A * n, pw('r', 2 * n - 1)]])}$.`,
          },
          {
            check: formule(t`Calcule $\Gamma^\theta_{r\theta}$.`, t`\Gamma^\theta_{r\theta}=`, `${n}/r`, { vars: ['r'], positifs: ['r'] }),
            aide: t`$\Gamma^\theta_{r\theta}=\frac12g^{\theta\theta}\partial_rg_{\theta\theta}=\frac{f'}f$.`,
            correction: t`$\frac{f'}f=\frac{${n}}r$.`,
          },
          {
            check: formule(t`Calcule la courbure $K=-\frac{f''}f$.`, 'K=', `-${n * (n - 1)}/r^2`, { vars: ['r'], positifs: ['r'] }),
            correction: n === 1 ? t`$f''=0$, donc $K=0$ : c'est un cône, qu'on peut dérouler à plat.` : t`$f''=${comb([[A * n * (n - 1), pw('r', n - 2)]])}$, donc $K=-\frac{${n * (n - 1)}}{r^2}$.`,
          },
        ],
        bilan: n === 1
          ? t`La courbure est nulle hors du sommet : le cône est localement plan, bien que $\Gamma\ne0$. Les symboles dépendent des coordonnées, pas la courbure.`
          : t`La courbure est négative : le cercle de rayon $r$ est plus long que dans le plan, et il s'allonge de plus en plus vite.`,
        donnees: { A, n },
      };
    },
  },
  {
    theoremId: 'courbure-moyenne',
    titre: 'Courbure moyenne et aire',
    tirer(a) {
      const n = a.entier(2, 6);
      const R = r(a.entier(1, 6), a.parmi([1, 1, 2]));
      const R2 = a.entier(1, 5);
      const c = a.entier(1, 4);
      const l = a.entier(1, 6);
      return {
        enonce: t`On note $H$ la somme des courbures principales, pour la normale sortante. On pousse une surface de $t\,\eta$ le long de cette normale.`,
        etapes: [
          {
            check: nombre(t`Que vaut $H$ sur la sphère de rayon $${tex(R)}$ dans $\mathbb R^{${n + 1}}$ ?`, rep(sur(n, R))),
            correction: t`Il y a $${n}$ courbures principales, toutes égales à $\frac1{${tex(R)}}$ : $H=${tex(sur(n, R))}$.`,
          },
          {
            check: formule(t`Dans $\mathbb R^3$, on pousse la sphère de rayon $${R2}$ avec $\eta=${c}$. Calcule $\frac d{dt}\operatorname{Aire}$ en $t=0$.`, t`\tfrac{d}{dt}\operatorname{Aire}(\Sigma_t)=`, `${8 * R2 * c}*pi`),
            aide: t`$\int_\Sigma H\eta=\frac2R\times4\pi R^2\times\eta$.`,
            correction: t`$\frac2{${R2}}\times4\pi\times${R2 * R2}\times${c}=${8 * R2 * c}\pi$, comme en dérivant $4\pi(${R2}+${c === 1 ? '' : c}t)^2$.`,
          },
          {
            check: formule(t`Même question pour la partie latérale d'un cylindre de rayon $${R2}$ et de hauteur $${l}$.`, t`\tfrac{d}{dt}\operatorname{Aire}(\Sigma_t)=`, `${2 * l * c}*pi`),
            aide: t`Une génératrice est droite : une des deux courbures principales est nulle.`,
            correction: t`$H=\frac1{${R2}}$ et l'aire est $${2 * R2 * l}\pi$ : on trouve $${2 * l * c}\pi$, qui ne dépend pas du rayon.`,
          },
        ],
        bilan: t`$H$ est exactement la dérivée de l'aire quand on gonfle. Une surface d'aire stationnaire vérifie donc $H=0$.`,
        donnees: { n, R: num(R), R2, c, l },
      };
    },
  },
  {
    theoremId: 'clifford',
    titre: 'Une réflexion par conjugaison',
    tirer(a) {
      const [c, s, h] = a.parmi(ANGLES);
      const A = [r(c, h), r(s, h)] as const;
      const x = [a.nonNul(4), a.entier(-4, 4)] as const;
      const xa = scal(x, A);
      const y = x.map((v, i) => moins(v, fois(2, xa, A[i]!)));
      const v = [a.entier(-3, 3), a.nonNul(3), a.entier(-3, 3)];
      const w = [a.nonNul(3), a.entier(-3, 3), a.entier(-3, 3)];
      const vw = v.reduce((z, e, i) => z + e * w[i]!, 0);
      const n2 = v.reduce((z, e) => z + e * e, 0);
      const P = a.entier(2, 5);
      return {
        enonce: t`On travaille avec la convention $v\cdot v=-|v|^2$. On prend le vecteur unitaire $a=${vec(A)}$ et $x=${vec(x)}$.`,
        etapes: [
          {
            check: nombres(t`Calcule $a\cdot x\cdot a$.`, ['$x$', '$y$'], reps(y)),
            aide: t`$a\cdot x\cdot a=x-2\langle x,a\rangle a$.`,
            correction: t`$\langle x,a\rangle=${tex(xa)}$, donc $a\cdot x\cdot a=${vec(x)}-${fac(fois(2, xa))}${vec(A)}=${vec(y)}$.`,
          },
          {
            check: nombre(t`Dans $\mathbb R^3$, $v=${vec(v)}$ et $w=${vec(w)}$. Calcule $v\cdot w+w\cdot v$.`, rep(-2 * vw)),
            correction: t`$-2\langle v,w\rangle=-2\times${fac(vw)}=${-2 * vw}$.`,
          },
          {
            check: nombre(t`$\psi$ est un spineur avec $|\psi|^2=${P}$. Que vaut $|v\cdot\psi|^2$ ?`, rep(n2 * P)),
            correction: t`$|v|^2|\psi|^2=${n2}\times${P}=${n2 * P}$.`,
          },
        ],
        bilan: t`Deux réflexions successives font une rotation du double de l'angle entre les miroirs : c'est ainsi que $\mathrm{Spin}(n)$ recouvre $SO(n)$ deux fois.`,
        donnees: { a: [c, s, h], x: [...x], v, w, P },
      };
    },
  },
  {
    theoremId: 'dirac-cercle',
    titre: 'Le spectre d’un cercle',
    tirer(a) {
      const R = a.parmi([r(1), r(2), r(3), r(1, 2), r(3, 2), r(4), r(5, 2)]);
      const La = a.entier(1, 5);
      const LR = fois(La, R);
      const n1 = 2 * plancher(LR) + 1;
      const n2 = 2 * plancher(plus(LR, r(1, 2)));
      return {
        enonce: t`On considère l'opérateur de Dirac du cercle de rayon $${tex(R)}$, pour les deux structures spin $\varepsilon=\pm1$.`,
        etapes: [
          {
            check: nombre(t`Pour $\varepsilon=-1$, quelle est la plus petite valeur propre positive ?`, rep(sur(1, fois(2, R)))),
            correction: t`$\frac{k+1/2}r$ avec $k=0$ : $\frac1{2r}=${tex(sur(1, fois(2, R)))}$.`,
          },
          {
            check: nombre(t`Pour $\varepsilon=1$, combien de valeurs propres sont dans $[-${La},${La}]$ ?`, rep(n1)),
            aide: t`$\frac{|k|}r\le${La}$ : compte les entiers $k$, sans oublier $k=0$.`,
            correction: t`$|k|\le${tex(LR)}$ : il y en a $2\times${plancher(LR)}+1=${n1}$.`,
          },
          {
            check: nombre(t`Et pour $\varepsilon=-1$ ?`, rep(n2)),
            correction: t`$|k+\frac12|\le${tex(LR)}$ : il y en a $${n2}$, toujours un nombre pair.`,
          },
        ],
        bilan: t`Pour $\varepsilon=-1$, zéro n'est jamais valeur propre. C'est cette structure que reçoit un cercle quand il borde un disque.`,
        donnees: { R: num(R), La },
      };
    },
  },
  {
    theoremId: 'lichnerowicz',
    titre: 'La courbure repousse le spectre',
    tirer(a) {
      const n = a.entier(2, 7);
      const R = a.entier(1, 5);
      const S = r(n * (n - 1), R * R);
      return {
        enonce: t`On regarde l'opérateur de Dirac de la sphère $S^{${n}}$ de rayon $${R}$.`,
        etapes: [
          {
            check: nombre(t`Calcule sa courbure scalaire $R$.`, rep(S)),
            aide: t`C'est la somme des courbures sectionnelles sur tous les couples $(i,j)$ avec $i\ne j$.`,
            correction: t`$\frac{n(n-1)}{r^2}=${Number(S.d) === R * R ? tex(S) : t`\frac{${n * (n - 1)}}{${R * R}}=${tex(S)}`}$.`,
          },
          {
            check: nombre(t`$\lambda$ est une valeur propre de $D$. Quelle borne inférieure la formule de Lichnerowicz donne-t-elle pour $\lambda^2$ ?`, rep(sur(S, 4))),
            correction: t`$\lambda^2\|\psi\|^2=\|\nabla\psi\|^2+\frac R4\|\psi\|^2\ge\frac R4\|\psi\|^2$ : $\lambda^2\ge${tex(sur(S, 4))}$.`,
          },
          {
            check: nombre(t`La première valeur propre vérifie en fait $\lambda^2=\frac{n^2}{4r^2}$. Quel est le quotient de la borne par cette valeur ?`, rep(r(n - 1, n))),
            correction: t`$\frac{n(n-1)}{n^2}=${tex(r(n - 1, n))}$.`,
          },
        ],
        bilan: t`La borne n'est pas atteinte sur la sphère : il faudrait $\nabla\psi=0$, ce que la courbure interdit. Friedrich l'améliore d'un facteur $\frac n{n-1}$, et l'atteint.`,
        donnees: { n, R },
      };
    },
  },
  {
    theoremId: 'conditions-bord',
    titre: 'Séparer un spineur au bord',
    tirer(a) {
      const [c, s, h] = a.parmi(ANGLES);
      const [co, si] = [r(c, h), r(s, h)];
      const x = [a.nonNul(4), a.entier(-4, 4)] as const;
      const S = [plus(fois(co, x[0]), fois(si, x[1])), moins(fois(si, x[0]), fois(co, x[1]))] as const;
      const plusP = S.map((v, i) => fois(r(1, 2), plus(v, x[i]!)));
      const dif = scal(S, x);
      const n2 = x[0] ** 2 + x[1] ** 2;
      return {
        enonce: t`En un point du bord, une involution symétrique $s=${mat([[co, si], [si, moins(0, co)]])}$ agit sur les spineurs, avec $s^2=I$. On pose $P_\pm=\frac12(I\pm s)$ et $\psi=${vec(x)}$.`,
        etapes: [
          {
            check: nombres(t`Calcule $P_+\psi$.`, ['$1$', '$2$'], reps(plusP)),
            correction: t`$s\psi=${vec(S)}$, donc $P_+\psi=\frac12(\psi+s\psi)=${vec(plusP)}$.`,
          },
          {
            check: nombre(t`Calcule $|P_+\psi|^2-|P_-\psi|^2$.`, rep(dif)),
            aide: t`C'est $\langle s\psi,\psi\rangle$ : inutile de calculer $P_-\psi$.`,
            correction: t`$\langle s\psi,\psi\rangle=${tex(dif)}$.`,
          },
          {
            check: nombre(t`Et $|P_+\psi|^2+|P_-\psi|^2$ ?`, rep(n2)),
            correction: t`Les deux morceaux sont orthogonaux : c'est $|\psi|^2=${n2}$.`,
          },
        ],
        bilan: t`Imposer $P_+\psi=0$ tue une moitié du spineur au bord. En imposer deux serait trop : il ne resterait que $\psi=0$.`,
        donnees: { s: [c, s, h], x: [...x] },
      };
    },
  },
  {
    theoremId: 'reilly-spinorielle',
    titre: 'Un spineur parallèle vu du bord',
    tirer(a) {
      const R = r(a.entier(1, 6), a.parmi([1, 1, 2]));
      const A = a.entier(1, 5);
      const n = a.entier(3, 6);
      return {
        enonce: t`$\psi$ est un spineur parallèle, donc constant, sur une boule de rayon $${tex(R)}$, avec $|\psi|^2=${A}$. Son bord est la sphère $\Sigma$, et $\mathcal D\psi=\nu\cdot D\psi+\nabla_\nu\psi+\frac H2\psi$.`,
        etapes: [
          {
            check: nombre(t`Dans $\mathbb R^3$, $\mathcal D\psi=\lambda\psi$ sur $\Sigma$. Trouve $\lambda$.`, rep(sur(1, R))),
            aide: t`$D\psi=0$ et $\nabla_\nu\psi=0$ : il reste $\frac H2$, avec $H=\frac2r$.`,
            correction: t`$\lambda=\frac H2=\frac1{${tex(R)}}${num(R) === 1 || Number(R.d) > 1 ? `=${tex(sur(1, R))}` : ''}$.`,
          },
          {
            check: formule(t`Toujours dans $\mathbb R^3$, calcule $\int_\Sigma\langle\mathcal D\psi,\psi\rangle$.`, t`\int_\Sigma\langle\mathcal D\psi,\psi\rangle=`, combSrc([[fois(4, R, A), 'pi']])),
            correction: t`$\lambda\,|\psi|^2\times4\pi r^2=4\pi r\,|\psi|^2=${tex(fois(4, R, A))}\pi$. Le terme $\int\frac H2|\psi|^2$ a la même valeur : la formule de Reilly dit $0=0$.`,
          },
          {
            check: nombre(t`Et dans $\mathbb R^{${n + 1}}$, que vaut $\lambda$ ?`, rep(sur(n, fois(2, R)))),
            correction: t`$H=\frac{${n}}{r}$, donc $\lambda=${tex(sur(n, fois(2, R)))}$.`,
          },
        ],
        bilan: t`Les spineurs parallèles donnent l'égalité dans la formule : ce sont eux qui apparaissent dans les cas de rigidité.`,
        donnees: { R: num(R), A, n },
      };
    },
  },
  {
    theoremId: 'borne-bord',
    titre: 'Minorer λ₁ sur un ellipsoïde',
    tirer(a) {
      const A = a.entier(1, 5);
      let b = a.entier(1, 5);
      if (b === A) b = (b % 5) + 1;
      const pole = r(2 * b, A * A);
      const eq = plus(r(1, A), r(A, b * b));
      const mini = min2(pole, eq);
      return {
        enonce: t`$\Sigma$ est l'ellipsoïde de révolution $\frac{x^2+y^2}{${A * A}}+\frac{z^2}{${b * b}}=1$ de $\mathbb R^3$. Sa courbure moyenne $H$ est comprise entre ses valeurs au pôle et à l'équateur.`,
        etapes: [
          {
            check: nombres(t`Calcule $H$ au pôle $(0,0,${b})$ et à l'équateur.`, ['pôle', 'équateur'], reps([pole, eq])),
            aide: t`Une ellipse de demi-axes $p$ et $q$ a pour courbure $\frac q{p^2}$ au bout du demi-axe $q$. À l'équateur, l'autre courbure est celle du cercle de rayon $${A}$.`,
            correction: t`Au pôle, $2\times\frac{${b}}{${A * A}}=${tex(pole)}$. À l'équateur, $\frac1{${A}}+\frac{${A}}{${b * b}}=${tex(eq)}$.`,
          },
          {
            check: nombre(t`Quelle borne obtient-on pour $\lambda_1(\Sigma)$ ?`, rep(sur(mini, 2))),
            correction: t`$\frac12\min H=\frac12\times${tex(mini)}=${tex(sur(mini, 2))}$.`,
          },
        ],
        bilan: t`L'égalité demanderait $H$ constante. Ici elle varie de $${tex(mini)}$ à $${tex(num(pole) < num(eq) ? eq : pole)}$ : la borne est stricte.`,
        donnees: { A, b },
      };
    },
  },
  {
    theoremId: 'donnees-initiales',
    titre: 'Vérifier la condition dominante',
    tirer(a) {
      const k = [a.entier(-3, 3), a.nonNul(3), a.entier(-3, 3)];
      const R = a.entier(0, 6) * 2;
      const tr = k.reduce((s, x) => s + x, 0);
      const K2 = k.reduce((s, x) => s + x * x, 0);
      const mu = r(R + tr * tr - K2, 2);
      const [x, y, h] = a.parmi([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [0, 2, 2], [1, 0, 1], [0, 3, 3]] as const);
      const val = fois(r(1, 2), moins(mu, h));
      return {
        enonce: t`En un point, la courbure scalaire vaut $R=${R}$, $K$ est diagonale de valeurs propres $${k.join(',\\ ')}$, et $J=${vec([x, y, 0])}$. On rappelle $\mu=\frac12\big(R+(\operatorname{tr}K)^2-|K|^2\big)$.`,
        etapes: [
          {
            check: nombre(t`Calcule $\mu$.`, rep(mu)),
            correction: t`$\operatorname{tr}K=${tr}$ et $|K|^2=${K2}$, donc $\mu=\frac12(${somme([R, tr * tr, -K2])})=${tex(mu)}$.`,
          },
          {
            check: nombre(t`Calcule la plus petite valeur propre de $\frac12(\mu+J\cdot\tau)$.`, rep(val)),
            aide: t`Les valeurs propres de $J\cdot\tau$ sont $\pm|J|$.`,
            correction: t`$|J|=${h}$, donc $\frac12(\mu-|J|)=${tex(val)}$.`,
          },
        ],
        bilan: num(val) >= 0
          ? t`Elle est positive ou nulle : la condition $\mu\ge|J|$ est vérifiée, et l'argument spinoriel s'applique en ce point.`
          : t`Elle est négative : la condition $\mu\ge|J|$ échoue en ce point, et le terme de courbure peut faire perdre la minoration.`,
        donnees: { k, R, J: [x, y] },
      };
    },
  },
  {
    theoremId: 'raulot',
    titre: 'La borne avec |𝓗|',
    tirer(a) {
      const i = a.entier(0, TRIPLETS.length - 1);
      const T = [TRIPLETS[i]!, TRIPLETS[(i + a.entier(1, 4)) % TRIPLETS.length]!, TRIPLETS[(i + a.entier(5, 9)) % TRIPLETS.length]!];
      const s = [a.signe(), a.signe(), a.signe()];
      const val = T.map((x) => x[2]);
      const mini = Math.min(...val);
      const minH = Math.min(...T.map((x) => x[0]));
      return {
        enonce: t`On connaît $H$ et $P=\operatorname{tr}_\Sigma K$ en trois points du bord $\Sigma$ : $(H,P)=${T.map((x, j) => `(${x[0]},${s[j]! * x[1]})`).join(',\\ ')}$. On suppose que le minimum de $|\mathcal H|=\sqrt{H^2-P^2}$ est atteint en l'un d'eux.`,
        etapes: [
          {
            check: nombres(t`Calcule $|\mathcal H|$ en ces trois points.`, ['point 1', 'point 2', 'point 3'], reps(val)),
            correction: t`$${T.map((x) => `\\sqrt{${x[0]}^2-${x[1]}^2}=${x[2]}`).join(',\\quad ')}$.`,
          },
          {
            check: nombre(t`Quelle borne le théorème donne-t-il pour $\lambda_1(\Sigma)$ ?`, rep(r(mini, 2))),
            correction: t`$\frac12\min|\mathcal H|=${tex(r(mini, 2))}$. Avec $K=0$ on aurait $\frac12\min H=${tex(r(minH, 2))}$.`,
          },
        ],
        bilan: t`Le signe de $P$ ne compte pas, seulement sa taille : plus $|P|$ s'approche de $H$, plus la borne s'affaiblit. Il faut $|P|<H$ pour que $|\mathcal H|$ ait un sens.`,
        donnees: { H: T.map((x) => x[0]), P: T.map((x, j) => s[j]! * x[1]) },
      };
    },
  },
];
