/**
 * Aucune formule écrite en texte brut : « T_pS », « e^A » ou « ≤ C‖u‖_{H¹} » hors de `$…$`
 * s'affichent tels quels à l'écran, tirets bas compris. Le test parcourt tout ce qui se lit.
 */
import { describe, expect, it } from 'vitest';
import { DEMONSTRATION_BY_THEOREM, EXERCISES, THEOREMS } from '@/content';
import { THEOREM_CATALOG } from '@/content/catalog';
import { COURS, FAMILLES } from '@/content/matieres';
import { DICO } from '@/content/dictionnaire';
import { SCENES } from '@/content/scenes';
import { PASSAGES } from '@/content/lecture';
import { ENTRAINEMENTS, tirage } from '@/content/entrainement';
import { ECRITURE } from '@/content/ecriture';
import { FORME_FICHES } from '@/content/formes';
import { GUIDES_LABOS } from '@/content/guides-labos';
import { GUIDES_OPERATEURS } from '@/content/guides-operateurs';
import { OBJECTIFS } from '@/content/objectifs';
import { OPERATOR_LESSONS } from '@/content/operateurs';

/** Champs qui ne passent pas par le texte : identifiants, réponses attendues, formes reconnues, formules déjà en LaTeX. */
const TECHNIQUES = new Set(['id', 'by', 'from', 'to', 'concept', 'answer', 'expected', 'expr', 'reponse', 'valeur', 'vars', 'placeholder', 'verification', 'symbols', 'forms', 'gauche', 'formule', 'noms']);
const HORS_MATH = /[A-Za-zΑ-ω‖|)\]]+[_^][A-Za-zΑ-ω0-9({+\-∞]+/g;

export function formulesEnTexteBrut(texte: string): string[] {
  const reste = texte.replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$]*\$/g, ' ').replace(/`[^`]*`/g, ' ');
  return reste.match(HORS_MATH) ?? [];
}

function parcourir(valeur: unknown, ou: string, trouvees: string[]) {
  if (typeof valeur === 'string') {
    if (/^[a-z0-9:_./-]+$/i.test(valeur)) return;
    for (const f of formulesEnTexteBrut(valeur)) trouvees.push(`${ou} : « ${f} »`);
  } else if (Array.isArray(valeur)) valeur.forEach((x) => parcourir(x, ou, trouvees));
  else if (valeur && typeof valeur === 'object') for (const [k, x] of Object.entries(valeur)) if (!TECHNIQUES.has(k)) parcourir(x, `${ou}.${k}`, trouvees);
}

describe('Formules en texte brut', () => {
  it('le détecteur voit ce qui déborde, et rien d’autre', () => {
    expect(formulesEnTexteBrut('Le plan T_pS et la matrice e^A')).toEqual(['T_pS', 'e^A']);
    expect(formulesEnTexteBrut('Le plan $T_pS$, la norme $\\|u\\|_{H^1}$ et $$e^{A}e^{B}$$')).toEqual([]);
    expect(formulesEnTexteBrut('On majore par ‖u‖_{H¹}')).toHaveLength(1);
  });

  const sources: [string, () => [string, unknown][]][] = [
    ['exercices', () => EXERCISES.map((e) => [e.id, e])],
    ['démonstrations du laboratoire', () => [...DEMONSTRATION_BY_THEOREM].map(([id, d]) => [id, d])],
    ['fiches de résultat', () => [...THEOREMS, ...THEOREM_CATALOG].map((e) => [e.id, e])],
    ['dictionnaire', () => DICO.map((d) => [d.id, d])],
    ['scènes', () => SCENES.map((s) => [s.id, s])],
    ['matières et cours', () => [...FAMILLES, ...COURS].map((s) => [s.id, s])],
    ['lecture de l’article', () => PASSAGES.map((p) => [p.id, p])],
    ['calculs, trois tirages chacun', () => ENTRAINEMENTS.flatMap((e) => [1, 2, 3].map((n): [string, unknown] => [`${e.theoremId} n° ${n}`, [e, tirage(e, n)]]))],
    ['formules à écrire', () => Object.entries(ECRITURE)],
    ['planches d’opérateurs', () => OPERATOR_LESSONS.map((l) => [l.id, l])],
    ['gestes des laboratoires', () => [...Object.entries(GUIDES_LABOS), ...Object.entries(GUIDES_OPERATEURS)]],
    ['formes et objectifs', () => [...FORME_FICHES, ...OBJECTIFS].map((x) => [x.id, x])],
  ];
  it.each(sources)('%s', (_nom, liste) => {
    const trouvees: string[] = [];
    const objets = liste();
    expect(objets.length).toBeGreaterThan(5);
    for (const [id, o] of objets) parcourir(o, id, trouvees);
    expect(trouvees).toEqual([]);
  });
});
