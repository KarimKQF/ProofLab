/**
 * Atlas visuel de géométrie de Lie : les 90 planches, filtrables par partie et par texte,
 * et la vue d'une planche (image, question « À vérifier » à réponse masquée, textes cités,
 * référence au cours, résultats du jeu et scène du laboratoire G associés).
 * Lecture seule : rien n'est écrit dans la progression.
 */
import { Component, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button, Card, cx, LinkButton, PageHeader, SectionTitle } from '@/components/ui';
import {
  ATLAS_PARTS,
  ATLAS_PLATES,
  ATLAS_SOURCE,
  LIE_COURSE_OFFSET,
  LIE_SCENES,
  partOf,
  plateById,
  plateImage,
  sceneForPlate,
  searchPlates,
  theoremsForPlate,
  type AtlasPlate,
} from '@/content/atlas';
import { NotFoundPage } from './NotFoundPage';
import { MathText } from '@/components/Math';
import { TermScope } from '@/components/glossary/context';
import { hasInteractive, interactiveLoader } from '@/atlas-interactif/registry';
import { OPERATOR_PLATES } from '@/components/operator-atlas/data';
import { coursDeLaPlanche, coursDeLaPlancheOperateur, FAMILLE_BY_ID, famillePrincipale, FAMILLES, famillesDe, type CoursId, type FamilleId } from '@/content/matieres';
import { CoursChip, Filtre, teinteDe } from '@/components/matieres';
import { Vignette } from '@/components/vignettes/Vignette';

const pad = (n: number) => String(n).padStart(2, '0');
const PAGE_RATIO = '841.89 / 595.28';

function courseLabel(p: AtlasPlate): string {
  if (!p.cours) return '';
  const [c1, c2] = p.cours.chapters;
  const [a, b] = p.cours.pages;
  const ch = c1 === c2 ? `chapitre ${c1}` : `chapitres ${c1} à ${c2}`;
  const pages = a === b ? `p. ${a} (PDF ${a + LIE_COURSE_OFFSET})` : `p. ${a} à ${b} (PDF ${a + LIE_COURSE_OFFSET} à ${b + LIE_COURSE_OFFSET})`;
  return `Cours de géométrie de Lie, ${ch}, ${pages}`;
}

function PlateCard({ p }: { p: AtlasPlate }) {
  const linked = theoremsForPlate(p.n);
  const scene = sceneForPlate(p.n);
  return (
    <li>
      <Link to={`/atlas/${p.n}`} className="group block h-full rounded-lg border border-line bg-surface overflow-hidden hover:border-line-strong transition-colors" data-plate={p.n}>
        <img src={plateImage(p.n, 'mini')} alt="" loading="lazy" className="w-full bg-white" style={{ aspectRatio: PAGE_RATIO }} />
        <div className="p-2.5">
          <div className="flex items-baseline justify-between gap-2 tabular text-[12px] text-text-3">
            <span>Planche {pad(p.n)}</span>
            <span>{p.part}</span>
          </div>
          <div className="text-[13.5px] leading-snug mt-0.5"><MathText text={p.title} /></div>
          {(linked.length > 0 || scene) && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {linked.map((e) => (
                <span key={e.id} className="rounded border border-line px-1 tabular text-[12px] text-text-2">Résultat {e.n}</span>
              ))}
              {scene && <span className="rounded border border-line px-1 tabular text-[12px]" style={{ color: 'var(--st-proved)' }}>Labo G</span>}
            </div>
          )}
        </div>
      </Link>
    </li>
  );
}

const normaliser = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const GROUPES = [
  ['tronc', 'Tronc principal'],
  ['avance', 'Notions avancées'],
] as const;

export function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const part = params.get('partie') ?? '';
  const q = params.get('q') ?? '';
  const onlyLinked = params.get('relies') === '1';
  const matiere = params.get('matiere') as FamilleId | null;
  const famille = matiere && FAMILLE_BY_ID.has(matiere) ? matiere : null;

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  // Avant le tri par matière, pour afficher ce que chaque matière contient.
  const { lie, operateurs } = useMemo(() => {
    let list = ATLAS_PLATES;
    if (part) list = list.filter((p) => p.part === part);
    if (onlyLinked) list = list.filter((p) => theoremsForPlate(p.n).length > 0 || sceneForPlate(p.n));
    const mots = normaliser(q).split(/\s+/).filter(Boolean);
    return {
      lie: searchPlates(q, list),
      operateurs: part ? [] : OPERATOR_PLATES.filter((p) => (!onlyLinked || p.theoremIds.length > 0) && mots.every((m) => normaliser(`${p.title} ${p.description}`).includes(m))),
    };
  }, [part, q, onlyLinked]);

  const dans = (f: FamilleId | null, cours: CoursId[]) => !f || famillesDe(cours).includes(f);
  const compte = (f: FamilleId | null) => lie.filter((p) => dans(f, coursDeLaPlanche(p.n))).length + operateurs.filter((p) => dans(f, coursDeLaPlancheOperateur(p.id))).length;
  const plates = lie.filter((p) => dans(famille, coursDeLaPlanche(p.n)));
  const operatorPlates = operateurs.filter((p) => dans(famille, coursDeLaPlancheOperateur(p.id)));
  const total = plates.length + operatorPlates.length;
  const grouped = !q && !onlyLinked;
  const parts = ATLAS_PARTS.filter((pt) => plates.some((p) => p.part === pt.roman));

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
      <PageHeader title="Atlas visuel">
        {ATLAS_SOURCE.plates + OPERATOR_PLATES.length} planches à manipuler : {ATLAS_SOURCE.plates} de géométrie de Lie ({ATLAS_SOURCE.author}) et {OPERATOR_PLATES.length} sur les opérateurs. Les dessins d’origine et leurs textes restent consultables.
      </PageHeader>

      <div className="mb-7 space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <input
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Chercher : spectre, compact, crochet, Noether…"
            aria-label="Chercher dans les planches"
            className="min-w-[15rem] flex-1 rounded-full border border-line-strong bg-surface-2 px-4 py-1.5 text-[14px]"
          />
          <select
            value={part}
            onChange={(e) => update({ partie: e.target.value })}
            aria-label="Partie de l’atlas"
            className="max-w-full rounded-full border border-line-strong bg-surface-2 px-3 py-1.5 text-[13.5px]"
          >
            <option value="">Toutes les parties</option>
            {GROUPES.map(([g, label]) => (
              <optgroup key={g} label={label}>
                {ATLAS_PARTS.filter((pt) => pt.group === g).map((pt) => (
                  <option key={pt.roman} value={pt.roman}>{pt.roman} · {pt.title}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={onlyLinked} onChange={(e) => update({ relies: e.target.checked ? '1' : '' })} />
            Reliées à un résultat ou au laboratoire
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Matière">
          <Filtre id="tout" actif={!famille} onClick={() => update({ matiere: '' })} n={compte(null)}>Tout</Filtre>
          {FAMILLES.filter((f) => f.id !== 'methodes').map((f) => (
            <Filtre key={f.id} id={f.id} color={f.color} actif={famille === f.id} onClick={() => update({ matiere: famille === f.id ? '' : f.id })} n={compte(f.id)}>{f.short}</Filtre>
          ))}
        </div>
        <p className="sr-only" role="status">{total} planche{total > 1 ? 's' : ''}</p>
      </div>

      {total === 0 && <p className="text-text-2">Aucune planche ne correspond.</p>}

      {operatorPlates.length > 0 && (
        <section aria-labelledby="atlas-operateurs" className="mb-10">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="atlas-operateurs" className="font-serif text-[23px]">Opérateurs et théorie spectrale</h2>
            <Link to="/operateurs" className="text-[13.5px] text-accent hover:underline">Suivre le cours accompagné →</Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {operatorPlates.map((p) => (
              <li key={p.id}>
                <Link to={`/atlas/operateurs/${p.id}`} className="tuile flex h-full items-stretch overflow-hidden" style={teinteDe(famillePrincipale(coursDeLaPlancheOperateur(p.id)))} data-operator-plate={p.id}>
                  <span className="teinte flex w-[112px] shrink-0 items-center p-2.5">
                    <Vignette id={p.id} kind="operateur" />
                  </span>
                  <span className="block p-3">
                    <span className="block font-serif text-[16.5px] leading-snug"><MathText text={p.title} /></span>
                    <span className="mt-1 block text-[13px] leading-snug text-text-2"><MathText text={p.description} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {grouped ? (
        <div className="space-y-9">
          {parts.map((pt) => (
            <section key={pt.roman} aria-labelledby={`partie-${pt.roman}`}>
              <h2 id={`partie-${pt.roman}`} className="font-serif text-[21px]">
                {pt.title} <span className="font-sans text-[13px] text-text-3">partie {pt.roman}</span>
              </h2>
              <p className="mb-3 text-[13px] text-text-3">
                Cours, chapitre{pt.chapters[1] !== pt.chapters[0] ? `s ${pt.chapters[0]} à ${pt.chapters[1]}` : ` ${pt.chapters[0]}`}{pt.group === 'avance' ? ' · notions avancées' : ''}
              </p>
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {plates
                  .filter((p) => p.part === pt.roman)
                  .map((p) => (
                    <PlateCard key={p.n} p={p} />
                  ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {plates.map((p) => (
            <PlateCard key={p.n} p={p} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Quoted({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <SectionTitle className="mb-1.5">{title}</SectionTitle>
      <blockquote className="border-l-2 border-line-strong pl-3 text-[13.5px] text-text-2 leading-relaxed">{children}</blockquote>
    </section>
  );
}

const VIEW_KEY = 'prooflab:atlas:vue';
type PlateView = 'interactive' | 'original';
const readView = (): PlateView => {
  try {
    return localStorage.getItem(VIEW_KEY) === 'original' ? 'original' : 'interactive';
  } catch {
    return 'interactive';
  }
};

class PlateBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('Figure interactive indisponible : planche originale affichée.', error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div data-testid="figure-en-echec">
        <p className="mb-2 text-[13px] text-miss" role="note">La figure interactive n’a pas pu s’afficher : voici la planche originale.</p>
        {this.props.fallback}
      </div>
    );
  }
}

/** Figure interactive d'une planche, chargée à la demande. */
function InteractivePlate({ n, fallback }: { n: number; fallback: ReactNode }) {
  const Lazy = useMemo(() => {
    const load = interactiveLoader(n);
    return load ? lazy(load) : null;
  }, [n]);
  if (!Lazy) return <>{fallback}</>;
  return (
    <PlateBoundary fallback={fallback}>
      <Suspense fallback={<div className="flex h-64 items-center justify-center text-sm text-text-2" role="status">Chargement de la figure interactive…</div>}>
        <Lazy />
      </Suspense>
    </PlateBoundary>
  );
}

export function PlatePage() {
  const { n: raw = '' } = useParams();
  const n = Number(raw);
  const plate = Number.isInteger(n) ? plateById(n) : undefined;
  const navigate = useNavigate();
  const [revealed, setRevealed] = useState(false);
  const [view, setView] = useState<PlateView>(readView);
  const chooseView = (v: PlateView) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* préférence non conservée */
    }
  };

  useEffect(() => setRevealed(false), [n]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      // Dans une figure interactive, les flèches déplacent points et curseurs : pas de changement de planche.
      if (e.defaultPrevented || target?.closest?.('[data-plate-scene], [role="slider"], [role="application"], [role="radiogroup"]')) return;
      if (e.key === 'ArrowLeft' && plateById(n - 1)) navigate(`/atlas/${n - 1}`);
      if (e.key === 'ArrowRight' && plateById(n + 1)) navigate(`/atlas/${n + 1}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, navigate]);

  if (!plate) return <NotFoundPage />;
  const part = partOf(plate);
  const linked = theoremsForPlate(plate.n);
  const scene = sceneForPlate(plate.n);
  const box = plate.verifier.box;
  const interactive = hasInteractive(plate.n);
  const showInteractive = interactive && view === 'interactive';

  const original = (
    <figure className="relative rounded-lg border border-line overflow-hidden bg-white">
      <img
        src={plateImage(plate.n)}
        alt={`Planche ${plate.n} : ${plate.title}. ${plate.lecture}`}
        className="block w-full h-auto"
        style={{ aspectRatio: PAGE_RATIO }}
        data-testid="planche-image"
      />
      {box && !revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="absolute flex items-center justify-center rounded-sm border border-dashed border-[#9aa5b4] bg-white text-[11px] text-[#526579] hover:bg-[#f3f6f8]"
          style={{ left: `${box[0] * 100}%`, top: `${box[1] * 100}%`, width: `${(box[2] - box[0]) * 100}%`, height: `${(box[3] - box[1]) * 100}%` }}
          aria-label="Réponse masquée : la révéler"
          data-testid="cache-reponse"
        >
          <span className="hidden md:inline">Réponse masquée</span>
        </button>
      )}
    </figure>
  );

  const cours = coursDeLaPlanche(plate.n);
  return (
    <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-7">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-3xl">
          <p className="text-[13px] text-text-3">
            <Link to="/atlas" className="hover:text-text">Atlas</Link>
            {' › '}
            <Link to={`/atlas?partie=${plate.part}`} className="hover:text-text">{plate.partTitle}</Link>
            {' › '}planche {plate.n} sur {ATLAS_SOURCE.plates}
          </p>
          <h1 className="mt-0.5 font-serif text-[27px] leading-tight md:text-[31px]"><MathText text={plate.title} /></h1>
          <p className="mt-1 text-[15.5px] text-text-2">
            <TermScope track="lie"><MathText text={plate.question} terms /></TermScope>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {interactive && (
            <div className="flex rounded-lg border border-line p-0.5" role="tablist" aria-label="Vue de la planche">
              {(
                [
                  ['interactive', 'Figure'],
                  ['original', 'Dessin de l’atlas'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={view === id}
                  data-vue={id}
                  onClick={() => chooseView(id)}
                  className={cx('cursor-pointer rounded-md px-3 py-1 text-[13px] transition-colors', view === id ? 'bg-surface-3 font-medium text-text' : 'text-text-2 hover:text-text')}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <nav className="flex gap-1" aria-label="Planche voisine">
            {[plateById(plate.n - 1), plateById(plate.n + 1)].map((p, i) =>
              p ? (
                <Link key={i} to={`/atlas/${p.n}`} title={`Planche ${p.n} : ${p.title}`} aria-label={i === 0 ? `Planche précédente : ${p.title}` : `Planche suivante : ${p.title}`} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-text-2 hover:border-line-strong hover:text-text">
                  <span aria-hidden>{i === 0 ? '←' : '→'}</span>
                </Link>
              ) : null,
            )}
          </nav>
        </div>
      </header>

      {showInteractive ? <InteractivePlate key={plate.n} n={plate.n} fallback={original} /> : <div className="mx-auto max-w-5xl">{original}</div>}

      <div className="mt-8 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card className="p-5" data-testid="a-verifier" id="a-verifier">
          <h2 className="mb-1.5 font-serif text-[19px]">À toi de vérifier</h2>
          <p className="text-[14.5px]"><TermScope track="lie"><MathText text={plate.verifier.question} terms /></TermScope></p>
          {revealed ? (
            <p className="mt-3 rounded-xl p-3 text-[14.5px]" style={{ background: 'var(--st-proved-bg)' }} data-testid="reponse">
              {plate.verifier.reponse}
            </p>
          ) : (
            <Button variant="primary" className="mt-3 text-[13.5px]" onClick={() => setRevealed(true)} data-testid="reveler">
              Révéler la réponse
            </Button>
          )}
        </Card>
        <Card className="p-5">
          <details>
            <summary className="cursor-pointer font-serif text-[19px]">Lire le dessin, comprendre la formule</summary>
            <p className="mb-3 mt-1 text-[12.5px] text-text-3">Texte de l’atlas, cité tel quel.</p>
            <div className="space-y-4">
              <Quoted title="Lire le dessin"><TermScope track="lie"><MathText text={plate.lecture} terms /></TermScope></Quoted>
              <Quoted title="D’où vient la formule ?"><TermScope track="lie"><MathText text={plate.origine} terms /></TermScope></Quoted>
            </div>
          </details>
        </Card>
        <Card className="p-5 md:col-span-2 xl:col-span-1" data-testid="liens-jeu">
          <h2 className="mb-2 font-serif text-[19px]">Pour continuer</h2>
          <div className="flex flex-col gap-1.5">
            {linked.map((e) => (
              <LinkButton key={e.id} to={`/theoreme/${e.id}`} className="w-full justify-start text-left text-[13.5px]">
                Résultat {e.n} · {e.name}
              </LinkButton>
            ))}
            {scene && (
              <LinkButton to={`/labo/groupes-lie?scene=${scene}`} variant="primary" className="w-full justify-start text-left text-[13.5px]">
                Laboratoire G · {LIE_SCENES.find((s) => s.id === scene)!.label}
              </LinkButton>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {cours.map((c) => <CoursChip key={c} id={c} />)}
          </div>
          <p className="mt-3 text-[12.5px] text-text-3">
            {courseLabel(plate)}.{part && part.group !== 'tronc' && ' Notion avancée : traitée par l’atlas, sans exercice dans le jeu.'}
          </p>
          <a href={plateImage(plate.n)} target="_blank" rel="noreferrer" className="mt-1.5 inline-block text-[12.5px] text-text-3 underline hover:text-text">
            Dessin de l’atlas en grand (réponse visible)
          </a>
        </Card>
      </div>
      <p className="mt-4 hidden text-[12.5px] text-text-3 md:block">Les flèches du clavier passent d’une planche à l’autre.</p>
    </div>
  );
}
