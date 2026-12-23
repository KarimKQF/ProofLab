/**
 * Niveau « Écrire les formules » : chaque ligne effacée appartient à la preuve modèle, sa
 * réponse de référence est acceptée, et chaque réponse fausse classique est refusée avec
 * son explication.
 */
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ECRITURE } from '@/content/ecriture';
import { DEMOS } from '@/labs/demonstration/DemonstrationLab';
import { evaluateCheck, referenceAnswer, type ClosedCheck } from '@/core/math/closed-checks';
import { referenceDerivation } from '@/core/proof-engine/reference';
import { analyzeGraph, isGiven } from '@/core/proof-engine/engine';
import { fadingSeed, lignesAEcrire, specAEcrire } from '@/components/proof/blocks/model';
import { theoremLabel } from '@/content/catalog';
import { assertMixedText, assertNoPhysics } from './validate';

const PAR_CLE = new Map(DEMOS.map((d) => [d.key, d]));

describe('Écrire les formules', () => {
  it('chaque clé est une démonstration jouable, et la plupart des démonstrations ont une formule à écrire', () => {
    for (const cle of Object.keys(ECRITURE)) expect(PAR_CLE.has(cle), cle).toBe(true);
    expect(Object.keys(ECRITURE).length).toBeGreaterThanOrEqual(55);
  });

  it.each(Object.entries(ECRITURE))('%s', (cle, lignes) => {
    const { spec } = PAR_CLE.get(cle)!;
    const modele = new Set(referenceDerivation(spec)!.map((r) => r.to));
    expect(new Set(lignes.map((l) => l.node)).size).toBe(lignes.length);
    for (const l of lignes) {
      const ou = `${cle}#${l.node}`;
      const n = spec.nodes.find((x) => x.id === l.node);
      expect(n, ou).toBeDefined();
      expect(isGiven(n!), `${ou} : une donnée ne se démontre pas`).toBe(false);
      expect(l.node, `${ou} : le but reste affiché en haut de la page`).not.toBe(spec.goal);
      expect(modele.has(l.node), `${ou} : absent de la preuve modèle`).toBe(true);
      expect(l.masque, `${ou} : rien n'est effacé`).not.toBe(n!.text);
      const check = l.check as ClosedCheck;
      for (const texte of [l.masque, check.prompt]) {
        assertMixedText(texte, ou);
        assertNoPhysics(texte, ou);
      }
      expect(evaluateCheck(check, referenceAnswer(check)!).status, ou).toBe('valide');
      if (check.kind !== 'formule') continue;
      expect(() => katex.renderToString(check.gauche!, { throwOnError: true }), ou).not.toThrow();
      for (const tex of Object.values(check.noms ?? {})) expect(() => katex.renderToString(tex, { throwOnError: true }), `${ou} ${tex}`).not.toThrow();
      for (const p of check.pieges ?? []) {
        assertMixedText(p.message, `${ou} piège ${p.valeur}`);
        assertNoPhysics(p.message, ou);
        const r = evaluateCheck(check, { kind: 'formule', value: p.valeur });
        // Une réponse égale à la bonne ne peut pas être un piège.
        expect(r, `${ou} : ${p.valeur}`).toEqual({ status: p.juste ? 'autre-forme' : 'incorrect', message: p.message });
      }
      for (const e of check.evite ?? []) assertMixedText(e.message, ou);
    }
  });

  it('une fois toutes les formules écrites, la preuve modèle est établie ; avant, elle ne l’est pas', () => {
    for (const [cle, lignes] of Object.entries(ECRITURE)) {
      const spec = specAEcrire(PAR_CLE.get(cle)!.spec, lignes);
      const seed = fadingSeed(spec, 'ecrire')!;
      const aEcrire = lignesAEcrire(spec);
      expect(aEcrire).toEqual(expect.arrayContaining(lignes.map((l) => l.node)));
      const etat = (passes: string[]) => analyzeGraph(spec, seed.graph, { allowedTheorems: null, passedChecks: new Set(passes) }, theoremLabel).goalReached;
      expect(etat(seed.passedChecks), `${cle} : établie sans rien écrire`).toBe(false);
      expect(etat(aEcrire), `${cle} : non établie une fois tout écrit`).toBe(true);
    }
  });

  it('recopier l’énoncé ne suffit pas quand un calcul est demandé', () => {
    const check = ECRITURE['lax-milgram.difficile:variante']![0]!.check as ClosedCheck;
    expect(evaluateCheck(check, { kind: 'formule', value: '|w-rho B(w)|^2' }).status).toBe('autre-forme');
    expect(evaluateCheck(check, { kind: 'formule', value: '|w|² + ρ²|B(w)|² − 2ρ⟨w,B(w)⟩' }).status).toBe('valide');
  });
});
