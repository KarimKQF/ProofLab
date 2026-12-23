/** Registre des figures de preuve. Les figures elles-mêmes sont vérifiées dans figures-1 à figures-5. */
import { describe, expect, it } from 'vitest';
import { EXERCISE_BY_ID } from '@/content';
import { isGiven } from '@/core/proof-engine/engine';
import { constatsDe, hypothesesFausses } from '@/panneau/moteur';
import { preuveIllustree } from '@/panneau/preuves';
import { chargerPanneau, cleVoisine, FICHIERS_DESSINES, fichierDuPanneau, PANNEAUX } from '@/panneau/registre';
import { SPECS } from './verifier';

describe('Registre des panneaux', () => {
  it('chaque entrée a sa figure, chaque figure est utilisée', () => {
    expect([...FICHIERS_DESSINES].sort()).toEqual(Object.keys(PANNEAUX).sort());
  });
  it('chaque clé désigne une preuve du jeu, une seule fois', () => {
    const cles = Object.values(PANNEAUX).flat();
    expect(new Set(cles).size).toBe(cles.length);
    for (const c of cles) expect(SPECS.has(c), c).toBe(true);
  });
  it('chaque démonstration du laboratoire a sa figure', () => {
    const illustrees = new Set(Object.values(PANNEAUX).flat());
    const demos = [...SPECS].filter(([cle, spec]) => cle.startsWith('demonstration:') || spec.purpose === 'demonstration').map(([cle]) => cle);
    expect(demos.length).toBeGreaterThan(80);
    expect(demos.filter((c) => !illustrees.has(c))).toEqual([]);
  });
});

describe('Figure du résultat', () => {
  const resultat = (cle: string) => cle.replace('demonstration:', '').split(/[.:]/)[0]!;

  it('toute preuve a une figure à côté d’elle : la sienne, ou celle d’une autre preuve du même résultat', () => {
    for (const cle of SPECS.keys()) {
      const voisine = cleVoisine(cle);
      expect(Boolean(fichierDuPanneau(cle)), cle).toBe(!voisine);
      if (!voisine) continue;
      expect(resultat(voisine), cle).toBe(resultat(cle));
      expect(preuveIllustree(voisine)!.spec, cle).toBe(SPECS.get(voisine));
    }
    // La variante d'un exercice illustré, sinon la difficulté la plus proche ; une variante en dernier.
    expect(cleVoisine('rodrigues.difficile:variante')).toBe('rodrigues.difficile');
    expect(cleVoisine('rodrigues.facile')).toBe('rodrigues.intermediaire');
    expect(cleVoisine('lax-milgram.facile')).toBe('lax-milgram.difficile');
    expect(cleVoisine('projection.facile')).toBe('demonstration:projection');
  });

  it('elle ne donne aucune valeur que l’exercice demande de calculer', async () => {
    const formules = (t: string) => [...t.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]!.replace(/\s/g, ''));
    let secrets = 0;
    for (const [cle, spec] of SPECS) {
      const voisine = cleVoisine(cle);
      if (!voisine) continue;
      const p = (await chargerPanneau(fichierDuPanneau(voisine)!)).default;
      const { titre, spec: autre } = preuveIllustree(voisine)!;
      const fausses = new Set(p.situations.flatMap((s) => hypothesesFausses(p, voisine, autre, constatsDe(p, voisine, s.etat))));
      const dit = new Set([titre, p.titre, p.portee, ...p.situations.flatMap((s) => [s.nom, s.voir]), ...autre.nodes.filter((n) => fausses.has(n.id)).map((n) => n.text)].flatMap(formules));
      const e = EXERCISE_BY_ID.get(cle.split(':')[0]!)!;
      const connues = new Set(formules(cle.endsWith(':variante') ? e.variant.statement : e.statement));
      for (const n of spec.nodes) {
        if (!n.check || isGiven(n)) continue;
        const valeurs = formules(n.text).filter((f) => f.includes('=') && !connues.has(f) && !formules(n.masked ?? '').includes(f));
        secrets += valeurs.length;
        expect(valeurs.filter((f) => dit.has(f)), `${cle} ${n.id}`).toEqual([]);
      }
    }
    expect(secrets).toBeGreaterThan(100);
  });
});
