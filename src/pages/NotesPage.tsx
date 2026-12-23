/**
 * Mes notes : lecture guidée des textes privés (`src/prive/`). Chaque preuve se dévoile étape
 * par étape, chaque étape commence par une question. Rien n'entre dans la progression.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATALOG_BY_ID } from '@/content/catalog';
import { chargerNotes, type Appui, type EnoncePrive, type NotePrivee } from '@/content/notes-privees';
import { Button, cx } from '@/components/ui';
import { MathText, Prose } from '@/components/Math';
import { TermScope } from '@/components/glossary/context';
import { TermChip } from '@/components/glossary/EntryView';

export function NotesPage() {
  const [notes, setNotes] = useState<NotePrivee[] | null>(null);
  useEffect(() => {
    let vivant = true;
    void chargerNotes().then((n) => vivant && setNotes(n));
    return () => {
      vivant = false;
    };
  }, []);
  if (!notes) return <p className="p-8 text-text-2" role="status">Chargement…</p>;
  if (!notes.length)
    return (
      <div className="mx-auto max-w-3xl px-6 py-9">
        <h1 className="font-serif text-3xl">Mes notes</h1>
        <p className="mt-3 text-text-2">Aucune note privée sur cet appareil.</p>
      </div>
    );
  return (
    <TermScope track="lie">
      <div className="mx-auto max-w-4xl space-y-14 px-5 py-8 md:px-10">
        {notes.map((n) => <Note key={n.id} note={n} />)}
      </div>
    </TermScope>
  );
}

function Note({ note }: { note: NotePrivee }) {
  return (
    <article data-note={note.id}>
      <header>
        <p className="text-[13px] text-text-3">Mes notes, visibles seulement sur cet appareil</p>
        <h1 className="mt-1 font-serif text-[30px] leading-tight md:text-[36px]"><MathText text={note.titre} /></h1>
        <p className="mt-1.5 text-[15.5px] text-text-2"><MathText text={note.sousTitre} /></p>
        <div className="mt-5 rounded-xl px-4 py-3 text-[14px]" style={{ background: 'var(--st-miss-bg)' }} data-testid="statut-note">
          <p className="font-medium text-miss">{note.statut}</p>
          <p className="mt-0.5"><MathText text={note.avertissement} /></p>
        </div>
        <Prose text={note.idee} className="mt-5 text-[15.5px]" />
        <nav aria-label="Énoncés de la note" className="mt-5 flex flex-wrap items-center gap-2">
          {note.enonces.map((e) => (
            <a
              key={e.id}
              href={`#${e.id}`}
              className="rounded-full border border-line px-3 py-1 text-[13px] hover:border-line-strong"
              onClick={(ev) => {
                ev.preventDefault();
                document.getElementById(e.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {e.label}
            </a>
          ))}
        </nav>
      </header>
      <div className="mt-8 space-y-10">{note.enonces.map((e) => <Enonce key={e.id} e={e} note={note} />)}</div>
      <section className="mt-10 border-t border-line pt-5">
        <h2 className="font-serif text-[21px]">Ce qui a été vérifié</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14.5px] text-text-2">
          {note.verifications.map((v) => <li key={v}><MathText text={v} /></li>)}
        </ul>
      </section>
    </article>
  );
}

function AppuiChip({ a, note }: { a: Appui; note: NotePrivee }) {
  const cls = 'inline-flex items-center rounded-full border border-line px-2.5 py-0.5 text-[12.5px] hover:border-accent hover:text-accent';
  if (a.kind === 'notion') return <TermChip id={a.id} track="lie" />;
  if (a.kind === 'resultat') {
    const e = CATALOG_BY_ID.get(a.id);
    return e ? <Link to={`/theoreme/${a.id}`} className={cls}>Résultat {e.n} : <span className="ml-1"><MathText text={e.name} /></span></Link> : null;
  }
  if (a.kind === 'enonce') return <span className="inline-flex items-center rounded-full bg-surface-3 px-2.5 py-0.5 text-[12.5px]">{note.enonces.find((x) => x.id === a.id)?.label}</span>;
  return <span className="text-[13px] text-text-2"><MathText text={a.text} /></span>;
}

function Enonce({ e, note }: { e: EnoncePrive; note: NotePrivee }) {
  const [lues, setLues] = useState(0);
  const total = e.preuve.length;
  return (
    <section id={e.id} className="scroll-mt-28 md:scroll-mt-4" data-enonce={e.id} aria-labelledby={`titre-${e.id}`}>
      <h2 id={`titre-${e.id}`} className="font-serif text-[23px]">
        {e.label} <span className="text-text-2">· <MathText text={e.titre} /></span>
      </h2>
      <div className="mt-2.5 rounded-2xl border border-line bg-surface p-5" style={{ borderLeft: '4px solid var(--accent)' }}>
        <Prose text={e.enonce} className="font-serif text-[17.5px] leading-relaxed" terms />
      </div>
      {e.note && <p className="mt-2.5 text-[13.5px] text-text-2"><MathText text={e.note} /></p>}
      {e.appuis.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[13px] text-text-3">À connaître :</span>
          {e.appuis.map((a, i) => <AppuiChip key={i} a={a} note={note} />)}
        </div>
      )}
      {e.Figure && <div className="mt-5"><e.Figure /></div>}
      {total > 0 && (
        <div className="mt-5">
          <h3 className="text-[14px] font-medium text-text-2">La preuve, pas à pas</h3>
          <ol className="mt-2 space-y-3">
            {e.preuve.slice(0, lues).map((p, i) => (
              <li key={i} className="anim-rise rounded-xl border border-line bg-surface p-4" data-etape-lue={i + 1}>
                <p className="flex flex-wrap items-baseline justify-between gap-2 text-[14.5px] font-medium">
                  <span><MathText text={p.question} /></span>
                  {p.aRelire && <span className="text-[12.5px] text-miss">À relire en premier</span>}
                </p>
                <Prose text={p.texte} className="mt-1.5 text-[14.5px]" terms />
              </li>
            ))}
          </ol>
          <div className={cx('flex flex-wrap items-center gap-3', lues > 0 && 'mt-3')}>
            {lues < total ? (
              <>
                <p className="min-w-[min(100%,18rem)] flex-1 font-serif text-[17px]" data-testid="question-suivante">
                  <span className="mr-2 text-[13px] text-text-3">{lues + 1} / {total}</span>
                  <MathText text={e.preuve[lues]!.question} />
                </p>
                <Button variant="primary" onClick={() => setLues(lues + 1)}>Voir l’étape</Button>
                {lues === 0 && <Button variant="ghost" onClick={() => setLues(total)}>Tout lire</Button>}
              </>
            ) : (
              <Button variant="ghost" onClick={() => setLues(0)}>Refermer la preuve</Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
