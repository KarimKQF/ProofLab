/** Démontrer : choisir une façon de travailler, puis un exercice parmi ceux qui sont ouverts. */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { exercisesOf, THEOREM_CATALOG } from '@/content';
import { LEVEL_LABEL, type Level } from '@/content/schema';
import { coursDuResultat, FAMILLES, famillePrincipale, famillesDe, type FamilleId } from '@/content/matieres';
import { cx, PageHeader } from '@/components/ui';
import { MathText } from '@/components/Math';
import { Pastille, teinteDe } from '@/components/matieres';
import { useEtats } from '@/components/etats';
import { Vignette } from '@/components/vignettes/Vignette';
import { useGame } from '@/storage/store';

const MODES = [
  { to: '/labo/demonstration', title: 'Preuve en blocs', body: 'Écrire la démonstration d’un résultat, du modèle à la page blanche.' },
  { to: '/entrainement', title: 'Calculs', body: 'Des nombres nouveaux à chaque fois, et une figure qui trace ta réponse.' },
  { to: '/trouver-erreur', title: 'Trouver l’erreur', body: 'Une étape est fausse : la désigner et dire pourquoi.' },
  { to: '/contre-exemples', title: 'Contre-exemples', body: 'Retirer une hypothèse et construire ce qui casse.' },
  { to: '/examen', title: 'Examen', body: 'Énoncés nouveaux, sans indice, notés sur cinq critères.' },
];

const LEVELS: Level[] = ['facile', 'intermediaire', 'difficile'];

export function DemontrerPage() {
  const etats = useEtats();
  const exercises = useGame((s) => s.save.exercises);
  const [famille, setFamille] = useState<FamilleId | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [locked, setLocked] = useState(false);

  const rows = useMemo(
    () => THEOREM_CATALOG.filter((t) => (locked || etats.get(t.id)!.unlocked) && (!famille || famillesDe(coursDuResultat(t.id)).includes(famille))),
    [etats, famille, locked],
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">
      <PageHeader title="Démontrer">
        Une étape n’est « établie » que si le moteur a validé sa justification. Choisis un exercice ouvert, ou une autre façon de travailler.
      </PageHeader>

      <ul className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {MODES.map((m) => (
          <li key={m.to}>
            <Link to={m.to} className="tuile h-full p-4">
              <span className="block font-serif text-[18px] leading-tight">{m.title}</span>
              <span className="mt-1 block text-[13px] leading-snug text-text-2">{m.body}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Matière">
          {FAMILLES.filter((f) => THEOREM_CATALOG.some((t) => famillesDe(coursDuResultat(t.id)).includes(f.id))).map((f) => (
            <button key={f.id} type="button" aria-pressed={famille === f.id} onClick={() => setFamille(famille === f.id ? null : f.id)} className={cx('cursor-pointer rounded-full border px-3 py-1', famille === f.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}>
              <Pastille id={f.id} />
            </button>
          ))}
        </div>
        <div className="flex gap-1.5" role="group" aria-label="Niveau">
          {LEVELS.map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(level === l ? null : l)} className={cx('cursor-pointer rounded-full border px-3 py-1 text-[12.5px]', level === l ? 'border-text-2 bg-surface-3' : 'border-line text-text-2 hover:border-line-strong')}>
              {LEVEL_LABEL[l]}
            </button>
          ))}
        </div>
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-[13px] text-text-2">
          <input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} />
          Montrer aussi les résultats verrouillés
        </label>
      </div>

      <ul className="space-y-2.5" data-testid="exercices-ouverts">
        {rows.map((t) => (
          <li key={t.id} className="grid items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface p-3 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]" style={teinteDe(famillePrincipale(coursDuResultat(t.id)))}>
            <Link to={`/theoreme/${t.id}`} className="flex items-center gap-3 hover:text-accent">
              <span className="teinte w-[72px] shrink-0 rounded-lg p-1"><Vignette id={t.id} /></span>
              <span className="text-[14.5px] leading-snug"><span className="mr-1.5 tabular text-[12px] text-text-3">{t.n}</span><MathText text={t.name} /></span>
            </Link>
            <ul className="grid gap-1.5 sm:grid-cols-3">
              {exercisesOf(t.id).filter((e) => !level || e.level === level).map((e) => {
                const done = exercises[e.id]?.solved;
                return (
                  <li key={e.id}>
                    <Link to={`/preuve/${e.id}`} className="block h-full rounded-lg border border-line px-3 py-2 hover:border-line-strong hover:bg-surface-2">
                      <span className="flex justify-between text-[11.5px] text-text-3">
                        {LEVEL_LABEL[e.level]}
                        {done && <span className="text-hyp">✓ validé</span>}
                      </span>
                      <span className="line-clamp-2 text-[13px] leading-snug"><MathText text={e.title} /></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="text-[14px] text-text-2">Aucun résultat ouvert dans cette matière. Coche « Montrer aussi les résultats verrouillés » pour les voir.</p>}
    </div>
  );
}
