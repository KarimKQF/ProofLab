/**
 * Calculs des figures de la lecture guidée. Fonctions pures, testées : chaque nombre affiché
 * vient d'ici, soit d'une formule exacte, soit d'une résolution numérique contrôlée.
 */

// ───────────── Remplir un cercle (version en dimension 2) ─────────────

/** Courbure du bord d'un disque de courbure constante κ ≤ 1, dont le bord a pour longueur 2π. */
export const courbureDuBord = (k: number): number => Math.sqrt(Math.max(0, 1 - k));

/** sin, x ou sinh selon le signe de la courbure : rayon du cercle géodésique de rayon s. */
export function sinusK(k: number, s: number): number {
  if (Math.abs(k) < 1e-9) return s;
  const w = Math.sqrt(Math.abs(k));
  return (k > 0 ? Math.sin(w * s) : Math.sinh(w * s)) / w;
}

/** Rayon géodésique du disque dont le bord a pour longueur 2π. */
export function rayonDuDisque(k: number): number {
  if (Math.abs(k) < 1e-9) return 1;
  const w = Math.sqrt(Math.abs(k));
  return (k > 0 ? Math.asin(Math.min(1, w)) : Math.asinh(w)) / w;
}

export interface Couronne {
  /** Distance au centre, rayon moyen du cercle dessiné, hauteur, amplitude des plis. */
  s: number;
  f: number;
  z: number;
  a: number;
}

/** Longueur du cercle plissé (f cos θ, f sin θ, a cos nθ). */
function longueurPlissee(f: number, a: number, plis: number): number {
  let l = 0;
  const N = 48;
  for (let i = 0; i < N; i++) {
    const x = Math.sin((2 * Math.PI * (i + 0.5)) / N);
    l += Math.sqrt(f * f + plis * plis * a * a * x * x);
  }
  return (2 * Math.PI * l) / N;
}

/**
 * Profil dessiné d'un disque de courbure constante κ. Pour κ ≥ 0, une calotte exacte. Pour κ < 0,
 * un disque plissé : chaque cercle a la bonne longueur, et la longueur radiale est respectée en
 * moyenne. Le bord est ramené à la hauteur 0.
 */
export function profilDuDisque(k: number, plis = 5, pas = 60): Couronne[] {
  const a = rayonDuDisque(k);
  const out: Couronne[] = [];
  if (k >= 0) {
    const w = Math.sqrt(k);
    for (let i = 0; i <= pas; i++) {
      const s = (a * i) / pas;
      out.push({ s, f: sinusK(k, s), z: k < 1e-9 ? 0 : (Math.cos(w * s) - Math.cos(w * a)) / k ** 0.5, a: 0 });
    }
    return out;
  }
  let f = 0;
  let amp = 0;
  out.push({ s: 0, f: 0, z: 0, a: 0 });
  const ds = a / pas;
  for (let i = 1; i <= pas; i++) {
    const s = i * ds;
    const cible = 2 * Math.PI * sinusK(k, s);
    // Amplitude qui donne la bonne longueur au cercle, pour un rayon f donné.
    const amplitude = (ff: number): number => {
      if (longueurPlissee(ff, 0, plis) >= cible) return 0;
      let lo = 0;
      let hi = 1.5;
      for (let j = 0; j < 40; j++) {
        const m = (lo + hi) / 2;
        if (longueurPlissee(ff, m, plis) < cible) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    };
    // On avance de ds le long du rayon : f'² + a'²/2 = 1.
    let g = f + ds;
    for (let j = 0; j < 12; j++) {
      const da = amplitude(g) - amp;
      g = f + Math.sqrt(Math.max(0.05 * ds * ds, ds * ds - (da * da) / 2));
    }
    amp = amplitude(g);
    f = g;
    out.push({ s, f, z: 0, a: amp });
  }
  return out;
}

// ───────────── Ellipsoïdes de révolution (demi-axes 1, 1, c) ─────────────

export interface Meridien {
  /** Longueur d'arc, rayon du parallèle, hauteur. */
  s: number[];
  f: number[];
  z: number[];
  /** Longueur totale du méridien. */
  longueur: number;
}

/** Méridien paramétré par la longueur d'arc, du pôle nord au pôle sud. */
export function meridien(c: number, n = 400): Meridien {
  const s = [0];
  const f = [0];
  const z = [c];
  const M = 8 * n;
  let l = 0;
  const speed = (t: number) => Math.hypot(Math.cos(t), c * Math.sin(t));
  const cumul = [0];
  for (let i = 1; i <= M; i++) {
    const t0 = (Math.PI * (i - 1)) / M;
    const t1 = (Math.PI * i) / M;
    l += ((t1 - t0) / 6) * (speed(t0) + 4 * speed((t0 + t1) / 2) + speed(t1));
    cumul.push(l);
  }
  let j = 0;
  for (let i = 1; i <= n; i++) {
    const but = (l * i) / n;
    while (j < M - 1 && cumul[j + 1]! < but) j++;
    const u = (but - cumul[j]!) / (cumul[j + 1]! - cumul[j]!);
    const t = (Math.PI * (j + u)) / M;
    s.push(but);
    f.push(Math.sin(t));
    z.push(c * Math.cos(t));
  }
  return { s, f, z, longueur: l };
}

/** Courbure moyenne (somme des deux courbures) de l'ellipsoïde au paramètre t (0 : pôle). */
export function courbureMoyenneEllipsoide(c: number, t: number): number {
  const w = Math.hypot(Math.cos(t), c * Math.sin(t));
  return c / w ** 3 + c / w;
}

/** Intégrale de la courbure moyenne sur l'ellipsoïde. */
export function courbureTotaleEllipsoide(c: number, n = 600): number {
  let I = 0;
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * (i + 0.5)) / n;
    I += courbureMoyenneEllipsoide(c, t) * 2 * Math.PI * Math.sin(t) * Math.hypot(Math.cos(t), c * Math.sin(t));
  }
  return (I * Math.PI) / n;
}

export function aireEllipsoide(c: number, n = 600): number {
  let A = 0;
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * (i + 0.5)) / n;
    A += 2 * Math.PI * Math.sin(t) * Math.hypot(Math.cos(t), c * Math.sin(t));
  }
  return (A * Math.PI) / n;
}

/**
 * Première valeur propre positive de l'opérateur de Dirac d'une surface de révolution symétrique,
 * de méridien f(s). Les spineurs de moment 1/2 vérifient u' = λv − u/(2f), v' = v/(2f) − λu ;
 * par symétrie, la première valeur propre est la plus petite pour laquelle u = v à l'équateur.
 */
export function premiereValeurPropre(c: number, pas = 240): number {
  const m = meridien(c, 2 * pas);
  const h = m.longueur / (2 * pas);
  // Rayon du parallèle à mi-pas : on intègre deux indices à la fois.
  const ecart = (lambda: number): number => {
    // Près du pôle : v ~ √s, u ~ (λ/2) s √s. On part du deuxième point.
    const s0 = 2 * h;
    let v = Math.sqrt(s0);
    let u = (lambda / 2) * s0 * Math.sqrt(s0);
    const du = (uu: number, vv: number, f: number) => lambda * vv - uu / (2 * f);
    const dv = (uu: number, vv: number, f: number) => vv / (2 * f) - lambda * uu;
    for (let i = 2; i < pas; i += 2) {
      const f0 = m.f[i]!;
      const f1 = m.f[i + 1]!;
      const f2 = m.f[i + 2]!;
      const H = 2 * h;
      const a1 = du(u, v, f0);
      const b1 = dv(u, v, f0);
      const a2 = du(u + (H / 2) * a1, v + (H / 2) * b1, f1);
      const b2 = dv(u + (H / 2) * a1, v + (H / 2) * b1, f1);
      const a3 = du(u + (H / 2) * a2, v + (H / 2) * b2, f1);
      const b3 = dv(u + (H / 2) * a2, v + (H / 2) * b2, f1);
      const a4 = du(u + H * a3, v + H * b3, f2);
      const b4 = dv(u + H * a3, v + H * b3, f2);
      u += (H / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      v += (H / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    }
    return u - v;
  };
  // Le premier changement de signe de u − v à l'équateur donne la première valeur propre.
  let lo = 0;
  let hi = 0.05;
  while (ecart(hi) < 0 && hi < 6) {
    lo = hi;
    hi += 0.05;
  }
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (ecart(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ───────────── Le budget de courbure (théorème 4 sur une boule modèle) ─────────────

/**
 * Boule de dimension 3 et de courbure κ, dont le bord est la sphère ronde de rayon 1, avec le
 * champ radial X = a·S(r)∂r. En fonction de σ = S(r) ∈ [0, 1] : 𝓔 = 6κ − 2a²σ² + 6a√(1 − κσ²).
 */
export const budget = (k: number, a: number, sigma: number): number => 6 * k - 2 * a * a * sigma * sigma + 6 * a * Math.sqrt(Math.max(0, 1 - k * sigma * sigma));
export const betaDuModele = (k: number, a: number): number => 2 * Math.sqrt(Math.max(0, 1 - k)) - a;
export function budgetMinimal(k: number, a: number): number {
  let m = Infinity;
  for (let i = 0; i <= 200; i++) m = Math.min(m, budget(k, a, i / 200));
  return m;
}

// ───────────── Le problème décalé sur un demi-cylindre ─────────────

export interface ModeDecale {
  /** Taux de décroissance : |Ψ|² = |Ψ(0)|² e^{−2μt}. */
  mu: number;
  /** |Ψ(0)|² quand la moitié imposée a pour norme 1. */
  bord: number;
  /** Moitié rendue ‖P⁻Ψ‖², et perte 2ε‖Ψ‖². */
  rendue: number;
  perdue: number;
  /** Dans L² ? */
  integrable: boolean;
}
/** Solution de (D − iε)Ψ = 0 sur [0, ∞) × S¹, mode k, avec ‖P⁺Ψ‖ = 1 au bord. */
export function modeDecale(k: number, eps: number): ModeDecale {
  const mu = Math.hypot(k, eps);
  if (mu === 0) return { mu: 0, bord: 2, rendue: 1, perdue: 0, integrable: false };
  const q = eps / mu;
  const bord = 2 / (1 + q);
  return { mu, bord, rendue: (1 - q) / (1 + q), perdue: (eps / mu) * bord, integrable: true };
}

// ───────────── Les coupures ─────────────

/** Coupure affine : 1 jusqu'à r, puis pente −1/r, nulle à partir de 2r. */
export const coupure = (r: number, t: number): number => (t <= r ? 1 : t >= 2 * r ? 0 : 2 - t / r);
/** Erreur ∫|χ'|²|Ψ|² pour |Ψ|² = e^{−2μt}. */
export const erreurDeCoupure = (r: number, mu: number): number => (mu < 1e-9 ? 1 / r : (Math.exp(-2 * mu * r) - Math.exp(-4 * mu * r)) / (2 * mu * r * r));

// ───────────── L'équation de Jang en symétrie sphérique ─────────────

export interface ProfilJang {
  /** Du bord r = 1 vers l'intérieur. */
  r: number[];
  u: number[];
  /** Pente ramenée dans ]−1, 1[ : v = u'/√(1+u'²). */
  v: number[];
  /** Rayon de l'horizon où u s'envole ; `null` si le graphe couvre toute la boule. */
  horizon: number | null;
  /** Pente au bord, dans la direction sortante. */
  pente: number;
  /** H et P au bord. */
  H: number;
  P: number;
}

/** v' = −2v/r + (1 − v²)k_r + 2k_t : l'équation de Jang d'une fonction radiale, métrique plate. */
export const jang = (r: number, v: number, kr: number, kt: number): number => (-2 * v) / r + (1 - v * v) * kr + 2 * kt;

function integrer(v0: number, r0: number, r1: number, n: number, k: (r: number) => readonly [number, number]): { r: number[]; v: number[] } {
  const h = (r1 - r0) / n;
  const r = [r0];
  const v = [v0];
  const g = (x: number, y: number) => jang(x, y, ...k(x));
  for (let i = 0; i < n; i++) {
    const x = r0 + i * h;
    const y = v[i]!;
    const a = g(x, y);
    const b = g(x + h / 2, y + (h / 2) * a);
    const c = g(x + h / 2, y + (h / 2) * b);
    const d = g(x + h, y + h * c);
    r.push(x + h);
    v.push(y + (h / 6) * (a + 2 * b + 2 * c + d));
  }
  return { r, v };
}

/** Données K = −c g sur la boule plate de rayon 1 : pas d'horizon tant que c < 1. */
export function jangSansHorizon(c: number, n = 400): ProfilJang {
  // Près du centre, v ≈ −c r.
  const r0 = 1 / n;
  const { r, v } = integrer(-c * r0, r0, 1, n, () => [-c, -c]);
  return finir([0, ...r], [0, ...v], null, -2 * c);
}

/** Données de Painlevé–Gullstrand : métrique plate, horizon au rayon h. */
export function jangAvecHorizon(h: number, n = 1600): ProfilJang {
  const k = (r: number): readonly [number, number] => {
    const b = Math.sqrt(h / r);
    return [b / (2 * r), -b / r];
  };
  const { r, v } = integrer(-1, h, 1, n, k);
  return finir(r, v, h, -2 * Math.sqrt(h));
}

/** Intègre u depuis le bord, où elle est nulle. */
function finir(r: number[], v: number[], horizon: number | null, P: number): ProfilJang {
  const N = r.length - 1;
  const p = (i: number) => v[i]! / Math.sqrt(Math.max(1e-14, 1 - v[i]! * v[i]!));
  const R: number[] = [r[N]!];
  const U: number[] = [0];
  const V: number[] = [v[N]!];
  let u = 0;
  const fin = horizon === null ? 0 : 1;
  for (let i = N - 1; i >= fin; i--) {
    u -= ((r[i + 1]! - r[i]!) * (p(i) + p(i + 1))) / 2;
    R.push(r[i]!);
    U.push(u);
    V.push(v[i]!);
  }
  return { r: R, u: U, v: V, horizon, pente: p(N), H: 2, P };
}

// ───────────── La pente au bord ─────────────

export const betaDeLaPente = (H: number, P: number, s: number): number => Math.sqrt(1 + s * s) * H - s * P;
export const penteOptimale = (H: number, P: number): number => P / Math.sqrt(H * H - P * P);

// ───────────── Se partager le bord ─────────────

/** Courbure du bord : une valeur de base et un pic centré en c (θ de 0 à π, latitude d'une sphère). */
export const pic = (theta: number, c: number, haut: number): number => 0.6 + haut * Math.exp(-(((theta - c) / 0.34) ** 2));
