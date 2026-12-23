/**
 * Matières : les cours rangés par famille, puis la page d'un cours (question, notions dans
 * l'ordre d'apprentissage, résultats, figures, cours voisins). Une notion peut figurer dans
 * plusieurs cours ; c'est la même fiche partout.
 */
import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  contenuDuCours,
  COURS,
  COURS_BY_ID,
  coursDeLaFamille,
  coursDeLaNotion,
  coursVoisins,
  FAMILLE_BY_ID,
  FAMILLES,
  profondeur,
  type Cours,
  type CoursId,
  type FamilleId,
} from '@/content/matieres';
import { OPERATOR_PLATES } from '@/components/operator-atlas/data';
import { plateImage } from '@/content/atlas';
import { searchDico } from '@/content/dictionnaire';
import { cx, PageHeader } from '@/components/ui';
import { MathText } from '@/components/Math';
import { CoursChip, Pastille, ResultatCarte, teinteDe } from '@/components/matieres';
import { useEtats } from '@/components/etats';
import { Vignette } from '@/components/vignettes/Vignette';
import { TermChip } from '@/components/glossary/EntryView';
import { LAB_LIST } from './LabsPage';
import { NotFoundPage } from './NotFoundPage';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n > 1 ? many : one}`;

function CoursTuile({ cours }: { cours: Cours }) {
  const c = contenuDuCours(cours.id);
  const figures = c.planches.length + c.planchesOperateurs.length + c.scenes.length + c.labos.length;
  return (
    <Link to={`/matieres/${cours.id}`} className="tuile flex h-full items-center gap-3 p-3" style={teinteDe(cours.familles[0])} data-cours={cours.id}>
      <span className="teinte w-[104px] shrink-0 rounded-lg p-1.5">
        <Vignette id={cours.id} kind="cours" />
      </span>
      <span className="min-w-0">
        <span className="block font-serif text-[17px] leading-tight">{cours.title}</span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-text-2">
          <MathText text={cours.subtitle} />
        </span>
        <span className="mt-1 block text-[12px] text-text-3">
          {plural(c.notions.length, 'notion')} · {plural(c.resultats.length, 'résultat')} · {plural(figures, 'figure')}
        </span>
      </span>
    </Link>
  );
}

export function MatieresPage() {
  const [params, setParams] = useSearchParams();
  const famille = (FAMILLES.find((f) => f.id === params.get('famille'))?.id ?? null) as FamilleId | null;
  const [query, setQuery] = useState('');
  const found = useMemo(() => (query.trim() ? searchDico(query).slice(0, 12) : []), [query]);
  const shown = famille ? [FAMILLE_BY_ID.get(famille)!] : FAMILLES;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
      <PageHeader title="Matières">
        {COURS.length} cours en cinq familles. Une notion peut appartenir à plusieurs cours : l’espérance conditionnelle, par exemple, relève des probabilités et des espaces de Hilbert.
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Famille affichée">
          <button
            type="button"
            aria-pressed={!famille}
            onClick={() => setParams({}, { replace: true })}
            className={cx('cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px]', !famille ? 'border-text-2 bg-surface-3' : 'border-line text-text-2 hover:border-line-strong')}
          >
            Toutes
          </button>
          {FAMILLES.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={famille === f.id}
              data-famille={f.id}
              onClick={() => setParams({ famille: f.id }, { replace: true })}
              className={cx('cursor-pointer rounded-full border px-3 py-1.5', famille === f.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}
            >
              <Pastille id={f.id} />
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Où se trouve une notion ?"
          aria-label="Chercher à quels cours appartient une notion"
          className="min-w-[15rem] flex-1 rounded-full border border-line-strong bg-surface-2 px-4 py-1.5 text-[14px] outline-none focus:border-accent"
        />
      </div>

      {query.trim() && (
        <ul className="anim-rise mb-7 divide-y divide-line rounded-xl border border-line bg-surface" data-testid="recherche-cours">
          {found.length === 0 && <li className="p-3 text-[13.5px] text-text-2">Aucune notion ne correspond.</li>}
          {found.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-2">
              <Link to={`/dictionnaire/${e.id}`} className="min-w-[11rem] text-[14.5px] hover:text-accent hover:underline">
                <MathText text={e.term} />
              </Link>
              <span className="flex flex-wrap gap-1.5">
                {coursDeLaNotion(e.id).map((c) => (
                  <CoursChip key={c} id={c} />
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-9">
        {shown.map((f) => {
          const list = coursDeLaFamille(f.id);
          const own = list.filter((c) => c.familles[0] === f.id);
          const shared = list.filter((c) => c.familles[0] !== f.id);
          return (
            <section key={f.id} aria-labelledby={`famille-${f.id}`} data-testid={`famille-${f.id}`}>
              <div className="mb-3 flex items-center gap-3">
                <span aria-hidden className="h-4 w-4 rounded" style={{ background: f.color }} />
                <h2 id={`famille-${f.id}`} className="font-serif text-[23px] leading-none">{f.title}</h2>
                <span className="hidden text-[13.5px] text-text-3 sm:inline">{f.body}</span>
              </div>
              <ul className="grid gap-3 md:grid-cols-2">
                {own.map((c) => (
                  <li key={c.id}>
                    <CoursTuile cours={c} />
                  </li>
                ))}
              </ul>
              {shared.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[13px] text-text-3">
                  Aussi concernés :
                  {shared.map((c) => (
                    <CoursChip key={c.id} id={c.id} />
                  ))}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

const PALIERS = ['Pour commencer', 'Ensuite', 'Pour aller plus loin'] as const;

/** Trois paliers de notions, selon leur profondeur dans le graphe des notions préalables. */
function paliers(id: CoursId) {
  const notions = contenuDuCours(id).notions;
  const depths = [...new Set(notions.map((n) => profondeur(n.id)))].sort((a, b) => a - b);
  const cut1 = depths[Math.ceil(depths.length / 3) - 1] ?? 0;
  const cut2 = depths[Math.ceil((2 * depths.length) / 3) - 1] ?? cut1;
  return [
    notions.filter((n) => profondeur(n.id) <= cut1),
    notions.filter((n) => profondeur(n.id) > cut1 && profondeur(n.id) <= cut2),
    notions.filter((n) => profondeur(n.id) > cut2),
  ];
}

function Titre({ children, n }: { children: string; n?: number }) {
  return (
    <h2 className="mb-3 font-serif text-[21px]">
      {children}
      {n !== undefined && <span className="ml-2 font-sans text-[13px] text-text-3">{n}</span>}
    </h2>
  );
}

export function CoursPage() {
  const { id = '' } = useParams();
  const cours = COURS_BY_ID.get(id as CoursId);
  const etats = useEtats();
  const [allPlates, setAllPlates] = useState(false);
  if (!cours) return <NotFoundPage />;
  const c = contenuDuCours(cours.id);
  const apres = COURS.filter((x) => x.avant.includes(cours.id));
  const voisins = coursVoisins(cours.id).slice(0, 4);
  const niveaux = paliers(cours.id);
  const planches = allPlates ? c.planches : c.planches.slice(0, 8);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10" style={teinteDe(cours.familles[0])} data-testid="page-cours" data-cours-ouvert={cours.id}>
      <header className="teinte mb-8 grid items-center gap-5 rounded-2xl p-5 md:grid-cols-[minmax(0,1fr)_260px] md:p-7">
        <div>
          <p className="mb-1.5 flex flex-wrap items-center gap-3 text-[13px]">
            <Link to="/matieres" className="text-text-2 hover:text-text">Matières</Link>
            {cours.familles.map((f) => (
              <Pastille key={f} id={f} />
            ))}
          </p>
          <h1 className="font-serif text-[31px] leading-tight md:text-[36px]">{cours.title}</h1>
          <p className="mt-1 text-[15px] text-text-2"><MathText text={cours.subtitle} /></p>
          <p className="mt-3 font-serif text-[19px] leading-snug"><MathText text={cours.question} /></p>
        </div>
        <Vignette id={cours.id} kind="cours" className="hidden md:block" />
      </header>

      {(cours.avant.length > 0 || apres.length > 0) && (
        <div className="mb-8 grid gap-3 text-[13px] sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-text-3">À voir avant</p>
            <div className="flex flex-wrap gap-1.5">
              {cours.avant.length ? cours.avant.map((x) => <CoursChip key={x} id={x} />) : <span className="text-text-2">Rien : on peut commencer ici.</span>}
            </div>
          </div>
          {apres.length > 0 && (
            <div>
              <p className="mb-1.5 text-text-3">Sert ensuite pour</p>
              <div className="flex flex-wrap gap-1.5">{apres.map((x) => <CoursChip key={x.id} id={x.id} />)}</div>
            </div>
          )}
        </div>
      )}

      {c.scenes.length > 0 && (
        <section className="mb-9">
          <Titre>Commencer par une scène</Titre>
          <ul className="grid gap-3 md:grid-cols-2">
            {c.scenes.map((s) => (
              <li key={s.id}>
                <Link to={`/scenes/${s.id}`} className="tuile flex h-full items-center gap-3 p-3">
                  <span className="teinte w-[104px] shrink-0 rounded-lg p-1.5"><Vignette id={s.vignette} /></span>
                  <span>
                    <span className="block font-serif text-[17px] leading-tight">{s.title}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-text-2"><MathText text={s.question} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-9" data-testid="notions-du-cours">
        <Titre n={c.notions.length}>Notions, dans l’ordre</Titre>
        <div className="space-y-4">
          {niveaux.map((list, i) =>
            list.length === 0 ? null : (
              <div key={PALIERS[i]}>
                <p className="mb-1.5 text-[13px] text-text-3">{PALIERS[i]}</p>
                <div className="flex flex-wrap gap-1.5">
                  {list.map((n) => (
                    <TermChip key={n.id} id={n.id} />
                  ))}
                </div>
              </div>
            ),
          )}
        </div>
        <p className="mt-3.5 text-[13.5px]">
          <Link to={`/dictionnaire?cours=${cours.id}`} className="text-accent hover:underline">Lire toutes ces définitions dans le dictionnaire →</Link>
        </p>
      </section>

      {c.resultats.length > 0 && (
        <section className="mb-9">
          <Titre n={c.resultats.length}>Résultats à démontrer</Titre>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {c.resultats.map((t) => (
              <li key={t.id}>
                <ResultatCarte entry={t} etat={etats.get(t.id)!} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {(c.planches.length > 0 || c.planchesOperateurs.length > 0 || c.labos.length > 0) && (
        <section className="mb-9">
          <Titre n={c.planches.length + c.planchesOperateurs.length + c.labos.length}>Figures à manipuler</Titre>
          {(c.labos.length > 0 || c.planchesOperateurs.length > 0) && (
            <ul className="mb-3 flex flex-wrap gap-2">
              {c.labos.map((k) => {
                const lab = LAB_LIST.find((x) => x.id === k);
                return lab ? (
                  <li key={k}>
                    <Link to={`/labo/${k}`} className="tuile px-3.5 py-2 text-[13.5px]">Laboratoire {lab.tag} · {lab.title}</Link>
                  </li>
                ) : null;
              })}
              {c.planchesOperateurs.map((k) => {
                const pl = OPERATOR_PLATES.find((x) => x.id === k);
                return pl ? (
                  <li key={k}>
                    <Link to={`/atlas/operateurs/${k}`} className="tuile px-3.5 py-2 text-[13.5px]"><MathText text={pl.title} /></Link>
                  </li>
                ) : null;
              })}
            </ul>
          )}
          {planches.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {planches.map((p) => (
                <li key={p.n}>
                  <Link to={`/atlas/${p.n}`} className="tuile h-full overflow-hidden">
                    <img src={plateImage(p.n, 'mini')} alt="" loading="lazy" className="w-full bg-white" style={{ aspectRatio: '841.89 / 595.28' }} />
                    <span className="block px-2.5 py-2 text-[13px] leading-snug">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {c.planches.length > 8 && (
            <button type="button" onClick={() => setAllPlates((v) => !v)} className="mt-3 cursor-pointer text-[13.5px] text-accent hover:underline">
              {allPlates ? 'Montrer moins de planches' : `Montrer les ${c.planches.length} planches`}
            </button>
          )}
        </section>
      )}

      {voisins.length > 0 && (
        <section>
          <Titre>À la croisée d’autres cours</Titre>
          <ul className="grid gap-3 md:grid-cols-2">
            {voisins.map((v) => (
              <li key={v.cours.id} className="rounded-xl border border-line bg-surface p-3.5" style={teinteDe(v.cours.familles[0])}>
                <p className="mb-2 flex items-center justify-between gap-2">
                  <CoursChip id={v.cours.id} />
                  <span className="text-[12px] text-text-3">{plural(v.communs.length, 'notion commune', 'notions communes')}</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {v.communs.slice(0, 6).map((n) => (
                    <TermChip key={n.id} id={n.id} />
                  ))}
                  {v.communs.length > 6 && <span className="self-center text-[12px] text-text-3">…</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
