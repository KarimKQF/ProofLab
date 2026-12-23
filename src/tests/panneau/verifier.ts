/**
 * Panneaux géométriques : la figure ne doit jamais mentir sur la preuve qu'elle accompagne.
 *  – la première situation vérifie toutes les hypothèses, et toutes les lignes démontrables y sont vraies ;
 *  – dans toute situation, une règle dont les prémisses sont vraies a une conclusion vraie ;
 *  – une hypothèse nécessaire a une situation qui la viole et fait tomber le but ;
 *  – chaque affirmation fausse proposée au joueur est contredite par une situation ;
 *  – ce que la figure ne peut pas montrer est dit.
 */
import { describe, expect, it } from 'vitest';
import { DEMONSTRATIONS, EXERCISES } from '@/content';
import type { ProofSpec } from '@/content/schema';
import { isGiven, nodeMap } from '@/core/proof-engine/engine';
import { constatsDe, hypothesesFausses, refuter, sansHypotheses } from '@/panneau/moteur';
import { chargerPanneau, PANNEAUX } from '@/panneau/registre';
import type { Panneau } from '@/panneau/types';
import { assertMixedText, assertNoPhysics } from '../content/validate';

export const SPECS = new Map<string, ProofSpec>([
  ...EXERCISES.flatMap((e) => [[e.id, e.proof] as const, ...(e.variant.proof ? [[`${e.id}:variante`, e.variant.proof] as const] : [])]),
  ...DEMONSTRATIONS.map((d) => [`demonstration:${d.theoremId}`, d.proof] as const),
]);

/** Générateur à graine : les essais au hasard sont les mêmes à chaque exécution. */
function alea(graine: number): () => number {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** États visités : les situations, et des variantes tirées au hasard. */
function etats(p: Panneau): { nom: string; etat: unknown }[] {
  const out: { nom: string; etat: unknown }[] = [];
  for (const s of p.situations) {
    out.push({ nom: s.id, etat: s.etat });
    if (p.hasard) {
      const r = alea(7);
      let e = s.etat;
      for (let k = 0; k < 40; k++) {
        e = p.hasard(r, e);
        out.push({ nom: `${s.id}~${k}`, etat: e });
      }
    }
  }
  return out;
}

/** Une figure sur `sur`, à partir de la `part`-ième : les parts tournent en parallèle, une par fichier de test. */
export const verifierFigures = (part: number, sur: number) =>
  describe.each(Object.keys(PANNEAUX).filter((_, i) => i % sur === part))('Figure %s', (fichier) => {
    const charge = () => chargerPanneau(fichier).then((m) => m.default);

    it('textes et preuves couvertes', async () => {
      const p = await charge();
      expect(Object.keys(p.lectures).sort()).toEqual([...PANNEAUX[fichier]!].sort());
      const textes: [string, string][] = [['titre', p.titre], ['portée', p.portee]];
      expect(new Set(p.situations.map((s) => s.id)).size).toBe(p.situations.length);
      for (const s of p.situations) textes.push([`${s.id} nom`, s.nom], [`${s.id} voir`, s.voir]);
      for (const [cle, l] of Object.entries(p.lectures)) {
        const noeuds = nodeMap(SPECS.get(cle)!);
        for (const [id, x] of Object.entries(l)) {
          expect(noeuds.has(id), `${cle} : ligne inconnue ${id}`).toBe(true);
          if (x.voir) textes.push([`${cle} ${id} voir`, x.voir]);
          if (x.horsFigure) textes.push([`${cle} ${id} hors figure`, x.horsFigure]);
          expect(Boolean(x.constat || x.montre || x.horsFigure), `${cle} ${id} : lecture vide`).toBe(true);
        }
        for (const id of noeuds.keys()) expect(l[id], `${cle} : la ligne ${id} n'a pas de lecture`).toBeDefined();
        for (const e of etats(p)) for (const [id, c] of constatsDe(p, cle, e.etat)) if (c.mesure) textes.push([`${cle} ${id} mesure (${e.nom})`, c.mesure]);
      }
      for (const [ou, t] of textes) {
        assertMixedText(t, `${fichier} ${ou}`);
        assertNoPhysics(t, `${fichier} ${ou}`);
        expect(t, `${fichier} ${ou}`).not.toMatch(/NaN|undefined|\bnull\b/);
      }
    });

    it('la première situation vérifie les hypothèses et toutes les lignes démontrables', async () => {
      const p = await charge();
      for (const cle of PANNEAUX[fichier]!) {
        const spec = SPECS.get(cle)!;
        const c = constatsDe(p, cle, p.situations[0]!.etat);
        expect(spec.nodes.filter((n) => isGiven(n) && !n.local && c.get(n.id)?.ok === false).map((n) => n.id), cle).toEqual([]);
        for (const n of spec.nodes) if (!isGiven(n) && !n.distractor && c.has(n.id)) expect(c.get(n.id)!.ok, `${cle} ${n.id}`).toBe(true);
      }
    });

    it('aucune règle ne passe du vrai au faux', async () => {
      const p = await charge();
      const fautes: string[] = [];
      for (const cle of PANNEAUX[fichier]!) {
        const spec = SPECS.get(cle)!;
        for (const e of etats(p)) {
          const c = constatsDe(p, cle, e.etat);
          for (const r of spec.rules) {
            if (c.get(r.to)?.ok !== false) continue;
            if (r.from.every((x) => c.get(x)?.ok === true)) fautes.push(`${cle} [${e.nom}] ${r.from.join('+')} → ${r.to}`);
          }
        }
      }
      expect([...new Set(fautes)]).toEqual([]);
    });

    it('une variante tirée au hasard garde les mêmes hypothèses vraies et fausses', async () => {
      const p = await charge();
      if (!p.hasard) return;
      for (const cle of PANNEAUX[fichier]!) {
        const spec = SPECS.get(cle)!;
        for (const s of p.situations) {
          const attendu = hypothesesFausses(p, cle, spec, constatsDe(p, cle, s.etat));
          for (const e of etats(p).filter((x) => x.nom.startsWith(`${s.id}~`))) expect(hypothesesFausses(p, cle, spec, constatsDe(p, cle, e.etat)), `${cle} ${e.nom}`).toEqual(attendu);
        }
      }
    });

    it('hypothèses nécessaires et affirmations fausses ont leur contre-exemple, ou l’explication de son absence', async () => {
      const p = await charge();
      const manques: string[] = [];
      for (const cle of PANNEAUX[fichier]!) {
        const spec = SPECS.get(cle)!;
        const l = p.lectures[cle]!;
        for (const r of spec.removable ?? []) {
          if (!r.necessary) continue;
          const s = sansHypotheses(p, cle, spec, new Set([r.hypothesis]));
          const tombe = s && constatsDe(p, cle, s.etat).get(spec.goal)?.ok === false;
          if (!tombe && !l[r.hypothesis]?.horsFigure) manques.push(`${cle} : sans ${r.hypothesis}`);
        }
        for (const n of spec.nodes.filter((x) => x.distractor)) {
          if (l[n.id]?.horsFigure) continue;
          if (!refuter(p, cle, spec, [], n.id)) manques.push(`${cle} : ${n.id} jamais contredite`);
        }
        for (const t of spec.traps) {
          if (t.verdict !== 'incorrect' || l[t.conclusion]?.horsFigure || !t.premises?.length) continue;
          if (t.premises.some((x) => !l[x]?.constat) || !l[t.conclusion]?.constat) continue;
          if (!refuter(p, cle, spec, t.premises, t.conclusion)) manques.push(`${cle} : piège ${t.premises.join('+')} → ${t.conclusion} non réfuté`);
        }
      }
      expect(manques).toEqual([]);
    });
  });
