/**
 * État partagé entre une preuve en cours et son panneau géométrique. Quatre contextes séparés,
 * pour que déplacer un point de la figure ne redessine que la figure et les marques « vrai ici »,
 * jamais toute la preuve.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { ProofSpec } from '@/content/schema';
import type { NodeId } from '@/core/proof-engine/engine';
import type { ProofSession } from '@/components/proof/useProofSession';
import { constatsDe, hypothesesFausses, interroger, lecturesDe, sansHypotheses, type Constats, type Suite } from './moteur';
import { chargerPanneau, cleVoisine, fichierDuPanneau } from './registre';
import type { Constat, Lecture, Panneau, Situation } from './types';

/** Une ligne de la preuve, avec son repère (H2, (3)…). */
export interface LigneDePreuve {
  id: NodeId;
  ref: string;
}

/** Réaction de la figure à ce que fait la personne. `essai` : elle a demandé un contre-exemple, sans vérifier l'étape. */
export type Avis =
  | { genre: 'refute'; node: NodeId; manquantes: NodeId[]; essai: boolean; /** La figure telle que la personne l'a laissée suffit. */ surPlace: boolean }
  | { genre: 'muet'; node: NodeId; texte: string; essai: boolean }
  | { genre: 'etabli'; node: NodeId }
  | { genre: 'retrait'; node: NodeId; texte: string; titre?: string };

/** Où s'affiche la figure : à sa place, dans un tiroir au bas d'un écran étroit, ou en grand. */
export type Cadre = 'place' | 'tiroir' | 'grand';

interface Fixe {
  /** Une figure accompagne cette preuve. */
  present: boolean;
  /** Sinon, une autre preuve du même résultat qui a la sienne. */
  voisine: string | null;
  regarder: (id: NodeId | null) => void;
  setLignes: (l: LigneDePreuve[]) => void;
  /** Amène la figure sous les yeux : un tiroir sur un écran étroit, sinon la colonne, dépliée. */
  montrer: () => void;
  /**
   * Cherche une situation où ces prémisses sont vraies et l'affirmation fausse. Rien n'est
   * vérifié ni compté. `sinon` : ce que dit la figure d'une étape vraie, quand elle n'a rien à opposer.
   */
  eprouver: (node: NodeId, premisses: readonly NodeId[], suite?: Suite & { sinon?: string }) => void;
}

interface EtatPanneau {
  cle: string;
  spec: ProofSpec;
  panneau: Panneau | null;
  echec: boolean;
  etat: unknown;
  situation: string | null;
  change: (e: unknown) => void;
  ouvrir: (s: Situation<unknown>) => void;
  revenir: (() => void) | null;
  avis: Avis | null;
  lignes: LigneDePreuve[];
  lectures: Record<NodeId, Lecture<unknown>>;
  cadre: Cadre;
  setCadre: (c: Cadre) => void;
  replie: boolean;
  replier: (oui: boolean) => void;
  /** Emplacement de la figure dans la page. */
  lieu: RefObject<HTMLElement | null>;
}

const rien = () => undefined;
const FixeContext = createContext<Fixe>({ present: false, voisine: null, regarder: rien, setLignes: rien, montrer: rien, eprouver: rien });
const RegardContext = createContext<NodeId | null>(null);
const ConstatsContext = createContext<Constats>(new Map());
const EtatContext = createContext<EtatPanneau | null>(null);

export const usePanneauFixe = (): Fixe => useContext(FixeContext);
export const useRegard = (): NodeId | null => useContext(RegardContext);
export const useConstat = (id: NodeId): Constat | undefined => useContext(ConstatsContext).get(id);
export const useConstats = (): Constats => useContext(ConstatsContext);
export const useEtatPanneau = (): EtatPanneau | null => useContext(EtatContext);

const MUET = {
  nonRepresentee: 'La figure ne représente pas cette ligne : elle ne peut ni la confirmer, ni la contredire.',
  premisses: 'La figure ne représente pas toutes les prémisses : elle ne peut pas trancher ici.',
  rienTrouve: 'Aucune situation de la figure ne contredit cette étape. Ce n’est pas une preuve : c’est la justification qu’il faut revoir.',
  essaiSansSuite: 'La figure n’a aucun cas où les prémisses sont vraies et l’affirmation fausse. Ce n’est pas une preuve : il reste à justifier l’étape.',
  circulaire: 'Un raisonnement circulaire ne se voit pas sur une figure : la ligne peut être vraie, et rester non démontrée.',
};

const REPLI = 'prooflab:panneau:replie';
const lireRepli = (): boolean => {
  try {
    return localStorage.getItem(REPLI) === '1';
  } catch {
    return false;
  }
};

/** Sous cette largeur, la figure est au-dessus de la preuve, et sort de l'écran quand on avance. */
export const etroit = (): boolean => typeof matchMedia === 'function' && matchMedia('(max-width: 1029px)').matches;

export function PanneauProvider({ cle, spec, session, children }: { cle: string | undefined; spec: ProofSpec; session: ProofSession | null; children: ReactNode }) {
  const fichier = fichierDuPanneau(cle);
  const [panneau, setPanneau] = useState<Panneau | null>(null);
  const [echec, setEchec] = useState(false);
  const [etat, setEtat] = useState<unknown>(null);
  const [situation, setSituation] = useState<string | null>(null);
  const [avant, setAvant] = useState<{ etat: unknown; situation: string | null } | null>(null);
  const [avis, setAvis] = useState<Avis | null>(null);
  const [focus, setFocus] = useState<NodeId | null>(null);
  const [lignes, setLignesState] = useState<LigneDePreuve[]>([]);
  const [cadre, setCadre] = useState<Cadre>('place');
  const [replie, setReplie] = useState(lireRepli);
  const lieu = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!fichier) return;
    let vivant = true;
    chargerPanneau(fichier).then(
      (m) => {
        if (!vivant) return;
        setPanneau(m.default);
        setEtat(m.default.situations[0]!.etat);
        setSituation(m.default.situations[0]!.id);
      },
      () => vivant && setEchec(true),
    );
    return () => {
      vivant = false;
    };
  }, [fichier]);

  const lectures = useMemo(() => (panneau && cle ? lecturesDe(panneau, cle) : {}), [panneau, cle]);
  const constats = useMemo<Constats>(() => (panneau && cle && etat !== null ? constatsDe(panneau, cle, etat) : new Map()), [panneau, cle, etat]);

  // Valeurs lues par les fonctions stables ci-dessous.
  const courant = useRef({ etat, situation, avant, avis, panneau, cle, spec });
  courant.current = { etat, situation, avant, avis, panneau, cle, spec };

  const ouvrirAvecRetour = useCallback((s: Situation<unknown>) => {
    const c = courant.current;
    if (c.situation === s.id && c.etat === s.etat) return;
    setAvant((a) => a ?? { etat: c.etat, situation: c.situation });
    setEtat(s.etat);
    setSituation(s.id);
  }, []);

  const restaurer = useCallback(() => {
    const a = courant.current.avant;
    if (!a) return;
    setEtat(a.etat);
    setSituation(a.situation);
    setAvant(null);
  }, []);

  const regarder = useCallback(
    (id: NodeId | null) => {
      setFocus(id);
      const a = courant.current.avis;
      if (a && a.genre !== 'retrait' && a.node !== id) {
        setAvis(null);
        restaurer();
      }
    },
    [restaurer],
  );

  /** Réponse de la figure à une étape : un cas qui la contredit, ou la raison de son silence. */
  const repondre = useCallback(
    (node: NodeId, premisses: readonly NodeId[], essai: boolean, suite: Suite & { sinon?: string } = {}) => {
      const { panneau: p, cle: k, spec: sp, etat: e, avant: a } = courant.current;
      if (!p || !k) return;
      setFocus(node);
      // La figure déjà affichée, si la personne l'a amenée elle-même dans un cas qui contredit l'étape.
      const c = constatsDe(p, k, e);
      if (!a && c.get(node)?.ok === false && premisses.every((x) => c.get(x)?.ok === true)) {
        setAvis({ genre: 'refute', node, manquantes: hypothesesFausses(p, k, sp, c), essai, surPlace: true });
        return;
      }
      const r = interroger(p, k, sp, node, premisses, suite);
      if (r.genre === 'muet') {
        restaurer();
        const texte = {
          illisible: lecturesDe(p, k)[node]?.horsFigure ?? MUET.nonRepresentee,
          premisses: MUET.premisses,
          rien: essai ? MUET.essaiSansSuite : MUET.rienTrouve,
        }[r.cause];
        setAvis({ genre: 'muet', node, texte: (r.vraie && suite.sinon) || texte, essai });
        return;
      }
      ouvrirAvecRetour(r.situation);
      setAvis(
        r.genre === 'refute'
          ? { genre: 'refute', node, manquantes: r.manquantes, essai, surPlace: false }
          : { genre: 'retrait', node: suite.manque ?? node, texte: r.situation.voir, titre: suite.manque ? 'Sans la propriété jamais établie' : 'Un cas où cette affirmation est fausse' },
      );
    },
    [ouvrirAvecRetour, restaurer],
  );
  const eprouver = useCallback<Fixe['eprouver']>((node, premisses, suite) => repondre(node, premisses, true, suite), [repondre]);

  // Une vérification vient d'avoir lieu : la figure répond.
  const feedback = session?.feedback ?? null;
  const graphe = session?.graph;
  useEffect(() => {
    if (!panneau || !cle || !feedback) return;
    const { node, verdict } = feedback;
    if (verdict.status === 'donne' || verdict.status === 'retire') return;
    setFocus(node);
    if (verdict.status === 'valide') {
      restaurer();
      setAvis(lecturesDe(panneau, cle)[node]?.constat ? { genre: 'etabli', node } : null);
      return;
    }
    if (verdict.status === 'circulaire') {
      restaurer();
      setAvis({ genre: 'muet', node, texte: MUET.circulaire, essai: false });
      return;
    }
    repondre(node, graphe?.steps[node]?.premises ?? [], false);
  }, [feedback]); // eslint-disable-line react-hooks/exhaustive-deps -- ne réagit qu'à une nouvelle vérification

  // Une hypothèse est retirée ou rétablie : la figure prend une situation qui ne la vérifie pas.
  const retirees = session?.removed;
  const cleRetrait = retirees ? [...retirees].sort().join('|') : '';
  const premier = useRef(true);
  useEffect(() => {
    if (!panneau || !cle) return;
    if (premier.current) {
      premier.current = false;
      if (!cleRetrait) return;
    }
    if (!cleRetrait) {
      setAvis(null);
      restaurer();
      return;
    }
    const ids = cleRetrait.split('|');
    const node = ids[ids.length - 1]!;
    const s = sansHypotheses(panneau, cle, spec, new Set(ids));
    if (s) ouvrirAvecRetour(s);
    setAvis({ genre: 'retrait', node, texte: s ? s.voir : (lecturesDe(panneau, cle)[node]?.horsFigure ?? 'La figure ne peut pas montrer le retrait de cette hypothèse.') });
  }, [cleRetrait, panneau]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = useCallback((e: unknown) => setEtat(e), []);
  const ouvrir = useCallback((s: Situation<unknown>) => {
    setAvant(null);
    setAvis(null);
    setEtat(s.etat);
    setSituation(s.id);
  }, []);
  const setLignes = useCallback((l: LigneDePreuve[]) => {
    setLignesState((prev) => (prev.length === l.length && prev.every((x, i) => x.id === l[i]!.id && x.ref === l[i]!.ref) ? prev : l));
  }, []);
  const revenir = useCallback(() => {
    restaurer();
    setAvis(null);
  }, [restaurer]);
  const replier = useCallback((oui: boolean) => {
    setReplie(oui);
    try {
      localStorage.setItem(REPLI, oui ? '1' : '0');
    } catch {
      /* préférence non conservée */
    }
  }, []);
  const montrer = useCallback(() => {
    if (etroit()) {
      setCadre('tiroir');
      return;
    }
    replier(false);
    requestAnimationFrame(() => {
      lieu.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }, [replier]);

  const present = Boolean(fichier) && !echec;
  const voisine = (!fichier && cleVoisine(cle)) || null;
  const fixe = useMemo<Fixe>(() => ({ present, voisine, regarder, setLignes, montrer, eprouver }), [present, voisine, regarder, setLignes, montrer, eprouver]);
  const vue = useMemo<EtatPanneau | null>(
    () =>
      fichier && cle
        ? { cle, spec, panneau, echec, etat, situation, change, ouvrir, revenir: avant ? revenir : null, avis, lignes, lectures, cadre, setCadre, replie, replier, lieu }
        : null,
    [fichier, cle, spec, panneau, echec, etat, situation, change, ouvrir, avant, revenir, avis, lignes, lectures, cadre, replie, replier],
  );

  return (
    <FixeContext.Provider value={fixe}>
      <RegardContext.Provider value={focus}>
        <ConstatsContext.Provider value={constats}>
          <EtatContext.Provider value={vue}>{children}</EtatContext.Provider>
        </ConstatsContext.Provider>
      </RegardContext.Provider>
    </FixeContext.Provider>
  );
}

/** Marque « vrai ici / faux ici » d'une ligne, dans l'état affiché de la figure. */
export function Ici({ id, className }: { id: NodeId; className?: string }) {
  const c = useConstat(id);
  if (!c) return null;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 text-[11.5px] leading-[18px] ${className ?? ''}`}
      style={c.ok ? { background: 'var(--st-hyp-bg)', color: 'var(--st-hyp)' } : { background: 'var(--st-invalid-bg)', color: 'var(--st-invalid)' }}
      title={c.ok ? 'Vrai dans la situation affichée par la figure. Ce n’est pas une preuve.' : 'Faux dans la situation affichée par la figure.'}
      data-ici={c.ok ? 'vrai' : 'faux'}
      data-ici-node={id}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} />
      {c.ok ? 'vrai ici' : 'faux ici'}
    </span>
  );
}
