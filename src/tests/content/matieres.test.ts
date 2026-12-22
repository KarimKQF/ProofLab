/**
 * Matières : chaque notion, résultat, planche et scène est rangé dans au moins un cours, les
 * cours cités existent, aucun cours n'est vide, et plusieurs cours par notion sont permis.
 */
import { describe, expect, it } from 'vitest';
import { THEOREM_CATALOG } from '@/content/catalog';
import { ATLAS_PLATES } from '@/content/atlas';
import { SCENES } from '@/content/scenes';
import { DICO, DICO_BY_ID } from '@/content/dictionnaire';
import {
  contenuDuCours,
  COURS,
  COURS_BY_ID,
  COURS_DES_LABOS,
  COURS_DES_NOTIONS,
  COURS_DES_PLANCHES,
  COURS_DES_RESULTATS,
  COURS_IDS,
  coursDeLaFamille,
  coursDeLaNotion,
  coursDeLaPlanche,
  coursDeLaScene,
  coursDuLabo,
  coursDuResultat,
  coursVoisins,
  FAMILLES,
  famillesDe,
  profondeur,
} from '@/content/matieres';

const connus = (liste: readonly string[], ou: string) => {
  expect(liste.length, `${ou} : aucun cours`).toBeGreaterThan(0);
  expect(new Set(liste).size, `${ou} : cours répété`).toBe(liste.length);
  for (const c of liste) expect(COURS_BY_ID.has(c as never), `${ou} : cours inconnu « ${c} »`).toBe(true);
};

describe('Matières', () => {
  it('les cours et les familles sont cohérents', () => {
    expect(COURS.map((c) => c.id).sort()).toEqual([...COURS_IDS].sort());
    const familles = new Set(FAMILLES.map((f) => f.id));
    for (const c of COURS) {
      for (const f of c.familles) expect(familles.has(f), `${c.id} : famille inconnue ${f}`).toBe(true);
      for (const a of c.avant) {
        expect(COURS_BY_ID.has(a), `${c.id} : cours préalable inconnu ${a}`).toBe(true);
        expect(a).not.toBe(c.id);
      }
    }
    for (const f of FAMILLES) expect(coursDeLaFamille(f.id).length, `famille vide : ${f.id}`).toBeGreaterThan(0);
  });

  it('chaque notion du dictionnaire est classée, une seule fois et dans des cours qui existent', () => {
    for (const e of DICO) {
      connus(coursDeLaNotion(e.id), e.id);
      expect(Boolean(e.cours) && e.id in COURS_DES_NOTIONS, `${e.id} : classée à deux endroits`).toBe(false);
    }
    for (const id of Object.keys(COURS_DES_NOTIONS)) expect(DICO_BY_ID.has(id), `notion inconnue : ${id}`).toBe(true);
  });

  it('chaque résultat, planche, laboratoire et scène est classé', () => {
    for (const th of THEOREM_CATALOG) connus(coursDuResultat(th.id), th.id);
    for (const id of Object.keys(COURS_DES_RESULTATS)) expect(THEOREM_CATALOG.some((x) => x.id === id), `résultat inconnu : ${id}`).toBe(true);
    expect(COURS_DES_PLANCHES).toHaveLength(ATLAS_PLATES.length);
    for (const p of ATLAS_PLATES) connus(coursDeLaPlanche(p.n), `planche ${p.n}`);
    for (const id of Object.keys(COURS_DES_LABOS)) connus(coursDuLabo(id), `laboratoire ${id}`);
    for (const s of SCENES) connus(coursDeLaScene(s), `scène ${s.id}`);
  });

  it('aucun cours n’est vide, et les notions vont des bases vers les plus élaborées', () => {
    for (const c of COURS) {
      const contenu = contenuDuCours(c.id);
      expect(contenu.notions.length, `${c.id} : trop peu de notions`).toBeGreaterThanOrEqual(5);
      const niveaux = contenu.notions.map((n) => profondeur(n.id));
      expect(niveaux, c.id).toEqual([...niveaux].sort((a, b) => a - b));
    }
  });

  it('une notion peut appartenir à plusieurs cours et à plusieurs familles', () => {
    const plusieurs = DICO.filter((e) => coursDeLaNotion(e.id).length > 1);
    expect(plusieurs.length).toBeGreaterThan(DICO.length / 3);
    expect(coursDeLaNotion('esperance-conditionnelle')).toEqual(expect.arrayContaining(['probabilites', 'hilbert', 'mesure']));
    expect(famillesDe(coursDeLaNotion('esperance-conditionnelle'))).toEqual(expect.arrayContaining(['analyse', 'algebre', 'probabilites']));
    expect(contenuDuCours('mesure').notions.map((n) => n.id)).toEqual(expect.arrayContaining(['tribu', 'esperance-conditionnelle', 'mesure-lebesgue']));
    expect(coursVoisins('mesure').map((v) => v.cours.id)).toContain('probabilites');
  });
});
