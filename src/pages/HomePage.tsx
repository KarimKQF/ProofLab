/**
 * Accueil : une seule chose à faire (« Continuer »), le chemin vers l'objectif choisi, puis
 * les matières et quelques scènes. Les statistiques détaillées vivent dans le tableau de bord.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATALOG_BY_ID, EXERCISE_BY_ID, EXERCISES, THEOREM_CATALOG } from '@/content';
import { LEVEL_LABEL } from '@/content/schema';
import { OBJECTIF_BY_ID, OBJECTIFS } from '@/content/objectifs';
import { SCENES } from '@/content/scenes';
import { coursDeLaFamille, coursDeLaScene, coursDuResultat, FAMILLES, famillePrincipale, type CoursId } from '@/content/matieres';
import { cheminVers, nbValides, prochainExercice } from '@/core/parcours/chemin';
import { Button, cx, LinkButton, ProgressBar } from '@/components/ui';
import { MathText } from '@/components/Math';
import { Pastille, teinteDe } from '@/components/matieres';
import { ETATS, useEtats } from '@/components/etats';
import { Vignette } from '@/components/vignettes/Vignette';
import { useReviewQueue } from '@/components/useReviewQueue';
import { useNotionQueue } from '@/components/NotionReview';
import { useGame } from '@/storage/store';
import { GENRE, GenreIcone } from '@/components/seance/genres';
import { useProgramme } from '@/components/seance/useSeance';
import { etapeCourante, minutesRestantes } from '@/core/parcours/seance';

const VIGNETTE_FAMILLE: Record<string, CoursId> = {
  analyse: 'mesure',
  algebre: 'groupes',
  geometrie: 'riemann',
  probabilites: 'probabilites',
  methodes: 'logique',
};

interface Suite {
  eyebrow: string;
  theoremId: string;
  title: string;
  detail: string;
  to: string;
  action: string;
}

/** La prochaine chose à faire : la preuve commencée, sinon le prochain exercice du chemin. */
function useSuite(chemin: string[]): Suite | null {
  const save = useGame((s) => s.save);
  return useMemo(() => {
    const draft = Object.entries(save.drafts)
      .filter(([key, d]) => {
        const id = key.replace(/:variante$/, '');
        return EXERCISE_BY_ID.has(id) && d.graph.placed.length > 0 && (key.endsWith(':variante') ? !save.exercises[id]?.variantSolved : !save.exercises[id]?.solved);
      })
      .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)[0];
    if (draft) {
      const variant = draft[0].endsWith(':variante');
      const ex = EXERCISE_BY_ID.get(draft[0].replace(/:variante$/, ''))!;
      const n = draft[1].graph.placed.length;
      return {
        eyebrow: 'Preuve commencée',
        theoremId: ex.theoremId,
        title: ex.title,
        detail: `${CATALOG_BY_ID.get(ex.theoremId)!.name} · ${LEVEL_LABEL[ex.level]}${variant ? ' · Variante' : ''} · ${n} étape${n > 1 ? 's' : ''} posée${n > 1 ? 's' : ''}`,
        to: `/preuve/${ex.id}${variant ? '?variante=1' : ''}`,
        action: 'Reprendre la preuve',
      };
    }
    const next = prochainExercice(chemin, save.exercises, save.settings.unlockAll);
    const ex = next ? EXERCISE_BY_ID.get(next.exerciseId) : undefined;
    if (!next || !ex) return null;
    const started = nbValides(next.theoremId, save.exercises) > 0;
    return {
      eyebrow: started ? 'Pour approfondir' : 'Prochaine étape',
      theoremId: next.theoremId,
      title: CATALOG_BY_ID.get(next.theoremId)!.name,
      detail: `${LEVEL_LABEL[next.level]} · ${ex.title}`,
      to: started ? `/preuve/${ex.id}` : `/theoreme/${next.theoremId}`,
      action: started ? 'Construire la preuve' : 'Ouvrir la fiche',
    };
  }, [save, chemin]);
}

/**
 * La carte du haut : la prochaine chose à faire, et la séance du jour qui y mène en quatre
 * petites étapes. Un seul bouton principal : la séance, ou la suite quand elle est faite.
 */
function Continuer({ suite }: { suite: Suite | null }) {
  const reviews = useReviewQueue().length;
  const notions = useNotionQueue().length;
  const due = reviews + notions;
  const { seance, etapes, commencer } = useProgramme();
  const navigate = useNavigate();
  const courante = etapeCourante(etapes);
  const finie = seance !== null && courante < 0;
  const famille = suite ? famillePrincipale(coursDuResultat(suite.theoremId)) : 'methodes';
  return (
    <section className="tuile overflow-hidden" style={teinteDe(famille)} aria-label="Continuer" data-testid="continuer">
      <div className="grid items-stretch md:grid-cols-[minmax(0,1fr)_minmax(260px,38%)]">
        <div className="flex flex-col justify-center gap-1 p-6 md:p-8">
          <p className="text-[13px] text-text-2">{suite ? suite.eyebrow : 'Objectif atteint'}</p>
          <h2 className="font-serif text-[27px] leading-tight md:text-[31px]">
            {suite ? <MathText text={suite.title} /> : 'Tous les exercices de ce chemin sont validés.'}
          </h2>
          <p className="text-[14.5px] text-text-2">
            {suite ? <MathText text={suite.detail} /> : 'Choisis un autre objectif ci-dessous, ou passe un examen.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!finie &&
              (seance ? (
                <LinkButton to={etapes[courante]!.to} variant="primary" className="px-6 py-3 text-[15.5px]">Reprendre la séance</LinkButton>
              ) : (
                <Button variant="primary" className="px-6 py-3 text-[15.5px]" onClick={() => void navigate(commencer())} data-testid="commencer-seance">Séance de {minutesRestantes(etapes)} minutes</Button>
              ))}
            <LinkButton to={suite?.to ?? '/examen'} variant={finie ? 'primary' : 'outline'} className="px-4 py-3">{suite?.action ?? 'Passer un examen'}</LinkButton>
            {due > 0 && (
              <LinkButton to="/revision" variant="ghost" className="px-3 py-3">
                {due} révision{due > 1 ? 's' : ''} aujourd’hui
              </LinkButton>
            )}
          </div>
        </div>
        {suite && (
          <div className="teinte hidden items-center justify-center p-5 md:flex">
            <Vignette id={suite.theoremId} className="max-w-[340px]" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-line px-6 py-4 md:px-8" data-testid="seance-du-jour">
        <p className="text-[13.5px] leading-snug">
          <span className="block font-medium">{finie ? 'Séance faite aujourd’hui' : seance ? 'Séance en cours' : 'Dans la séance'}</span>
          <Link to="/seance" className="text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text">{finie ? 'Voir le bilan' : 'Voir ou changer'}</Link>
        </p>
        <ol className="grid min-w-0 flex-1 basis-[300px] grid-cols-2 gap-x-5 gap-y-3 lg:grid-cols-4">
          {etapes.map((e) => (
            <li key={e.genre} className={cx('flex min-w-0 items-center gap-2.5', e.etat === 'passe' && 'opacity-55')}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${GENRE[e.genre].couleur} 18%, var(--surface))`, color: GENRE[e.genre].couleur }}>
                {e.etat === 'fait' ? <span role="img" aria-label="fait">✓</span> : <GenreIcone genre={e.genre} />}
              </span>
              <span className="min-w-0 text-[13px] leading-tight">
                <span className="block font-medium">{GENRE[e.genre].nom}</span>
                <span className="line-clamp-2 text-[12.5px] text-text-2"><MathText text={e.titre} /></span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Le chemin vers l'objectif : un résultat par étape, la prochaine étape au centre. */
function Chemin({ chemin, courant }: { chemin: string[]; courant?: string }) {
  const etats = useEtats();
  const box = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const host = box.current;
    const el = host?.querySelector<HTMLElement>('[data-courant="true"]');
    if (host && el) host.scrollLeft = el.offsetLeft - host.clientWidth / 2 + el.clientWidth / 2;
  }, [courant, chemin]);
  return (
    <ol ref={box} className="relative flex gap-0 overflow-x-auto pb-3 pt-1" data-testid="chemin-objectif">
      {chemin.map((id, i) => {
        const t = CATALOG_BY_ID.get(id)!;
        const e = etats.get(id)!;
        const done = e.mastery.solved > 0;
        const here = id === courant;
        const g = ETATS[e.id];
        return (
          <li key={id} className="flex shrink-0 items-start" data-courant={here}>
            {i > 0 && (
              <svg viewBox="0 0 26 12" className="mt-[38px] h-3 w-[26px] shrink-0" aria-hidden>
                <path d="M1 6h20M17 2l5 4-5 4" fill="none" stroke={done || here ? 'var(--st-proved)' : 'var(--line-strong)'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <Link
              to={`/theoreme/${id}`}
              className={cx('group block w-[134px] rounded-xl p-1.5 text-center hover:bg-surface-2', here && 'bg-surface-2')}
              style={teinteDe(famillePrincipale(coursDuResultat(id)))}
              aria-current={here ? 'step' : undefined}
            >
              <span className={cx('teinte block rounded-lg p-1.5', here && 'teinte-forte')} style={here ? { outline: '2px solid var(--accent)', outlineOffset: 1 } : undefined}>
                <Vignette id={id} className={cx(!done && !here && 'opacity-55')} />
              </span>
              <span className="mt-1.5 block text-[12.5px] leading-tight">
                <MathText text={t.name} />
              </span>
              <span className="mt-0.5 block tabular text-[12px]" style={{ color: g.color }}>
                <span aria-hidden>{g.glyph}</span> {here ? 'Tu es ici' : e.unlocked ? g.label : 'À venir'}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function HomePage() {
  const goal = useGame((s) => s.save.goal);
  const setGoal = useGame((s) => s.setGoal);
  const exercises = useGame((s) => s.save.exercises);
  const seen = useGame((s) => s.save.seenScenes);
  const [choosing, setChoosing] = useState(false);

  const objectif = OBJECTIF_BY_ID.get(goal ?? '') ?? OBJECTIFS[0]!;
  const chemin = useMemo(() => cheminVers(objectif.cibles), [objectif]);
  const suite = useSuite(chemin);
  const acquis = chemin.filter((id) => nbValides(id, exercises) > 0).length;
  const solved = Object.values(exercises).filter((e) => e.solved).length;
  const scenes = useMemo(() => {
    const first = SCENES.find((s) => s.id === objectif.scene);
    const rest = SCENES.filter((s) => s !== first).sort((a, b) => Number(Boolean(seen[a.id])) - Number(Boolean(seen[b.id])));
    return (first ? [first, ...rest] : rest).slice(0, 4);
  }, [objectif, seen]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-10">
      <header className="mb-6">
        <h1 className="font-serif text-[34px] leading-tight md:text-[40px]">ProofLab</h1>
        <p className="mt-1 max-w-2xl font-serif text-[17px] text-text-2">
          Tu ne franchis pas un niveau en connaissant la réponse. Tu le franchis en démontrant pourquoi elle est vraie.
        </p>
      </header>

      <Continuer suite={suite} />

      <section className="mt-9" aria-labelledby="titre-objectif">
        <div className="mb-2 flex flex-wrap items-end justify-between gap-x-5 gap-y-2">
          <div className="min-w-0">
            <h2 id="titre-objectif" className="font-serif text-[22px] leading-tight">Objectif : {objectif.title}</h2>
            <p className="text-[13.5px] text-text-2">
              <MathText text={objectif.body} />
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {objectif.lecture && <LinkButton to="/lecture" variant="primary">Lire l’article</LinkButton>}
            <Button onClick={() => setChoosing((v) => !v)} aria-expanded={choosing}>
              Changer d’objectif
            </Button>
            <LinkButton to="/carte">Ouvrir la carte</LinkButton>
          </div>
        </div>
        {choosing && (
          <ul className="anim-rise mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OBJECTIFS.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => {
                    setGoal(o.id);
                    setChoosing(false);
                  }}
                  aria-pressed={o.id === objectif.id}
                  data-objectif={o.id}
                  className="tuile flex h-full w-full cursor-pointer items-center gap-3 p-3 text-left"
                  style={{ ...teinteDe(famillePrincipale(o.cours)), ...(o.id === objectif.id ? { borderColor: 'var(--accent)' } : {}) }}
                >
                  <span className="teinte w-[92px] shrink-0 rounded-lg p-1">
                    <Vignette id={o.vignette} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-serif text-[16.5px] leading-tight">{o.title}</span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-text-2">
                      <MathText text={o.body} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mb-3 flex items-center gap-3">
          <div className="w-44">
            <ProgressBar value={acquis / chemin.length} label="Résultats de l’objectif entamés avec succès" />
          </div>
          <span className="text-[12.5px] tabular text-text-3">
            {acquis} / {chemin.length} résultats ouverts par une preuve
          </span>
        </div>
        <Chemin chemin={chemin} courant={suite?.theoremId} />
      </section>

      <section className="mt-8" aria-labelledby="titre-matieres">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="titre-matieres" className="font-serif text-[22px]">Par matière</h2>
          <Link to="/matieres" className="shrink-0 whitespace-nowrap text-[13.5px] text-accent hover:underline">Tous les cours →</Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {FAMILLES.map((f) => (
            <li key={f.id} className="last:col-span-2 md:last:col-span-1">
              <Link to={`/matieres?famille=${f.id}`} className="tuile h-full overflow-hidden" style={teinteDe(f.id)} data-famille={f.id}>
                <span className="teinte flex justify-center px-5 py-3">
                  <Vignette id={VIGNETTE_FAMILLE[f.id]!} kind="cours" className="max-w-[150px]" />
                </span>
                <span className="block p-3">
                  <span className="block font-serif text-[16.5px] leading-tight">{f.title}</span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-text-2">{f.body}</span>
                  <span className="mt-1.5 block text-[12px] text-text-3">{coursDeLaFamille(f.id).length} cours</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="titre-scenes">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="titre-scenes" className="font-serif text-[22px]">À voir en deux minutes</h2>
          <Link to="/scenes" className="shrink-0 whitespace-nowrap text-[13.5px] text-accent hover:underline">Toutes les scènes →</Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {scenes.map((s) => {
            const fam = famillePrincipale(coursDeLaScene(s));
            return (
              <li key={s.id}>
                <Link to={`/scenes/${s.id}`} className="tuile h-full overflow-hidden" style={teinteDe(fam)}>
                  <span className="teinte flex justify-center px-6 py-3">
                    <Vignette id={s.vignette} className="max-w-[170px]" />
                  </span>
                  <span className="block p-3">
                    <span className="flex items-center justify-between gap-2">
                      <Pastille id={fam} />
                      {seen[s.id] && <span className="text-[12px] text-proved">✓ vue</span>}
                    </span>
                    <span className="mt-1 block font-serif text-[16px] leading-tight">{s.title}</span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-text-2">
                      <MathText text={s.question} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="mt-9 border-t border-line pt-4 text-[13px] text-text-3">
        {solved} exercice{solved > 1 ? 's' : ''} validé{solved > 1 ? 's' : ''} sur {EXERCISES.length}, {THEOREM_CATALOG.length} résultats dans le jeu.{' '}
        <Link to="/tableau" className="underline hover:text-text">Tableau de bord</Link>. Fonctionne hors ligne : la progression reste sur cet appareil.
      </p>
    </div>
  );
}
