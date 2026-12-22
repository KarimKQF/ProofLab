/**
 * Dictionnaire des notions : recherche insensible aux accents, filtre par matière puis par
 * cours (une notion peut figurer dans plusieurs cours), fiche complète et chemin pour y
 * arriver. Le filtre vit dans l'adresse : un lien peut ouvrir le dictionnaire déjà trié.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { DICO, DICO_BY_ID, searchDico, type ResolvedEntry } from '@/content/dictionnaire';
import { COURS, COURS_BY_ID, coursDeLaFamille, coursDeLaNotion, FAMILLE_BY_ID, FAMILLES, famillesDe, profondeur, type CoursId, type FamilleId } from '@/content/matieres';
import { Card, cx, PageHeader } from '@/components/ui';
import { Filtre } from '@/components/matieres';
import { MathText } from '@/components/Math';
import { EntryView, NumeroDeResultat, TermChip } from '@/components/glossary/EntryView';
import { NotionStatus } from '@/components/glossary/NotionStatus';

/** Notions préalables, de proche en proche (parcours en largeur, sans répétition). */
function learningPath(entry: ResolvedEntry): string[] {
  const out: string[] = [];
  const seen = new Set<string>([entry.id]);
  let frontier = entry.prerequisites ?? [];
  while (frontier.length) {
    const next: string[] = [];
    for (const id of frontier) {
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(id);
      next.push(...(DICO_BY_ID.get(id)?.prerequisites ?? []));
    }
    frontier = next;
  }
  return out.reverse();
}

const nu = (s: string) => s.replace(/\$[^$]*\$/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^[^a-zA-Z]+/, '');
const parNom = (a: ResolvedEntry, b: ResolvedEntry) => nu(a.term).localeCompare(nu(b.term), 'fr');
const lettre = (e: ResolvedEntry) => nu(e.term).charAt(0).toUpperCase() || '#';

interface Groupe {
  id: string;
  title: string | null;
  items: ResolvedEntry[];
}

/** Regroupe : par lettre (tout), par cours (une matière), des bases aux notions avancées (un cours). */
function grouper(list: ResolvedEntry[], famille: FamilleId | null, cours: CoursId | null, cherche: boolean): Groupe[] {
  if (cherche) return [{ id: 'recherche', title: null, items: list }];
  if (cours) return [{ id: cours, title: null, items: [...list].sort((a, b) => profondeur(a.id) - profondeur(b.id) || parNom(a, b)) }];
  const tri = [...list].sort(parNom);
  if (famille)
    return coursDeLaFamille(famille)
      .map((c) => ({ id: c.id, title: c.title, items: tri.filter((e) => coursDeLaNotion(e.id).includes(c.id)) }))
      .filter((g) => g.items.length > 0);
  const lettres = new Map<string, ResolvedEntry[]>();
  for (const e of tri) lettres.set(lettre(e), [...(lettres.get(lettre(e)) ?? []), e]);
  return [...lettres].sort(([a], [b]) => a.localeCompare(b)).map(([l, items]) => ({ id: l, title: l, items }));
}

export function DictionaryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const [query, setQuery] = useState('');
  const entry = id ? DICO_BY_ID.get(id) : undefined;

  const cours = (COURS_BY_ID.has(search.get('cours') as CoursId) ? search.get('cours') : null) as CoursId | null;
  const famille = (FAMILLE_BY_ID.has(search.get('matiere') as FamilleId) ? search.get('matiere') : cours ? COURS_BY_ID.get(cours)!.familles[0] : null) as FamilleId | null;
  const choisir = (f: FamilleId | null, c: CoursId | null) => {
    const next = new URLSearchParams();
    if (f) next.set('matiere', f);
    if (c) next.set('cours', c);
    setSearch(next, { replace: true });
  };

  useEffect(() => {
    if (entry) document.getElementById('fiche')?.scrollIntoView?.({ block: 'start' });
  }, [entry]);

  const trouves = useMemo(() => searchDico(query), [query]);
  // Les effectifs suivent la recherche : on voit où se trouvent les réponses avant de filtrer.
  const effectifs = useMemo(() => {
    const parFamille = new Map<FamilleId, number>();
    const parCours = new Map<CoursId, number>();
    for (const e of trouves) {
      const cs = coursDeLaNotion(e.id);
      for (const c of cs) parCours.set(c, (parCours.get(c) ?? 0) + 1);
      for (const f of famillesDe(cs)) parFamille.set(f, (parFamille.get(f) ?? 0) + 1);
    }
    return { parFamille, parCours };
  }, [trouves]);
  const list = useMemo(
    () =>
      trouves.filter((e) => {
        const cs = coursDeLaNotion(e.id);
        return cours ? cs.includes(cours) : !famille || famillesDe(cs).includes(famille);
      }),
    [trouves, famille, cours],
  );
  const groupes = useMemo(() => grouper(list, famille, cours, Boolean(query.trim())), [list, famille, cours, query]);
  const path = entry ? learningPath(entry) : [];
  const suffixe = search.toString() ? `?${search}` : '';

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-8" data-glossary-page>
      <PageHeader title="Dictionnaire">
        {DICO.length} notions, méthodes et résultats, triés par matière et par cours. Une notion peut appartenir à plusieurs cours.
      </PageHeader>

      <div className="mb-5 space-y-2.5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Matière">
          <Filtre actif={!famille} onClick={() => choisir(null, null)} n={trouves.length} id="tout">Tout</Filtre>
          {FAMILLES.map((f) => (
            <Filtre key={f.id} actif={famille === f.id} onClick={() => (famille === f.id && !cours ? choisir(null, null) : choisir(f.id, null))} n={effectifs.parFamille.get(f.id) ?? 0} color={f.color} id={f.id}>
              {f.title}
            </Filtre>
          ))}
        </div>
        {famille && (
          <div className="anim-rise flex flex-wrap gap-1.5" role="group" aria-label="Cours">
            {COURS.filter((c) => c.familles.includes(famille)).map((c) => (
              <Filtre key={c.id} petit actif={cours === c.id} onClick={() => choisir(famille, cours === c.id ? null : c.id)} n={effectifs.parCours.get(c.id) ?? 0} id={c.id}>
                {c.title}
              </Filtre>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(270px,340px)_minmax(0,1fr)]">
        <div className={cx('space-y-3 lg:sticky lg:top-4 lg:self-start', entry && 'max-lg:order-2')}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chercher une notion…"
            aria-label="Chercher dans le dictionnaire"
            className="w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-[14.5px] outline-none focus:border-accent"
          />
          <Card className="max-h-[60vh] overflow-auto rounded-xl p-2 lg:max-h-[calc(100vh-9rem)]">
            <p className="px-2 pb-1 pt-1 text-[12.5px] text-text-3" role="status">
              {list.length === 0 ? 'Aucune notion ne correspond.' : `${list.length} fiche${list.length > 1 ? 's' : ''}${cours && !query.trim() ? ', des bases aux plus avancées' : ''}`}
            </p>
            {groupes.map((g) => (
              <div key={g.id} className="mb-2">
                {g.title && <p className="px-2 pb-0.5 pt-2 text-[13px] font-medium text-text-2">{g.title}</p>}
                <ul>
                  {g.items.map((e) => (
                    <li key={e.id}>
                      <Link
                        to={`/dictionnaire/${e.id}${suffixe}`}
                        className={cx('flex items-center justify-between gap-2 rounded-md px-2 py-1 text-[14px] hover:bg-surface-2', e.id === id && 'bg-surface-2 text-accent')}
                        data-entree={e.id}
                      >
                        <span>
                          <MathText text={e.term} />
                          <NumeroDeResultat entry={e} />
                        </span>
                        <span className="flex shrink-0 gap-0.5" aria-hidden title={famillesDe(coursDeLaNotion(e.id)).map((f) => FAMILLE_BY_ID.get(f)!.short).join(', ')}>
                          {famillesDe(coursDeLaNotion(e.id)).map((f) => (
                            <span key={f} className="h-2 w-2 rounded-[2px]" style={{ background: FAMILLE_BY_ID.get(f)!.color }} />
                          ))}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Card>
        </div>

        <div id="fiche" className="min-w-0">
          {entry ? (
            <Card className="rounded-xl p-5 md:p-7">
              <div className="mb-2 flex justify-end">
                <NotionStatus id={entry.id} />
              </div>
              <EntryView entry={entry} />
              {path.length > 0 && (
                <section className="mt-6 border-t border-line pt-4">
                  <h3 className="mb-2 text-[13px] font-medium text-text-2">Chemin pour y arriver</h3>
                  <ol className="flex flex-wrap items-center gap-1.5" data-testid="chemin">
                    {path.map((p) => (
                      <li key={p} className="flex items-center gap-1.5">
                        <TermChip id={p} />
                        <span aria-hidden className="text-text-3">→</span>
                      </li>
                    ))}
                    <li className="rounded-full border border-accent px-2.5 py-0.5 text-[12.5px] text-accent">
                      <MathText text={entry.term} />
                    </li>
                  </ol>
                </section>
              )}
            </Card>
          ) : id ? (
            <Card className="rounded-xl p-5">
              <p className="text-[14px]">Cette notion n’existe pas dans le dictionnaire.</p>
              <button type="button" className="mt-2 cursor-pointer text-[13px] text-accent hover:underline" onClick={() => navigate('/dictionnaire')}>
                Revenir au dictionnaire
              </button>
            </Card>
          ) : (
            <Card className="space-y-2.5 rounded-xl p-5 text-[14.5px] text-text-2 md:p-7">
              <p className="font-serif text-[20px] text-text">Choisis une matière, puis une notion.</p>
              <p>Tu peux aussi cliquer un mot souligné en pointillé dans un énoncé du jeu : sa fiche s’ouvre sur place.</p>
              <p>Chaque fiche donne une définition précise, puis ce qu’il faut retenir, un exemple, un contre-exemple, un piège, et souvent la façon de le démontrer. « Chemin pour y arriver » remonte jusqu’aux bases.</p>
              <p>
                Pour suivre un cours du début à la fin, passe plutôt par les <Link to="/matieres" className="text-accent hover:underline">matières</Link>.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
