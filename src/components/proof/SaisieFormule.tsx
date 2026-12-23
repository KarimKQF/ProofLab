/**
 * Champ où l'on écrit soi-même une formule : au clavier, ou avec les touches de l'énoncé.
 * L'aperçu montre en direct ce que le jeu a compris ; la décision reste au moteur exact.
 */
import { useMemo, useRef } from 'react';
import type { ClosedCheckData } from '@/content/schema';
import { enTex, FormuleErreur, lire, nomTex, type Contexte } from '@/core/math/formule';
import { Tex } from '@/components/Math';
import { cx } from '@/components/ui';

export type ControleFormule = Extract<ClosedCheckData, { kind: 'formule' }>;

interface Touche {
  /** Écriture de la touche, en LaTeX. */
  tex: string;
  /** Texte inséré ; « | » marque la place du curseur. */
  insere: string;
  nom: string;
}

function touchesDe(check: ControleFormule): Touche[][] {
  const utilise = (m: string) => check.expected.includes(m);
  const noms: Touche[] = [
    ...check.vars.map((v) => ({ tex: nomTex(v, check), insere: `${v} |`, nom: v })),
    ...(check.vecteurs ?? []).map((v) => ({ tex: nomTex(v, check), insere: `${v}|`, nom: v })),
    ...(check.formes ?? []).map((f) => ({ tex: `${nomTex(f.nom, check)}(\\cdot)`, insere: `${f.nom}(|)`, nom: `appliquer ${f.nom}` })),
  ];
  const signes: Touche[] = [
    { tex: 'x^2', insere: '²|', nom: 'au carré' },
    { tex: '\\frac{a}{b}', insere: '/|', nom: 'divisé par' },
    { tex: '\\sqrt{x}', insere: '√(|)', nom: 'racine carrée' },
  ];
  if (check.vecteurs?.length) {
    signes.push({ tex: '\\|u\\|', insere: '‖|‖', nom: 'norme' }, { tex: '\\langle u,v\\rangle', insere: '⟨|,⟩', nom: 'produit scalaire' });
  }
  if (utilise('exp') || utilise('e^')) signes.push({ tex: 'e^{x}', insere: 'exp(|)', nom: 'exponentielle' });
  if (utilise('cos') || utilise('sin')) signes.push({ tex: '\\cos', insere: 'cos(|)', nom: 'cosinus' }, { tex: '\\sin', insere: 'sin(|)', nom: 'sinus' });
  if (utilise('ln')) signes.push({ tex: '\\ln', insere: 'ln(|)', nom: 'logarithme' });
  if (utilise('pi')) signes.push({ tex: '\\pi', insere: 'π|', nom: 'pi' });
  if (check.complexe) signes.push({ tex: 'i', insere: 'i |', nom: 'i' });
  return [noms, signes];
}

type Lu = { tex: string } | { attente: string };

function apercu(src: string, ctx: Contexte): Lu | null {
  if (!src.trim()) return null;
  try {
    return { tex: enTex(lire(src, ctx), ctx) };
  } catch (e) {
    if (e instanceof FormuleErreur) return { attente: e.message };
    throw e;
  }
}

export function SaisieFormule({ check, value, onChange, onSubmit, fige = false }: { check: ControleFormule; value: string; onChange: (v: string) => void; onSubmit: () => void; fige?: boolean }) {
  const champ = useRef<HTMLInputElement>(null);
  const lu = useMemo(() => apercu(value, check), [value, check]);
  const touches = useMemo(() => touchesDe(check), [check]);

  const insere = (t: Touche) => {
    const el = champ.current;
    const [debut, fin] = [el?.selectionStart ?? value.length, el?.selectionEnd ?? value.length];
    const [avant, apres = ''] = t.insere.split('|');
    // Une sélection se retrouve à l'intérieur de la touche : « √( sélection ) ».
    const milieu = value.slice(debut, fin);
    onChange(value.slice(0, debut) + avant + milieu + apres + value.slice(fin));
    const curseur = debut + avant!.length + milieu.length;
    requestAnimationFrame(() => {
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(curseur, curseur);
    });
  };

  return (
    <div className="space-y-2" data-testid="saisie-formule">
      <div className="flex min-h-[52px] items-center overflow-x-auto rounded-lg bg-surface-2 px-3 py-2 text-[17px]" aria-live="polite" data-testid="apercu-formule">
        {check.gauche && (
          <span className="shrink-0 whitespace-nowrap pr-2">
            <Tex>{`\\displaystyle ${check.gauche}`}</Tex>
          </span>
        )}
        {lu && 'tex' in lu ? <Tex>{`\\displaystyle ${lu.tex}`}</Tex> : <span className="text-[13px] text-text-3">{lu ? `${lu.attente}…` : 'ta formule s’affiche ici'}</span>}
      </div>
      <input
        ref={champ}
        value={value}
        disabled={fige}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onSubmit();
          }
        }}
        aria-label="Ta formule"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        placeholder="écris ici, ou utilise les touches"
        className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 font-mono text-[15px] text-text focus:border-accent"
        data-testid="champ-formule"
      />
      {!fige && (
        <div className="flex flex-wrap gap-x-3 gap-y-1.5">
          {touches.map((groupe, g) => (
            <span key={g} className="flex flex-wrap gap-1">
              {groupe.map((t) => (
                <button
                  key={t.nom}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insere(t)}
                  title={t.nom}
                  aria-label={`Insérer ${t.nom}`}
                  className={cx('min-h-8 min-w-8 cursor-pointer rounded-md border border-line px-1.5 py-0.5 text-[13px] hover:border-line-strong hover:bg-surface-2', g === 1 && 'text-text-2')}
                >
                  <Tex>{t.tex}</Tex>
                </button>
              ))}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
