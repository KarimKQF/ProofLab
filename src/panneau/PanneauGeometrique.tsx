/**
 * Panneau géométrique d'une preuve : la figure, les situations à essayer, ce que la figure
 * constate sur la ligne regardée, et sa réponse à une étape essayée, refusée, ou à une
 * hypothèse retirée. À sa place, dans un tiroir sur un écran étroit, ou en grand.
 */
import { Component, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { MathText } from '@/components/Math';
import { cx } from '@/components/ui';
import { isGiven, type NodeId } from '@/core/proof-engine/engine';
import { constatsDe, hypothesesFausses, premiereRupture } from './moteur';
import { useConstats, useEtatPanneau, usePanneauFixe, useRegard } from './contexte';
import { useCadre, useHorsEcran, usePetit } from './cadre';
import { HypothesesQuiManquent, MessageAvis } from './Messages';
import { useRaccourcis } from './raccourcis';

class Barriere extends Component<{ children: ReactNode }, { tombee: boolean }> {
  state = { tombee: false };
  static getDerivedStateFromError() {
    return { tombee: true };
  }
  componentDidCatch(e: unknown) {
    console.warn('Figure de preuve indisponible.', e);
  }
  render() {
    return this.state.tombee ? <p className="p-4 text-[13px] text-text-2">Cette figure ne s’affiche pas sur ce navigateur. La preuve, elle, se construit normalement.</p> : this.props.children;
  }
}

export const BOUTON_FIGURE = 'cursor-pointer rounded-md border border-line px-2 py-1 text-[12.5px] text-text-2 hover:border-line-strong hover:text-text disabled:cursor-default disabled:opacity-45';

const Touche = ({ children }: { children: ReactNode }) => <kbd className="rounded border border-line-strong px-1 font-sans text-[11.5px] text-text-2">{children}</kbd>;

interface PanneauProps {
  className?: string;
  /** Ce que la page place à côté de la figure, à la place des situations et du suivi ligne à ligne. */
  cote?: ReactNode;
  /** La figure accompagne une autre preuve du même résultat (voir `FigureVoisine`). */
  voisine?: { titre: string; lien: string; replier?: () => void };
}

export function PanneauGeometrique({ className, cote, voisine }: PanneauProps) {
  const vue = useEtatPanneau();
  const constats = useConstats();
  const focus = useRegard();
  const { regarder } = usePanneauFixe();
  const cadre = vue?.cadre ?? 'place';
  const grand = cadre === 'grand';
  const tiroir = cadre === 'tiroir';
  const vide = useRef<HTMLElement>(null);
  const lieu = vue?.lieu ?? vide;
  const boite = useRef<HTMLElement>(null);
  const dessinRef = useRef<HTMLDivElement>(null);
  const situationsRef = useRef<HTMLDivElement>(null);

  useCadre(cadre, boite, lieu, focus);
  const horsEcran = useHorsEcran(lieu, cadre === 'place' && cote === undefined);
  const petit = usePetit(dessinRef, cadre);
  // La place de la figure reste ouverte dans la page pendant qu'elle est ailleurs : rien ne saute.
  const hauteur = useRef(0);
  useEffect(() => {
    if (cadre === 'place' && lieu.current) hauteur.current = lieu.current.offsetHeight;
  });

  const panneau = vue?.panneau ?? null;
  const situations = useMemo(() => {
    if (!vue || !panneau) return [];
    return panneau.situations.map((s) => {
      const c = constatsDe(panneau, vue.cle, s.etat);
      const fausses = hypothesesFausses(panneau, vue.cle, vue.spec, c);
      const casse = premiereRupture(vue.spec.nodes.filter((n) => !isGiven(n) && !n.distractor).map((n) => n.id), c) !== null;
      return { s, fausses, casse };
    });
  }, [panneau, vue?.cle, vue?.spec]); // eslint-disable-line react-hooks/exhaustive-deps

  const lignes = vue?.lignes ?? [];
  const rang = lignes.findIndex((l) => l.id === focus);
  const allerA = (i: number) => lignes[i] && regarder(lignes[i].id);
  const essayer = panneau?.hasard ? () => vue!.change(panneau.hasard!(Math.random, vue!.etat)) : undefined;
  const suivi = cote === undefined && lignes.length > 0;
  useRaccourcis(boite, grand, {
    agrandir: () => panneau && vue!.setCadre(grand ? 'place' : 'grand'),
    fermer: cadre === 'place' ? undefined : () => vue!.setCadre('place'),
    precedente: suivi ? () => allerA(Math.max(0, rang - 1)) : undefined,
    suivante: suivi ? () => allerA(Math.min(lignes.length - 1, rang + 1)) : undefined,
    situation: cote === undefined ? (i) => situations[i] && vue!.ouvrir(situations[i].s) : undefined,
    exemple: essayer,
  });

  // Dans le tiroir, les situations tiennent sur une ligne : celle qui est ouverte reste visible.
  const ouverte = vue?.situation;
  useEffect(() => {
    const rangee = situationsRef.current;
    const actif = rangee?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (tiroir && rangee && actif) rangee.scrollLeft = actif.offsetLeft - (rangee.clientWidth - actif.offsetWidth) / 2;
  }, [tiroir, ouverte]);

  if (!vue) return null;
  const { spec, lectures, avis } = vue;
  const replie = !voisine && vue.replie;

  const texteDe = (id: NodeId) => spec.nodes.find((n) => n.id === id)?.text ?? id;
  const refs = new Map(lignes.map((l) => [l.id, l.ref]));
  spec.nodes.filter((n) => isGiven(n) && !n.local).forEach((n, i) => refs.has(n.id) || refs.set(n.id, `H${i + 1}`));
  // Les repères d'une autre preuve ne voudraient rien dire ici.
  const refDe = (id: NodeId) => (voisine ? '' : (refs.get(id) ?? ''));

  const lecture = focus ? lectures[focus] : undefined;
  const constat = focus ? constats.get(focus) : undefined;
  const montre = new Set((lecture?.montre ?? '').split(' ').filter(Boolean));
  const donnees = new Set(spec.nodes.filter(isGiven).map((n) => n.id));
  const rupture = premiereRupture(lignes.map((l) => l.id).filter((id) => !donnees.has(id)), constats);
  const active = situations.find((x) => x.s.id === vue.situation);
  const fausses = panneau ? hypothesesFausses(panneau, vue.cle, spec, constats) : [];
  // Le commentaire d'une situation ne vaut que si la figure, depuis, n'a pas changé de nature.
  const voir = active && active.fausses.join() === fausses.join() ? active.s.voir : null;
  const Figure = panneau?.Figure;
  const Reglages = panneau?.Reglages;

  const autreExemple = essayer && (
    <button type="button" className="shrink-0 cursor-pointer px-1.5 text-[12.5px] text-accent hover:underline" onClick={essayer} data-testid="autre-exemple">Un autre exemple</button>
  );
  const dessin = (
    <div ref={dessinRef} className="px-3 pt-2.5" data-figure-preuve>
      {Figure ? (
        <Barriere>
          <Figure etat={vue.etat} change={vue.change} montre={montre} />
        </Barriere>
      ) : (
        <div className="flex h-[260px] items-center justify-center text-[13px] text-text-3" role="status">
          {vue.echec ? 'La figure n’a pas pu être chargée.' : 'Chargement de la figure…'}
        </div>
      )}
    </div>
  );
  const reglages = Reglages && vue.etat !== null && (
    <div className="grid items-center gap-x-5 gap-y-1.5 sm:grid-cols-2" role="group" aria-label="Réglages de la figure">
      <Reglages etat={vue.etat} change={vue.change} />
    </div>
  );
  const ligneRegardee = focus && (lecture || constat) && (
    <div className="rounded-lg border border-line px-3 py-2 text-[13.5px]" data-testid="ligne-regardee">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[12px] text-text-3">
        <span>Ligne regardée {refDe(focus)}</span>
        {constat && (
          <span className="font-medium" style={{ color: constat.ok ? 'var(--st-hyp)' : 'var(--st-invalid)' }} data-testid="constat" data-ok={constat.ok}>
            {constat.ok ? 'vraie ici' : 'fausse ici'}
          </span>
        )}
      </p>
      <p className={cx('mb-1', (!grand || cote !== undefined) && 'min-[1030px]:hidden')}><MathText text={texteDe(focus)} /></p>
      {constat?.mesure && <p className="tabular"><MathText text={constat.mesure} /></p>}
      {lecture?.voir && <p className="text-text-2"><MathText text={lecture.voir} /></p>}
      {lecture?.horsFigure && !constat && <p className="text-text-2"><MathText text={lecture.horsFigure} /></p>}
    </div>
  );
  const portee = panneau && (
    <details className="text-[12.5px] text-text-3">
      <summary className="cursor-pointer">{voisine ? 'Ce que cette figure montre, et ne montre pas' : '« Vrai ici » ne veut pas dire « démontré »'}</summary>
      <p className="mt-1"><MathText text={panneau.portee} /> Une situation peut réfuter une affirmation, jamais la prouver.</p>
    </details>
  );
  const pas = suivi && lignes.length > 1 && (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
      <button type="button" className={BOUTON_FIGURE} disabled={rang <= 0} onClick={() => allerA(Math.max(0, rang - 1))} aria-label="Ligne précédente">←</button>
      <span className="truncate text-[12.5px] text-text-3">{rang >= 0 ? `Ligne ${rang + 1} sur ${lignes.length}` : 'Suivre la preuve sur la figure'}</span>
      <button type="button" className={BOUTON_FIGURE} disabled={rang >= lignes.length - 1} onClick={() => allerA(rang + 1)} aria-label="Ligne suivante" data-testid="ligne-suivante">→</button>
    </div>
  );
  const clavier = grand && (
    <p className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-text-3 pointer-fine:flex" data-testid="aide-clavier">
      {suivi && <span><Touche>←</Touche> <Touche>→</Touche> suivre la preuve</span>}
      {cote === undefined && situations.length > 1 && <span><Touche>1</Touche> à <Touche>{Math.min(9, situations.length)}</Touche> situations</span>}
      {essayer && <span><Touche>R</Touche> autre exemple</span>}
      <span><Touche>Échap</Touche> fermer</span>
    </p>
  );

  const contenu = cote ? (
    // La figure d'abord ; ce que la page ajoute à droite, ou juste dessous quand la place manque.
    <div className="@container">
      <div className="gap-x-2 @2xl:grid @2xl:grid-cols-[minmax(0,1fr)_minmax(250px,40%)] @2xl:grid-rows-[auto_1fr]">
        <div className={cx('min-w-0', petit && !grand && 'top-[92px] z-10 bg-surface pb-1 md:top-0 @max-2xl:sticky')}>{dessin}</div>
        <div className="min-w-0 px-3 pb-3 pt-2.5 @2xl:row-span-2 @2xl:pl-1">{cote}</div>
        <div className="space-y-2.5 px-3 pb-3 pt-2">
          {autreExemple && <p className="-ml-1.5">{autreExemple}</p>}
          {reglages}
          {ligneRegardee}
          {portee}
          {clavier}
        </div>
      </div>
    </div>
  ) : (
    <>
      <div className="min-w-0">
        {situations.length > 1 && (
          <div ref={situationsRef} className={cx('relative flex gap-1.5 px-3 pt-2.5', tiroir ? 'overflow-x-auto' : 'flex-wrap')} role="group" aria-label="Situations">
            {situations.map(({ s, fausses: f, casse }) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={vue.situation === s.id}
                onClick={() => vue.ouvrir(s)}
                data-situation={s.id}
                className={cx('cursor-pointer rounded-full border px-2.5 py-0.5 text-[12.5px] transition-colors', tiroir && 'shrink-0 whitespace-nowrap', vue.situation === s.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}
                title={f.length ? 'Une hypothèse au moins est fausse dans cette situation' : casse ? 'Une ligne au moins de la preuve est fausse dans cette situation' : 'Toutes les hypothèses sont vraies dans cette situation'}
              >
                <span aria-hidden className="mr-1" style={{ color: f.length || casse ? 'var(--st-invalid)' : 'var(--st-hyp)' }}>{f.length || casse ? '✗' : '✓'}</span>
                <MathText text={s.nom} />
              </button>
            ))}
            {autreExemple}
          </div>
        )}
        {dessin}
      </div>

      <div className="space-y-2.5 px-3 pb-3 pt-2">
        {voisine && (
          <p className="text-[12.5px] text-text-3" data-testid="voisine">
            Elle montre le résultat, elle ne lit pas tes lignes. La preuve qu’elle suit : <Link to={voisine.lien} className="text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text"><MathText text={voisine.titre} /></Link>
          </p>
        )}
        {fausses.length > 0 && avis?.genre !== 'refute' && avis?.genre !== 'retrait' && <HypothesesQuiManquent ids={fausses} voir={voir} refDe={refDe} texteDe={texteDe} duResultat={Boolean(voisine)} />}
        {avis && (avis.genre === 'retrait' || avis.node === focus) && <MessageAvis avis={avis} constat={constat} voir={voir} refDe={refDe} texteDe={texteDe} />}
        {vue.revenir && <button type="button" className={BOUTON_FIGURE} onClick={vue.revenir} data-testid="revenir-figure">Revenir à la figure d’avant</button>}
        {reglages}
        {ligneRegardee}

        {rupture && rupture !== focus && (
          <button type="button" className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-[13px]" style={{ background: 'var(--st-invalid-bg)' }} onClick={() => regarder(rupture)} data-testid="rupture">
            <span className="font-medium text-invalid">Première ligne qui casse : {refDe(rupture)}</span>{' '}
            <span className="line-clamp-2"><MathText text={texteDe(rupture)} /></span>
          </button>
        )}

        {!tiroir && pas && <div className="flex">{pas}</div>}

        {grand && lignes.length > 0 && (
          <ol className="max-h-[38vh] space-y-1 overflow-auto border-t border-line pt-2 text-[13px]" aria-label="Lignes de la preuve">
            {lignes.map((l) => {
              const c = constats.get(l.id);
              return (
                <li key={l.id}>
                  <button type="button" onClick={() => regarder(l.id)} className={cx('flex w-full cursor-pointer gap-2 rounded-md px-2 py-1 text-left hover:bg-surface-2', l.id === focus && 'bg-surface-2')}>
                    <span className="tabular shrink-0 text-text-3">{l.ref}</span>
                    <span className="min-w-0 flex-1"><MathText text={texteDe(l.id)} /></span>
                    {c && <span aria-hidden style={{ color: c.ok ? 'var(--st-hyp)' : 'var(--st-invalid)' }}>{c.ok ? '✓' : '✗'}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {portee}
        {clavier}
      </div>
    </>
  );

  const titre = <p className="min-w-0 text-balance text-[13.5px] leading-snug"><span className="font-medium">Figure{voisine && ' du résultat'}</span>{panneau && <span className="text-text-2"> · <MathText text={panneau.titre} /></span>}</p>;
  const section = (
    <section
      ref={(el) => {
        boite.current = el;
        if (cadre === 'place') lieu.current = el;
      }}
      tabIndex={-1}
      className={cx(grand ? 'fixed inset-0 z-50 overflow-auto bg-bg' : tiroir ? 'tiroir-figure' : 'rounded-xl border border-line bg-surface', cadre === 'place' && className)}
      style={{ outline: 'none', '--h-panneau': grand ? 'min(74vh, 820px)' : undefined } as CSSProperties}
      aria-label="Figure de la preuve"
      role={cadre === 'place' ? undefined : 'dialog'}
      aria-modal={grand ? true : undefined}
      data-testid="panneau-geometrique"
      data-cadre={cadre}
      data-voisine={voisine ? '' : undefined}
      data-grand={grand}
    >
      <div className={cx('flex items-center justify-between gap-2 border-b border-line px-3 py-2', cadre !== 'place' && 'sticky top-0 z-20 bg-surface', tiroir && 'rounded-t-[18px]')}>
        {tiroir && pas ? pas : titre}
        <span className="flex shrink-0 gap-1.5">
          {grand ? (
            <button type="button" className={BOUTON_FIGURE} onClick={() => vue.setCadre('place')} data-testid="agrandir-figure">Fermer</button>
          ) : (
            <button type="button" className={BOUTON_FIGURE} onClick={() => vue.setCadre('grand')} title="Agrandir la figure (touche F)" data-testid="agrandir-figure">Agrandir</button>
          )}
          {tiroir && <button type="button" className={BOUTON_FIGURE} onClick={() => vue.setCadre('place')} data-testid="fermer-figure">Fermer</button>}
          {cadre === 'place' && (voisine ? voisine.replier : true) && <button type="button" className={BOUTON_FIGURE} onClick={voisine?.replier ?? (() => vue.replier(!vue.replie))} aria-expanded={!replie} data-testid="replier-figure">{replie ? 'Montrer' : 'Replier'}</button>}
        </span>
      </div>
      {(!replie || cadre !== 'place') && <div className={cx(grand && (cote ? 'mx-auto max-w-[1500px] p-2' : 'mx-auto grid max-w-[1500px] content-start gap-x-6 p-2 lg:grid-cols-[minmax(0,1fr)_400px]'))}>{contenu}</div>}
    </section>
  );
  if (cadre === 'place') {
    return (
      <>
        {section}
        {horsEcran &&
          panneau &&
          createPortal(
            <button type="button" className="pilule-figure" onClick={() => vue.setCadre('tiroir')} data-testid="pilule-figure" data-refute={avis?.genre === 'refute'}>
              {constat && <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: constat.ok ? 'var(--st-hyp)' : 'var(--st-invalid)' }} />}
              {avis?.genre === 'refute' ? 'Voir le contre-exemple' : 'Figure'}
            </button>,
            document.body,
          )}
      </>
    );
  }
  // Ailleurs qu'à sa place, la figure passe au-dessus de toute la page : elle sort des blocs collants.
  return (
    <>
      <section
        ref={(el) => {
          lieu.current = el;
        }}
        className={cx('rounded-xl border border-dashed border-line p-3 text-[13px] text-text-3', className)}
        style={{ height: hauteur.current || undefined }}
        aria-hidden
      >
        {tiroir && 'La figure est ouverte au bas de l’écran.'}
      </section>
      {createPortal(section, document.body)}
    </>
  );
}
