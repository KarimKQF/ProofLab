/**
 * Cadre de l'application. Bureau : menu latéral à cinq entrées, dont seule la section
 * courante est dépliée ; il se réduit aux icônes sur les pages de travail (preuve, scène,
 * planche). Téléphone : barre du bas pour les sections, sous-onglets en haut.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { cx } from './ui';
import { isFocusPath, SECTIONS, SectionIcon, sectionOf } from './navigation';
import { useReviewQueue } from './useReviewQueue';
import { useNotionQueue } from './NotionReview';
import { SeanceBar } from './seance/SeanceBar';

const MENU_KEY = 'prooflab:menu';
type Menu = 'auto' | 'large' | 'etroit';
const readMenu = (): Menu => {
  try {
    const v = localStorage.getItem(MENU_KEY);
    return v === 'large' || v === 'etroit' ? v : 'auto';
  } catch {
    return 'auto';
  }
};

function Badge({ n, className }: { n: number; className?: string }) {
  if (n <= 0) return null;
  return (
    <span className={cx('rounded-full px-1.5 tabular text-[12px] leading-[17px]', className)} style={{ background: 'var(--st-access)', color: 'var(--bg)' }} aria-label={`${n} à réviser`}>
      {n}
    </span>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const due = useReviewQueue().length + useNotionQueue().length;
  const { pathname } = useLocation();
  const current = sectionOf(pathname);
  const open = current?.id ?? 'apprendre';
  const [menu, setMenu] = useState<Menu>(readMenu);
  const narrow = menu === 'etroit' || (menu === 'auto' && isFocusPath(pathname));
  const toggle = () => {
    const next: Menu = narrow ? 'large' : 'etroit';
    setMenu(next);
    try {
      localStorage.setItem(MENU_KEY, next);
    } catch {
      /* préférence non conservée */
    }
  };

  // Téléphone : l'onglet de la page courante reste visible, même s'il est loin dans la rangée.
  const onglets = useRef<HTMLElement>(null);
  useEffect(() => {
    const rangee = onglets.current;
    const actif = rangee?.querySelector<HTMLElement>('[aria-current="page"]');
    if (rangee && actif) rangee.scrollLeft = actif.offsetLeft - (rangee.clientWidth - actif.offsetWidth) / 2;
  }, [pathname]);

  return (
    <div className={cx('min-h-full md:grid', narrow ? 'md:grid-cols-[68px_minmax(0,1fr)]' : 'md:grid-cols-[216px_minmax(0,1fr)]')}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-surface focus:p-2">
        Aller au contenu
      </a>

      {/* Bureau */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface md:flex" data-menu={narrow ? 'etroit' : 'large'}>
        <Link to="/" className={cx('flex items-center gap-2.5 py-5', narrow ? 'justify-center' : 'px-4')} aria-label="ProofLab, accueil">
          <Logo />
          {!narrow && <span className="font-serif text-[19px] leading-none">ProofLab</span>}
        </Link>
        <nav className="flex-1 overflow-y-auto px-2.5" aria-label="Navigation principale">
          <ul className="space-y-1">
            {SECTIONS.map((s) => {
              const active = current?.id === s.id;
              return (
                <li key={s.id}>
                  <Link
                    to={s.to}
                    title={narrow ? s.label : s.hint}
                    aria-label={narrow ? s.label : undefined}
                    aria-current={active ? 'true' : undefined}
                    data-section={s.id}
                    className={cx(
                      'relative flex items-center gap-3 rounded-lg transition-colors',
                      narrow ? 'justify-center py-3' : 'px-3 py-2.5 text-[15px] font-medium',
                      active ? 'bg-surface-3 text-text' : 'text-text-2 hover:bg-surface-2 hover:text-text',
                    )}
                  >
                    <SectionIcon id={s.id} />
                    {!narrow && <span>{s.label}</span>}
                    {s.id === 'reviser' && <Badge n={due} className={narrow ? 'absolute right-1.5 top-1.5' : 'ml-auto'} />}
                  </Link>
                  {!narrow && s.id === open && (
                    <ul className="mb-2 ml-[22px] mt-1 border-l border-line pl-2.5">
                      {s.items.map((i) => (
                        <li key={i.to}>
                          <NavLink
                            to={i.to}
                            end={i.end}
                            className={({ isActive }) => cx('block rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors', isActive ? 'text-accent' : 'text-text-2 hover:bg-surface-2 hover:text-text')}
                          >
                            {i.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <button
          type="button"
          onClick={toggle}
          className={cx('m-2.5 flex cursor-pointer items-center gap-2 rounded-md py-2 text-[12.5px] text-text-3 hover:bg-surface-2 hover:text-text', narrow ? 'justify-center' : 'px-3')}
          aria-label={narrow ? 'Agrandir le menu' : 'Réduire le menu'}
          title={narrow ? 'Agrandir le menu' : 'Réduire le menu'}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
            <path d={narrow ? 'M8 5l5 5-5 5' : 'M12 5l-5 5 5 5'} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {!narrow && 'Réduire le menu'}
        </button>
      </aside>

      {/* Téléphone : en-tête et sous-onglets de la section */}
      <div className="sticky top-0 z-30 border-b border-line bg-surface md:hidden">
        <div className="flex items-center gap-2 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2" aria-label="ProofLab, accueil">
            <Logo />
            <span className="font-serif text-[17px] leading-none">ProofLab</span>
          </Link>
          {current && <span className="ml-auto text-[13px] text-text-3">{current.label}</span>}
        </div>
        {current && (
          <nav ref={onglets} className="relative overflow-x-auto px-3 pb-2" aria-label={`Pages de « ${current.label} »`}>
            <ul className="flex gap-1.5">
              {current.items.map((i) => (
                <li key={i.to}>
                  <NavLink
                    to={i.to}
                    end={i.end}
                    className={({ isActive }) => cx('block whitespace-nowrap rounded-full border px-3 py-1 text-[13px]', isActive ? 'border-accent text-accent' : 'border-line text-text-2')}
                  >
                    {i.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <main id="contenu" className="min-w-0 pb-20 md:pb-0">
        <SeanceBar />
        {children}
      </main>

      {/* Téléphone : barre du bas */}
      <nav className="barre-bas fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface md:hidden" aria-label="Sections">
        <ul className="grid grid-cols-5">
          {SECTIONS.map((s) => {
            const active = current?.id === s.id;
            return (
              <li key={s.id}>
                <Link to={s.to} aria-current={active ? 'true' : undefined} className={cx('relative flex flex-col items-center gap-0.5 pb-1.5 pt-2 text-[11px]', active ? 'text-accent' : 'text-text-2')}>
                  <SectionIcon id={s.id} className="h-[22px] w-[22px]" />
                  {s.label}
                  {s.id === 'reviser' && <Badge n={due} className="absolute right-[18%] top-1" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden>
      <path d="M6 27 L6 6 L27 6" fill="none" stroke="var(--st-proved)" strokeWidth="2" />
      <circle cx="23" cy="23" r="3" fill="var(--st-hyp)" />
      <path d="M23 23 L6 23" stroke="var(--st-access)" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
      <circle cx="6" cy="23" r="2.4" fill="var(--st-miss)" />
    </svg>
  );
}
