/**
 * Lecture guidée d'un article. `/lecture` : la carte de l'article et le plan des passages.
 * `/lecture/:id` : un passage, avec son idée, sa figure, son texte, une question, et ce que le
 * jeu en démontre ou en admet.
 */
import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CATALOG_BY_ID, vocabulaireDe } from '@/content/catalog';
import { DICO_BY_ID } from '@/content/dictionnaire';
import { ARTICLE, LECTURE, pagesDe, partieDuPassage, PASSAGE_BY_ID, PASSAGES, STATUTS, type Passage } from '@/content/lecture';
import { SCENE_BY_ID } from '@/content/scenes';
import { cheminVers, nbValides } from '@/core/parcours/chemin';
import { Button, cx, LinkButton, PageHeader, ProgressBar } from '@/components/ui';
import { MathText } from '@/components/Math';
import { ETATS, useEtats } from '@/components/etats';
import { TermScope } from '@/components/glossary/context';
import { TermChip } from '@/components/glossary/EntryView';
import { Vignette } from '@/components/vignettes/Vignette';
import { ordreDesChoix } from '@/lecture/ordre';
import { chargerFigure } from '@/lecture/registre';
import { useGame } from '@/storage/store';
import { NotFoundPage } from './NotFoundPage';

/** Vocabulaire du dictionnaire : celui du parcours consacré à l'article. */
const VOCABULAIRE = vocabulaireDe('spin');
const numero = (id: string): number => PASSAGES.findIndex((p) => p.id === id) + 1;

function Titre({ children }: { children: ReactNode }) {
  return <h2 className="font-serif text-[19.5px] leading-tight">{children}</h2>;
}

function LienArticle({ className }: { className?: string }) {
  return (
    <a href={ARTICLE.lien} target="_blank" rel="noreferrer" className={cx('text-[13.5px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text', className)}>
      Ouvrir l’article sur arXiv
    </a>
  );
}

/** Résultat du jeu, avec l'état où il en est. */
function LienResultat({ id }: { id: string }) {
  const etat = useEtats().get(id)!;
  const e = CATALOG_BY_ID.get(id)!;
  const g = ETATS[etat.id];
  return (
    <Link to={`/theoreme/${id}`} className="group flex items-baseline gap-2 text-[14px] leading-snug">
      <span aria-hidden className="shrink-0 text-[12px]" style={{ color: g.color }}>{g.glyph}</span>
      <span className="group-hover:underline">
        <span className="tabular text-text-3">{e.n}. </span>
        <MathText text={e.name} />
        <span className="sr-only"> ({g.label})</span>
      </span>
    </Link>
  );
}

function EtiquetteStatut({ genre }: { genre: Passage['statut']['genre'] }) {
  const s = STATUTS[genre];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px]" style={{ color: s.color }}>
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: s.color }} />
      {s.label}
    </span>
  );
}

// ───────────── La carte de l'article ─────────────

/** Comment les morceaux s'enchaînent, en cinq étapes : chacune ouvre son passage. */
const FIL: readonly { id: string; nom: string; dit: string }[] = [
  { id: 'question', nom: String.raw`$(\Omega,g,K)$`, dit: String.raw`Un remplissage, avec $\mu\ge|J|$.` },
  { id: 'jang', nom: 'Équation de Jang', dit: 'On passe à un graphe complet, sans $K$.' },
  { id: 'gain', nom: String.raw`$\mathcal E\ge0$ et $\beta\ge|\mathcal H|$`, dit: 'Ce que le graphe apporte.' },
  { id: 'theoreme-4', nom: 'Théorème 4', dit: String.raw`$\lambda\ge\frac12\min\beta$ sur le graphe.` },
  { id: 'theoreme-1', nom: 'Théorème 1', dit: String.raw`$\lambda\ge\frac12\min|\mathcal H|$ sur le bord.` },
];

function Fil() {
  return (
    <section aria-labelledby="titre-fil" className="mt-9">
      <h2 id="titre-fil" className="font-serif text-[22px]">L’article en une ligne</h2>
      <p className="mb-3 text-[13.5px] text-text-2">On part des données, on passe par un graphe, et on revient au bord.</p>
      <ol className="lecture-fil" data-testid="fil">
        {FIL.map((f, i) => (
          <li key={f.id}>
            {i > 0 && (
              <svg viewBox="0 0 26 12" aria-hidden>
                <path d="M1 6h20M17 2l5 4-5 4" fill="none" stroke="var(--line-strong)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <Link to={`/lecture/${f.id}`} className="tuile px-3.5 py-3">
              <span className="block font-serif text-[16.5px] leading-tight"><MathText text={f.nom} /></span>
              <span className="mt-1 block text-[13px] leading-snug text-text-2"><MathText text={f.dit} /></span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LecturePage() {
  const compris = useGame((s) => s.save.lecture);
  const exercises = useGame((s) => s.save.exercises);
  const n = PASSAGES.filter((p) => compris[p.id]).length;
  const suivant = PASSAGES.find((p) => !compris[p.id]);
  const bases = useMemo(() => cheminVers([ARTICLE.resultat]).filter((id) => CATALOG_BY_ID.get(id)!.world >= 12), []);
  const acquis = bases.filter((id) => nbValides(id, exercises) > 0).length;
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
      <PageHeader eyebrow={`Lire un article · ${ARTICLE.auteur} · ${ARTICLE.reference} · ${ARTICLE.pages} pages`} title="Un article de recherche, passage par passage">
        <span lang="en" className="font-serif text-[17px] italic">{ARTICLE.titre}</span>
      </PageHeader>
      <p className="max-w-3xl text-[15px] text-text-2">
        {PASSAGES.length} passages, dans l’ordre de l’article. Pour chacun : l’idée, une figure à manipuler, le contenu raconté simplement, et une question. À la fin de chaque passage, tu sais ce que le jeu en démontre et ce qu’il admet.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <LinkButton to={`/lecture/${(suivant ?? PASSAGES[0]!).id}`} variant="primary" className="px-6 py-3 text-[15.5px]">
          {n === 0 ? 'Commencer la lecture' : suivant ? 'Reprendre la lecture' : 'Relire depuis le début'}
        </LinkButton>
        {n > 0 && suivant && <span className="text-[14px] text-text-2">Passage {numero(suivant.id)} : <MathText text={suivant.titre} /></span>}
        <LienArticle />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="w-44"><ProgressBar value={n / PASSAGES.length} label="Passages compris" /></div>
        <span className="text-[12.5px] tabular text-text-3">{n} / {PASSAGES.length} passages compris</span>
      </div>

      <Fil />

      <section aria-labelledby="titre-avant" className="mt-9">
        <h2 id="titre-avant" className="font-serif text-[22px]">Avant de commencer</h2>
        <p className="mb-3 max-w-3xl text-[13.5px] text-text-2">
          {acquis === 0
            ? 'Ces résultats du jeu préparent la lecture. Tu peux lire sans les avoir faits : chaque passage renvoie à ceux dont il a besoin.'
            : `Tu as déjà ouvert ${acquis} des ${bases.length} résultats qui préparent la lecture. Chaque passage renvoie à ceux dont il a besoin.`}
        </p>
        <ul className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
          {bases.map((id) => <li key={id}><LienResultat id={id} /></li>)}
        </ul>
      </section>

      {LECTURE.map((partie, i) => (
        <section key={partie.titre} className="mt-9" aria-labelledby={`partie-${i}`}>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 id={`partie-${i}`} className="font-serif text-[22px]">{partie.titre}</h2>
            <span className="shrink-0 tabular text-[13px] text-text-3">{pagesDe(partie.pages)}</span>
          </div>
          <ol className="grid gap-3 md:grid-cols-2">
            {partie.passages.map((p) => (
              <li key={p.id}>
                <Link to={`/lecture/${p.id}`} className="tuile flex h-full gap-3.5 p-4" data-passage={p.id}>
                  <span
                    aria-hidden
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full tabular text-[13px]"
                    style={compris[p.id] ? { background: 'var(--st-proved-bg)', color: 'var(--st-proved)' } : { background: 'var(--surface-3)' }}
                  >
                    {compris[p.id] ? '✓' : numero(p.id)}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-serif text-[17.5px] leading-tight"><MathText text={p.titre} /></span>
                    <span className="mt-1 block text-[13.5px] leading-snug text-text-2"><MathText text={p.idee} /></span>
                    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-text-3">
                      <EtiquetteStatut genre={p.statut.genre} />
                      <span>{p.repere ? `${p.repere}, ` : ''}{pagesDe(p.pages)}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

// ───────────── Un passage ─────────────

/** Plan de l'article : le passage courant, et ceux qui sont compris. */
function Plan({ courant }: { courant: string }) {
  const compris = useGame((s) => s.save.lecture);
  return (
    <ol className="space-y-4">
      {LECTURE.map((partie) => (
        <li key={partie.titre}>
          <p className="mb-1 text-[12.5px] leading-snug text-text-3">{partie.titre}</p>
          <ol className="space-y-0.5">
            {partie.passages.map((p) => {
              const ici = p.id === courant;
              return (
                <li key={p.id}>
                  <Link
                    to={`/lecture/${p.id}`}
                    aria-current={ici ? 'page' : undefined}
                    className={cx('flex items-baseline gap-2 rounded-md px-2 py-1 text-[13px] leading-snug', ici ? 'bg-surface-3 text-text' : 'text-text-2 hover:bg-surface-2 hover:text-text')}
                  >
                    <span aria-hidden className="w-4 shrink-0 text-right tabular text-[12px]" style={{ color: compris[p.id] ? 'var(--st-proved)' : 'var(--text-3)' }}>
                      {compris[p.id] ? '✓' : numero(p.id)}
                    </span>
                    <span><MathText text={p.titre} />{compris[p.id] ? <span className="sr-only"> (compris)</span> : null}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}

function Question({ p, suivant }: { p: Passage; suivant?: Passage }) {
  const marquer = useGame((s) => s.marquerPassage);
  const compris = useGame((s) => Boolean(s.save.lecture[p.id]));
  const navigate = useNavigate();
  const ordre = useMemo(() => ordreDesChoix(p.id, p.question.choix.length), [p]);
  const [essais, setEssais] = useState<number[]>([]);
  const dernier = essais[essais.length - 1];
  const juste = essais.some((i) => p.question.choix[i]!.juste);
  const repondre = (i: number) => {
    setEssais((e) => [...e.filter((x) => x !== i), i]);
    if (p.question.choix[i]!.juste) marquer(p.id);
  };
  return (
    <section aria-labelledby="titre-question" className="rounded-2xl border border-line bg-surface p-4 md:p-5" data-testid="question">
      <div className="flex items-baseline justify-between gap-3">
        <p id="titre-question" className="text-[12.5px] text-text-3">Une question</p>
        {compris && essais.length === 0 && <span className="text-[12.5px] text-proved">✓ passage compris</span>}
      </div>
      <p className="mt-1 font-serif text-[18.5px] leading-snug"><MathText text={p.question.enonce} /></p>
      <div className="mt-3 space-y-2" role="group" aria-label="Réponses">
        {ordre.map((i) => {
          const c = p.question.choix[i]!;
          const essaye = essais.includes(i);
          const couleur = !essaye ? 'var(--line)' : c.juste ? 'var(--st-proved)' : 'var(--st-invalid)';
          return (
            <div key={i}>
              <button
                type="button"
                onClick={() => repondre(i)}
                aria-pressed={dernier === i}
                data-choix={i}
                data-verdict={essaye ? (c.juste ? 'juste' : 'faux') : undefined}
                className={cx('flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[14.5px] transition-colors', !essaye && 'hover:border-line-strong hover:bg-surface-2')}
                style={{ borderColor: couleur }}
              >
                <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[12px]" style={{ borderColor: couleur, color: couleur }}>
                  {essaye ? (c.juste ? '✓' : '✕') : ''}
                </span>
                <span><MathText text={c.texte} /></span>
              </button>
              {dernier === i && (
                <p className="anim-rise mt-1.5 rounded-xl px-3.5 py-2.5 text-[14px]" style={{ background: c.juste ? 'var(--st-proved-bg)' : 'var(--st-invalid-bg)' }} role="status" data-testid="retour">
                  <MathText text={c.retour} />
                </p>
              )}
            </div>
          );
        })}
      </div>
      {juste && (
        <div className="mt-4 flex justify-end">
          <Button variant="primary" className="px-5" onClick={() => void navigate(suivant ? `/lecture/${suivant.id}` : '/lecture')} data-testid="passage-suivant">
            {suivant ? 'Passage suivant' : 'Terminer la lecture'}
          </Button>
        </div>
      )}
    </section>
  );
}

/** Dernier passage : la chaîne de l'article, telle que le jeu la porte. */
const CHAINE = ['clifford', 'lichnerowicz', 'conditions-bord', 'reilly-spinorielle', 'borne-bord', 'donnees-initiales', 'raulot'] as const;
const ADMIS: readonly { id: string; dit: string }[] = [
  { id: 'decalage', dit: 'Résoudre le problème décalé sur une variété complète' },
  { id: 'jang', dit: 'L’existence du graphe de Jang' },
  { id: 'gain', dit: 'L’identité de Schoen et Yau' },
  { id: 'rayon', dit: 'La majoration de Bär par le rayon hypersphérique' },
  { id: 'partition', dit: 'La borne sur la courbure totale' },
];

function Bilan() {
  const exercises = useGame((s) => s.save.exercises);
  const compris = useGame((s) => s.save.lecture);
  const etats = useEtats();
  const reste = PASSAGES.filter((p) => !compris[p.id] && p.id !== 'bilan');
  const faits = CHAINE.filter((id) => nbValides(id, exercises) > 0).length;
  return (
    <div className="space-y-5 rounded-2xl border border-line bg-surface p-4 md:p-5" data-testid="bilan">
      <section>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <Titre>Ce que tu peux démontrer</Titre>
          <span className="tabular text-[12.5px] text-text-3">{faits} / {CHAINE.length} ouverts</span>
        </div>
        <ol>
          {CHAINE.map((id, i) => {
            const e = CATALOG_BY_ID.get(id)!;
            const ouvert = nbValides(id, exercises) > 0;
            const g = ETATS[etats.get(id)!.id];
            return (
              <li key={id} className="relative flex gap-3 pb-2.5">
                {i < CHAINE.length - 1 && <span aria-hidden className="absolute bottom-0 left-[13px] top-7 w-0.5" style={{ background: ouvert ? 'var(--st-proved)' : 'var(--line-strong)' }} />}
                <span aria-hidden className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full tabular text-[12.5px]" style={ouvert ? { background: 'var(--st-proved-bg)', color: 'var(--st-proved)' } : { background: 'var(--surface-3)' }}>
                  {ouvert ? '✓' : e.n}
                </span>
                <Link to={`/theoreme/${id}`} className="flex-1 rounded-lg px-2 py-0.5 hover:bg-surface-2">
                  <span className="block text-[14.5px] leading-snug"><MathText text={e.name} /></span>
                  <span className="block text-[12.5px]" style={{ color: g.color }}><span aria-hidden>{g.glyph}</span> {g.label}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
      <section>
        <Titre>Ce qui est admis</Titre>
        <ul className="mt-2 space-y-1.5 text-[14px]">
          {ADMIS.map((a) => (
            <li key={a.id} className="flex items-baseline gap-2.5">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: STATUTS.admis.color }} />
              <Link to={`/lecture/${a.id}`} className="hover:underline">{a.dit}</Link>
            </li>
          ))}
        </ul>
      </section>
      {reste.length > 0 && (
        <section>
          <Titre>{reste.length > 8 ? `Il te reste ${reste.length} passages` : 'Passages à reprendre'}</Titre>
          <ul className="mt-2 flex flex-wrap gap-1.5 text-[13px]">
            {reste.slice(0, reste.length > 8 ? 3 : 8).map((p) => (
              <li key={p.id}><Link to={`/lecture/${p.id}`} className="inline-block rounded-lg border border-line px-2.5 py-1 hover:border-accent hover:text-accent"><MathText text={p.titre} /></Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function PourSuivre({ p }: { p: Passage }) {
  const notions = p.notions.filter((n) => DICO_BY_ID.has(n));
  return (
    <section aria-label="Pour suivre ce passage" className="space-y-4">
      <Titre>Pour suivre ce passage</Titre>
      {notions.length > 0 && (
        <div>
          <p className="mb-1.5 text-[13px] text-text-3">Notions</p>
          <div className="flex flex-wrap gap-1.5">{notions.map((n) => <TermChip key={n} id={n} track={VOCABULAIRE} />)}</div>
        </div>
      )}
      <div>
        <p className="mb-1.5 text-[13px] text-text-3">Résultats du jeu</p>
        <ul className="space-y-1">{p.resultats.map((id) => <li key={id}><LienResultat id={id} /></li>)}</ul>
      </div>
      {p.scenes.length > 0 && (
        <div>
          <p className="mb-1.5 text-[13px] text-text-3">Scènes guidées</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {p.scenes.map((id) => {
              const s = SCENE_BY_ID.get(id)!;
              return (
                <li key={id}>
                  <Link to={`/scenes/${id}`} className="tuile flex h-full items-center gap-3 p-2.5" data-scene-liee={id}>
                    <span className="teinte w-[72px] shrink-0 rounded-lg p-1"><Vignette id={s.vignette} /></span>
                    <span className="text-[13.5px] leading-snug">{s.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export function PassagePage() {
  const { id = '' } = useParams();
  const p = PASSAGE_BY_ID.get(id);
  const Figure = useMemo(() => {
    const load = p?.figure ? chargerFigure(p.figure.id) : undefined;
    return load ? lazy(load) : null;
  }, [p]);
  if (!p) return <NotFoundPage />;
  const i = PASSAGES.indexOf(p);
  const [avant, apres] = [PASSAGES[i - 1], PASSAGES[i + 1]];
  const partie = partieDuPassage(id);
  return (
    <TermScope track={VOCABULAIRE}>
      <div className="lecture mx-auto max-w-[1520px] px-4 py-5 md:px-8" key={id} data-lecture={id}>
        <nav aria-label="Plan de l’article" className="lecture-plan">
          <Link to="/lecture" className="mb-3 block text-[13px] text-text-3 hover:text-text">← L’article en entier</Link>
          <Plan courant={id} />
        </nav>
        <details className="lecture-plan-replie rounded-xl border border-line bg-surface">
          <summary className="cursor-pointer px-4 py-2.5 text-[14px]">Passage {i + 1} sur {PASSAGES.length} <span className="text-text-3">· plan de l’article</span></summary>
          <div className="px-3 pb-3">
            <Link to="/lecture" className="mb-2 block px-2 text-[13px] text-text-3">← L’article en entier</Link>
            <Plan courant={id} />
          </div>
        </details>

        <article className="lecture-corps">
          <header className="lecture-tete">
            <p className="text-[13px] text-text-3">
              {partie.titre} · {p.repere ? `${p.repere}, ` : ''}{pagesDe(p.pages)}
            </p>
            <h1 className="mt-1 font-serif text-[28px] leading-tight md:text-[33px]"><MathText text={p.titre} /></h1>
            <p className="mt-2 text-[16px] leading-relaxed text-text-2"><MathText text={p.idee} terms /></p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface px-3 py-4 text-center text-[15px] md:text-[17px]" data-testid="formule">
              <MathText text={`$\\displaystyle ${p.formule}$`} />
            </div>
          </header>

          <aside className="lecture-figure" aria-label={p.figure ? 'Figure à manipuler' : 'Bilan'}>
            {p.figure && Figure ? (
              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="mb-3 flex gap-2.5 text-[14.5px] leading-snug" data-testid="consigne">
                  <span aria-hidden className="mt-px flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-accent text-[var(--bg)]">
                    <svg viewBox="0 0 12 12" className="h-3.5 w-3.5"><path d="M1.6 6h8.8M3.9 3.5 1.4 6l2.5 2.5M8.1 3.5 10.6 6 8.1 8.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  <span><MathText text={p.figure.consigne} /></span>
                </p>
                <Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-sm text-text-2" role="status">Chargement de la figure…</div>}>
                  <Figure />
                </Suspense>
              </div>
            ) : (
              <Bilan />
            )}
          </aside>

          <div className="lecture-suite space-y-7">
            <div className="space-y-3.5 text-[15.5px] leading-relaxed" data-testid="texte">
              {p.texte.map((x, j) => <p key={j}><MathText text={x} terms /></p>)}
            </div>

            {p.notations.length > 0 && (
              <section aria-label="Notations">
                <Titre>Notations</Titre>
                <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[14px]">
                  {p.notations.map(([s, d]) => (
                    <div key={s} className="contents">
                      <dt className="whitespace-nowrap"><MathText text={s} /></dt>
                      <dd className="text-text-2"><MathText text={d} /></dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <Question p={p} suivant={apres} />

            <section className="border-l-[3px] py-0.5 pl-4" style={{ borderColor: STATUTS[p.statut.genre].color }} aria-label="Ce que le jeu en fait" data-statut={p.statut.genre}>
              <EtiquetteStatut genre={p.statut.genre} />
              <p className="mt-1 text-[14.5px]"><MathText text={p.statut.texte} /></p>
              {p.statut.lien && (
                <Link to={p.statut.lien.to} className="mt-1.5 inline-block text-[14px] text-accent hover:underline"><MathText text={p.statut.lien.label} /> →</Link>
              )}
            </section>

            <PourSuivre p={p} />

            <footer className="grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
              {avant ? (
                <Link to={`/lecture/${avant.id}`} className="tuile px-3.5 py-2.5">
                  <span className="block text-[12.5px] text-text-3">← Passage précédent</span>
                  <span className="block font-serif text-[16px] leading-snug"><MathText text={avant.titre} /></span>
                </Link>
              ) : <span className="hidden sm:block" />}
              {apres && (
                <Link to={`/lecture/${apres.id}`} className="tuile px-3.5 py-2.5 sm:text-right">
                  <span className="block text-[12.5px] text-text-3">Passage suivant →</span>
                  <span className="block font-serif text-[16px] leading-snug"><MathText text={apres.titre} /></span>
                </Link>
              )}
            </footer>
            <LienArticle className="inline-block" />
          </div>
        </article>
      </div>
    </TermScope>
  );
}
