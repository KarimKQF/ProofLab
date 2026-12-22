/** Rendu du texte mixte : typographie française et signes qui restent près de leur formule. */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MathText, renderTex, typographie } from '@/components/Math';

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

  it('ne touche pas aux formules en bloc', () => {
    expect(renderTex('a=b+c', true)).not.toContain('colle');
  });
});
