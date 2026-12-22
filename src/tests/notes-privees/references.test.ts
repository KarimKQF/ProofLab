/**
 * Contrôle des notes privées présentes sur cet appareil (`src/prive/`, ignoré par git) :
 * renvois existants, formules lisibles, statut renseigné. Sans note, rien à contrôler.
 */
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { CATALOG_BY_ID } from '@/content/catalog';
import { DICO } from '@/content/dictionnaire';
import { aDesNotes, chargerNotes, type NotePrivee } from '@/content/notes-privees';

const formules = (texte: string) => [...texte.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g)].map((m) => m[1] ?? m[2]!);
const textes = (n: NotePrivee): string[] => [
  n.titre,
  n.sousTitre,
  n.avertissement,
  n.idee,
  ...n.verifications,
  ...n.enonces.flatMap((e) => [e.titre, e.enonce, e.note ?? '', ...e.preuve.flatMap((p) => [p.question, p.texte])]),
];

describe.skipIf(!aDesNotes)('Notes privées de cet appareil', () => {
  it('renvoient à des résultats, des notions et des énoncés qui existent', async () => {
    const notions = new Set(DICO.map((d) => d.id));
    for (const n of await chargerNotes()) {
      const enonces = new Set(n.enonces.map((e) => e.id));
      expect(enonces.size, `${n.id} : identifiants d'énoncés distincts`).toBe(n.enonces.length);
      for (const e of n.enonces)
        for (const a of e.appuis) {
          if (a.kind === 'resultat') expect(CATALOG_BY_ID.has(a.id), `${e.id} → résultat ${a.id}`).toBe(true);
          if (a.kind === 'notion') expect(notions.has(a.id), `${e.id} → notion ${a.id}`).toBe(true);
          if (a.kind === 'enonce') expect(enonces.has(a.id), `${e.id} → énoncé ${a.id}`).toBe(true);
        }
    }
  });

  it('affichent un statut, un avertissement et des formules correctes', async () => {
    for (const n of await chargerNotes()) {
      expect(n.statut.trim()).not.toBe('');
      expect(n.avertissement.trim()).not.toBe('');
      for (const x of textes(n)) for (const f of formules(x)) expect(() => katex.renderToString(f, { throwOnError: true, strict: 'ignore' }), f).not.toThrow();
    }
  });
});
