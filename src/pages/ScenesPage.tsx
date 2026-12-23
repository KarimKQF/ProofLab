/** Scènes guidées : la liste, et la page d'une scène (figure en grand, guide à droite). */
import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SCENE_BY_ID, SCENES } from '@/content/scenes';
import { coursDeLaScene, FAMILLES, famillePrincipale, famillesDe, type FamilleId } from '@/content/matieres';
import { DICO_BY_ID } from '@/content/dictionnaire';
import { formesPourScene } from '@/content/formes';
import { passagesPourScene } from '@/content/lecture';
import { plateById, plateImage } from '@/content/atlas';
import { cx, PageHeader } from '@/components/ui';
import { MathText } from '@/components/Math';
import { CoursChip, Pastille, teinteDe } from '@/components/matieres';
import { TermChip } from '@/components/glossary/EntryView';
import { Vignette } from '@/components/vignettes/Vignette';
import { sceneLoader } from '@/scenes/registry';
import { useGame } from '@/storage/store';
import { NotFoundPage } from './NotFoundPage';

const LECTURE = [
  ['Prédire', 'Tu réponds avant de voir.'],
  ['Manipuler', 'Un seul geste à la fois.'],
  ['Comprendre', 'La formule, aux couleurs de la figure.'],
  ['Démontrer', 'Le lien vers la preuve, et les limites du dessin.'],
] as const;

export function ScenesPage() {
  const seen = useGame((s) => s.save.seenScenes);
  const [famille, setFamille] = useState<FamilleId | null>(null);
  const list = SCENES.filter((s) => !famille || famillesDe(coursDeLaScene(s)).includes(famille));
  const count = SCENES.filter((s) => seen[s.id]).length;
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
      <PageHeader title="Scènes guidées">
        Une question, une figure en grand, quelques gestes. Chaque scène prend deux à trois minutes ; {count} sur {SCENES.length} vue{count > 1 ? 's' : ''}.
      </PageHeader>
      <ol className="mb-6 grid grid-cols-2 gap-x-5 gap-y-2 text-[13.5px] md:grid-cols-4">
        {LECTURE.map(([t, b], i) => (
          <li key={t} className="flex gap-2.5">
            <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-3 tabular text-[12px]">{i + 1}</span>
            <span><span className="font-medium">{t}.</span> <span className="text-text-2">{b}</span></span>
          </li>
        ))}
      </ol>
      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Matière">
        {FAMILLES.filter((f) => SCENES.some((s) => famillesDe(coursDeLaScene(s)).includes(f.id))).map((f) => (
          <button key={f.id} type="button" aria-pressed={famille === f.id} onClick={() => setFamille(famille === f.id ? null : f.id)} className={cx('cursor-pointer rounded-full border px-3 py-1', famille === f.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}>
            <Pastille id={f.id} />
          </button>
        ))}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => {
          const fam = famillePrincipale(coursDeLaScene(s));
          return (
            <li key={s.id}>
              <Link to={`/scenes/${s.id}`} className="tuile h-full overflow-hidden" style={teinteDe(fam)} data-scene-carte={s.id}>
                <span className="teinte flex justify-center px-8 py-4">
                  <Vignette id={s.vignette} className="max-w-[210px]" />
                </span>
                <span className="block p-4">
                  <span className="mb-1 flex items-center justify-between gap-2">
                    <Pastille id={fam} />
                    <span className="text-[12px] text-text-3">{seen[s.id] ? <span className="text-proved">✓ vue</span> : s.relief ? 'en 3D' : ''}</span>
                  </span>
                  <span className="block font-serif text-[19px] leading-tight">{s.title}</span>
                  <span className="mt-1 block text-[13.5px] leading-snug text-text-2"><MathText text={s.question} /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ScenePage() {
  const { id = '' } = useParams();
  const info = SCENE_BY_ID.get(id);
  const Figure = useMemo(() => {
    const load = sceneLoader(id);
    return load ? lazy(load) : null;
  }, [id]);
  if (!info || !Figure) return <NotFoundPage />;
  const cours = coursDeLaScene(info);
  const i = SCENES.indexOf(info);
  const next = SCENES[(i + 1) % SCENES.length]!;
  const notions = info.notions.filter((n) => DICO_BY_ID.has(n));
  const plates = (info.plates ?? []).map(plateById).filter((p) => p !== undefined);
  const formes = formesPourScene(id);
  const passages = passagesPourScene(id);
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 md:px-8" key={id}>
      <header className="mb-4">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <Link to="/scenes" className="mr-1 text-[13px] text-text-3 hover:text-text">Scènes</Link>
          {cours.map((c) => (
            <CoursChip key={c} id={c} />
          ))}
        </div>
        <h1 className="font-serif text-[27px] leading-tight md:text-[32px]">{info.title}</h1>
      </header>
      <Suspense fallback={<div className="flex h-[50vh] items-center justify-center text-sm text-text-2" role="status">Chargement de la scène…</div>}>
        <Figure />
      </Suspense>
      <footer className="mt-9 grid gap-6 border-t border-line pt-5 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-4">
          {notions.length > 0 && (
            <div>
              <p className="mb-1.5 text-[13px] text-text-3">Notions de la scène</p>
              <div className="flex flex-wrap gap-1.5">
                {notions.map((n) => (
                  <TermChip key={n} id={n} />
                ))}
              </div>
            </div>
          )}
          {formes.length > 0 && (
            <div>
              <p className="mb-1.5 text-[13px] text-text-3">Dans la galerie de formes</p>
              <ul className="flex flex-wrap gap-1.5 text-[13px]">
                {formes.map((f) => (
                  <li key={f.id}><Link to={`/formes?forme=${f.id}`} className="inline-block rounded-lg border border-line px-2.5 py-1 hover:border-accent hover:text-accent">{f.nom}</Link></li>
                ))}
              </ul>
            </div>
          )}
          {passages.length > 0 && (
            <div data-testid="passages-lies">
              <p className="mb-1.5 text-[13px] text-text-3">Dans la lecture de l’article</p>
              <ul className="flex flex-wrap gap-1.5 text-[13px]">
                {passages.map((p) => (
                  <li key={p.id}><Link to={`/lecture/${p.id}`} className="inline-block rounded-lg border border-line px-2.5 py-1 hover:border-accent hover:text-accent"><MathText text={p.titre} /></Link></li>
                ))}
              </ul>
            </div>
          )}
          {plates.length > 0 && (
            <div>
              <p className="mb-1.5 text-[13px] text-text-3">Dans l’atlas</p>
              <ul className="flex flex-wrap gap-2.5">
                {plates.map((p) => (
                  <li key={p.n}>
                    <Link to={`/atlas/${p.n}`} className="tuile flex items-center gap-2.5 overflow-hidden pr-3 text-[13px]">
                      <img src={plateImage(p.n, 'mini')} alt="" loading="lazy" className="h-14 w-20 bg-white object-cover" />
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Link to={`/scenes/${next.id}`} className="tuile flex items-center gap-3 self-start p-3" style={teinteDe(famillePrincipale(coursDeLaScene(next)))}>
          <span className="teinte w-[92px] rounded-lg p-1"><Vignette id={next.vignette} /></span>
          <span>
            <span className="block text-[12.5px] text-text-3">Scène suivante</span>
            <span className="font-serif text-[16.5px]">{next.title}</span>
          </span>
        </Link>
      </footer>
    </div>
  );
}
