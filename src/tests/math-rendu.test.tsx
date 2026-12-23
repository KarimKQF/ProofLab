/** Rendu du texte mixte : typographie française et signes qui restent près de leur formule. */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { EXERCISES, THEOREMS } from '@/content';
import { bouts, etiquetteHtml, intervalles, MathText, morceaux, renderTex, typographie } from '@/components/Math';
import { avecIndices, Texte, TexteCerne } from '@/components/etiquettes';

describe('Typographie au rendu', () => {
  it('courbe les apostrophes et colle la ponctuation double au mot qui précède', () => {
    expect(typographie("l'espace d'arrivée")).toBe('l’espace d’arrivée');
    expect(typographie("une base de l'")).toBe('une base de l’');
    expect(typographie('Pourquoi ? Parce que : « oui » ; à 5 % près !')).toBe('Pourquoi\u00a0? Parce que\u00a0: «\u00a0oui\u00a0»\u00a0; à 5\u00a0% près\u00a0!');
  });
  it('laisse intacts les primes et le code', () => {
    expect(typographie("f'(x) et `l'id : x`")).toBe("f'(x) et `l'id : x`");
  });
});

describe('Signes collés aux formules', () => {
  const html = (text: string) => render(<MathText text={text} />).container.innerHTML;

  it('garde la parenthèse, le guillemet et l’élision sur la ligne de la formule', () => {
    expect(html('Une fonction ($f$ lisse)')).toContain('<span class="colle">(</span>');
    expect(html("l'image de l'$x$")).toContain('<span class="colle">l’</span><span class="katex">');
    expect(html('on écrit « $x$ »')).toContain('<span class="colle">«&nbsp;</span>');
    expect(html('le nombre $x$')).not.toContain('<span class="colle">le');
  });

  it('rend insécable le dernier bloc d’une formule en ligne, et lui seul', () => {
    const formule = renderTex('a=b+c', false);
    expect(formule.match(/class="colle"/g)).toHaveLength(1);
    expect(formule.match(/class="base"/g)!.length).toBeGreaterThan(1);
    expect(formule.lastIndexOf('class="colle"')).toBeLessThan(formule.lastIndexOf('class="base"'));
    const d = document.createElement('div');
    d.innerHTML = formule;
    expect(d.innerHTML).toBe(formule);
    expect(d.querySelector('.katex-html > .colle > .base')).not.toBeNull();
  });

  it('une relation courte et une parenthèse courte ne se coupent pas ; une longue formule, si', () => {
    const groupes = (tex: string) => {
      const d = document.createElement('div');
      d.innerHTML = renderTex(tex, false);
      return [...d.querySelectorAll('.colle')].map((e) => e.textContent!.replace(/[\u200b\s]/g, ''));
    };
    expect(groupes('K\\subset V')).toEqual(['K⊂V']);
    expect(groupes('u\\in L^2(0,T)')).toEqual(['u∈L2(0,T)']);
    expect(groupes('T_\\rho(u)=P_K(u-\\rho(Bu-g))')).toEqual(['PK(u−ρ(Bu−g))']);
    expect(groupes('u\\in L^2(0,T;H^1_0(\\Omega))=X')).toEqual(['X']);
  });
});

describe('Formules centrées', () => {
  it('se découpent aux grands blancs, puis devant les mots, jamais dans un groupe', () => {
    expect(morceaux('a=b,\\qquad c\\le d\\quad\\forall x')).toEqual([{ parties: ['a=b,'], blanc: 0 }, { parties: ['c\\le d'], blanc: 2 }, { parties: ['\\forall x'], blanc: 1 }]);
    expect(morceaux('u_n\\to u\\ \\text{dans } V,\\qquad a\\le b')).toEqual([{ parties: ['u_n\\to u', '\\text{dans } V,'], blanc: 0 }, { parties: ['a\\le b'], blanc: 2 }]);
    expect(morceaux('A\\quad\\text{donc}\\quad B').map((m) => m.parties)).toEqual([['A'], ['\\text{donc}\\quad B']]);
    for (const x of ['\\begin{pmatrix}0&\\quad1\\end{pmatrix}', '\\left(a\\quad b\\right)', '\\{a,\\ b\\}', 'a=b']) expect(morceaux(x)).toEqual([{ parties: [x], blanc: 0 }]);
  });

  it('toutes celles du contenu se rendent sans erreur, et aucun signe ne se perd', () => {
    const vues = new Set<string>();
    const parcourir = (v: unknown) => {
      if (typeof v === 'string') for (const m of v.matchAll(/\$\$([\s\S]+?)\$\$/g)) vues.add(m[1]!);
      else if (v && typeof v === 'object') Object.values(v).forEach(parcourir);
    };
    parcourir([THEOREMS, EXERCISES]);
    expect(vues.size).toBeGreaterThan(40);
    const nu = (t: string) => t.replace(/\\q?quad|\\ |\s/g, '');
    for (const tex of vues) {
      expect(renderTex(tex, true), tex).not.toContain('katex-error');
      expect(nu(morceaux(tex).flatMap((m) => m.parties).join(''))).toBe(nu(tex));
    }
  });
});

describe('Indices tapés hors d’une formule', () => {
  const html = (text: string) => render(<MathText text={text} />).container.innerHTML.replace(/<i class="lettre">(.)<\/i>/gu, '$1');

  it('« T_gG » et « e^{iθ} » s’affichent en indice et en exposant, y compris l’un dans l’autre', () => {
    expect(html('vers T_gG, par e^{iθ}')).toContain('vers T<sub>g</sub>G, par e<sup>iθ</sup>');
    expect(html('le flot g_{s+t} et ι_{X_H}ω')).toContain('g<sub>s+t</sub> et ι<sub>X<sub>H</sub></sub>ω');
  });

  it('le code et les formules restent tels quels', () => {
    expect(html('tape `x^2`')).toContain('<code>x^2</code>');
    expect(html('$x^2$')).not.toContain('<sup>');
    expect(html('a < b et un _tiret_')).toContain('a &lt; b et un _tiret_');
  });
});

describe('Lettres isolées tapées hors d’une formule', () => {
  const lettres = (text: string) => [...render(<MathText text={text} />).container.querySelectorAll('.lettre')].map((e) => e.textContent).join('');

  it('prennent le dessin des formules', () => {
    expect(lettres('Si X et Y sont tangents à S')).toBe('XYS');
    expect(lettres('p(q) = I, puis ω(X, Y) = 0')).toBe('pqIωXY');
    expect(lettres('D² = ∇*∇ + R/4')).toBe('DR');
    expect(lettres('u(x) = 1 − 3x/2, au bout de 2π')).toBe('uxxπ');
    expect(lettres('la compacité de D.')).toBe('D');
  });

  it('les mots, les sigles, les renvois et les noms propres restent droits', () => {
    for (const t of ['Il y a trois cas', 'A priori, à l’infini', 'Y a-t-il un cas ?', "l'espace d'arrivée et n'importe quoi", 'positive p.p. et s.c.i.', 'polycopié, p. PDF 12', 'H. Brezis et J.-P. Aubin', 'en 3D, au 19e siècle', '(b) Montrer que', 'monde V', 'exercice n° 3', 'code `f(x)`'])
      expect(lettres(t), t).toBe('');
  });

  it('restent lisibles dans le nom d’un réglage', () => {
    const { getByRole } = render(<label><MathText text="Temps t" /><input type="range" /></label>);
    expect(getByRole('slider', { name: 'Temps t' })).toBeTruthy();
  });
});

describe('Lettres des figures', () => {
  const marque = (t: string, figure = true) => bouts(t, figure).map((b) => (b.classe ? `[${b.s}]` : b.s)).join('');
  it('« a » et « y » sont des lettres à côté d’un signe, des mots entre deux mots', () => {
    expect(marque('y = 0, puis z = a + b', false)).toBe('[y] = 0, puis [z] = [a] + [b]');
    expect(marque('x(1−x)y(1−y)', false)).toBe('[x](1−[x])[y](1−[y])');
    for (const phrase of ['il y a un cas', 'la limite a-t-elle un sens', 'on a (parfois) deux choix', '(a) puis (b)']) expect(marque(phrase, false)).toBe(phrase);
  });
  it('les produits de lettres aussi, jamais les mots, les fonctions ni les groupes', () => {
    expect(marque('exp(tX) · p')).toBe('exp([t][X]) · [p]');
    expect(marque('λu − v')).toBe('[λ][u] − [v]');
    expect(marque('ab+ba=0')).toBe('[a][b]+[b][a]=0');
    expect(marque('tr(AB) = tr(BA)', false)).toBe('tr([A][B]) = tr([B][A])');
    expect(marque('dz − y dx', false)).toBe('[d][z] − [y] [d][x]');
    expect(marque('rayon 2R, vue 3D, A = 4B', false)).toBe('rayon 2[R], vue 3D, [A] = 4[B]');
    expect(marque('Au = f, puis û² = uuᵀ − I', false)).toBe('[A][u] = [f], puis û² = [u][u]ᵀ − [I]');
    for (const nom of ['SU(2)', 'SO(3)', 'so(3) + su(2)', 'ln 2', 'pôle sud', 'du bord', 'Au bord, on a la trace', 'la variation (TV)', 'un ou deux']) for (const figure of [true, false]) expect(marque(nom, figure)).toBe(nom);
  });
  it('les capitales grecques restent droites, en 2D comme en 3D', () => {
    expect(bouts('Ω', true)).toEqual([{ s: 'Ω', classe: 'lettre-droite' }]);
    expect(etiquetteHtml('x_n ∈ Ω')).toBe('<i class="lettre">x</i><sub><i class="lettre">n</i></sub> ∈ <i class="lettre-droite">Ω</i>');
    expect(etiquetteHtml('a<b')).not.toContain('<b');
  });
  it('dans un texte SVG, l’indice descend, puis la ligne revient à sa hauteur', () => {
    const { container } = render(<svg><Texte>{'X_H + y'}</Texte><text>{avecIndices('Γ^{r}')}</text></svg>);
    const [premier, second] = container.querySelectorAll('text');
    expect(premier!.textContent).toBe('XH + y');
    expect([...premier!.querySelectorAll('[dy]')].map((e) => Math.sign(parseFloat(e.getAttribute('dy')!)))).toEqual([1, -1]);
    expect(premier!.querySelectorAll('.lettre')).toHaveLength(3);
    expect(second!.querySelector('.lettre-droite')!.textContent).toBe('Γ');
  });
  it('« ℝ », « 𝒟 », « 𝔤 » et « ℓ » prennent le dessin des formules', () => {
    expect(bouts('de ℤ/nℤ dans ℝ', true)).toEqual([{ s: 'de ' }, { s: 'Z', classe: 'lettre-double' }, { s: '/' }, { s: 'n', classe: 'lettre' }, { s: 'Z', classe: 'lettre-double' }, { s: ' dans ' }, { s: 'R', classe: 'lettre-double' }]);
    expect(etiquetteHtml('⟨𝒟ψ, ψ⟩')).toBe('⟨<i class="lettre-ronde">D</i><i class="lettre">ψ</i>, <i class="lettre">ψ</i>⟩');
    expect(etiquetteHtml('𝔤, ℓ(x)')).toBe('<i class="lettre-gothique">g</i>, <i class="lettre-droite">ℓ</i>(<i class="lettre">x</i>)');
    expect(etiquetteHtml('ℝⁿ')).toBe('<i class="lettre-double">R</i><sup><i class="lettre">n</i></sup>');
  });
  it('un petit caractère Unicode devient un vrai indice ; « ² » et la transposée restent', () => {
    const n = '<i class="lettre">n</i>';
    expect(etiquetteHtml('uₙ₊₁')).toBe(`<i class="lettre">u</i><sub>${n}+1</sub>`);
    expect(etiquetteHtml('∑ₖ eᵗᴬ')).toBe('∑<sub><i class="lettre">k</i></sub> <i class="lettre">e</i><sup><i class="lettre">t</i><i class="lettre">A</i></sup>');
    expect(etiquetteHtml('x₀')).toBe('<i class="lettre">x</i><sub>0</sub>');
    expect(etiquetteHtml('x², uuᵀ')).not.toMatch(/<su[bp]>/);
    expect(etiquetteHtml('Tuₙ, trₖ')).toBe(`<i class="lettre">T</i><i class="lettre">u</i><sub>${n}</sub>, tr<sub><i class="lettre">k</i></sub>`);
    const { container } = render(<svg><text>{avecIndices('Buₙ = g, e^{−ntₖ}')}</text></svg>);
    expect([...container.querySelectorAll('[dy]')].map((e) => Math.sign(parseFloat(e.getAttribute('dy')!)))).toEqual([1, -1, -1]);
    expect(container.textContent).toBe('Bun = g, e−ntₖ');
  });
  it('le liseré est dessiné une seule fois, sous le texte entier', () => {
    const { container } = render(<svg><TexteCerne text="avant : σ = 1" cerne={5} x={3} y={4} /></svg>);
    const [liseré, texte] = [...container.querySelector('svg')!.children];
    expect(liseré!.tagName).toBe('use');
    expect(liseré!.getAttribute('href')).toBe(`#${texte!.id}`);
    expect(texte!.getAttribute('stroke')).toBeNull();
    expect(container.textContent).toBe('avant : σ = 1');
  });
});

describe('Intervalles à la française', () => {
  it('chaque crochet reçoit son rôle ; l’espace mis à la main pour compenser s’en va', () => {
    expect(intervalles('x\\in\\,]0,1[')).toBe('x\\in\\mathopen{]}0,1\\mathclose{[}');
    expect(intervalles('L^2(]0,1[)\\subset L^1(]0,T[\\times\\Omega)')).toBe('L^2(\\mathopen{]}0,1\\mathclose{[})\\subset L^1(\\mathopen{]}0,T\\mathclose{[}\\times\\Omega)');
    expect(intervalles('[0,+\\infty[^2')).toBe('[0,+\\infty\\mathclose{[}^2');
    expect(intervalles(']0,a[\\,=\\,]0,2[')).toBe('\\mathopen{]}0,a\\mathclose{[}=\\mathopen{]}0,2\\mathclose{[}');
    expect(intervalles(']-\\infty,1]')).toBe('\\mathopen{]}-\\infty,1\\mathclose{]}');
  });
  it('les crochets de Lie, les intervalles fermés, les racines et les tailles imposées ne changent pas', () => {
    for (const x of ['[X,[Y,Z]]+[Y,[Z,X]]=0', '[0,T]\\times[0,1]', '\\sqrt[3]{x}', '\\left]0,T\\right[', 'a\\\\[4pt]b\\\\[4pt]c', 'x_n\\xrightarrow[n\\to\\infty]{}x', '\\big[a,b\\big]', '[u]_{H^s}^2', 'X[f]=0']) expect(intervalles(x), x).toBe(x);
  });
});
