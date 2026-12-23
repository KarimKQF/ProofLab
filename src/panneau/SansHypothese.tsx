/**
 * « Retire une hypothèse et regarde » : sur la page d'un résultat, la figure de sa preuve et la
 * liste de ses hypothèses. Une hypothèse retirée ouvre la situation où elle seule manque ; on lit
 * ce que devient la conclusion, et à quelle étape la démonstration en avait besoin.
 * Rien n'est écrit dans la progression (seule l'étape « voir » d'une séance peut se cocher), et
 * aucune étape n'est dévoilée sans être demandée.
 */
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MathText } from '@/components/Math';
import { nodeText } from '@/components/proof/text';
import { SuiteSeance } from '@/components/seance/Suite';
import { cx, LinkButton } from '@/components/ui';
import type { ProofSpec } from '@/content/schema';
import type { NodeId } from '@/core/proof-engine/engine';
import { referenceDerivation } from '@/core/proof-engine/reference';
import { Ici, PanneauProvider, useConstats, useEtatPanneau, usePanneauFixe, useRegard } from './contexte';
import { constatsDe, etapeRompue, sansHypotheses } from './moteur';
import { PanneauGeometrique } from './PanneauGeometrique';
import { donneesDe, preuvesARetrait } from './preuves';
import { useGame } from '@/storage/store';

const LIEN = 'cursor-pointer text-[12.5px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text';
const BOUTON = 'cursor-pointer rounded-md border border-line px-2 py-0.5 text-[12.5px] text-text-2 hover:border-line-strong hover:text-text max-sm:py-1';
const AUCUN: ReadonlySet<NodeId> = new Set();

/** Vrai dès que l'élément approche de l'écran : la figure n'est chargée qu'à ce moment. */
function useApproche() {
  const ref = useRef<HTMLElement>(null);
  const [proche, setProche] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || proche || typeof IntersectionObserver === 'undefined') return;
    const o = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setProche(true), { rootMargin: '250px' });
    o.observe(el);
    return () => o.disconnect();
  }, [proche]);
  return { ref, proche, ouvrir: () => setProche(true) };
}

export function SansHypothese({ theoremId }: { theoremId: string }) {
  const preuves = useMemo(() => preuvesARetrait(theoremId), [theoremId]);
  const [cle, setCle] = useState(preuves[0]?.cle);
  const { ref, proche, ouvrir } = useApproche();
  const retiree = useGame((s) => s.marquerRetrait);
  // La séance du jour mène droit ici.
  const demandee = useSearchParams()[0].get('voir') === 'hypotheses';
  useEffect(() => {
    if (!demandee) return;
    ouvrir();
    const h = setTimeout(() => {
      ref.current?.scrollIntoView({ block: 'start' });
    }, 80);
    return () => clearTimeout(h);
  }, [demandee]); // eslint-disable-line react-hooks/exhaustive-deps -- à l'arrivée seulement
  const preuve = preuves.find((p) => p.cle === cle) ?? preuves[0];
  if (!preuve) return null;
  return (
    <section ref={ref} className="scroll-mt-24 md:scroll-mt-5" aria-labelledby="titre-sans" data-testid="sans-hypothese">
      <h2 id="titre-sans" className="font-serif text-[21px] leading-tight">Retire une hypothèse et regarde</h2>
      <p className="mb-3 mt-1 text-[14px] text-text-2">Sur cette figure, toutes les hypothèses sont vraies. Retires-en une pour voir ce qui lâche, et à quelle étape la preuve s’en servait.</p>
      {preuves.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Preuve illustrée">
          {preuves.map((p) => (
            <button key={p.cle} type="button" aria-pressed={p === preuve} onClick={() => setCle(p.cle)} data-preuve-illustree={p.cle} className={cx('cursor-pointer rounded-lg border px-3 py-1 text-left text-[13px]', p === preuve ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}>
              <MathText text={p.titre} />
            </button>
          ))}
        </div>
      )}
      {proche ? (
        <PanneauProvider key={preuve.cle} cle={preuve.cle} spec={preuve.spec} session={null}>
          <PanneauGeometrique cote={<Hypotheses cle={preuve.cle} spec={preuve.spec} lien={preuve.lien} onRetrait={() => retiree(theoremId)} />} />
        </PanneauProvider>
      ) : (
        <div className="flex h-[360px] items-center justify-center rounded-xl border border-line bg-surface">
          <button type="button" className={LIEN} onClick={ouvrir}>Ouvrir la figure</button>
        </div>
      )}
      <SuiteSeance className="mt-3" />
    </section>
  );
}

/** À côté d'une rédaction libre : l'énoncé sur la figure, sans rien dire des étapes de la preuve modèle. */
export const FigureDeLEnonce = memo(function FigureDeLEnonce({ cle, spec }: { cle: string; spec: ProofSpec }) {
  return (
    <PanneauProvider key={cle} cle={cle} spec={spec} session={null}>
      <PanneauGeometrique cote={<Hypotheses cle={cle} spec={spec} />} />
    </PanneauProvider>
  );
});

/** Hypothèses à retirer une à une. Avec `lien` (page où construire la preuve), on peut aussi demander quelle étape lâche. */
function Hypotheses({ cle, spec, lien, onRetrait }: { cle: string; spec: ProofSpec; lien?: string; onRetrait?: () => void }) {
  const vue = useEtatPanneau();
  const constats = useConstats();
  const focus = useRegard();
  const { regarder, setLignes } = usePanneauFixe();
  const [etape, setEtape] = useState(false);
  const donnees = useMemo(() => donneesDe(cle, spec), [cle, spec]);
  const ordre = useMemo(() => referenceDerivation(spec) ?? [], [spec]);
  const refs = useMemo(() => new Map(donnees.map((n, i) => [n.id, `H${i + 1}`])), [donnees]);
  const panneau = vue?.panneau ?? null;

  // Pour chaque donnée, la situation où elle manque ; `null` si la figure n'en a pas.
  const sans = useMemo(() => new Map(donnees.map((n) => [n.id, panneau ? sansHypotheses(panneau, cle, spec, new Set([n.id])) : null])), [panneau, cle, spec, donnees]);
  // Fausses dès le départ : ce ne sont pas des hypothèses perdues.
  const depart = useMemo(() => (panneau ? constatsDe(panneau, cle, panneau.situations[0]!.etat) : new Map()), [panneau, cle]);

  useEffect(() => {
    setLignes([...donnees.map((n) => ({ id: n.id, ref: refs.get(n.id)! })), { id: spec.goal, ref: '' }]);
  }, [donnees, refs, spec, setLignes]);

  if (!vue) return null;
  const perdue = (id: NodeId) => constats.get(id)?.ok === false && depart.get(id)?.ok !== false;
  const perdues = donnees.filter((n) => perdue(n.id));
  const texte = (id: NodeId) => nodeText(spec.nodes.find((n) => n.id === id)!, AUCUN);
  const but = constats.get(spec.goal);
  const situation = panneau?.situations.find((s) => s.id === vue.situation);
  const rompue = perdues.length ? etapeRompue(spec, ordre, constats) : null;
  const pourquoi = rompue && spec.removable.find((r) => rompue.faute.includes(r.hypothesis))?.explanation;

  const retirer = (id: NodeId) => {
    const s = sans.get(id);
    if (!s) return;
    vue.ouvrir(s);
    regarder(spec.goal);
    onRetrait?.();
  };
  const retablir = () => {
    vue.ouvrir(panneau!.situations[0]!);
    regarder(null);
  };

  const ligne = (id: NodeId) => (
    <button type="button" onClick={() => regarder(focus === id ? null : id)} aria-pressed={focus === id} className={cx('-mx-1 block cursor-pointer rounded-md px-1 text-left', focus === id ? 'bg-surface-3' : 'hover:bg-surface-2')} title="Voir cette ligne sur la figure">
      <MathText text={texte(id)} />
    </button>
  );

  return (
    <div className="space-y-3 text-[13.5px]">
      <ul className="space-y-2.5">
        {donnees.map((n) => {
          const absente = perdue(n.id);
          return (
            <li key={n.id} className="flex items-baseline gap-2" data-hypothese={n.id}>
              <span className="tabular shrink-0 text-text-3">{refs.get(n.id)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className={cx(absente && 'opacity-60')}>{ligne(n.id)}</span>
                  <span className="flex items-baseline gap-2.5">
                    <Ici id={n.id} />
                    {absente ? (
                      <button type="button" className={BOUTON} onClick={retablir}>Rétablir</button>
                    ) : sans.get(n.id) ? (
                      <button type="button" className={BOUTON} onClick={() => retirer(n.id)}>{n.kind === 'definition' ? 'Modifier' : 'Retirer'}</button>
                    ) : null}
                  </span>
                </div>
                {absente && n.id === perdues[0]!.id && situation && (
                  <p className="anim-rise mt-1.5 rounded-lg px-3 py-2" style={{ background: 'var(--st-miss-bg)' }} role="status" data-testid="ce-qui-lache"><MathText text={situation.voir} /></p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-line pt-2.5" data-testid="conclusion-ici">
        <p className="mb-0.5 flex items-center gap-2.5 text-[12.5px] text-text-3">Conclusion <Ici id={spec.goal} /></p>
        {ligne(spec.goal)}
        {perdues.length > 0 && but?.ok && <p className="mt-1 text-text-2">Elle reste vraie ici : cette donnée n’est pas nécessaire dans ce cas, mais la démonstration ne tient plus.</p>}
      </div>

      {lien && rompue && !etape && <p><button type="button" className={cx(LIEN, 'text-left')} onClick={() => setEtape(true)} data-testid="montrer-etape">Quelle étape de la preuve lâche ?</button></p>}
      {lien && rompue && etape && (
        <div className="anim-rise rounded-lg px-3 py-2" style={{ background: 'var(--st-invalid-bg)' }} data-testid="etape-rompue">
          <p className="mb-0.5 text-[12.5px] text-invalid">Étape {rompue.rang} sur {ordre.length} de la démonstration</p>
          {ligne(rompue.regle.to)}
          {rompue.faute.length > 0 && <p className="mt-1 text-text-2">C’est elle qui utilisait {rompue.faute.map((f) => refs.get(f) ?? '').filter(Boolean).join(' et ')}.</p>}
          {pourquoi && <p className="mt-1 text-text-2"><MathText text={pourquoi} terms /></p>}
        </div>
      )}

      {lien && <LinkButton to={lien}>Construire cette preuve</LinkButton>}
    </div>
  );
}
