/**
 * Hasard reproductible et lois usuelles pour les figures de probabilités. Les espérances
 * affichées par les panneaux sont calculées exactement (énumération, formule) ; les
 * trajectoires dessinées ne servent qu'à voir.
 */
export function alea(graine: number): () => number {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tirages de loi normale centrée réduite (Box–Muller). */
export const normale = (r: () => number) => (): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/**
 * Mouvement brownien aux points $kT/2^{niveau}$, construit par milieux (Lévy) : raffiner ne
 * change pas les points déjà placés.
 */
export function brownien(graine: number, niveau: number, T = 1): number[] {
  const g = normale(alea(graine));
  const N = 2 ** niveau;
  const b = new Array<number>(N + 1).fill(0);
  b[N] = Math.sqrt(T) * g();
  for (let pas = N; pas > 1; pas /= 2) for (let i = 0; i < N; i += pas) b[i + pas / 2] = (b[i]! + b[i + pas]!) / 2 + (Math.sqrt((T * pas) / N) / 2) * g();
  return b;
}

export const densite = (x: number, m = 0, v = 1): number => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);

/** Fonction de répartition de la loi normale centrée réduite (erreur < 1,5·10⁻⁷). */
export function repartition(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const q = densite(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - q : q;
}

/** Tous les chemins de n pas ±1 partis de 0 : M₀, …, Mₙ. */
export function chemins(n: number): number[][] {
  return Array.from({ length: 2 ** n }, (_, c) => {
    const m = [0];
    for (let k = 0; k < n; k++) m.push(m[k]! + ((c >> k) & 1 ? 1 : -1));
    return m;
  });
}

/** Garde le résultat d'un calcul par clé : les constats relisent souvent le même état. */
export function memo<A extends (string | number | boolean)[], R>(f: (...a: A) => R): (...a: A) => R {
  const m = new Map<string, R>();
  return (...a) => {
    const k = a.join('|');
    if (!m.has(k)) {
      if (m.size > 400) m.clear();
      m.set(k, f(...a));
    }
    return m.get(k)!;
  };
}

export const pourcent = (x: number, d = 0): string => `${(100 * x).toFixed(d).replace('.', ',')} %`;
