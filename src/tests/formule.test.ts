import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { comparer, enTex, FormuleErreur, formulesEgales, lire, valeurEn, valuation, type Contexte } from '@/core/math/formule';

const R: Contexte = { vars: ['x', 'y', 't', 'a', 'b', 'n', 'theta', 'sigma', 'rho', 'alpha', 'M', "f'", "f''", 'B_T'], positifs: ['t', 'a', 'sigma', 'alpha', 'n'] };
const H: Contexte = { vars: ['t', 'lambda'], vecteurs: ['u', 'v', 'w'], formes: [{ nom: 'a', type: 'bilineaire' }, { nom: 's', type: 'symetrique' }, { nom: 'l', type: 'lineaire' }, { nom: 'T', type: 'operateur' }] };

const VRAIES: [string, string, Contexte][] = [
  ['(x+y)^2', 'x^2+2xy+y^2', R],
  ['1/(1-x)-1/(1+x)', '2x/(1-x^2)', R],
  ['sqrt(8)', '2sqrt(2)', R],
  ['1/sqrt(2)', 'sqrt(2)/2', R],
  ['sqrt(12)*sqrt(3)', '6', R],
  ['sqrt(4t)', '2*t^(1/2)', R],
  ['sqrt(x^2)', '|x|', R],
  ['|x|^2', 'x²', R],
  ['sqrt(2πt)', '√(2π)·√t', R],
  ['sqrt(4+4x^2)', '2sqrt(1+x^2)', R],
  ['sqrt(1+x^2)^2', '1+x^2', R],
  ['1/sqrt(1+x^2)', 'sqrt(1+x^2)/(1+x^2)', R],
  ['exp(x+y)', 'exp(x)exp(y)', R],
  ['e^(x/2)*e^(x/3)', 'e^(5x/6)', R],
  ['exp(-x^2/(2t))^2', 'exp(-x^2/t)', R],
  ['exp(2x)-1', '(e^x-1)(e^x+1)', R],
  ['cos(x)^2+sin(x)^2', '1', R],
  ['cos(2x)', '1-2sin^2(x)', R],
  ['sin(x+y)', 'sin(x)cos(y)+cos(x)sin(y)', R],
  ['cos(pi/3)', '1/2', R],
  ['sin(π/4)', '√2/2', R],
  ['cos(pi/12)', '(sqrt(6)+sqrt(2))/4', R],
  ['sin(x+pi/2)', 'cos(x)', R],
  ['cos(x)cos(y)', '(cos(x-y)+cos(x+y))/2', R],
  ['ln(a^2 t)', '2ln(a)+ln(t)', R],
  ['exp(ln(a)/2)', 'sqrt(a)', R],
  ['ln(exp(3x))', '3x', R],
  ['ln(6)', 'ln 2+ln 3', R],
  ['a^n*a', 'a^(n+1)', R],
  ['2^n*2', '2^(n+1)', R],
  ['θ B_T-θ²t/2', 'theta*(B_T - theta t/2)', R],
  ['1-2ρα+ρ²M²', '(1-rho*alpha)^2+rho^2(M^2-alpha^2)', R],
  ["x f'+1/2 f''", "(2x f' + f'')/2", R],
  ['0,5x', 'x/2', R],
  ['-x^2', '-(x^2)', R],
  ['‖u+v‖²', '‖u‖²+2⟨u,v⟩+‖v‖²', H],
  ['||u-v||^2', '|u|^2-2<u,v>+|v|^2', H],
  ['‖u-tv‖²', '‖u‖² - 2t⟨u,v⟩ + t²‖v‖²', H],
  ['<u+v,u-v>', '|u|^2-|v|^2', H],
  ['‖u+v‖²+‖u-v‖²', '2‖u‖²+2‖v‖²', H],
  ['‖2u‖', '2‖u‖', H],
  ['‖t u‖', '|t|‖u‖', H],
  ['a(u+tv,u+tv)', 'a(u,u)+t a(u,v)+t a(v,u)+t^2 a(v,v)', H],
  ['s(u+tv,u+tv)', 's(u,u)+2t s(u,v)+t^2 s(v,v)', H],
  ['l(2u-v)', '2l(u)-l(v)', H],
  ['T(u+t v)', 'T(u)+t T(v)', H],
  ['<T(u)-lambda u, v>', '<T(u),v>-lambda<u,v>', H],
  ['u+(v-u)/2', '(u+v)/2', H],
];

const FAUSSES: [string, string, Contexte][] = [
  ['(x+y)^2', 'x^2+y^2', R],
  ['sqrt(x^2)', 'x', R],
  ['sqrt(2)', '1.41421356', R],
  ['exp(x+y)', 'exp(x)+exp(y)', R],
  ['exp(x^2)', 'exp(x)^2', R],
  ['cos(2x)', '2cos(x)', R],
  ['ln(a+t)', 'ln(a)+ln(t)', R],
  ['theta*B_T', 'theta*B_T-theta^2*t/2', R],
  ['‖u+v‖²', '‖u‖²+‖v‖²', H],
  ['‖u+v‖', '‖u‖+‖v‖', H],
  ['a(u,v)', 'a(v,u)', H],
  ['T(u+v)', 'T(u)', H],
  ['<u,v>', '‖u‖‖v‖', H],
];

describe('Formules : décision exacte', () => {
  it.each(VRAIES)('%s = %s', (a, b, ctx) => {
    expect(formulesEgales(a, b, ctx)).toBe(true);
    // Contrôle indépendant : mêmes valeurs numériques.
    for (let k = 0; k < 5; k++) {
      const v = valuation(ctx, k);
      const [x, y] = [valeurEn(lire(a, ctx), v, ctx), valeurEn(lire(b, ctx), v, ctx)];
      const [p, q] = [[x].flat(), [y].flat()];
      p.forEach((c, i) => Number.isFinite(c) && Number.isFinite(q[i]!) && expect(c).toBeCloseTo(q[i]!, 8));
    }
  });

  it.each(FAUSSES)('%s ≠ %s', (a, b, ctx) => {
    let etat: string;
    try {
      etat = comparer(lire(a, ctx), lire(b, ctx), ctx).etat;
    } catch (e) {
      expect(e).toBeInstanceOf(FormuleErreur);
      return;
    }
    expect(etat).toBe('differentes');
  });

  it('un refus donne un cas concret où la formule échoue', () => {
    const d = comparer(lire('x^2+y^2', R), lire('(x+y)^2', R), R);
    expect(d.etat).toBe('differentes');
    if (d.etat !== 'differentes') return;
    expect(d.temoin!.cas.map((c) => c.nom)).toEqual(['x', 'y']);
    expect(d.temoin!.saisi).not.toEqual(d.temoin!.attendu);
  });

  it('une identité que le moteur ne sait pas réduire n’est ni acceptée ni déclarée fausse', () => {
    expect(comparer(lire('sqrt(x^2+2x+1)', R), lire('|x+1|', R), R).etat).toBe('egales');
    expect(comparer(lire('sqrt(x^2+2x+1)', R), lire('x+1', R), R).etat).toBe('differentes');
    expect(comparer(lire('sqrt(3+2sqrt(2))', R), lire('1+sqrt(2)', R), R).etat).toBe('indecis');
  });

  it('identités tirées au hasard : développer ne change rien, perturber change tout', () => {
    let graine = 7;
    const alea = () => ((graine = (graine * 1103515245 + 12345) % 2147483648) / 2147483648);
    const pris = <T,>(xs: readonly T[]): T => xs[Math.floor(alea() * xs.length)]!;
    const terme = (p: number): string =>
      p === 0
        ? pris(['x', 'y', 't', '2', '3', '1/2', 'theta'])
        : pris([`(${terme(p - 1)}+${terme(p - 1)})`, `(${terme(p - 1)}-${terme(p - 1)})`, `(${terme(p - 1)}*${terme(p - 1)})`, `exp(${terme(p - 1)})`, `cos(${terme(p - 1)})`, `sin(${terme(p - 1)})`]);
    for (let k = 0; k < 120; k++) {
      const [a, b, c] = [terme(1), terme(1), terme(1)];
      expect(formulesEgales(`(${a})*((${b})+(${c}))`, `(${c})*(${a})+(${b})*(${a})`, R)).toBe(true);
      expect(formulesEgales(`exp((${a})+(${b}))`, `exp(${b})*exp(${a})`, R)).toBe(true);
      expect(formulesEgales(`cos((${a})-(${b}))`, `cos(${a})cos(${b})+sin(${a})sin(${b})`, R)).toBe(true);
      expect(formulesEgales(`(${a})+(${b})`, `(${a})+(${b})+1`, R)).toBe(false);
    }
  });
});

describe('Formules : lecture et aperçu', () => {
  it('refuse ce qui n’a pas de sens, avec un message utile', () => {
    const refus: [string, Contexte, RegExp][] = [
      ['', R, /Écris une formule/],
      ['x+', R, /incomplète/],
      ['(x+1', R, /fermante/],
      ['x)', R, /en trop/],
      ['zz', R, /n’est pas un nom/],
      ['x@y', R, /non reconnu/],
      ['<u v>', H, /virgule/],
      ['‖u', H, /Barre/],
      ['T u', H, /s’applique/],
      ['a(u)', H, /deux arguments/],
    ];
    for (const [s, ctx, m] of refus) expect(() => lire(s, ctx), s).toThrow(m);
    const sens: [string, Contexte, RegExp][] = [
      ['u+1', H, /nombre et un vecteur/],
      ['u*v', H, /produit scalaire/],
      ['u^2', H, /norme/],
      ['sqrt(x)', R, /signe/],
      ['1/(x-x)', R, /Division par zéro/],
    ];
    for (const [s, ctx, m] of sens) expect(() => comparer(lire(s, ctx), lire(ctx === H ? 'u' : 'x', ctx), ctx), s).toThrow(m);
  });

  it('l’aperçu LaTeX compile et garde le sens de la saisie', () => {
    for (const [a, b, ctx] of [...VRAIES, ...FAUSSES])
      for (const s of [a, b]) {
        const tex = enTex(lire(s, ctx), ctx);
        expect(() => katex.renderToString(tex, { throwOnError: true, strict: 'error' }), `${s} → ${tex}`).not.toThrow();
      }
    expect(enTex(lire('1/2 t', R), R)).toBe('\\frac{1}{2}\\,t');
    expect(enTex(lire('(x+1)^2', R), R)).toBe('\\left(x+1\\right)^{2}');
    expect(enTex(lire('θ B_T', R), R)).toBe('\\theta\\,B_{T}');
    expect(enTex(lire('x-(y-t)', R), R)).toBe('x-\\left(y-t\\right)');
  });
});
