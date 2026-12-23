/**
 * Calculs à nombres nouveaux : un exercice par résultat, dont les données changent à chaque
 * tirage. Chaque réponse est décidée exactement ; la figure trace ce qui est tapé, juste ou faux.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CATALOG_BY_ID, exercisesOf, THEOREM_CATALOG } from '@/content';
import { ENTRAINEMENT_DE, nouvelleGraine, tirage, type Entrainement } from '@/content/entrainement';
import { coursDuResultat, FAMILLES, famillePrincipale, famillesDe, type FamilleId } from '@/content/matieres';
import { trackOfTheorem } from '@/content/dictionnaire';
import { Button, Card, cx, LinkButton, PageHeader } from '@/components/ui';
import { MathText, Prose } from '@/components/Math';
import { TermScope } from '@/components/glossary/context';
import { Pastille, teinteDe } from '@/components/matieres';
import { useEtats } from '@/components/etats';
import { Vignette } from '@/components/vignettes/Vignette';
import { CheckInput } from '@/components/proof/CheckInput';
import { FigureCalcul } from '@/components/entrainement/FigureCalcul';
import { vueDe, type EtatSaisie } from '@/components/entrainement/vue';
import { SuiteSeance, useSuiteSeance } from '@/components/seance/Suite';
import { useGame } from '@/storage/store';
import { NotFoundPage } from './NotFoundPage';

const adresse = (id: string) => `/entrainement/${id}?n=${nouvelleGraine()}`;

/** Un exercice au hasard, de préférence jamais fait. */
function auHasard(ids: readonly string[], faits: Readonly<Record<string, unknown>>, sauf?: string): string | undefined {
  const autres = ids.filter((id) => id !== sauf);
  const neufs = autres.filter((id) => !faits[id]);
  const choix = neufs.length ? neufs : autres;
  return choix[Math.floor(Math.random() * choix.length)];
}

export function EntrainementsPage() {
  const etats = useEtats();
  const calculs = useGame((s) => s.save.calculs);
  const navigate = useNavigate();
  const [famille, setFamille] = useState<FamilleId | null>(null);
  const [tous, setTous] = useState(false);
  const rows = useMemo(
    () => THEOREM_CATALOG.filter((t) => (tous || etats.get(t.id)!.unlocked) && (!famille || famillesDe(coursDuResultat(t.id)).includes(famille))),
    [etats, famille, tous],
  );
  const hasard = () => {
    const id = auHasard(rows.map((t) => t.id), calculs);
    if (id) void navigate(adresse(id));
  };
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
      <PageHeader title="Calculs à nombres nouveaux">
        Un résultat, des nombres tirés au hasard, et une figure qui trace ce que tu tapes, même quand c’est faux. Les nombres changent à chaque fois.
      </PageHeader>
      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button variant="primary" onClick={hasard} disabled={rows.length === 0} data-testid="calcul-au-hasard">
          Un calcul au hasard
        </Button>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Matière">
          {FAMILLES.filter((f) => THEOREM_CATALOG.some((t) => famillesDe(coursDuResultat(t.id)).includes(f.id))).map((f) => (
            <button key={f.id} type="button" aria-pressed={famille === f.id} onClick={() => setFamille(famille === f.id ? null : f.id)} className={cx('cursor-pointer rounded-full border px-3 py-1', famille === f.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}>
              <Pastille id={f.id} />
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-text-2 md:ml-auto">
          <input type="checkbox" checked={tous} onChange={(e) => setTous(e.target.checked)} />
          Montrer aussi les résultats verrouillés
        </label>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="liste-calculs">
        {rows.map((t) => {
          const fait = calculs[t.id];
          return (
            <li key={t.id}>
              <Link to={`/entrainement/${t.id}`} className="tuile flex h-full items-center gap-3 p-3" style={teinteDe(famillePrincipale(coursDuResultat(t.id)))}>
                <span className="teinte w-[84px] shrink-0 rounded-lg p-1"><Vignette id={t.id} /></span>
                <span className="min-w-0">
                  <span className="block text-[12px] text-text-3"><span className="tabular">{t.n}</span> · <MathText text={t.name} /></span>
                  <span className="mt-0.5 block font-serif text-[16px] leading-snug"><MathText text={ENTRAINEMENT_DE.get(t.id)!.titre} /></span>
                  {fait && (
                    <span className="mt-0.5 block text-[12px] text-proved">
                      ✓ fait {fait.fois} fois{fait.seul > 0 ? `, dont ${fait.seul} sans aide` : ''}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {rows.length === 0 && <p className="text-[14px] text-text-2">Aucun résultat ouvert dans cette matière. Coche « Montrer aussi les résultats verrouillés » pour les voir.</p>}
    </div>
  );
}

export function EntrainementPage() {
  const { id = '' } = useParams();
  const [search] = useSearchParams();
  const [neuf] = useState(nouvelleGraine);
  const e = ENTRAINEMENT_DE.get(id);
  if (!e) return <NotFoundPage />;
  const n = Number(search.get('n') ?? NaN);
  if (!Number.isSafeInteger(n) || n < 0) return <Navigate to={`/entrainement/${id}?n=${neuf}`} replace />;
  return <Exercice key={`${id}:${n}`} e={e} n={n} />;
}

function Exercice({ e, n }: { e: Entrainement; n: number }) {
  const t = useMemo(() => tirage(e, n), [e, n]);
  const entry = CATALOG_BY_ID.get(e.theoremId)!;
  const etats = useEtats();
  const calculs = useGame((s) => s.save.calculs);
  const recordCalcul = useGame((s) => s.recordCalcul);
  const navigate = useNavigate();
  const enSeance = useSuiteSeance() !== null;

  const [etape, setEtape] = useState(0);
  const [saisies, setSaisies] = useState<Record<number, string[]>>({});
  const [verdicts, setVerdicts] = useState<Record<number, EtatSaisie>>({});
  const [aides, setAides] = useState<ReadonlySet<number>>(new Set());
  const [devoile, setDevoile] = useState(false);
  const fini = etape >= t.etapes.length;
  const seul = !devoile && aides.size === 0;
  const questions = useRef<HTMLOListElement>(null);

  // Au clavier, on enchaîne ; sur un téléphone, le clavier ne s'ouvre pas tout seul.
  useEffect(() => {
    if (etape > 0 && window.matchMedia?.('(pointer: fine)').matches) questions.current?.querySelector<HTMLInputElement>('[data-courante] input')?.focus({ preventScroll: true });
  }, [etape]);

  const v = useMemo(() => vueDe(t, saisies, verdicts, etape), [t, saisies, verdicts, etape]);

  const valider = (i: number) => {
    setEtape(i + 1);
    if (i + 1 === t.etapes.length) recordCalcul(e.theoremId, seul);
  };
  const autre = () => {
    const id = auHasard(THEOREM_CATALOG.filter((x) => etats.get(x.id)!.unlocked).map((x) => x.id), calculs, e.theoremId);
    void navigate(adresse(id ?? e.theoremId));
  };
  const preuve = exercisesOf(e.theoremId)[0];

  return (
    <TermScope track={trackOfTheorem(e.theoremId)}>
      <div className="mx-auto max-w-[1240px] px-4 py-6 md:px-8 md:py-8" style={teinteDe(famillePrincipale(coursDuResultat(e.theoremId)))}>
        <header className="mb-5">
          <p className="mb-1.5 text-[13px] text-text-3">
            <Link to="/entrainement" className="hover:text-text">Calculs</Link> · <Link to={`/theoreme/${e.theoremId}`} className="hover:text-text"><MathText text={entry.name} /></Link>
          </p>
          <h1 className="font-serif text-[27px] leading-tight md:text-[32px]"><MathText text={e.titre} /></h1>
          <div className="mt-3 max-w-[860px] border-l-[3px] pl-4" style={{ borderColor: 'color-mix(in srgb, var(--teinte) 65%, transparent)' }}>
            <Prose text={t.enonce} className="font-serif text-[17px] leading-relaxed" terms />
          </div>
        </header>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,540px)]">
          <aside className="min-[1000px]:sticky min-[1000px]:top-4 min-[1000px]:order-2" aria-label="Figure de l’exercice">
            <Card className="p-3">
              <FigureCalcul id={e.theoremId} v={v} />
            </Card>
          </aside>
          <div className="min-w-0">
            <ol ref={questions} className="space-y-4" aria-label="Questions">
              {t.etapes.slice(0, etape + 1).map((q, i) => (
                <li key={i} data-question={i + 1} data-courante={i === etape || undefined} className={cx('rounded-2xl border bg-surface p-4', i === etape ? 'border-line-strong' : 'border-line')}>
                  <p className="mb-1.5 text-[12.5px] text-text-3">
                    Question {i + 1} sur {t.etapes.length}
                  </p>
                  <CheckInput
                    check={q.check}
                    done={i < etape}
                    devoiler
                    onSaisie={(xs) => {
                      setSaisies((s) => ({ ...s, [i]: xs }));
                      setVerdicts((s) => (s[i] === 'faux' ? { ...s, [i]: 'essai' } : s));
                    }}
                    onDevoile={() => setDevoile(true)}
                    onResult={(r) => {
                      if (r.status === 'valide') {
                        setVerdicts((s) => ({ ...s, [i]: 'juste' }));
                        valider(i);
                      } else if (r.status === 'incorrect') setVerdicts((s) => ({ ...s, [i]: 'faux' }));
                    }}
                  />
                  {i < etape ? (
                    <p className="anim-rise mt-2 border-t border-line pt-2 text-[14px] text-text-2" data-testid="correction">
                      <MathText text={q.correction} />
                    </p>
                  ) : (
                    q.aide &&
                    (aides.has(i) ? (
                      <p className="anim-rise mt-3 rounded-xl bg-surface-2 px-3 py-2 text-[14px]" data-testid="coup-de-pouce">
                        <MathText text={q.aide} />
                      </p>
                    ) : (
                      <button type="button" className="mt-3 cursor-pointer text-[13px] text-text-2 underline underline-offset-4 hover:text-text" onClick={() => setAides((s) => new Set(s).add(i))}>
                        Un coup de pouce
                      </button>
                    ))
                  )}
                </li>
              ))}
            </ol>

            {fini && (
              <Card className="anim-rise mt-4 p-4">
                <p className="mb-1 font-semibold text-proved" role="status">{seul ? 'Exercice terminé, sans aide.' : 'Exercice terminé.'}</p>
                <p className="text-[14.5px] leading-relaxed" data-testid="bilan"><MathText text={t.bilan} /></p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <SuiteSeance />
                  <Button variant={enSeance ? 'outline' : 'primary'} onClick={() => void navigate(adresse(e.theoremId))} data-testid="autres-nombres">Mêmes questions, autres nombres</Button>
                  <Button onClick={autre}>Un autre calcul</Button>
                  <LinkButton to={`/theoreme/${e.theoremId}`} variant="ghost">Voir la fiche</LinkButton>
                  {preuve && <LinkButton to={`/preuve/${preuve.id}`} variant="ghost">Construire la preuve</LinkButton>}
                </div>
                <p className="mt-3 text-[12.5px] text-text-3">Un calcul juste ne prouve pas le théorème : il montre que tu sais t’en servir.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </TermScope>
  );
}
