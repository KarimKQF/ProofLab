/**
 * Carte de la théorie : une bande par monde, les dépendances de gauche à droite dans un monde
 * et de haut en bas entre les mondes. Les positions sont calculées (`placer`), les flèches
 * aussi ; celles d'un résultat se colorent quand on le survole ou qu'on y arrive au clavier.
 */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATALOG_BY_ID, THEOREM_CATALOG, WORLDS } from '@/content';
import { theoremLabel, TRACKS, type CatalogEntry, type TrackId, type WorldInfo } from '@/content/catalog';
import { coursDuResultat, FAMILLES, famillePrincipale, famillesDe, type FamilleId } from '@/content/matieres';
import { placer } from '@/core/parcours/chemin';
import { cx, LinkButton, PageHeader, ProgressBar } from '@/components/ui';
import { MathText } from '@/components/Math';
import { CoursChip, Pastille, ResultatCarte, teinteDe } from '@/components/matieres';
import { ETATS, useEtats, type Etat, type EtatId } from '@/components/etats';
import { Vignette } from '@/components/vignettes/Vignette';

const CARD_H = 74;
const ROW = CARD_H + 14;
const GAP_X = 52;
const HEAD = 58;
const PAD = 16;
const LANE_GAP = 18;
const TRACK_HEAD = 74;

interface Noeud {
  entry: CatalogEntry;
  world: number;
  x: number;
  y: number;
  w: number;
}
interface Bande {
  world: WorldInfo;
  top: number;
  height: number;
}

function disposer(worlds: readonly WorldInfo[], width: number) {
  const laid = worlds.map((w) => ({ w, ...placer(THEOREM_CATALOG.filter((t) => t.world === w.n)) }));
  const nodes: Noeud[] = [];
  const lanes: Bande[] = [];
  const heads: { track: (typeof TRACKS)[number]; top: number }[] = [];
  let y = 0;
  let last: TrackId | null = null;
  for (const l of laid) {
    if (l.w.track !== last) {
      heads.push({ track: TRACKS.find((t) => t.id === l.w.track)!, top: y });
      y += TRACK_HEAD;
      last = l.w.track;
    }
    const height = HEAD + l.rows * ROW - 14 + PAD;
    lanes.push({ world: l.w, top: y, height });
    // Trois colonnes par défaut ; un monde plus profond resserre ses cartes.
    const n = Math.max(3, l.cols);
    const gap = l.cols > 3 ? 34 : GAP_X;
    const w = Math.max(150, Math.min(270, (width - 2 * PAD - (n - 1) * gap) / n));
    for (const p of l.places) nodes.push({ entry: p.entry, world: l.w.n, x: PAD + p.col * (w + gap), y: y + HEAD + p.row * ROW, w });
    y += height + LANE_GAP;
  }
  return { nodes, lanes, heads, height: y };
}

/** Flèche entre deux cartes : horizontale dans un monde, verticale d'un monde à l'autre. */
function courbe(a: Noeud, b: Noeud): string {
  if (a.world === b.world) {
    const x1 = a.x + a.w;
    const y1 = a.y + CARD_H / 2;
    const x2 = b.x - 5;
    const y2 = b.y + CARD_H / 2;
    const k = Math.max(16, (x2 - x1) / 2);
    return `M ${x1} ${y1} C ${x1 + k} ${y1}, ${x2 - k} ${y2}, ${x2} ${y2}`;
  }
  const down = b.y > a.y;
  const x1 = a.x + a.w / 2;
  const y1 = down ? a.y + CARD_H : a.y;
  const x2 = b.x + b.w / 2;
  const y2 = down ? b.y - 5 : b.y + CARD_H + 5;
  const k = Math.min(150, Math.abs(y2 - y1) / 2) * (down ? 1 : -1);
  return `M ${x1} ${y1} C ${x1} ${y1 + k}, ${x2} ${y2 - k}, ${x2} ${y2}`;
}

/** Largeur du conteneur, suivie en continu ; 0 tant qu'elle n'est pas connue. */
function useLargeur<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

function Detail({ entry, etats }: { entry: CatalogEntry; etats: Map<string, Etat> }) {
  const etat = etats.get(entry.id)!;
  const cours = coursDuResultat(entry.id);
  const g = ETATS[etat.id];
  const suite = THEOREM_CATALOG.filter((t) => t.requires.includes(entry.id));
  return (
    <div className="anim-rise" key={entry.id} style={teinteDe(famillePrincipale(cours))}>
      <div className="teinte mb-3 rounded-lg p-3">
        <Vignette id={entry.id} />
      </div>
      <div className="flex items-center justify-between tabular text-[12px]">
        <span className="text-text-3">Résultat {entry.n}</span>
        <span style={{ color: g.color }}>
          <span aria-hidden>{g.glyph}</span> {g.label}
        </span>
      </div>
      <p className="mt-1 font-serif text-[19px] leading-tight">
        <MathText text={entry.name} />
      </p>
      <p className="mt-1.5 text-[13.5px] text-text-2">
        <MathText text={entry.use} />
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {cours.map((c) => (
          <CoursChip key={c} id={c} />
        ))}
      </div>
      <p className="mb-1 mt-3.5 text-[12.5px] text-text-3">S’appuie sur</p>
      {entry.requires.length === 0 ? (
        <p className="text-[13px] text-text-2">Aucun résultat du jeu : c’est un point de départ.</p>
      ) : (
        <ul className="space-y-0.5 text-[13px]">
          {entry.requires.map((r) => {
            const met = (etats.get(r)?.mastery.solved ?? 0) > 0;
            return (
              <li key={r} style={{ color: met ? 'var(--st-hyp)' : 'var(--st-miss)' }}>
                <span aria-hidden>{met ? '◆' : '◇'}</span> <MathText text={theoremLabel(r)} />
              </li>
            );
          })}
        </ul>
      )}
      {suite.length > 0 && (
        <>
          <p className="mb-1 mt-3 text-[12.5px] text-text-3">Ouvre la voie à</p>
          <ul className="space-y-0.5 text-[13px] text-text-2">
            {suite.map((t) => (
              <li key={t.id}>
                <span aria-hidden>→</span> <MathText text={t.name} />
              </li>
            ))}
          </ul>
        </>
      )}
      <LinkButton to={`/theoreme/${entry.id}`} variant="primary" className="mt-4 w-full">
        Ouvrir la fiche
      </LinkButton>
    </div>
  );
}

export function MapPage() {
  const etats = useEtats();
  const [params, setParams] = useSearchParams();
  const track = (TRACKS.find((t) => t.id === params.get('parcours'))?.id ?? 'tout') as TrackId | 'tout';
  const famille = (FAMILLES.find((f) => f.id === params.get('famille'))?.id ?? null) as FamilleId | null;
  const [focus, setFocus] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const { ref, width } = useLargeur<HTMLDivElement>();

  const worlds = useMemo(() => WORLDS.filter((w) => track === 'tout' || w.track === track), [track]);
  const list = width > 0 && width < 600;
  const plan = useMemo(() => disposer(worlds, width || 900), [worlds, width]);
  const byId = useMemo(() => new Map(plan.nodes.map((n) => [n.entry.id, n])), [plan]);

  const patch = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const edges = useMemo(
    () =>
      plan.nodes.flatMap((b) =>
        b.entry.requires.flatMap((r) => {
          const a = byId.get(r);
          return a ? [{ key: `${r}-${b.entry.id}`, from: r, to: b.entry.id, d: courbe(a, b), far: a.world !== b.world }] : [];
        }),
      ),
    [plan, byId],
  );

  const focusEntry = focus ? CATALOG_BY_ID.get(focus) : undefined;
  const ofFamily = (id: string) => !famille || famillesDe(coursDuResultat(id)).includes(famille);
  const headOf = (w: WorldInfo) => {
    const items = THEOREM_CATALOG.filter((t) => t.world === w.n);
    return { items, done: items.filter((t) => (etats.get(t.id)?.mastery.solved ?? 0) > 0).length };
  };

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-8 md:px-9">
      <PageHeader title="Carte de la théorie">
        Une flèche va d’un résultat à ceux qui l’utilisent. Un résultat s’ouvre dès que ceux dont il dépend ont un exercice validé.
      </PageHeader>

      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Parcours affiché">
        {[{ id: 'tout' as const, title: 'Tout' }, ...TRACKS].map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={track === t.id}
            data-parcours={t.id}
            onClick={() => patch('parcours', t.id === 'tout' ? null : t.id)}
            className={cx('cursor-pointer rounded-full border px-3.5 py-1.5 text-[13.5px] transition-colors', track === t.id ? 'border-accent bg-accent text-[var(--bg)]' : 'border-line hover:border-line-strong')}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-1.5" role="group" aria-label="Mettre une matière en avant">
        {FAMILLES.filter((f) => THEOREM_CATALOG.some((t) => famillesDe(coursDuResultat(t.id)).includes(f.id))).map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={famille === f.id}
            data-famille={f.id}
            onClick={() => patch('famille', famille === f.id ? null : f.id)}
            className={cx('cursor-pointer rounded-full border px-3 py-1', famille === f.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}
          >
            <Pastille id={f.id} />
          </button>
        ))}
        <ul className="ml-auto hidden flex-wrap gap-x-3.5 text-[12px] md:flex" aria-label="États d’un résultat">
          {(Object.keys(ETATS) as EtatId[]).map((k) => (
            <li key={k} style={{ color: ETATS[k].color }}>
              <span aria-hidden>{ETATS[k].glyph}</span> {ETATS[k].label}
            </li>
          ))}
        </ul>
      </div>

      <div className="gap-6 xl:grid xl:grid-cols-[minmax(0,1fr)_292px]">
        <div ref={ref} className="min-w-0">
          {list ? (
            <ol className="space-y-6">
              {worlds.map((w, i) => (
                <li key={w.id}>
                  {(i === 0 || worlds[i - 1]!.track !== w.track) && <h2 className="mb-3 font-serif text-2xl">{TRACKS.find((t) => t.id === w.track)!.title}</h2>}
                  <h3 className="mb-2 font-serif text-[17px]">
                    <span className="mr-2 tabular text-[12px] text-text-3">{toRoman(w.n)}</span>
                    {w.title}
                  </h3>
                  <ul className="space-y-2">
                    {headOf(w).items.map((t) => (
                      <li key={t.id} data-theorem={t.id} data-status={etats.get(t.id)!.id} className={cx(!ofFamily(t.id) && 'opacity-35')}>
                        <ResultatCarte entry={t} etat={etats.get(t.id)!} />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          ) : (
            <div className="relative" style={{ height: plan.height }} data-testid="carte">
              {plan.heads.map((h) => (
                <div key={h.track.id} className="absolute inset-x-0" style={{ top: h.top }} data-track={h.track.id}>
                  <h2 className="font-serif text-[23px] leading-tight">{h.track.title}</h2>
                  <p className="text-[13px] text-text-3">{h.track.subtitle}</p>
                </div>
              ))}
              {plan.lanes.map((l) => {
                const { items, done } = headOf(l.world);
                return (
                  <div key={l.world.id} className="absolute inset-x-0 rounded-2xl border border-line bg-surface" style={{ top: l.top, height: l.height }}>
                    <div className="flex items-center gap-3 px-4 pt-3.5">
                      <span className="tabular text-[12px] text-text-3" aria-label={`Monde ${toRoman(l.world.n)}`}>{toRoman(l.world.n)}</span>
                      <h3 className="shrink-0 font-serif text-[18px] leading-tight">{l.world.title}</h3>
                      <span className="hidden min-w-0 truncate text-[13px] text-text-3 lg:inline">{l.world.subtitle}</span>
                      <span className="ml-auto flex shrink-0 items-center gap-2">
                        <span className="w-16"><ProgressBar value={done / items.length} label={`Monde ${l.world.n} : résultats ouverts par une preuve`} color="var(--st-hyp)" /></span>
                        <span className="tabular text-[12px] text-text-3">{done}/{items.length}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
              <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                <defs>
                  {(
                    [
                      ['repos', 'var(--line-strong)'],
                      ['acquis', 'var(--st-hyp)'],
                      ['manque', 'var(--st-miss)'],
                      ['suite', 'var(--accent)'],
                    ] as const
                  ).map(([id, color]) => (
                    <marker key={id} id={`fleche-${id}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
                      <path d="M0.5 0.8 7 4 0.5 7.2z" fill={color} />
                    </marker>
                  ))}
                </defs>
                {/* D'un monde à l'autre, une flèche n'apparaît que pour le résultat visé : la carte reste lisible. */}
                {edges
                  .filter((e) => !e.far || (active && (e.to === focus || e.from === focus)))
                  .sort((x, y) => Number(x.to === focus || x.from === focus) - Number(y.to === focus || y.from === focus))
                  .map((e) => {
                    const into = active && e.to === focus;
                    const out = active && e.from === focus;
                    const kind = into ? ((etats.get(e.from)?.mastery.solved ?? 0) > 0 ? 'acquis' : 'manque') : out ? 'suite' : 'repos';
                    const color = { repos: 'var(--line-strong)', acquis: 'var(--st-hyp)', manque: 'var(--st-miss)', suite: 'var(--accent)' }[kind];
                    return (
                      <path
                        key={e.key}
                        d={e.d}
                        fill="none"
                        stroke={color}
                        strokeWidth={into || out ? 2.2 : 1.5}
                        strokeDasharray={kind === 'manque' ? '6 4' : undefined}
                        markerEnd={`url(#fleche-${kind})`}
                      />
                    );
                  })}
              </svg>
              <ul>
                {plan.nodes.map(({ entry: t, x, y, w, world }) => {
                  const s = etats.get(t.id)!;
                  const g = ETATS[s.id];
                  const mainFamily = famillePrincipale(coursDuResultat(t.id));
                  const ailleurs = t.requires.filter((r) => CATALOG_BY_ID.get(r)?.world !== world).map((r) => CATALOG_BY_ID.get(r)!);
                  const linked = active && focusEntry && (focusEntry.requires.includes(t.id) || t.requires.includes(focusEntry.id));
                  return (
                    <li key={t.id} className="absolute" style={{ left: x, top: y, width: w, height: CARD_H }}>
                      <Link
                        to={`/theoreme/${t.id}`}
                        onMouseEnter={() => {
                          setFocus(t.id);
                          setActive(true);
                        }}
                        onMouseLeave={() => setActive(false)}
                        onFocus={() => {
                          setFocus(t.id);
                          setActive(true);
                        }}
                        onBlur={() => setActive(false)}
                        className={cx('tuile flex h-full items-center gap-2.5 overflow-hidden pr-2.5 transition-opacity', !ofFamily(t.id) && 'opacity-25')}
                        style={{ ...teinteDe(mainFamily), ...(linked || (active && focus === t.id) ? { borderColor: 'var(--accent)' } : {}) }}
                        data-theorem={t.id}
                        data-status={s.id}
                      >
                        <span className="teinte flex h-full w-[82px] shrink-0 items-center rounded-l-[13px] px-1.5">
                          <Vignette id={t.id} className={cx(!s.unlocked && 'opacity-60')} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-1 tabular text-[12px]">
                            <span className="tabular text-text-3" title={ailleurs.length ? `S’appuie aussi sur : ${ailleurs.map((r) => r.name).join(', ')}` : undefined}>
                              {t.n}
                              {ailleurs.length > 0 && <span className="ml-1.5 opacity-80">↑{ailleurs.map((r) => r.n).join(' ')}</span>}
                            </span>
                            <span className="truncate" style={{ color: g.color }}>
                              <span aria-hidden>{g.glyph}</span> {g.label}
                            </span>
                          </span>
                          <span className="line-clamp-2 text-[13px] leading-[1.25]">
                            <MathText text={t.name} />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-6 rounded-2xl border border-line bg-surface p-4">
            {focusEntry ? (
              <Detail entry={focusEntry} etats={etats} />
            ) : (
              <div className="space-y-2.5 text-[13.5px] text-text-2">
                <p className="font-serif text-[18px] text-text">Lire la carte</p>
                <p>Passe sur un résultat : ses flèches se colorent et sa fiche courte s’affiche ici.</p>
                <p>
                  Dans un monde, on lit de gauche à droite. Un petit <span className="tabular text-[12px]">↑2</span> signale un appui dans un autre monde, ici le résultat 2.
                </p>
                <p>
                  Tout ouvrir sans condition : <Link to="/libre" className="underline hover:text-text">mode libre</Link>.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n <= 0 || n >= 4000) return String(n);
  const table: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  let r = n;
  for (const [v, sym] of table) {
    while (r >= v) {
      out += sym;
      r -= v;
    }
  }
  return out;
}
