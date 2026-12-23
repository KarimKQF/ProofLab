/**
 * Séance du jour : quatre étapes d'environ un quart d'heure en tout, choisies autour de la
 * preuve du jour. On peut en changer une, en passer une, ou s'arrêter : rien n'est perdu.
 */
import { useNavigate } from 'react-router-dom';
import { etapeCourante, jourLocal, minutesRestantes } from '@/core/parcours/seance';
import { Button, Card, cx, LinkButton, PageHeader } from '@/components/ui';
import { MathText } from '@/components/Math';
import { NotionReview } from '@/components/NotionReview';
import { GENRE, GenreIcone } from '@/components/seance/genres';
import { SuiteSeance } from '@/components/seance/Suite';
import { useProgramme, useSeanceDuJour } from '@/components/seance/useSeance';
import { DAY } from '@/core/progression/srs';
import type { EtapeSeance } from '@/storage/save';
import { useGame } from '@/storage/store';

const ETAT_LABEL: Record<EtapeSeance['etat'], string> = { 'a-faire': '', fait: '✓ fait', passe: 'passée' };

function Ligne({ e, courante, onChanger }: { e: EtapeSeance; courante: boolean; onChanger?: () => void }) {
  const g = GENRE[e.genre];
  return (
    <li
      className={cx('flex items-start gap-3.5 rounded-2xl border bg-surface p-4', courante ? 'border-line-strong' : 'border-line', e.etat === 'passe' && 'opacity-60')}
      data-etape-programme={e.genre}
      data-etat={e.etat}
    >
      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${g.couleur} 18%, var(--surface))`, color: g.couleur }}>
        <GenreIcone genre={e.genre} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2.5 text-[12.5px] text-text-3">
          <span className="text-[13.5px] font-medium text-text">{g.nom}</span>
          <span className="tabular">{e.minutes} min</span>
          <span className={cx('ml-auto', e.etat === 'fait' && 'text-proved')}>{ETAT_LABEL[e.etat]}</span>
        </p>
        <p className="mt-0.5 font-serif text-[17.5px] leading-snug"><MathText text={e.titre} /></p>
        <p className="mt-0.5 text-[13.5px] text-text-2"><MathText text={e.raison} /></p>
        {onChanger && e.etat === 'a-faire' && (
          <button type="button" onClick={onChanger} className="mt-1.5 cursor-pointer text-[13px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text" data-changer={e.genre}>
            Autre chose
          </button>
        )}
      </div>
    </li>
  );
}

export function SeancePage() {
  const { seance, etapes, commencer, changer, encore } = useProgramme();
  const seances = useGame((s) => s.save.seances);
  const now = useGame((s) => s.now);
  const navigate = useNavigate();
  const courante = etapeCourante(etapes);
  const finie = seance !== null && courante < 0;
  const faites = etapes.filter((e) => e.etat === 'fait').length;
  const recentes = Object.keys(seances).filter((j) => j > jourLocal(now() - 7 * DAY)).length;
  const duree = seance?.fin ? Math.max(1, Math.round((seance.fin - seance.debut) / 60000)) : null;

  return (
    <div className="mx-auto max-w-3xl px-5 py-8 md:px-10">
      <PageHeader title={finie ? 'Séance terminée' : 'Séance du jour'}>
        {finie
          ? `${faites} étape${faites > 1 ? 's' : ''} sur ${etapes.length} menée${faites > 1 ? 's' : ''} au bout${duree && duree < 180 ? `, en ${duree} minute${duree > 1 ? 's' : ''}` : ''}.`
          : 'Un quart d’heure environ : se souvenir, voir, calculer, puis démontrer.'}
      </PageHeader>
      <ol className="space-y-3" data-testid="programme-seance">
        {etapes.map((e, i) => (
          <Ligne key={e.genre} e={e} courante={i === courante} onChanger={() => changer(e.genre)} />
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {finie ? (
          <>
            <LinkButton to="/" variant="primary" className="px-6 py-3">Revenir à l’accueil</LinkButton>
            <Button className="px-4 py-3" onClick={encore}>Composer une autre séance</Button>
          </>
        ) : seance ? (
          <>
            <LinkButton to={etapes[courante]!.to} variant="primary" className="px-6 py-3 text-[15.5px]">Continuer</LinkButton>
            <span className="text-[13.5px] text-text-2">Encore {minutesRestantes(etapes)} minutes environ.</span>
          </>
        ) : (
          <>
            <Button variant="primary" className="px-6 py-3 text-[15.5px]" onClick={() => void navigate(commencer())} data-testid="commencer-seance">Commencer</Button>
            <span className="text-[13.5px] text-text-2">Tu peux passer une étape ou t’arrêter quand tu veux.</span>
          </>
        )}
      </div>
      {recentes > 0 && (
        <p className="mt-6 text-[13px] text-text-3">
          {recentes} séance{recentes > 1 ? 's' : ''} ces sept derniers jours. Il n’y a rien à entretenir : une pause ne coûte rien.
        </p>
      )}
    </div>
  );
}

/** Première étape : quelques notions, celles du programme, qu'elles soient déjà dans les révisions ou non. */
export function SeanceNotionsPage() {
  const seance = useSeanceDuJour();
  const navigate = useNavigate();
  const etape = seance?.etapes.find((e) => e.genre === 'revoir');
  return (
    <div className="mx-auto max-w-3xl px-5 py-8 md:px-10">
      <PageHeader title="Se souvenir">Réponds de mémoire, puis compare avec la fiche. L’effort de rappel compte plus que la réponse.</PageHeader>
      {etape ? (
        <NotionReview ids={etape.ref.split(' ')} onClose={() => void navigate('/seance')} fin={<SuiteSeance />} />
      ) : (
        <Card className="p-5">
          <p className="mb-3 text-[14.5px]">Aucune séance en cours aujourd’hui.</p>
          <LinkButton to="/seance" variant="primary">Voir la séance du jour</LinkButton>
        </Card>
      )}
    </div>
  );
}
