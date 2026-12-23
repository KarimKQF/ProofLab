/**
 * Formules tapées au clavier : lecture, aperçu en LaTeX, valeur numérique et décision
 * exacte d'une égalité.
 *
 * Une formule est ramenée à une forme normale : quotient de sommes de monômes à
 * coefficients et exposants rationnels, où les racines, les exponentielles, les
 * logarithmes, les normes et les produits scalaires sont des atomes soumis à leurs règles
 * de calcul. Deux formules sont déclarées égales seulement si ces règles le prouvent.
 *
 * Les valeurs numériques ne servent qu'à refuser : elles donnent un cas concret où la
 * formule saisie échoue, ou signalent une forme que le moteur ne sait pas réduire. Elles
 * n'établissent jamais une égalité.
 */
import * as Q from './rational';
import type { Rational } from './rational';

export class FormuleErreur extends Error {}

export type TypeDeForme = 'lineaire' | 'bilineaire' | 'symetrique' | 'operateur';

export interface Contexte {
  /** Nombres réels. */
  vars: readonly string[];
  /** Parmi eux, ceux qui sont strictement positifs (racines, logarithmes). */
  positifs?: readonly string[];
  /** Vecteurs d'un espace muni d'un produit scalaire réel. */
  vecteurs?: readonly string[];
  /** Applications nommées : forme linéaire, forme bilinéaire, opérateur linéaire. */
  formes?: readonly { nom: string; type: TypeDeForme }[];
  /** Écriture LaTeX d'un nom, si elle diffère de l'écriture par défaut. */
  noms?: Readonly<Record<string, string>>;
  /** « i » désigne l'unité imaginaire. */
  complexe?: boolean;
}

/* ───────────────────────── Arbre d'une formule ───────────────────────── */

export type Fonction = 'exp' | 'cos' | 'sin' | 'sqrt' | 'ln';

export type Expr =
  | { t: 'num'; v: Rational }
  | { t: 'nom'; v: string }
  | { t: 'e' }
  | { t: 'i' }
  | { t: 'pi' }
  | { t: 'somme'; a: Expr; b: Expr; signe: 1 | -1 }
  | { t: 'produit'; a: Expr; b: Expr }
  | { t: 'quotient'; a: Expr; b: Expr }
  | { t: 'moins'; a: Expr }
  | { t: 'puissance'; a: Expr; n: Expr }
  | { t: 'fonction'; f: Fonction; a: Expr }
  | { t: 'norme'; a: Expr }
  | { t: 'scal'; a: Expr; b: Expr }
  | { t: 'forme'; nom: string; args: Expr[] };

/* ───────────────────────── Lecture ───────────────────────── */

const GRECQUES: Record<string, string> = {
  α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ζ: 'zeta', η: 'eta', θ: 'theta', κ: 'kappa', λ: 'lambda',
  μ: 'mu', ν: 'nu', ξ: 'xi', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', φ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega',
  Δ: 'Delta', Γ: 'Gamma', Λ: 'Lambda', Ω: 'Omega', Φ: 'Phi', Ψ: 'Psi', Σ: 'Sigma', Θ: 'Theta',
};
const NOMS_GRECS = new Set(Object.values(GRECQUES));

const FONCTIONS: Record<string, Fonction> = { exp: 'exp', cos: 'cos', sin: 'sin', sqrt: 'sqrt', racine: 'sqrt', ln: 'ln', log: 'ln' };

type Jeton = { t: 'num'; v: Rational } | { t: 'id'; v: string } | { t: 'op'; v: string };

function prepare(src: string): string {
  return src
    .replace(/[−–]/g, '-')
    .replace(/[×·⋅∙]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/½/g, '(1/2)')
    .replace(/¼/g, '(1/4)')
    .replace(/√/g, ' sqrt ')
    .replace(/[⟨〈]/g, '<')
    .replace(/[⟩〉]/g, '>')
    .replace(/[’′]/g, "'")
    .replace(/[α-ωΑ-Ω]/g, (c) => (GRECQUES[c] ? ` ${GRECQUES[c]} ` : c));
}

function decoupe(src: string): Jeton[] {
  const out: Jeton[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let j = i;
      while (j < src.length && (/[0-9.]/.test(src[j]!) || (src[j] === ',' && /[0-9]/.test(src[j + 1] ?? '') && !src.slice(0, i).includes('<')))) j++;
      const v = Q.parseRational(src.slice(i, j));
      if (!v) throw new FormuleErreur(`Nombre illisible : « ${src.slice(i, j)} »`);
      out.push({ t: 'num', v });
      i = j;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < src.length && /[a-zA-Z0-9_]/.test(src[j]!)) j++;
      while (j < src.length && src[j] === "'") j++;
      out.push({ t: 'id', v: src.slice(i, j) });
      i = j;
      continue;
    }
    if ('+-*/^(),<>‖|'.includes(c)) {
      out.push({ t: 'op', v: c });
      i++;
      continue;
    }
    throw new FormuleErreur(`Caractère non reconnu : « ${c} »`);
  }
  return out;
}

/** Tous les noms admis dans une formule, du plus long au plus court. */
function nomsAdmis(ctx: Contexte): string[] {
  return [...new Set([...ctx.vars, ...(ctx.vecteurs ?? []), ...(ctx.formes ?? []).map((f) => f.nom), 'pi', 'e', ...(ctx.complexe ? ['i'] : []), ...Object.keys(FONCTIONS)])].sort((a, b) => b.length - a.length);
}

/** « xy » se lit x·y quand x et y sont des noms admis. */
function separe(id: string, noms: readonly string[]): string[] | null {
  if (id === '') return [];
  for (const n of noms) {
    if (!id.startsWith(n)) continue;
    const reste = separe(id.slice(n.length), noms);
    if (reste) return [n, ...reste];
  }
  return null;
}

export function lire(src: string, ctx: Contexte): Expr {
  const propre = prepare(src);
  if (!propre.trim()) throw new FormuleErreur('Écris une formule.');
  // « ||u|| » et « |u| » désignent la norme : on essaie d'abord la barre double.
  if (propre.includes('||')) {
    try {
      return analyse(propre.replace(/\|\|/g, '‖'), ctx);
    } catch (e) {
      if (!(e instanceof FormuleErreur)) throw e;
    }
  }
  return analyse(propre.replace(/\|/g, '‖'), ctx);
}

function analyse(src: string, ctx: Contexte): Expr {
  const noms = nomsAdmis(ctx);
  const jetons: Jeton[] = decoupe(src).flatMap((j): Jeton[] => {
    if (j.t !== 'id' || noms.includes(j.v)) return [j];
    const parts = separe(j.v, noms);
    if (!parts) {
      const admis = [...ctx.vars, ...(ctx.vecteurs ?? []), ...(ctx.formes ?? []).map((f) => f.nom)].join(', ');
      throw new FormuleErreur(`« ${j.v} » n’est pas un nom de cet énoncé${admis ? ` (ici : ${admis})` : ''}`);
    }
    return parts.map((v) => ({ t: 'id', v }));
  });
  const formes = new Map((ctx.formes ?? []).map((f) => [f.nom, f.type]));
  let pos = 0;
  /** Normes ouvertes : une barre ferme la norme en cours, sinon elle en ouvre une. */
  let normes = 0;
  let crochets = 0;
  const vu = () => jetons[pos];
  const est = (v: string) => {
    const j = vu();
    return j?.t === 'op' && j.v === v;
  };
  const attends = (v: string, quoi: string) => {
    if (!est(v)) throw new FormuleErreur(quoi);
    pos++;
  };

  function parentheses(): Expr {
    attends('(', 'Parenthèse ouvrante attendue');
    const [n, c] = [normes, crochets];
    normes = 0;
    crochets = 0;
    const e = somme();
    [normes, crochets] = [n, c];
    attends(')', 'Parenthèse fermante manquante');
    return e;
  }

  function primaire(): Expr {
    const j = vu();
    if (!j) throw new FormuleErreur('Formule incomplète');
    if (j.t === 'num') {
      pos++;
      return { t: 'num', v: j.v };
    }
    if (j.t === 'id') {
      pos++;
      const f = FONCTIONS[j.v];
      if (f && !ctx.vars.includes(j.v)) {
        // « cos^2(x) » : la puissance porte sur la valeur.
        let n: Expr | null = null;
        if (est('^')) {
          pos++;
          n = exposant();
        }
        const a = est('(') ? parentheses() : primaire();
        const val: Expr = { t: 'fonction', f, a };
        return n ? { t: 'puissance', a: val, n } : val;
      }
      if (formes.has(j.v)) {
        attends('(', `« ${j.v} » s’applique à un vecteur : écris ${j.v}(…)`);
        const args = [somme()];
        while (est(',')) {
          pos++;
          args.push(somme());
        }
        attends(')', 'Parenthèse fermante manquante');
        const type = formes.get(j.v)!;
        const attendu = type === 'bilineaire' || type === 'symetrique' ? 2 : 1;
        if (args.length !== attendu) throw new FormuleErreur(`« ${j.v} » attend ${attendu === 2 ? 'deux arguments' : 'un argument'}`);
        return { t: 'forme', nom: j.v, args };
      }
      if (ctx.vars.includes(j.v) || ctx.vecteurs?.includes(j.v)) return { t: 'nom', v: j.v };
      if (j.v === 'pi') return { t: 'pi' };
      if (j.v === 'i' && ctx.complexe) return { t: 'i' };
      if (j.v === 'e') return { t: 'e' };
      throw new FormuleErreur(`« ${j.v} » n’est pas un nom de cet énoncé`);
    }
    if (j.v === '(') return parentheses();
    if (j.v === '‖') {
      pos++;
      normes++;
      const a = somme();
      normes--;
      attends('‖', 'Barre de norme fermante manquante');
      return { t: 'norme', a };
    }
    if (j.v === '<') {
      pos++;
      crochets++;
      const a = somme();
      attends(',', 'Un produit scalaire s’écrit ⟨u, v⟩, avec une virgule');
      const b = somme();
      crochets--;
      attends('>', 'Crochet fermant ⟩ manquant');
      return { t: 'scal', a, b };
    }
    throw new FormuleErreur(`Symbole inattendu : « ${j.v} »`);
  }

  function exposant(): Expr {
    if (est('-')) {
      pos++;
      return { t: 'moins', a: exposant() };
    }
    if (est('+')) pos++;
    const base = primaire();
    if (est('^')) {
      pos++;
      return { t: 'puissance', a: base, n: exposant() };
    }
    return base;
  }

  function puissance(): Expr {
    const a = primaire();
    if (!est('^')) return a;
    pos++;
    return { t: 'puissance', a, n: exposant() };
  }

  function signe(): Expr {
    if (est('-')) {
      pos++;
      return { t: 'moins', a: signe() };
    }
    if (est('+')) {
      pos++;
      return signe();
    }
    return puissance();
  }

  function produit(): Expr {
    let g = signe();
    for (;;) {
      if (est('*')) {
        pos++;
        g = { t: 'produit', a: g, b: signe() };
      } else if (est('/')) {
        pos++;
        g = { t: 'quotient', a: g, b: signe() };
      } else {
        const j = vu();
        const suit = j && (j.t === 'num' || j.t === 'id' || j.v === '(' || (j.v === '<' && crochets === 0) || (j.v === '‖' && normes === 0));
        if (!suit) return g;
        g = { t: 'produit', a: g, b: puissance() };
      }
    }
  }

  /** Un signe en tête porte sur tout le terme : « -u²h/2 » se lit -(u²h/2). */
  function terme(): Expr {
    if (est('-')) {
      pos++;
      return { t: 'moins', a: terme() };
    }
    return produit();
  }

  function somme(): Expr {
    let g = terme();
    for (;;) {
      if (est('+') || est('-')) {
        const s = est('+') ? 1 : -1;
        pos++;
        g = { t: 'somme', a: g, b: terme(), signe: s };
      } else return g;
    }
  }

  const r = somme();
  if (pos !== jetons.length) {
    const j = jetons[pos]!;
    throw new FormuleErreur(j.t === 'op' ? `Symbole en trop : « ${j.v} »` : 'La formule continue après sa fin');
  }
  return r;
}

/* ───────────────────────── Écriture LaTeX ───────────────────────── */

/** Écriture par défaut d'un nom : lettres grecques, indices. */
export function nomTex(nom: string, ctx?: Contexte): string {
  const voulu = ctx?.noms?.[nom];
  if (voulu) return voulu;
  const [, corps = nom, indice, primes = ''] = /^([a-zA-Z0-9]+)(?:_([a-zA-Z0-9]+))?('*)$/.exec(nom) ?? [];
  const lettre = NOMS_GRECS.has(corps) ? `\\${corps}` : corps.length > 1 && /[a-zA-Z]{2}/.test(corps) ? `\\mathrm{${corps}}` : corps.replace(/^([a-zA-Z])(\d+)$/, '$1_{$2}');
  const sub = indice ? `_{${NOMS_GRECS.has(indice) ? `\\${indice}` : indice}}` : '';
  return `${lettre}${primes}${sub}`;
}

export function rationnelTex(r: Rational): string {
  if (r.d === 1n) return r.n.toString();
  const n = r.n < 0n ? -r.n : r.n;
  return `${r.n < 0n ? '-' : ''}\\tfrac{${n}}{${r.d}}`;
}

/** Aperçu en LaTeX de ce que le jeu a compris. */
export function enTex(e: Expr, ctx?: Contexte): string {
  // Priorités : 1 somme, 2 produit, 3 puissance, 4 atome.
  const rang = (x: Expr): number => (x.t === 'somme' || x.t === 'moins' ? 1 : x.t === 'produit' || x.t === 'quotient' ? 2 : x.t === 'puissance' ? 3 : 4);
  const par = (s: string) => `\\left(${s}\\right)`;
  // La barre simple pour un nombre, la barre double pour un vecteur.
  const vecteur = (x: Expr): boolean => {
    switch (x.t) {
      case 'nom':
        return Boolean(ctx?.vecteurs?.includes(x.v));
      case 'forme':
        return ctx?.formes?.find((f) => f.nom === x.nom)?.type === 'operateur';
      case 'somme':
      case 'produit':
        return vecteur(x.a) || vecteur(x.b);
      case 'moins':
      case 'quotient':
        return vecteur(x.a);
      default:
        return false;
    }
  };
  const sous = (x: Expr, min: number): string => {
    const s = ecrit(x);
    // Une fraction porte déjà son propre groupement, sauf sous une puissance.
    if (x.t === 'quotient' && min <= 2) return s;
    return rang(x) < min ? par(s) : s;
  };
  function ecrit(x: Expr): string {
    switch (x.t) {
      case 'num':
        return x.v.d === 1n ? x.v.n.toString() : rationnelTex(x.v);
      case 'nom':
        return nomTex(x.v, ctx);
      case 'e':
      case 'i':
        return x.t;
      case 'pi':
        return '\\pi';
      case 'somme':
        return `${ecrit(x.a)}${x.signe > 0 ? '+' : '-'}${x.b.t === 'somme' || x.b.t === 'moins' ? par(ecrit(x.b)) : ecrit(x.b)}`;
      case 'moins':
        return `-${sous(x.a, 2)}`;
      case 'produit': {
        const [g, d] = [sous(x.a, 2), sous(x.b, 2)];
        const chiffre = x.b.t === 'num' || (x.b.t === 'puissance' && x.b.a.t === 'num') || (x.b.t === 'produit' && /^\d/.test(d));
        const colle = x.a.t === 'num' && (x.b.t === 'nom' || x.b.t === 'pi' || x.b.t === 'puissance' || x.b.t === 'norme' || x.b.t === 'scal') ? '' : '\\,';
        return chiffre ? `${g}\\cdot ${d}` : `${g}${colle || ' '}${d}`;
      }
      case 'quotient':
        return `\\frac{${ecrit(x.a)}}{${ecrit(x.b)}}`;
      case 'puissance':
        if (x.a.t === 'fonction' && x.a.f !== 'sqrt' && x.a.f !== 'exp') return `\\${x.a.f}^{${ecrit(x.n)}}${par(ecrit(x.a.a))}`;
        if (x.a.t === 'fonction' && x.a.f === 'exp') return `${par(ecrit(x.a))}^{${ecrit(x.n)}}`;
        return `${sous(x.a, 4)}^{${ecrit(x.n)}}`;
      case 'fonction':
        if (x.f === 'sqrt') return `\\sqrt{${ecrit(x.a)}}`;
        if (x.f === 'exp') return `e^{${ecrit(x.a)}}`;
        return `\\${x.f}${par(ecrit(x.a))}`;
      case 'norme':
        return vecteur(x.a) ? `\\|${ecrit(x.a)}\\|` : `\\left|${ecrit(x.a)}\\right|`;
      case 'scal':
        return `\\langle ${ecrit(x.a)},${ecrit(x.b)}\\rangle`;
      case 'forme':
        return `${nomTex(x.nom, ctx)}(${x.args.map(ecrit).join(',')})`;
    }
  }
  return ecrit(e);
}

/* ───────────────────────── Forme normale ───────────────────────── */

/** Atome → exposant rationnel non nul. */
type Mono = ReadonlyMap<string, Rational>;
interface Terme {
  m: Mono;
  c: Rational;
}
type Somme = ReadonlyMap<string, Terme>;
interface Frac {
  num: Somme;
  den: Somme;
}
type Vecteur = ReadonlyMap<string, Frac>;
type Valeur = { s: Frac } | { v: Vecteur };

const UN: Mono = new Map();
const cleMono = (m: Mono): string =>
  [...m]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([a, e]) => `${a}^${Q.toString(e)}`)
    .join('*');
const cleSomme = (s: Somme): string =>
  [...s]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, t]) => `${Q.toString(t.c)}[${k}]`)
    .join('+');

class Calcul {
  /** Arguments des exponentielles et radicandes, retrouvés par leur atome. */
  private readonly exposants = new Map<string, Mono>();
  private readonly radicandes = new Map<string, Somme>();
  private readonly positifs: ReadonlySet<string>;
  private readonly formes: ReadonlyMap<string, TypeDeForme>;

  constructor(private readonly ctx: Contexte) {
    this.positifs = new Set([...(ctx.positifs ?? []).map((v) => `v:${v}`), 'v:pi']);
    this.formes = new Map((ctx.formes ?? []).map((f) => [f.nom, f.type]));
  }

  /* Sommes */

  private range(termes: Iterable<Terme>): Somme {
    const out = new Map<string, Terme>();
    for (const t of termes) {
      const k = cleMono(t.m);
      const c = Q.add(out.get(k)?.c ?? Q.ZERO, t.c);
      if (Q.isZero(c)) out.delete(k);
      else out.set(k, { m: t.m, c });
    }
    return out;
  }
  constante = (c: Rational): Somme => this.range([{ m: UN, c }]);
  atome = (a: string, e: Rational = Q.ONE): Somme => this.terme(Q.ONE, new Map([[a, e]]));
  plus = (a: Somme, b: Somme): Somme => this.range([...a.values(), ...b.values()]);
  oppose = (a: Somme): Somme => this.range([...a.values()].map((t) => ({ m: t.m, c: Q.neg(t.c) })));
  fois(a: Somme, b: Somme): Somme {
    let out: Somme = new Map();
    const simples: Terme[] = [];
    for (const x of a.values())
      for (const y of b.values()) {
        const m = new Map(x.m);
        for (const [k, e] of y.m) {
          const s = Q.add(m.get(k) ?? Q.ZERO, e);
          if (Q.isZero(s)) m.delete(k);
          else m.set(k, s);
        }
        const r = this.terme(Q.mul(x.c, y.c), m);
        if (r.size === 1) simples.push(...r.values());
        else out = this.plus(out, r);
      }
    return this.plus(out, this.range(simples));
  }

  /** Un monôme ramené à sa forme normale : entiers premiers, unité imaginaire, racines, valeurs absolues. */
  terme(c0: Rational, m0: Mono): Somme {
    let c = c0;
    const m = new Map(m0);
    const facteurs: Somme[] = [];
    for (const [a, e] of m0) {
      if (a.startsWith('p:')) {
        // p^e avec 0 ≤ e < 1 ; la partie entière rejoint le coefficient.
        const ent = partieEntiere(e);
        if (ent !== 0) c = Q.mul(c, Q.pow(Q.rat(BigInt(a.slice(2))), ent));
        const reste = Q.sub(e, Q.rat(ent));
        if (Q.isZero(reste)) m.delete(a);
        else m.set(a, reste);
      } else if (a === 'i') {
        if (e.d !== 1n) throw new FormuleErreur('Racine d’un nombre complexe non gérée');
        const k = Number(((e.n % 4n) + 4n) % 4n);
        if (k >= 2) c = Q.neg(c);
        if (k % 2) m.set('i', Q.ONE);
        else m.delete('i');
      } else if (a.startsWith('A:') && e.d === 1n) {
        // |x|² = x².
        const k = Number(e.n);
        const impair = ((k % 2) + 2) % 2;
        const pair = k - impair;
        if (pair !== 0) {
          const v = a.slice(2);
          const s = Q.add(m.get(v) ?? Q.ZERO, Q.rat(pair));
          if (Q.isZero(s)) m.delete(v);
          else m.set(v, s);
          if (impair) m.set(a, Q.ONE);
          else m.delete(a);
        }
      } else if (a.startsWith('R:') && e.d === 1n && (e.n >= 2n || e.n < 0n)) {
        const k = Number(e.n);
        const impair = ((k % 2) + 2) % 2;
        const moitie = (k - impair) / 2;
        if (moitie > 0) {
          if (impair) m.set(a, Q.ONE);
          else m.delete(a);
          let s = this.constante(Q.ONE);
          for (let j = 0; j < moitie; j++) s = this.fois(s, this.radicandes.get(a)!);
          facteurs.push(s);
        }
      } else if (a.startsWith('E:')) {
        const arg = this.exposants.get(a)!;
        if (arg.size === 2 && arg.has('i') && arg.has('v:pi') && Q.eq(arg.get('i')!, Q.ONE) && Q.eq(arg.get('v:pi')!, Q.ONE)) {
          const douze = Q.mul(e, Q.rat(12));
          if (douze.d === 1n) {
            m.delete(a);
            facteurs.push(this.racineDeLUnite(Number(((douze.n % 24n) + 24n) % 24n)));
          }
        }
      }
    }
    let s = this.range([{ m, c }]);
    for (const f of facteurs) s = this.fois(s, f);
    return s;
  }

  /** e^{ikπ/12}, par les valeurs exactes de 30° et 45°. */
  private racineDeLUnite(k: number): Somme {
    const demi = Q.rat(1, 2);
    const t = (c: Rational, ...atomes: [string, Rational][]): Terme => ({ c, m: new Map(atomes) });
    const trente = this.range([t(demi, ['p:3', demi]), t(demi, ['i', Q.ONE])]);
    const quarantecinq = this.range([t(demi, ['p:2', demi]), t(demi, ['p:2', demi], ['i', Q.ONE])]);
    let out = this.constante(Q.ONE);
    let reste = k;
    if (reste % 2 === 1) {
      out = quarantecinq;
      reste = (((reste - 3) % 24) + 24) % 24;
    }
    for (; reste > 0; reste -= 2) out = this.fois(out, trente);
    return out;
  }

  /* Fractions */

  f = (s: Somme): Frac => ({ num: s, den: this.constante(Q.ONE) });
  fPlus = (a: Frac, b: Frac): Frac =>
    cleSomme(a.den) === cleSomme(b.den)
      ? { num: this.plus(a.num, b.num), den: a.den }
      : { num: this.plus(this.fois(a.num, b.den), this.fois(b.num, a.den)), den: this.fois(a.den, b.den) };
  fOppose = (a: Frac): Frac => ({ num: this.oppose(a.num), den: a.den });
  fFois = (a: Frac, b: Frac): Frac => this.reduit({ num: this.fois(a.num, b.num), den: this.fois(a.den, b.den) });
  fInverse(a: Frac): Frac {
    if (a.num.size === 0) throw new FormuleErreur('Division par zéro');
    return this.reduit({ num: a.den, den: a.num });
  }
  /** Un dénominateur réduit à un monôme passe au numérateur. */
  private reduit(a: Frac): Frac {
    if (a.den.size !== 1) return a;
    const t = [...a.den.values()][0]!;
    if (t.m.size === 0 && Q.eq(t.c, Q.ONE)) return a;
    if ([...t.m.keys()].some((k) => k.startsWith('R:') || k === 'i')) return a;
    const inv = this.terme(Q.inv(t.c), new Map([...t.m].map(([k, e]) => [k, Q.neg(e)])));
    return { num: this.fois(a.num, inv), den: this.constante(Q.ONE) };
  }
  fPuissance(a: Frac, n: number): Frac {
    if (n < 0) return this.fPuissance(this.fInverse(a), -n);
    if (n > 24) throw new FormuleErreur('Exposant trop grand');
    let out = this.f(this.constante(Q.ONE));
    for (let i = 0; i < n; i++) out = this.fFois(out, a);
    return out;
  }
  /** La fraction comme somme de monômes, si son dénominateur est un monôme. */
  private laurent(a: Frac): Terme[] | null {
    const r = this.reduit(a);
    return r.den.size === 1 && cleSomme(r.den) === '1[]' ? [...r.num.values()] : null;
  }
  private constanteDe(a: Frac): Rational | null {
    const l = this.laurent(a);
    if (!l) return null;
    if (l.length === 0) return Q.ZERO;
    return l.length === 1 && l[0]!.m.size === 0 ? l[0]!.c : null;
  }

  /* Racines, exponentielles, logarithmes */

  private estPositif = (a: string): boolean =>
    this.positifs.has(a) || a.startsWith('p:') || a.startsWith('N:') || a.startsWith('A:') || a.startsWith('R:') || (a.startsWith('E:') && !this.exposants.get(a)!.has('i'));

  /** base^r pour r rationnel non entier. */
  private puissanceRationnelle(a: Frac, r: Rational): Frac {
    const l = this.laurent(a);
    if (l && l.length === 1) {
      const t = l[0]!;
      if (!Q.isPos(t.c)) throw new FormuleErreur('Racine d’une quantité négative');
      const m = new Map<string, Rational>();
      const pose = (k: string, e: Rational) => {
        const s = Q.add(m.get(k) ?? Q.ZERO, e);
        if (Q.isZero(s)) m.delete(k);
        else m.set(k, s);
      };
      for (const [p, e] of premiers(t.c)) pose(`p:${p}`, Q.mul(Q.rat(e), r));
      for (const [k, e] of t.m) {
        const er = Q.mul(e, r);
        if (this.estPositif(k)) pose(k, er);
        else if (k.startsWith('v:') && e.d === 1n && e.n % 2n === 0n && er.d === 1n) pose(`A:${k}`, er);
        else throw new FormuleErreur(`Le signe de « ${k.replace(/^\w:/, '')} » n’est pas connu : sa racine n’a pas de sens ici`);
      }
      return this.f(this.terme(Q.ONE, m));
    }
    if (l && r.d === 2n) {
      // √(c·S) = √c·√S, où S est à coefficients entiers premiers entre eux.
      const c = contenu(l.map((t) => t.c));
      const s = this.range(l.map((t) => ({ m: t.m, c: Q.div(t.c, c) })));
      const nom = `R:${cleSomme(s)}`;
      this.radicandes.set(nom, s);
      const k = Number(r.n);
      const facteur = this.puissanceRationnelle(this.f(this.constante(c)), r);
      const base = this.f(this.atome(nom));
      return this.fFois(facteur, k >= 0 ? this.fPuissance(base, k) : this.fInverse(this.fPuissance(base, -k)));
    }
    throw new FormuleErreur('Racine trop compliquée pour être décidée exactement');
  }

  racine = (a: Frac): Frac => (a.num.size === 0 ? a : this.puissanceRationnelle(a, Q.rat(1, 2)));

  exp(a: Frac): Frac {
    const l = this.laurent(a);
    if (!l) throw new FormuleErreur('Exposant trop compliqué pour être décidé exactement');
    let out = this.constante(Q.ONE);
    for (const t of l) {
      const seul = t.m.size === 1 ? [...t.m][0]! : null;
      if (seul && seul[0].startsWith('L:') && Q.eq(seul[1], Q.ONE)) {
        // e^{c ln x} = x^c.
        out = this.fois(out, this.terme(Q.ONE, new Map([[seul[0].slice(2), t.c]])));
        continue;
      }
      const nom = `E:${cleMono(t.m)}`;
      this.exposants.set(nom, t.m);
      out = this.fois(out, this.terme(Q.ONE, new Map([[nom, t.c]])));
    }
    return this.f(out);
  }

  ln(a: Frac): Frac {
    const l = this.laurent(a);
    if (!l || l.length !== 1) throw new FormuleErreur('Logarithme d’une somme : écris-le autrement');
    const t = l[0]!;
    if (!Q.isPos(t.c)) throw new FormuleErreur('Logarithme d’une quantité négative');
    const termes: Terme[] = premiers(t.c).map(([p, e]) => ({ m: new Map([[`L:p:${p}`, Q.ONE]]), c: Q.rat(e) }));
    for (const [k, e] of t.m) {
      if (k.startsWith('E:') && !this.exposants.get(k)!.has('i')) termes.push({ m: this.exposants.get(k)!, c: e });
      else if (this.estPositif(k)) termes.push({ m: new Map([[`L:${k}`, Q.ONE]]), c: e });
      else throw new FormuleErreur(`Le signe de « ${k.replace(/^\w:/, '')} » n’est pas connu : son logarithme n’a pas de sens ici`);
    }
    return this.f(this.range(termes));
  }

  puissance(a: Frac, n: Frac): Frac {
    const r = this.constanteDe(n);
    if (r) return r.d === 1n ? this.fPuissance(a, Number(r.n)) : a.num.size === 0 ? a : this.puissanceRationnelle(a, r);
    return this.exp(this.fFois(n, this.ln(a)));
  }

  private trigo(f: 'cos' | 'sin', a: Frac): Frac {
    const i = this.f(this.atome('i'));
    const ia = this.fFois(i, a);
    const [p, m] = [this.exp(ia), this.exp(this.fOppose(ia))];
    const demi = this.f(this.constante(Q.rat(1, 2)));
    if (f === 'cos') return this.fFois(demi, this.fPlus(p, m));
    return this.fFois(this.fFois(this.fOppose(i), demi), this.fPlus(p, this.fOppose(m)));
  }

  /* Vecteurs */

  private vPlus(a: Vecteur, b: Vecteur): Vecteur {
    const out = new Map(a);
    for (const [k, c] of b) {
      const s = out.has(k) ? this.fPlus(out.get(k)!, c) : c;
      if (s.num.size === 0) out.delete(k);
      else out.set(k, s);
    }
    return out;
  }
  private vFois = (c: Frac, a: Vecteur): Vecteur => (c.num.size === 0 ? new Map() : new Map([...a].map(([k, x]) => [k, this.fFois(c, x)])));
  private bilineaire(a: Vecteur, b: Vecteur, atome: (x: string, y: string) => Somme): Frac {
    let out = this.f(new Map());
    for (const [x, cx] of a) for (const [y, cy] of b) out = this.fPlus(out, this.fFois(this.fFois(cx, cy), this.f(atome(x, y))));
    return out;
  }
  private scal = (a: Vecteur, b: Vecteur): Frac =>
    this.bilineaire(a, b, (x, y) => (x === y ? this.atome(`N:${x}`, Q.rat(2)) : this.atome(`S:${[x, y].sort().join('|')}`)));

  /* Évaluation */

  scalaire(e: Expr): Frac {
    const v = this.evalue(e);
    if (!('s' in v)) throw new FormuleErreur('Un nombre est attendu, pas un vecteur');
    return v.s;
  }
  private vecteur(e: Expr, ou: string): Vecteur {
    const v = this.evalue(e);
    if ('v' in v) return v.v;
    if (v.s.num.size === 0) return new Map();
    throw new FormuleErreur(`Un vecteur est attendu ${ou}`);
  }

  evalue(e: Expr): Valeur {
    const s = (f: Frac): Valeur => ({ s: f });
    switch (e.t) {
      case 'num':
        return s(this.f(this.constante(e.v)));
      case 'pi':
        return s(this.f(this.atome('v:pi')));
      case 'e':
        return s(this.exp(this.f(this.constante(Q.ONE))));
      case 'i':
        return s(this.f(this.atome('i')));
      case 'nom':
        if (this.ctx.vecteurs?.includes(e.v)) return { v: new Map([[e.v, this.f(this.constante(Q.ONE))]]) };
        return s(this.f(this.atome(`v:${e.v}`)));
      case 'moins': {
        const a = this.evalue(e.a);
        return 's' in a ? s(this.fOppose(a.s)) : { v: this.vFois(this.f(this.constante(Q.rat(-1))), a.v) };
      }
      case 'somme': {
        const [a, b] = [this.evalue(e.a), this.evalue(e.b)];
        const signe = this.f(this.constante(Q.rat(e.signe)));
        if ('s' in a && 's' in b) return s(this.fPlus(a.s, this.fFois(signe, b.s)));
        if ('v' in a && 'v' in b) return { v: this.vPlus(a.v, this.vFois(signe, b.v)) };
        throw new FormuleErreur('On ne peut pas additionner un nombre et un vecteur');
      }
      case 'produit': {
        const [a, b] = [this.evalue(e.a), this.evalue(e.b)];
        if ('s' in a && 's' in b) return s(this.fFois(a.s, b.s));
        if ('s' in a && 'v' in b) return { v: this.vFois(a.s, b.v) };
        if ('v' in a && 's' in b) return { v: this.vFois(b.s, a.v) };
        throw new FormuleErreur('Produit de deux vecteurs : écris un produit scalaire ⟨u, v⟩');
      }
      case 'quotient': {
        const [a, b] = [this.evalue(e.a), this.scalaire(e.b)];
        const inv = this.fInverse(b);
        return 's' in a ? s(this.fFois(a.s, inv)) : { v: this.vFois(inv, a.v) };
      }
      case 'puissance': {
        if (e.a.t === 'e') return s(this.exp(this.scalaire(e.n)));
        const n = this.scalaire(e.n);
        const r = this.constanteDe(n);
        if (e.a.t === 'norme' && r?.d === 1n && r.n % 2n === 0n) {
          const w = this.evalue(e.a.a);
          const carre = 'v' in w ? this.scal(w.v, w.v) : this.fPuissance(w.s, 2);
          return s(this.fPuissance(carre, Number(r.n) / 2));
        }
        const a = this.evalue(e.a);
        if ('v' in a) throw new FormuleErreur('Puissance d’un vecteur : écris le carré de sa norme, ‖u‖²');
        return s(this.puissance(a.s, n));
      }
      case 'fonction': {
        const a = this.scalaire(e.a);
        if (e.f === 'exp') return s(this.exp(a));
        if (e.f === 'sqrt') return s(this.racine(a));
        if (e.f === 'ln') return s(this.ln(a));
        return s(this.trigo(e.f, a));
      }
      case 'norme': {
        const a = this.evalue(e.a);
        return s(this.racine('v' in a ? this.scal(a.v, a.v) : this.fPuissance(a.s, 2)));
      }
      case 'scal':
        return s(this.scal(this.vecteur(e.a, 'dans ⟨ , ⟩'), this.vecteur(e.b, 'dans ⟨ , ⟩')));
      case 'forme': {
        const type = this.formes.get(e.nom)!;
        const args = e.args.map((a) => this.vecteur(a, `dans ${e.nom}(…)`));
        if (type === 'operateur') return { v: new Map([...args[0]!].map(([k, c]) => [`${e.nom}(${k})`, c])) };
        if (type === 'lineaire') {
          let out = this.f(new Map());
          for (const [k, c] of args[0]!) out = this.fPlus(out, this.fFois(c, this.f(this.atome(`F:${e.nom}|${k}`))));
          return s(out);
        }
        return s(this.bilineaire(args[0]!, args[1]!, (x, y) => this.atome(`F:${e.nom}|${(type === 'symetrique' ? [x, y].sort() : [x, y]).join('|')}`)));
      }
    }
  }

  nul = (a: Frac): boolean => a.num.size === 0;
  egales(a: Valeur, b: Valeur): boolean {
    if ('s' in a && 's' in b) return this.plus(this.fois(a.s.num, b.s.den), this.oppose(this.fois(b.s.num, a.s.den))).size === 0;
    const va = 'v' in a ? a.v : this.nul(a.s) ? new Map<string, Frac>() : null;
    const vb = 'v' in b ? b.v : this.nul(b.s) ? new Map<string, Frac>() : null;
    if (!va || !vb) return false;
    return this.vPlus(va, this.vFois(this.f(this.constante(Q.rat(-1))), vb)).size === 0;
  }
}

function partieEntiere(r: Rational): number {
  const q = r.n / r.d;
  return Number(r.n < 0n && r.n % r.d !== 0n ? q - 1n : q);
}

/** Décomposition d'un rationnel positif en facteurs premiers (exposants relatifs). */
function premiers(r: Rational): [bigint, number][] {
  const out = new Map<bigint, number>();
  const factorise = (n0: bigint, s: number) => {
    let n = n0;
    for (let p = 2n; p * p <= n; p++) {
      if (p > 100000n) throw new FormuleErreur('Nombre trop grand');
      while (n % p === 0n) {
        out.set(p, (out.get(p) ?? 0) + s);
        n /= p;
      }
    }
    if (n > 1n) out.set(n, (out.get(n) ?? 0) + s);
  };
  factorise(r.n, 1);
  factorise(r.d, -1);
  return [...out].filter(([, e]) => e !== 0);
}

const pgcd = (a: bigint, b: bigint): bigint => {
  let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (y) [x, y] = [y, x % y];
  return x;
};
/** Plus grand rationnel positif c tel que tous les x/c soient entiers, premiers entre eux. */
function contenu(xs: Rational[]): Rational {
  const d = xs.reduce((m, x) => (m * x.d) / pgcd(m, x.d), 1n);
  const n = xs.reduce((g, x) => pgcd(g, (x.n * d) / x.d), 0n);
  return Q.rat(n || 1n, d);
}

/* ───────────────────────── Valeur numérique ───────────────────────── */

export interface Valuation {
  nombres: Record<string, number>;
  vecteurs: Record<string, number[]>;
  /** Matrice d'une forme bilinéaire ou d'un opérateur, vecteur d'une forme linéaire. */
  formes: Record<string, number[][]>;
}

export function valeurEn(e: Expr, v: Valuation, ctx: Contexte): number | number[] {
  const type = new Map((ctx.formes ?? []).map((f) => [f.nom, f.type]));
  const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i]!, 0);
  const vec = (x: number | number[]): number[] => (Array.isArray(x) ? x : []);
  const val = (x: Expr): number | number[] => {
    switch (x.t) {
      case 'num':
        return Q.toNumber(x.v);
      case 'pi':
        return Math.PI;
      case 'e':
        return Math.E;
      case 'i':
        return NaN;
      case 'nom':
        return v.vecteurs[x.v] ?? v.nombres[x.v] ?? NaN;
      case 'moins': {
        const a = val(x.a);
        return Array.isArray(a) ? a.map((c) => -c) : -a;
      }
      case 'somme': {
        const [a, b] = [val(x.a), val(x.b)];
        if (Array.isArray(a) && Array.isArray(b)) return a.map((c, i) => c + x.signe * b[i]!);
        return Array.isArray(a) || Array.isArray(b) ? NaN : a + x.signe * b;
      }
      case 'produit': {
        const [a, b] = [val(x.a), val(x.b)];
        if (Array.isArray(a)) return Array.isArray(b) ? NaN : a.map((c) => c * b);
        return Array.isArray(b) ? b.map((c) => c * a) : a * b;
      }
      case 'quotient': {
        const [a, b] = [val(x.a), val(x.b)];
        if (Array.isArray(b)) return NaN;
        return Array.isArray(a) ? a.map((c) => c / b) : a / b;
      }
      case 'puissance': {
        const [a, n] = [val(x.a), val(x.n)];
        return Array.isArray(a) || Array.isArray(n) ? NaN : a ** n;
      }
      case 'fonction': {
        const a = val(x.a);
        if (Array.isArray(a)) return NaN;
        return x.f === 'exp' ? Math.exp(a) : x.f === 'cos' ? Math.cos(a) : x.f === 'sin' ? Math.sin(a) : x.f === 'ln' ? Math.log(a) : Math.sqrt(a);
      }
      case 'norme': {
        const a = val(x.a);
        return Array.isArray(a) ? Math.hypot(...a) : Math.abs(a);
      }
      case 'scal':
        return dot(vec(val(x.a)), vec(val(x.b)));
      case 'forme': {
        const m = v.formes[x.nom]!;
        const [a, b] = x.args.map((y) => vec(val(y)));
        if (type.get(x.nom) === 'lineaire') return dot(m[0]!, a!);
        if (type.get(x.nom) === 'operateur') return m.map((l) => dot(l, a!));
        return dot(m.map((l) => dot(l, b!)), a!);
      }
    }
  };
  return val(e);
}

/** Valeurs simples d'abord : le cas donné en réponse doit se vérifier de tête. */
const NOMBRES = [2, 1, 3, 0.5, 1.5, 4, 0.25, 2.5];
const VECTEURS = [
  [1, 0],
  [1, 1],
  [0, 2],
  [2, -1],
  [-1, 1],
];

export function valuation(ctx: Contexte, essai: number): Valuation {
  const pos = new Set(ctx.positifs ?? []);
  const nombres: Record<string, number> = {};
  ctx.vars.forEach((v, i) => {
    const x = NOMBRES[(i * 3 + essai) % NOMBRES.length]!;
    nombres[v] = !pos.has(v) && (i + essai) % 3 === 2 ? -x : x;
  });
  const vecteurs: Record<string, number[]> = {};
  (ctx.vecteurs ?? []).forEach((v, i) => (vecteurs[v] = VECTEURS[(i + essai) % VECTEURS.length]!));
  const formes: Record<string, number[][]> = {};
  (ctx.formes ?? []).forEach((f, i) => {
    const k = 1 + ((i + essai) % 3);
    formes[f.nom] = f.type === 'lineaire' ? [[k, 1 - i]] : f.type === 'symetrique' ? [[2, k], [k, 3]] : [[2, k], [-1, 3]];
  });
  return { nombres, vecteurs, formes };
}

/* ───────────────────────── Décision ───────────────────────── */

export interface Temoin {
  /** Cas concret où les deux formules diffèrent. */
  cas: { nom: string; valeur: string }[];
  saisi: number | number[];
  attendu: number | number[];
}

export type Decision = { etat: 'egales' } | { etat: 'differentes'; temoin?: Temoin } | { etat: 'indecis' };

const proche = (a: number | number[], b: number | number[]): boolean => {
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const [x, y] = [Array.isArray(a) ? a : [a], Array.isArray(b) ? b : [b]];
  return x.length === y.length && x.every((c, i) => Math.abs(c - y[i]!) <= 1e-9 * Math.max(1, Math.abs(c), Math.abs(y[i]!)));
};
const finie = (a: number | number[]): boolean => (Array.isArray(a) ? a : [a]).every(Number.isFinite);

/** Compare deux formules déjà lues. */
export function comparer(saisie: Expr, attendue: Expr, ctx: Contexte): Decision {
  const calcul = new Calcul(ctx);
  const b = calcul.evalue(attendue);
  const a = calcul.evalue(saisie);
  if (calcul.egales(a, b)) return { etat: 'egales' };
  // Les valeurs numériques sont réelles : avec i, seul le calcul exact répond.
  if (ctx.complexe) return { etat: 'differentes' };
  let compares = 0;
  for (let k = 0; k < 8; k++) {
    const v = valuation(ctx, k);
    const [x, y] = [valeurEn(saisie, v, ctx), valeurEn(attendue, v, ctx)];
    if (!finie(x) || !finie(y)) continue;
    compares++;
    if (proche(x, y)) continue;
    const cas = [
      ...ctx.vars.filter((n) => utilise(saisie, n) || utilise(attendue, n)).map((n) => ({ nom: n, valeur: nombreCourt(v.nombres[n]!) })),
      ...(ctx.vecteurs ?? []).filter((n) => utilise(saisie, n) || utilise(attendue, n)).map((n) => ({ nom: n, valeur: `(${v.vecteurs[n]!.map(nombreCourt).join('\\,;\\,')})` })),
    ];
    // Une forme abstraite n'a pas de valeur « simple » à montrer.
    return { etat: 'differentes', temoin: (ctx.formes ?? []).length ? undefined : { cas, saisi: x, attendu: y } };
  }
  return compares >= 3 ? { etat: 'indecis' } : { etat: 'differentes' };
}

function utilise(e: Expr, nom: string): boolean {
  switch (e.t) {
    case 'nom':
      return e.v === nom;
    case 'somme':
    case 'produit':
    case 'quotient':
    case 'scal':
      return utilise(e.a, nom) || utilise(e.b, nom);
    case 'puissance':
      return utilise(e.a, nom) || utilise(e.n, nom);
    case 'moins':
    case 'fonction':
    case 'norme':
      return utilise(e.a, nom);
    case 'forme':
      return e.args.some((a) => utilise(a, nom));
    default:
      return false;
  }
}

/** Vrai si la formule contient ce motif, écrit tel quel (« scal » : n'importe quel produit scalaire). */
export function contient(e: Expr, motif: Expr | 'scal', ctx: Contexte): boolean {
  if (motif === 'scal' ? e.t === 'scal' : enTex(e, ctx) === enTex(motif, ctx)) return true;
  switch (e.t) {
    case 'somme':
    case 'produit':
    case 'quotient':
    case 'scal':
      return contient(e.a, motif, ctx) || contient(e.b, motif, ctx);
    case 'puissance':
      return contient(e.a, motif, ctx) || contient(e.n, motif, ctx);
    case 'moins':
    case 'fonction':
    case 'norme':
      return contient(e.a, motif, ctx);
    case 'forme':
      return e.args.some((a) => contient(a, motif, ctx));
    default:
      return false;
  }
}

/** Nombre en LaTeX, à la française : « 1{,}5 ». */
export function nombreCourt(x: number, chiffres = 3): string {
  const r = Number(x.toFixed(chiffres));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
}

/** Décide si deux formules écrites au clavier sont égales. */
export function formulesEgales(a: string, b: string, ctx: Contexte): boolean {
  return comparer(lire(a, ctx), lire(b, ctx), ctx).etat === 'egales';
}
