/**
 * Bandeau « trois gestes pour commencer » d'un laboratoire ou d'une planche d'opérateurs. Une consigne à la fois ; ce
 * qu'il faut remarquer ne s'affiche que sur demande, après avoir manipulé. Le bandeau se
 * referme pour de bon (préférence locale) et se rouvre à tout moment.
 */
import { useState } from 'react';
import { GUIDES_LABOS, type GesteDeLabo } from '@/content/guides-labos';
import { Button, cx } from '@/components/ui';
import { MathText } from '@/components/Math';

const CLE = 'prooflab.guides-labos-fermes';
const lireFermes = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(CLE) ?? '[]') as string[];
  } catch {
    return [];
  }
};

export function GuideLabo({ id, gestes = GUIDES_LABOS[id], className }: { id: string; gestes?: GesteDeLabo[]; className?: string }) {
  const [ferme, setFerme] = useState(() => lireFermes().includes(id));
  const [index, setIndex] = useState(0);
  const [vu, setVu] = useState(false);
  if (!gestes) return null;

  const fermer = (oui: boolean) => {
    setFerme(oui);
    setIndex(0);
    setVu(false);
    try {
      const autres = lireFermes().filter((x) => x !== id);
      localStorage.setItem(CLE, JSON.stringify(oui ? [...autres, id] : autres));
    } catch {
      /* préférence non conservée */
    }
  };
  const aller = (i: number) => {
    setIndex(i);
    setVu(false);
  };

  if (ferme)
    return (
      <button type="button" className={cx('mb-4 block cursor-pointer text-[13px] text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text', className)} onClick={() => fermer(false)} data-testid="rouvrir-guide">
        Revoir les trois gestes pour commencer
      </button>
    );

  const geste = gestes[index]!;
  const dernier = index === gestes.length - 1;
  return (
    <section className={cx('mb-5 rounded-2xl border border-line bg-surface p-4 md:px-5', className)} aria-label="Trois gestes pour commencer" data-guide={id} data-geste={index + 1}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-[13px] text-text-3">Pour commencer, geste {index + 1} sur {gestes.length}</p>
        <button type="button" className="cursor-pointer text-[13px] text-text-3 underline underline-offset-4 hover:text-text" onClick={() => fermer(true)}>Masquer</button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-3">
        <p key={index} className="anim-rise min-w-[min(100%,20rem)] flex-1 font-serif text-[18px] leading-snug" data-testid="geste-labo">
          <MathText text={geste.faire} />
        </p>
        <span className="flex gap-2">
          {index > 0 && <Button variant="ghost" onClick={() => aller(index - 1)}>Retour</Button>}
          {!vu ? (
            <Button variant="primary" onClick={() => setVu(true)}>C’est fait, que voir ?</Button>
          ) : dernier ? (
            <Button variant="primary" onClick={() => fermer(true)}>Explorer librement</Button>
          ) : (
            <Button variant="primary" onClick={() => aller(index + 1)}>Geste suivant</Button>
          )}
        </span>
      </div>
      <div aria-live="polite">
        {vu && (
          <p className="anim-rise mt-3 rounded-xl px-3.5 py-2.5 text-[14.5px]" style={{ background: 'var(--st-proved-bg)' }} data-testid="a-remarquer">
            <MathText text={geste.voir} />
          </p>
        )}
      </div>
    </section>
  );
}
