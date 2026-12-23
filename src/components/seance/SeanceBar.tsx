/**
 * Fil de la séance, en haut de la page tant qu'elle est en cours : où l'on en est, et un seul
 * bouton pour la suite. L'étape se coche seule quand l'activité est menée au bout.
 */
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { etapeCourante, minutesRestantes } from '@/core/parcours/seance';
import { Button, cx, LinkButton } from '@/components/ui';
import { MathText } from '@/components/Math';
import { useGame } from '@/storage/store';
import { GENRE, GenreIcone } from './genres';
import { useSeanceDuJour } from './useSeance';

const chemin = (to: string) => to.split('?')[0];

export function SeanceBar() {
  const seance = useSeanceDuJour();
  const marquer = useGame((s) => s.marquerEtape);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Sur l'accueil et la page de la séance, le programme est déjà affiché en entier.
  if (!seance || pathname === '/' || pathname === '/seance') return null;
  const { etapes } = seance;
  const ici = etapes.findIndex((e) => chemin(e.to) === pathname);
  const suite = etapeCourante(etapes);
  // La séance est finie : la barre ne reste que sur la dernière activité, pour ouvrir le bilan.
  if (suite < 0 && ici < 0) return null;

  const montree = ici >= 0 ? ici : suite;
  const e = etapes[montree]!;
  const suivante = suite >= 0 ? etapes[suite]! : null;
  const passer = () => {
    marquer(ici, 'passe');
    const reste = etapes.findIndex((x, i) => i !== ici && x.etat === 'a-faire');
    void navigate(reste >= 0 ? etapes[reste]!.to : '/seance');
  };

  return (
    <div className="border-b border-line bg-surface" data-testid="barre-seance" data-etape-seance={e.genre} data-etat={e.etat} role="region" aria-label="Séance du jour">
      <div className="flex items-center gap-x-4 gap-y-1 px-4 py-2 md:px-6">
        <Link to="/seance" className="flex shrink-0 items-center gap-1.5" aria-label={`Séance du jour, étape ${montree + 1} sur ${etapes.length}. Voir le programme`} title="Voir le programme">
          {etapes.map((x, i) => (
            <span
              key={x.genre}
              className={cx('flex h-7 items-center justify-center rounded-full transition-all', i === montree ? 'w-7' : 'w-2.5')}
              style={
                i === montree
                  ? { background: `color-mix(in srgb, ${GENRE[x.genre].couleur} 22%, var(--surface))`, color: GENRE[x.genre].couleur }
                  : undefined
              }
            >
              {i === montree ? (
                <GenreIcone genre={x.genre} className="h-4 w-4" />
              ) : (
                <span className="h-2 w-2 rounded-full" style={{ background: x.etat === 'fait' ? GENRE[x.genre].couleur : x.etat === 'passe' ? 'var(--text-3)' : 'var(--line-strong)' }} />
              )}
            </span>
          ))}
        </Link>
        <p className="min-w-0 flex-1 truncate text-[13.5px]" role="status">
          {e.etat === 'fait' && ici >= 0 ? (
            <>
              <span className="font-medium text-proved">✓ {GENRE[e.genre].nom} : fait.</span>{' '}
              <span className="hidden text-text-2 sm:inline">{suivante ? `Encore ${minutesRestantes(etapes)} minutes environ.` : 'C’était la dernière étape.'}</span>
            </>
          ) : (
            <>
              <span className="font-medium">{GENRE[e.genre].nom}</span>
              <span className="hidden text-text-2 sm:inline"> · <MathText text={e.titre} /></span>
            </>
          )}
        </p>
        {ici < 0 && suivante ? (
          <LinkButton to={suivante.to} className="shrink-0 !py-1.5">Reprendre la séance</LinkButton>
        ) : e.etat === 'a-faire' ? (
          <Button variant="ghost" className="shrink-0 !px-2.5 !py-1.5" onClick={passer}>Passer</Button>
        ) : suivante ? (
          <LinkButton to={suivante.to} variant="primary" className="shrink-0 !py-1.5">
            {GENRE[suivante.genre].nom} <span aria-hidden>→</span>
          </LinkButton>
        ) : (
          <LinkButton to="/seance" variant="primary" className="shrink-0 !py-1.5">Voir le bilan</LinkButton>
        )}
      </div>
    </div>
  );
}
