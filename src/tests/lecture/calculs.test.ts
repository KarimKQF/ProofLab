/** Les nombres affichés par les figures de la lecture guidée, vérifiés contre des valeurs connues. */
import { describe, expect, it } from 'vitest';
import {
  aireEllipsoide,
  betaDeLaPente,
  betaDuModele,
  budget,
  budgetMinimal,
  courbureDuBord,
  courbureTotaleEllipsoide,
  coupure,
  erreurDeCoupure,
  jang,
  jangAvecHorizon,
  jangSansHorizon,
  meridien,
  modeDecale,
  penteOptimale,
  premiereValeurPropre,
  profilDuDisque,
  rayonDuDisque,
  sinusK,
} from '@/lecture/calculs';

describe('Remplir un cercle de longueur 2π', () => {
  it.each([-3, -1, -0.2, 0, 0.3, 0.8])('courbure %s : Gauss–Bonnet, et le bord a la bonne longueur', (k) => {
    const a = rayonDuDisque(k);
    expect(sinusK(k, a)).toBeCloseTo(1, 10);
    // ∫K + ∫H = 2π, avec aire = 2π∫S.
    let aire = 0;
    for (let i = 0; i < 2000; i++) aire += (2 * Math.PI * sinusK(k, (a * (i + 0.5)) / 2000) * a) / 2000;
    expect(k * aire + 2 * Math.PI * courbureDuBord(k)).toBeCloseTo(2 * Math.PI, 4);
  });
  it('le profil dessiné respecte la longueur de chaque cercle, plissé ou non', () => {
    for (const k of [0.7, 0, -1, -3]) {
      const p = profilDuDisque(k);
      for (const c of p.filter((_, i) => i % 15 === 0)) {
        let l = 0;
        for (let i = 0; i < 400; i++) l += (Math.hypot(c.f, 5 * c.a * Math.sin((2 * Math.PI * (i + 0.5)) / 400)) * 2 * Math.PI) / 400;
        expect(Math.abs(l - 2 * Math.PI * sinusK(k, c.s)), `κ = ${k}, s = ${c.s}`).toBeLessThan(0.02);
      }
      expect(p[p.length - 1]!.z).toBeCloseTo(0, 10);
    }
  });
});

describe('Ellipsoïdes', () => {
  it('la sphère : aire 4π, courbure totale 8π, première valeur propre 1', () => {
    expect(aireEllipsoide(1)).toBeCloseTo(4 * Math.PI, 3);
    expect(courbureTotaleEllipsoide(1)).toBeCloseTo(8 * Math.PI, 3);
    expect(meridien(1).longueur).toBeCloseTo(Math.PI, 8);
    expect(premiereValeurPropre(1)).toBeCloseTo(1, 4);
  });
  it('un ellipsoïde allongé : entre la minoration par l’aire et la majoration par le rayon hypersphérique', () => {
    for (const c of [1.3, 1.8, 2.4, 3]) {
      const l = premiereValeurPropre(c);
      expect(l, `c = ${c}`).toBeLessThan(1);
      // Inégalité de Bär sur les sphères : λ² ≥ 4π / aire.
      expect(l * l, `c = ${c}`).toBeGreaterThan((4 * Math.PI) / aireEllipsoide(c));
    }
  });
  it('la courbure totale dépasse la borne de Minkowski √(16π·aire)', () => {
    for (const c of [0.5, 0.8, 1.6, 2.4]) expect(courbureTotaleEllipsoide(c)).toBeGreaterThan(Math.sqrt(16 * Math.PI * aireEllipsoide(c)));
  });
});

describe('Le budget de courbure', () => {
  it('sans courbure et sans champ : égalité β = 2', () => {
    expect(budget(0, 0, 0.5)).toBe(0);
    expect(betaDuModele(0, 0)).toBe(2);
  });
  it('dès que 𝓔 ≥ 0, β ≤ 2 = 2λ : le théorème ; sans 𝓔 ≥ 0, β peut dépasser 2', () => {
    let vus = 0;
    for (let k = -2; k <= 0.5; k += 0.05) for (let a = 0; a <= 2.5; a += 0.05) if (budgetMinimal(k, a) >= 0) { vus++; expect(betaDuModele(k, a)).toBeLessThanOrEqual(2 + 1e-9); }
    expect(vus).toBeGreaterThan(200);
    expect(budgetMinimal(-1, 0)).toBeLessThan(0);
    expect(betaDuModele(-1, 0)).toBeGreaterThan(2);
  });
});

describe('Le problème décalé', () => {
  it('bilan de Green : moitié rendue = moitié imposée − 2ε‖Ψ‖²', () => {
    for (const k of [0, 1, 2]) for (const e of [0.05, 0.3, 1]) {
      const m = modeDecale(k, e);
      expect(m.rendue).toBeCloseTo(1 - m.perdue, 12);
      // ‖Ψ‖² = |Ψ(0)|² / 2μ.
      expect(m.perdue).toBeCloseTo((2 * e * m.bord) / (2 * m.mu), 12);
      expect(m.bord).toBeCloseTo(1 + m.rendue, 12);
    }
  });
  it('sans décalage, seul le mode constant sort de L²', () => {
    expect(modeDecale(0, 0).integrable).toBe(false);
    expect(modeDecale(1, 0)).toMatchObject({ integrable: true, rendue: 1, perdue: 0 });
  });
  it('coupures : l’erreur calculée est la bonne, et tend vers 0', () => {
    for (const [r, mu] of [[2, 0], [3, 0.1], [5, 0.4]] as const) {
      let e = 0;
      const N = 4000;
      for (let i = 0; i < N; i++) { const t = r + (r * (i + 0.5)) / N; e += (Math.exp(-2 * mu * t) / (r * r)) * (r / N); }
      expect(erreurDeCoupure(r, mu)).toBeCloseTo(e, 6);
    }
    expect(coupure(3, 2)).toBe(1);
    expect(coupure(3, 4.5)).toBeCloseTo(0.5);
    expect(coupure(3, 7)).toBe(0);
    expect(erreurDeCoupure(50, 0)).toBeLessThan(0.021);
  });
});

describe('L’équation de Jang', () => {
  const residu = (p: ReturnType<typeof jangAvecHorizon>, k: (r: number) => readonly [number, number]) => {
    let pire = 0;
    for (let i = 20; i < p.r.length - 20; i += 37) {
      const d = (p.v[i - 1]! - p.v[i + 1]!) / (p.r[i - 1]! - p.r[i + 1]!);
      pire = Math.max(pire, Math.abs(d - jang(p.r[i]!, p.v[i]!, ...k(p.r[i]!))));
    }
    return pire;
  };
  it.each([0, 0.3, 0.6, 0.9])('sans horizon, c = %s : solution sur toute la boule, et la borne du théorème', (c) => {
    const p = jangSansHorizon(c);
    expect(p.horizon).toBeNull();
    expect(p.r[p.r.length - 1]).toBe(0);
    expect(p.u[0]).toBe(0);
    expect(residu(p, () => [-c, -c])).toBeLessThan(1e-3);
    const beta = betaDeLaPente(p.H, p.P, p.pente);
    expect(beta).toBeGreaterThanOrEqual(Math.sqrt(p.H ** 2 - p.P ** 2) - 1e-9);
    expect(beta).toBeLessThanOrEqual(2 + 1e-9);
  });
  it.each([0.15, 0.4, 0.7])('horizon au rayon %s : le graphe s’y envole, comme un logarithme', (h) => {
    const p = jangAvecHorizon(h);
    expect(residu(p, (r) => { const b = Math.sqrt(h / r); return [b / (2 * r), -b / r]; })).toBeLessThan(1e-3);
    // u ≈ −h ln(r − h) : la pente vaut environ −h/(r − h), d'autant mieux qu'on est près de l'horizon.
    const rapport = (x: number) => {
      const i = p.r.findIndex((r) => r <= h * (1 + x));
      return (-p.v[i]! / Math.sqrt(1 - p.v[i]! ** 2)) * (p.r[i]! / h - 1);
    };
    expect(Math.abs(rapport(0.1) - 1)).toBeLessThan(0.1);
    expect(Math.abs(rapport(0.03) - 1)).toBeLessThan(0.03);
    const beta = betaDeLaPente(p.H, p.P, p.pente);
    expect(beta).toBeGreaterThanOrEqual(Math.sqrt(p.H ** 2 - p.P ** 2) - 1e-9);
    expect(beta).toBeLessThanOrEqual(2 + 1e-9);
  });
  it('la pente optimale donne exactement |𝓗|', () => {
    expect(betaDeLaPente(1.25, 0.75, penteOptimale(1.25, 0.75))).toBeCloseTo(1, 12);
    for (let s = -4; s <= 4; s += 0.1) expect(betaDeLaPente(2, 1.2, s)).toBeGreaterThanOrEqual(Math.sqrt(4 - 1.44) - 1e-12);
  });
});
