/** Saisie d'une réponse fermée, décidée exactement par le moteur symbolique. */
import { useEffect, useId, useRef, useState } from 'react';
import { evaluateCheck, type CheckResult, type ClosedCheck } from '@/core/math/closed-checks';
import type { ClosedCheckData } from '@/content/schema';
import { Button, cx } from '@/components/ui';
import { MathText } from '@/components/Math';
import { SaisieFormule } from './SaisieFormule';

const fieldClass = 'rounded-md border border-line-strong bg-surface-2 px-2.5 py-1.5 text-sm font-mono text-text w-full tabular';

export function CheckInput({
  check,
  onResult,
  done = false,
  buttonLabel,
  devoiler = false,
  onSaisie,
  onDevoile,
}: {
  check: ClosedCheckData;
  onResult?: (r: CheckResult) => void;
  done?: boolean;
  buttonLabel?: string;
  /** Après trois essais, propose de montrer la formule (jamais dans une preuve notée). */
  devoiler?: boolean;
  /** Ce qui est écrit dans les champs, à chaque frappe (la figure d'un exercice s'en sert). */
  onSaisie?: (valeurs: string[]) => void;
  onDevoile?: () => void;
}) {
  const id = useId();
  const [value, setValue] = useState('');
  const [values, setValues] = useState<string[]>(() =>
    check.kind === 'rational-vector' ? check.expected.map(() => '') : [],
  );
  const [matrix, setMatrix] = useState<string[][]>(() =>
    check.kind === 'matrix-spd' ? Array.from({ length: check.size }, () => Array(check.size).fill('')) : [],
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [essais, setEssais] = useState(0);

  // Le parent suit la saisie sans avoir à stabiliser sa fonction.
  const suivre = useRef(onSaisie);
  suivre.current = onSaisie;
  useEffect(() => {
    if (check.kind === 'rational-vector') suivre.current?.(values);
    else if (check.kind !== 'matrix-spd' && check.kind !== 'choice') suivre.current?.([value]);
  }, [check.kind, value, values]);

  const submit = () => {
    const c = check as ClosedCheck;
    const r =
      c.kind === 'rational'
        ? evaluateCheck(c, { kind: 'rational', value })
        : c.kind === 'rational-vector'
          ? evaluateCheck(c, { kind: 'rational-vector', values })
          : c.kind === 'expr-equiv'
            ? evaluateCheck(c, { kind: 'expr-equiv', value })
            : c.kind === 'formule'
              ? evaluateCheck(c, { kind: 'formule', value })
              : c.kind === 'matrix-spd'
                ? evaluateCheck(c, { kind: 'matrix-spd', values: matrix })
                : evaluateCheck(c, { kind: 'choice', selected });
    setResult(r);
    if (r.status === 'incorrect') setEssais((n) => n + 1);
    onResult?.(r);
  };

  return (
    <div className="space-y-2.5">
      <div className="text-sm">
        <MathText text={check.prompt} />
      </div>

      {check.kind === 'rational' && (
        <input aria-label="Valeur exacte" autoComplete="off" readOnly={done} className={fieldClass} value={value} placeholder={check.placeholder ?? 'ex. 3/4'} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      )}

      {check.kind === 'expr-equiv' && (
        <input aria-label={`Expression en ${check.vars.join(', ')}`} className={fieldClass} value={value} placeholder={check.placeholder ?? `Expression en ${check.vars.join(', ')}`} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      )}

      {check.kind === 'formule' && <SaisieFormule check={check} value={value} onChange={setValue} onSubmit={submit} fige={done} />}

      {check.kind === 'rational-vector' && (
        <div className="flex flex-wrap gap-2">
          {check.expected.map((_, i) => (
            <label key={i} className="min-w-[72px] flex-1">
              <span className="tabular text-[12.5px] text-text-2"><MathText text={check.labels?.[i] ?? `$x_${i + 1}$`} /></span>
              <input
                className={fieldClass}
                value={values[i] ?? ''}
                inputMode="text"
                autoComplete="off"
                readOnly={done}
                aria-label={`Composante ${i + 1}`}
                onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
              />
            </label>
          ))}
        </div>
      )}

      {check.kind === 'matrix-spd' && (
        <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `repeat(${check.size}, 5.5rem)` }} role="group" aria-label="Coefficients de la matrice">
          {matrix.flatMap((row, i) =>
            row.map((cell, j) => (
              <input
                key={`${i}-${j}`}
                aria-label={`Ligne ${i + 1}, colonne ${j + 1}`}
                className={fieldClass}
                value={cell}
                onChange={(e) => setMatrix((m) => m.map((r, a) => r.map((c, b) => (a === i && b === j ? e.target.value : c))))}
              />
            )),
          )}
        </div>
      )}

      {check.kind === 'choice' && (
        <fieldset className="space-y-1.5">
          <legend className="sr-only">Options</legend>
          {check.options.map((o, i) => (
            <label key={i} className="flex items-start gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="mt-1"
                checked={selected.includes(i)}
                name={`${id}-choice`}
                onChange={(e) => setSelected((s) => (e.target.checked ? [...s, i] : s.filter((x) => x !== i)))}
              />
              <MathText text={o} />
            </label>
          ))}
        </fieldset>
      )}

      {!done && (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={submit} variant="outline" data-testid="verifier-calcul">
            {buttonLabel ?? (check.kind === 'formule' ? 'Vérifier la formule' : 'Vérifier le calcul')}
          </Button>
          {devoiler && essais >= 3 && result?.status !== 'valide' && 'expected' in check && (
            <button
              type="button"
              className="cursor-pointer text-[13px] text-text-3 underline underline-offset-4 hover:text-text"
              onClick={() => {
                if (check.kind === 'rational-vector') setValues([...check.expected]);
                else setValue(check.expected as string);
                onDevoile?.();
              }}
              data-testid="montrer-formule"
            >
              Montrer la réponse
            </button>
          )}
        </div>
      )}

      {result && (
        <p
          role="status"
          className={cx('text-sm', result.status === 'valide' ? 'text-hyp' : result.status === 'incorrect' ? 'text-invalid' : 'text-miss')}
        >
          <span className="font-semibold">{result.status === 'valide' ? 'Validé. ' : result.status === 'incorrect' ? 'Incorrect. ' : result.status === 'autre-forme' ? 'Pas encore. ' : 'Illisible. '}</span>
          <MathText text={result.message} />
        </p>
      )}
    </div>
  );
}
