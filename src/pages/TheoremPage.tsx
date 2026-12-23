/**
 * Page d'un résultat : l'énoncé d'abord (cadre, hypothèses, conclusion), puis les trois
 * exercices, avec un seul bouton mis en avant. Voir, situer et sourcer tiennent à droite.
 */
import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATALOG_BY_ID, DEMONSTRATION_BY_THEOREM, THEOREM_BY_ID, THEOREM_CATALOG, exercisesOf, WORLDS } from '@/content';
import { LEVEL_LABEL, type Exercise } from '@/content/schema';
import { AUX_TOOLS, theoremLabel, vocabulaireDe, type CatalogEntry } from '@/content/catalog';
import { catalogRef } from '@/content/sources';
import { coursDuResultat, famillePrincipale } from '@/content/matieres';
import { formesPourResultat } from '@/content/formes';
import { ARTICLE, passagesPourResultat, PASSAGES } from '@/content/lecture';
import { SCENES } from '@/content/scenes';
import { plateById, plateImage, SCENE_FOR_THEOREM } from '@/content/atlas';
import { OPERATOR_LESSONS } from '@/content/operateurs';
import { ENTRAINEMENT_DE } from '@/content/entrainement';
import { cx, formatDate, LinkButton, REVIEW_LABEL, VERIFICATION_LABEL } from '@/components/ui';
import { MathText, Prose } from '@/components/Math';
import { CoursChip, teinteDe } from '@/components/matieres';
import { ETATS, useEtats } from '@/components/etats';
import { TermScope } from '@/components/glossary/context';
import { SansHypothese } from '@/panneau/SansHypothese';
import { hasVignette, Vignette } from '@/components/vignettes/Vignette';
import { useGame } from '@/storage/store';
import { autonomyOf } from '@/core/progression/mastery';
import { LAB_LIST } from './LabsPage';
import { toRoman } from './MapPage';
import { NotFoundPage } from './NotFoundPage';

const CONCLUSIONS = [
  ['existence', 'Existence'],
  ['unicite', 'Unicité'],
  ['regularite', 'Régularité'],
  ['stabilite', 'Stabilité'],
  ['autre', 'Aussi'],
] as const;

function Titre({ children, id }: { children: ReactNode; id?: string }) {
  return <h2 id={id} className="font-serif text-[21px] leading-tight">{children}</h2>;
}

/** Une ligne de l'énoncé : son rôle à gauche, le texte à droite. */
function Partie({ role, color, children }: { role: string; color: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-5 gap-y-1 border-l-[3px] py-0.5 pl-4 sm:grid-cols-[92px_minmax(0,1fr)]" style={{ borderColor: color }}>
      <p className="pt-0.5 text-[13px] font-medium" style={{ color }}>{role}</p>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function EtatExercice({ ex }: { ex: Exercise }) {
  const p = useGame((s) => s.save.exercises[ex.id]);
  if (p?.solved) {
    const n = p.bestHintLevel ?? 0;
    return <span className="text-hyp">✓ {n === 0 ? 'Validé sans indice' : `Validé avec ${n} indice${n > 1 ? 's' : ''}`}</span>;
  }
  return <span className="text-text-3">{p ? 'Tenté' : 'À faire'}</span>;
}

function Exercices({ id, self }: { id: string; self: { exclude: string[] } }) {
  const exercises = useGame((s) => s.save.exercises);
  const drafts = useGame((s) => s.save.drafts);
  const items = exercisesOf(id);
  const demo = DEMONSTRATION_BY_THEOREM.get(id);
  const calcul = useGame((s) => s.save.calculs[id]);
  const next = items.find((e) => !exercises[e.id]?.solved)?.id;
  if (!items.length) return <p className="text-sm text-text-2">Les exercices de ce résultat ne sont pas encore rédigés.</p>;
  return (
    <ol className="space-y-2.5">
      {items.map((e, i) => {
        const p = exercises[e.id];
        const here = e.id === next;
        const hasDraft = Boolean(drafts[e.id]) && !p?.solved;
        return (
          <li key={e.id} className={cx('rounded-xl border bg-surface p-4', here ? 'border-accent' : 'border-line')} data-exercice={e.id}>
            <div className="flex gap-3.5">
              <span
                aria-hidden
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[13px]"
                style={p?.solved ? { background: 'var(--st-hyp-bg)', color: 'var(--st-hyp)' } : here ? { background: 'var(--accent)', color: 'var(--bg)' } : { background: 'var(--surface-3)' }}
              >
                {p?.solved ? '✓' : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[12.5px]">
                  <span className="text-text-3">{LEVEL_LABEL[e.level]}</span>
                  <EtatExercice ex={e} />
                </p>
                <h3 className="text-[15.5px] font-medium leading-snug"><MathText text={e.title} /></h3>
                <p className={cx('mt-1 text-[13.5px] leading-relaxed text-text-2', here ? 'line-clamp-4' : 'line-clamp-2')}>
                  <MathText text={e.statement} terms={self} />
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <LinkButton to={`/preuve/${e.id}`} variant={here ? 'primary' : 'outline'}>
                    {hasDraft ? 'Reprendre la preuve' : 'Construire la preuve'}
                  </LinkButton>
                  {p?.solved && e.variant.proof && <LinkButton to={`/preuve/${e.id}?variante=1`}>Variante</LinkButton>}
                  <Link className="text-[13.5px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text" to={`/preuve-libre/${e.id}`}>Preuve libre</Link>
                  {e.proof.purpose === 'demonstration' && (
                    <Link className="text-[13.5px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text" to={`/labo/demonstration?exercice=${e.id}`}>Laboratoire de démonstration</Link>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
      {demo && (
        <li className="rounded-xl border border-line bg-surface p-4" data-testid="demonstration-resultat">
          <div className="flex gap-3.5">
            <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-3 font-serif text-[15px]">∎</span>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] text-text-3">{demo.scope === 'complete' ? 'Démonstration du résultat' : 'Étape clé de la démonstration'}</p>
              <h3 className="text-[15.5px] font-medium leading-snug"><MathText text={demo.title} /></h3>
              <p className="mt-1 text-[13.5px] text-text-2">
                Les exercices ci-dessus appliquent le résultat ; sa démonstration se construit dans le laboratoire, de la preuve modèle à la page blanche.
              </p>
              <LinkButton to={`/labo/demonstration?resultat=${id}`} className="mt-3">Laboratoire de démonstration</LinkButton>
            </div>
          </div>
        </li>
      )}
      <li className="rounded-xl border border-line bg-surface p-4" data-testid="calcul-resultat">
        <div className="flex gap-3.5">
          <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-3 font-mono text-[13px]">=</span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[12.5px] text-text-3">
              <span>Calcul à nombres nouveaux</span>
              {calcul && <span className="text-proved">✓ fait {calcul.fois} fois</span>}
            </p>
            <h3 className="text-[15.5px] font-medium leading-snug"><MathText text={ENTRAINEMENT_DE.get(id)!.titre} /></h3>
            <p className="mt-1 text-[13.5px] text-text-2">Les nombres changent à chaque fois, et la figure trace ce que tu tapes, même quand c’est faux.</p>
            <LinkButton to={`/entrainement/${id}`} className="mt-3">Tirer des nombres</LinkButton>
          </div>
        </div>
      </li>
    </ol>
  );
}

/** Ce que l'on peut regarder ou manipuler : scène guidée, laboratoire, leçon, planches. */
function AVoir({ entry }: { entry: CatalogEntry }) {
  const scenes = SCENES.filter((s) => s.theorems.includes(entry.id));
  const lab = LAB_LIST.find((l) => l.id === entry.lab);
  const lessons = OPERATOR_LESSONS.filter((l) => l.theoremIds.includes(entry.id));
  const plates = (entry.atlas ?? []).map(plateById).filter((p) => p !== undefined);
  const formes = formesPourResultat(entry.id);
  const passages = passagesPourResultat(entry.id);
  if (!scenes.length && !lab && !lessons.length && !plates.length && !formes.length && !passages.length) return null;
  return (
    <section className="space-y-2.5" aria-label="À voir">
      <Titre>Voir</Titre>
      {scenes.map((s) => (
        <Link key={s.id} to={`/scenes/${s.id}`} className="tuile flex items-center gap-3 p-2.5" data-scene-liee={s.id}>
          <span className="teinte w-[88px] shrink-0 rounded-lg p-1"><Vignette id={s.vignette} /></span>
          <span>
            <span className="block text-[12px] text-text-3">Scène guidée</span>
            <span className="block text-[14px] leading-snug">{s.title}</span>
          </span>
        </Link>
      ))}
      {lab && (
        <Link to={`/labo/${lab.id}${SCENE_FOR_THEOREM[entry.id] ? `?scene=${SCENE_FOR_THEOREM[entry.id]}` : ''}`} className="tuile px-3.5 py-2.5">
          <span className="block text-[12px] text-text-3">Laboratoire {lab.tag}</span>
          <span className="block text-[14px] leading-snug">{lab.title}</span>
        </Link>
      )}
      {lessons.map((l) => (
        <div key={l.id} className="tuile px-3.5 py-2.5">
          <span className="block text-[12px] text-text-3">Cours accompagné</span>
          <Link to={`/operateurs/${l.id}`} className="block text-[14px] leading-snug hover:underline"><MathText text={l.title} /></Link>
          <Link to={`/atlas/operateurs/${l.atlasId}`} className="mt-1 block text-[12.5px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text">Manipuler la représentation géométrique</Link>
        </div>
      ))}
      {entry.id === ARTICLE.resultat ? (
        <Link to="/lecture" className="tuile px-3.5 py-2.5" data-testid="lecture-liee">
          <span className="block text-[12px] text-text-3">Lecture guidée</span>
          <span className="block text-[14px] leading-snug">L’article en {PASSAGES.length} passages, avec une figure pour chacun</span>
        </Link>
      ) : passages.length > 0 && (
        <div data-testid="lecture-liee">
          <p className="mb-1.5 text-[12.5px] text-text-3">Dans la lecture de l’article</p>
          <ul className="flex flex-wrap gap-1.5 text-[13px]">
            {passages.slice(0, 4).map((p) => (
              <li key={p.id}><Link to={`/lecture/${p.id}`} className="inline-block rounded-lg border border-line px-2.5 py-1 hover:border-accent hover:text-accent"><MathText text={p.titre} /></Link></li>
            ))}
          </ul>
        </div>
      )}
      {formes.length > 0 && (
        <div data-testid="formes-liees">
          <p className="mb-1.5 text-[12.5px] text-text-3">Dans la galerie de formes</p>
          <ul className="flex flex-wrap gap-1.5 text-[13px]">
            {formes.slice(0, 5).map((f) => (
              <li key={f.id}><Link to={`/formes?forme=${f.id}`} className="inline-block rounded-lg border border-line px-2.5 py-1 hover:border-accent hover:text-accent">{f.nom}</Link></li>
            ))}
          </ul>
        </div>
      )}
      {plates.length > 0 && (
        <div data-testid="atlas-planches">
          <p className="mb-1.5 text-[12.5px] text-text-3">Dans l’atlas</p>
          <ul className="grid grid-cols-2 gap-2">
            {plates.map((p) => (
              <li key={p.n}>
                <Link to={`/atlas/${p.n}`} className="tuile h-full overflow-hidden">
                  <img src={plateImage(p.n, 'mini')} alt="" loading="lazy" className="aspect-[1.6] w-full bg-white object-cover object-top" />
                  <span className="block px-2 py-1.5 text-[12px] leading-tight"><span className="text-text-3">{p.n}.</span> {p.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function LienResultat({ id }: { id: string }) {
  const etat = useEtats().get(id)!;
  const g = ETATS[etat.id];
  return (
    <Link className="group flex items-baseline gap-2 text-[14px] leading-snug" to={`/theoreme/${id}`}>
      <span aria-hidden className="shrink-0 tabular text-[12px]" style={{ color: g.color }}>{g.glyph}</span>
      <span className="group-hover:underline"><MathText text={theoremLabel(id)} /> <span className="sr-only">({g.label})</span></span>
    </Link>
  );
}

function Situer({ entry }: { entry: CatalogEntry }) {
  const apres = THEOREM_CATALOG.filter((t) => t.requires.includes(entry.id));
  const outils = entry.tools ?? [];
  return (
    <section className="space-y-3" aria-label="Situer le résultat">
      <Titre>Avant et après</Titre>
      <div>
        <p className="mb-1 text-[12.5px] text-text-3">Il s’appuie sur</p>
        <ul className="space-y-1">
          {entry.requires.map((r) => <li key={r}><LienResultat id={r} /></li>)}
          {outils.map((tool) => (
            <li key={tool} className="flex items-baseline gap-2 text-[14px] leading-snug text-text-2">
              <span aria-hidden className="shrink-0 tabular text-[12px] text-text-3">·</span>
              <span><MathText text={AUX_TOOLS[tool] ?? tool} /> <span className="text-[12px] text-text-3">(admis)</span></span>
            </li>
          ))}
          {!entry.requires.length && !outils.length && <li className="text-[14px] text-text-2">Rien d’autre dans le jeu : on peut commencer ici.</li>}
        </ul>
      </div>
      {apres.length > 0 && (
        <div>
          <p className="mb-1 text-[12.5px] text-text-3">Il sert à démontrer</p>
          <ul className="space-y-1">{apres.map((t) => <li key={t.id}><LienResultat id={t.id} /></li>)}</ul>
        </div>
      )}
    </section>
  );
}

function Progression({ id }: { id: string }) {
  const exercises = useGame((s) => s.save.exercises);
  const { mastery } = useEtats().get(id)!;
  const items = exercisesOf(id);
  if (!mastery.attempts) return null;
  const autonomie = items.length ? Math.round((items.reduce((s, e) => s + autonomyOf(exercises[e.id]), 0) / items.length) * 100) : 0;
  const lignes = [
    ['Exercices validés', `${mastery.solved} sur 3`],
    ['Tentatives', String(mastery.attempts)],
    ['Autonomie', `${autonomie} %`],
    ['Prochaine révision', formatDate(mastery.nextReview)],
  ];
  return (
    <section aria-label="Ma progression">
      <Titre>Ma progression</Titre>
      <dl className="mt-2 space-y-1 text-[13.5px]">
        {lignes.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2">
            <dt className="text-text-2">{k}</dt>
            <dd className="tabular">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function TheoremPage() {
  const { id = '' } = useParams();
  const entry = CATALOG_BY_ID.get(id);
  const content = THEOREM_BY_ID.get(id);
  const etat = useEtats().get(id);
  const [openHyp, setOpenHyp] = useState<string | null>(null);

  if (!entry || !etat) return <NotFoundPage />;
  const world = WORLDS.find((w) => w.n === entry.world)!;
  const cours = coursDuResultat(id);
  const g = ETATS[etat.id];
  const self = { exclude: [`resultat-${id}`] };

  return (
    <TermScope track={vocabulaireDe(world.track)}>
      <div className="mx-auto max-w-6xl px-5 py-7 md:px-10 md:py-9" key={id} style={teinteDe(famillePrincipale(cours))}>
        <header className="tuile mb-7 overflow-hidden">
          <div className={cx('grid items-stretch', hasVignette(id) && 'md:grid-cols-[minmax(0,1fr)_minmax(220px,32%)]')}>
            <div className="p-6 md:p-7">
              <p className="mb-2 text-[13px] text-text-3">
                <Link to="/carte" className="hover:text-text">Carte</Link> · Monde {toRoman(world.n)}, {world.title} · Résultat {entry.n}
              </p>
              <h1 className="font-serif text-[29px] leading-tight md:text-[36px]"><MathText text={entry.name} /></h1>
              <p className="mt-2 max-w-2xl text-[15.5px] text-text-2"><MathText text={entry.use} /></p>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {cours.map((c) => <CoursChip key={c} id={c} />)}
                <span className="ml-1.5 text-[13px]" style={{ color: g.color }}><span aria-hidden>{g.glyph}</span> {g.label}</span>
              </div>
              {!etat.unlocked && (
                <p className="mt-4 rounded-lg border border-line bg-surface-2 px-3.5 py-2.5 text-[13.5px] text-text-2">
                  <span className="font-medium text-miss">Résultat verrouillé. </span>
                  Il s’ouvre avec un exercice validé sur chacun de ces résultats :{' '}
                  {entry.requires.map((r, i) => (
                    <span key={r}>
                      {i > 0 && ', '}
                      <Link className="text-text underline underline-offset-4" to={`/theoreme/${r}`}><MathText text={theoremLabel(r)} /></Link>
                    </span>
                  ))}
                  . La fiche se lit déjà, et le mode libre ouvre tout.
                </p>
              )}
            </div>
            {hasVignette(id) && (
              <div className="teinte hidden items-center justify-center p-5 md:flex"><Vignette id={id} className="max-w-[320px]" /></div>
            )}
          </div>
        </header>

        {!content ? (
          <p className="text-text-2">La fiche de ce résultat n’est pas encore rédigée.</p>
        ) : (
          <div className="grid gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1fr)_290px]">
            <div className="min-w-0 space-y-9">
              <section className="space-y-5" aria-labelledby="titre-enonce">
                <Titre id="titre-enonce">L’énoncé</Titre>
                <Partie role="Cadre" color="var(--text-3)">
                  <ul className="space-y-1 text-[14.5px] text-text-2">
                    {content.spaces.map((s, i) => <li key={i}><MathText text={s} terms={self} /></li>)}
                  </ul>
                </Partie>
                <Partie role="Hypothèses" color="var(--st-hyp)">
                  <ul className="space-y-1.5 text-[15px]">
                    {content.hypotheses.map((h) => (
                      <li key={h.id}>
                        <MathText text={h.text} terms={self} />
                        {h.whenRemoved && (
                          <button
                            type="button"
                            className="ml-2 cursor-pointer whitespace-nowrap text-[12.5px] text-text-3 underline decoration-line-strong underline-offset-4 hover:text-text"
                            aria-expanded={openHyp === h.id}
                            onClick={() => setOpenHyp(openHyp === h.id ? null : h.id)}
                          >
                            Et sans elle ?
                          </button>
                        )}
                        {openHyp === h.id && h.whenRemoved && (
                          <p className="anim-rise mt-1.5 rounded-lg px-3 py-2 text-[13.5px]" style={{ background: 'var(--st-miss-bg)' }}>
                            <MathText text={h.whenRemoved} terms={self} />
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </Partie>
                <Partie role="Conclusion" color="var(--st-access)">
                  <Prose text={content.statement} className="font-serif text-[18px] leading-relaxed" terms={self} />
                  <dl className="mt-1 space-y-1.5 text-[14px]">
                    {CONCLUSIONS.map(([k, label]) =>
                      content.conclusions[k] ? (
                        <div key={k} className="flex flex-wrap gap-x-2">
                          <dt className="font-medium">{label}.</dt>
                          <dd className="min-w-0 flex-1 basis-60 text-text-2"><MathText text={content.conclusions[k]!} terms={self} /></dd>
                        </div>
                      ) : null,
                    )}
                  </dl>
                </Partie>
              </section>

              <SansHypothese key={`sans-${id}`} theoremId={id} />

              <section aria-labelledby="titre-demontrer">
                <div className="mb-3"><Titre id="titre-demontrer">Démontrer</Titre></div>
                <Exercices id={id} self={self} />
              </section>

              {content.warnings.length > 0 && (
                <section aria-labelledby="titre-vigilance">
                  <Titre id="titre-vigilance">Points de vigilance</Titre>
                  <ul className="mt-2 space-y-1.5 text-[14.5px]">
                    {content.warnings.map((w, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span className="text-miss" aria-hidden>△</span>
                        <span><MathText text={w} terms={self} /></span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="space-y-2.5">
                <details className="group rounded-xl border border-line bg-surface">
                  <summary className="cursor-pointer px-4 py-3 text-[14.5px]">
                    Plan de la démonstration <span className="text-text-3 group-open:hidden">(caché pour te laisser chercher)</span>
                  </summary>
                  <ol className="list-decimal space-y-1 px-4 pb-4 pl-9 text-[14px]">
                    {content.proofOutline.map((s, i) => <li key={i}><MathText text={s} terms={self} /></li>)}
                  </ol>
                </details>
                <details className="rounded-xl border border-line bg-surface">
                  <summary className="cursor-pointer px-4 py-3 text-[14.5px]">Source et vérification</summary>
                  <div className="space-y-1 px-4 pb-4 text-[14px]">
                    <p>{catalogRef(entry)}.</p>
                    <p className="text-text-2">{VERIFICATION_LABEL[content.verification.origin]}. {REVIEW_LABEL[content.verification.review]}.</p>
                    {content.verification.notes && <p className="text-text-2"><MathText text={content.verification.notes} /></p>}
                  </div>
                </details>
              </section>
            </div>

            <aside className="space-y-8">
              <AVoir entry={entry} />
              <section aria-label="Utilité">
                <Titre>À quoi ça sert</Titre>
                <p className="mt-1.5 text-[14px] text-text-2"><MathText text={content.usefulFor} terms={self} /></p>
              </section>
              <Situer entry={entry} />
              <Progression id={id} />
            </aside>
          </div>
        )}
      </div>
    </TermScope>
  );
}
