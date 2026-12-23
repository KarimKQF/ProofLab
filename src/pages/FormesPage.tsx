/**
 * Galerie de formes. Une forme en grand, un réglage qui la déforme, des outils pour l'examiner,
 * et une question à trancher : est-ce une variété ? Rien n'est noté ni enregistré.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Choice, f2 } from '@/atlas-interactif/kit2d';
import { usePlayer } from '@/atlas-interactif/hooks';
import { TermChip } from '@/components/glossary/EntryView';
import { MathText } from '@/components/Math';
import { Button, cx } from '@/components/ui';
import { CATALOG_BY_ID } from '@/content/catalog';
import { SCENE_BY_ID } from '@/content/scenes';
import { Atelier, VueDeLoupe } from '@/formes/Atelier';
import { FORMES, FORME_BY_ID, GROUPES, OUTILS, rayonDe, VERDICTS, zoneDuPoint, type Forme, type Outil, type Verdict } from '@/formes/galerie';
import type { P2 } from '@/formes/geometrie';
import { auPoint, bornesK, cercleGeodesique, couleursK, courbureParNormale, debut, eventail, lignesDe, loupeAuPoint, loupeDeclaree, maillesDe, type Loupe } from '@/formes/mesures';
import { Miniature } from '@/formes/miniature';
import { Reglage } from '@/scenes/kit';

const PI = Math.PI;
type Mode = Outil | 'forme';
interface Etat {
  r: number;
  uv: P2;
  tour: number;
  rho: number;
  eps: number;
  /** Nom du lieu regardé à la loupe : la liste change avec le réglage. */
  lieu: string;
  reponse: { choix: Verdict; juste: Verdict } | null;
  ouverte: boolean;
}
const depart = (f: Forme): Etat => ({ r: f.reglage?.init ?? 0, uv: f.point?.depart ?? [0, 0], tour: 0, rho: 0.45 * rayonDe(f, f.reglage?.init ?? 0), eps: 0.34, lieu: '', reponse: null, ouverte: false });

/** Ce que montre chaque outil, en une phrase. */
const AIDE_OUTIL: Record<Mode, string> = {
  forme: 'Tourne-la dans tous les sens avant de répondre.',
  courbure: 'Orange : bombée ou creuse, $K>0$. Bleu : en selle, $K<0$. Gris clair : $K=0$.',
  tangent: 'Clique sur la surface pour déplacer le point. Les deux courbes suivent les directions où elle se courbe le plus et le moins.',
  normale: 'La flèche orange avance sur la boucle sans jamais sauter. La violette est restée au départ : compare-les au retour.',
  geodesiques: 'Des chemins droits de même longueur $\\rho$, partis du point. Leurs bouts dessinent un cercle : compare sa longueur à $2\\pi\\rho$.',
  voisinage: 'Une petite sphère découpe la surface autour d’un point. Une surface y laisse un seul cercle, ou un arc si le point est au bord.',
};
const AU_POINT = 'Au point choisi';
const math = (x: number, d = 2): string => `$${f2(x, d).replace(',', '{,}')}$`;
const enPi = (x: number): string => (Math.abs(x) < 0.05 ? '$0$' : `$${f2(x / PI, 2).replace(',', '{,}')}\\,\\pi$`);

/** Ramène un point cliqué dans la zone de ses curseurs (les angles sont définis à 2π près). */
function range([x, y]: P2, z: { u: P2; v: P2 }): P2 {
  const un = (t: number, [a, b]: P2): number => {
    let s = t;
    if (b - a > 6.2) {
      while (s > b + 1e-6) s -= 2 * PI;
      while (s < a - 1e-6) s += 2 * PI;
    }
    return Math.min(b, Math.max(a, s));
  };
  return [un(x, z.u), un(y, z.v)];
}

function Lecture({ nom, valeur }: { nom: string; valeur: string }) {
  return (
    <div className="flex items-baseline gap-2" data-lecture={nom}>
      <dt className="text-text-2"><MathText text={nom} /></dt>
      <dd className="tabular font-medium"><MathText text={valeur} /></dd>
    </div>
  );
}

function CarteLoupe({ loupe, forme, texte, faute }: { loupe: Loupe; forme: Forme; texte: string; faute: boolean }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-2.5 md:block" data-testid="loupe">
      <div className="h-[132px] w-[132px] shrink-0 md:h-[216px] md:w-full">
        <VueDeLoupe loupe={loupe} camera={forme.camera} pointe={faute} />
      </div>
      <div className="min-w-0 md:mt-2.5">
        <p className="text-[12.5px] text-text-3">Grossi {f2(1 / loupe.eps, 1)} fois</p>
        <p className="mt-0.5 text-[14px] leading-snug"><MathText text={texte} /></p>
      </div>
    </div>
  );
}

export function FormesPage() {
  const [params, setParams] = useSearchParams();
  const forme = FORME_BY_ID.get(params.get('forme') ?? '') ?? FORMES[0]!;
  const [etats, setEtats] = useState<Record<string, Etat>>({});
  const [voulu, setVoulu] = useState<Mode>((params.get('outil') as Mode | null) ?? 'forme');
  const [groupeVu, setGroupeVu] = useState<{ pour: string; id: Forme['groupe'] } | null>(null);
  const groupe = groupeVu?.pour === forme.id ? groupeVu.id : forme.groupe;

  const e = etats[forme.id] ?? depart(forme);
  const maj = (p: Partial<Etat>) => setEtats((x) => ({ ...x, [forme.id]: { ...(x[forme.id] ?? depart(forme)), ...p } }));
  const outil: Mode = voulu !== 'forme' && forme.outils.includes(voulu) ? voulu : 'forme';
  const { r } = e;
  const zone = zoneDuPoint(forme, r);
  const uv = useMemo<P2 | null>(() => (zone ? range(e.uv, zone) : null), [e.uv, forme, r]); // eslint-disable-line react-hooks/exhaustive-deps
  const L = rayonDe(forme, r);
  const rho = Math.min(L, e.rho);

  const mailles = useMemo(() => maillesDe(forme, r), [forme, r]);
  const lignes = useMemo(() => lignesDe(forme, r, mailles), [forme, r, mailles]);
  const couleurs = useMemo(() => (outil === 'courbure' ? mailles.map((m) => couleursK(m, forme.echelleK ?? 1)) : null), [outil, mailles, forme]);
  const bilan = useMemo(() => (outil === 'courbure' ? { total: courbureParNormale(mailles), bornes: bornesK(mailles) } : null), [outil, mailles]);
  const point = useMemo(() => (uv && (outil === 'tangent' || outil === 'courbure' || outil === 'geodesiques') ? auPoint(forme, r, uv) : null), [forme, r, uv, outil]);
  const faisceau = useMemo(() => (uv && outil === 'geodesiques' ? eventail(forme, r, uv) : null), [forme, r, uv, outil]);
  const chemins = useMemo(() => faisceau?.map((c) => debut(c, rho, L)) ?? null, [faisceau, rho, L]);
  const cercle = useMemo(() => (chemins ? cercleGeodesique(chemins) : null), [chemins]);

  // Lieux de la loupe : ceux que la forme signale, puis le point choisi.
  const declares = useMemo(() => forme.voisinages?.(r) ?? [], [forme, r]);
  const lieux = [...declares.map((v) => v.label), ...(uv ? [AU_POINT] : [])];
  const lieu = Math.max(0, lieux.indexOf(e.lieu));
  const loupe = useMemo<Loupe | null>(() => {
    if (outil !== 'voisinage') return null;
    const v = declares[lieu];
    return v ? loupeDeclaree(v, forme, r, e.eps) : uv ? loupeAuPoint(forme, r, uv, e.eps) : null;
  }, [outil, declares, lieu, forme, r, e.eps, uv]);
  const texteLoupe =
    declares[lieu]?.texte ??
    { declare: '', interieur: 'Un seul cercle : autour de ce point, la surface est un disque.', entame: 'Le cercle est coupé par le bord. Réduis la loupe : il redevient entier, le point est à l’intérieur.', bord: 'Un arc, fermé par un morceau de bord : un demi-disque. C’est ce qu’on attend au bord d’une variété à bord.' }[loupe?.situation ?? 'interieur'];

  const choisir = (id: string) => {
    lecteur.stop();
    setParams({ forme: id }, { replace: true });
  };
  const poser = (p: P2) => maj({ uv: zone ? range(p, zone) : p, lieu: AU_POINT });

  // « À essayer » : l'outil s'ouvre et le réglage utile s'anime.
  const { essai } = forme;
  const lecteur = usePlayer(essai.chemin ? 5200 : 3400, (k) => {
    const s = k * k * (3 - 2 * k);
    if (essai.chemin) maj({ uv: essai.chemin(k) });
    else if (essai.reglage !== undefined && forme.reglage) maj({ r: forme.reglage.min + (essai.reglage - forme.reglage.min) * s });
    else if (essai.outil === 'normale') maj({ tour: s });
    else if (essai.outil === 'geodesiques') maj({ rho: 0.05 + (L - 0.05) * s });
  });
  const essayer = () => {
    setVoulu(essai.outil ?? 'forme');
    lecteur.play();
  };

  // La vignette choisie reste visible dans le bandeau, même tout au bout.
  const choisie = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    choisie.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [forme, groupe]);

  const verdict = forme.verdict(r);
  const { court } = VERDICTS.find((v) => v.id === verdict)!;
  const changeant = forme.reglage !== undefined && forme.verdict(forme.reglage.min) !== forme.verdict(forme.reglage.max);
  const repondues = FORMES.filter((f) => etats[f.id]?.reponse);
  const justes = repondues.filter((f) => etats[f.id]!.reponse!.choix === etats[f.id]!.reponse!.juste).length;
  const suivante = FORMES[(FORMES.indexOf(forme) + 1) % FORMES.length]!;
  const montrerFautes = e.reponse !== null || e.ouverte || outil === 'voisinage';

  const curseur = (label: string, i: 0 | 1, [a, b]: P2): ReactNode => (
    <Reglage key={label} label={label} value={uv![i]} min={a} max={b} step={(b - a) / 200} onChange={(x) => poser(i === 0 ? [x, uv![1]] : [uv![0], x])} format={(x) => f2(x)} jouer={false} />
  );
  const { reglage } = forme;
  const deformer = reglage && (
    <Reglage key={forme.id} label={reglage.label} value={r} min={reglage.min} max={reglage.max} step={(reglage.max - reglage.min) / 200} onChange={(x) => maj({ r: x })} format={reglage.pourcent ? (x) => `${Math.round((100 * (x - reglage.min)) / (reglage.max - reglage.min))} %` : (x) => f2(x)} duree={3400} />
  );
  const deplacer = zone && uv && (
    <>
      {curseur('Point : $u$', 0, zone.u)}
      {curseur('Point : $v$', 1, zone.v)}
    </>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 md:px-8">
      <header className="mb-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <h1 className="font-serif text-[27px] leading-tight md:text-[32px]">Galerie de formes</h1>
        <p className="text-[13.5px] text-text-2 md:text-[14.5px]">
          <span className="hidden md:inline">Tourne, déforme, mesure. </span>Certaines ne sont pas des variétés : à toi de trouver lesquelles.
          {repondues.length > 0 && <span className="tabular"> {justes} bonne{justes > 1 ? 's' : ''} réponse{justes > 1 ? 's' : ''} sur {repondues.length}.</span>}
        </p>
      </header>

      <div className="mb-3 lg:flex lg:gap-4">
      <div className="-mx-4 mb-2 flex shrink-0 gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0 lg:mb-1.5 lg:flex-col lg:items-start lg:justify-center" role="tablist" aria-label="Familles de formes">
        {GROUPES.map((g) => (
          <button key={g.id} type="button" role="tab" aria-selected={groupe === g.id} onClick={() => setGroupeVu({ pour: forme.id, id: g.id })} data-groupe={g.id} className={cx('cursor-pointer whitespace-nowrap rounded-full border px-2 py-1 text-[13px] min-[380px]:px-2.5 md:px-3 md:text-[13.5px]', groupe === g.id ? 'border-text-2 bg-surface-3' : 'border-line text-text-2 hover:border-line-strong')}>
            {g.label} <span className="tabular text-text-3">{FORMES.filter((f) => f.groupe === g.id).length}</span>
          </button>
        ))}
      </div>
      <ul className="-mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 pb-1.5 md:mx-0 md:px-0" data-testid="vignettes">
        {FORMES.filter((f) => f.groupe === groupe).map((f) => {
          const rep = etats[f.id]?.reponse;
          return (
            <li key={f.id} className="shrink-0">
              <button type="button" ref={f.id === forme.id ? choisie : undefined} onClick={() => choisir(f.id)} aria-pressed={f.id === forme.id} data-forme={f.id} className={cx('flex h-full w-[104px] cursor-pointer md:w-[120px] flex-col items-center rounded-xl border px-1 pb-1.5 pt-1 text-center text-[12.5px] leading-tight', f.id === forme.id ? 'border-accent bg-surface-3' : 'border-line bg-surface hover:border-line-strong')}>
                <Miniature forme={f} hauteur={64} largeur={92} />
                <span className="mt-0.5">
                  {rep && <span aria-label={rep.choix === rep.juste ? 'reconnue' : 'à revoir'} className={rep.choix === rep.juste ? 'text-proved' : 'text-miss'}>{rep.choix === rep.juste ? '✓ ' : '≠ '}</span>}
                  {f.nom}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_370px]" data-atelier={forme.id} data-outil={outil}>
        <div className="scene-figure min-w-0">
          <div className="atelier-outils mb-2">
            <Choice<Mode> name="Outil" value={outil} onChange={(o) => { lecteur.stop(); setVoulu(o); }} options={[{ id: 'forme', label: 'Forme' }, ...OUTILS.filter((o) => forme.outils.includes(o.id))]} />
          </div>
          <div className={cx(loupe && 'grid gap-2.5 md:grid-cols-[minmax(0,1fr)_236px]')}>
            <Atelier forme={forme} r={r} outil={outil} mailles={mailles} couleurs={couleurs} lignes={lignes} uv={uv} onPoint={poser} tour={e.tour} point={point} chemins={chemins} cercle={cercle?.points ?? null} loupe={loupe} fautes={montrerFautes} />
            {loupe && <CarteLoupe loupe={loupe} forme={forme} texte={texteLoupe} faute={lieu === 0 && (verdict === 'non' || verdict === 'topologique') && declares.length > 0} />}
          </div>
          <p className="mt-2 text-[13px] text-text-2 md:text-[13.5px]" data-testid="aide-outil"><MathText text={AIDE_OUTIL[outil]} /></p>

          <div className="mt-2.5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {(outil === 'forme' || outil === 'courbure') && deformer}
            {(outil === 'tangent' || outil === 'courbure') && deplacer}
            {outil === 'normale' && <Reglage label="Avancer sur la boucle" value={e.tour} min={0} max={1} onChange={(x) => maj({ tour: x })} format={(x) => `${Math.round(100 * x)} %`} duree={4200} />}
            {outil === 'geodesiques' && <Reglage label="Longueur $\rho$ des chemins" value={rho} min={0.05} max={L} step={L / 200} onChange={(x) => maj({ rho: x })} format={(x) => f2(x)} duree={3400} />}
            {outil === 'geodesiques' && deformer}
            {outil === 'geodesiques' && deplacer}
            {outil === 'voisinage' && (
              <>
                {lieux.length > 1 && <div><Choice name="Où regarder" value={lieu} onChange={(i) => maj({ lieu: lieux[i]! })} options={lieux.map((label, id) => ({ id, label }))} /></div>}
                <Reglage label="Rayon $\varepsilon$ de la loupe" value={e.eps} min={0.1} max={0.6} onChange={(x) => maj({ eps: x })} format={(x) => f2(x)} />
                {lieu === declares.length && deplacer}
              </>
            )}
            {(outil === 'tangent' || outil === 'normale' || outil === 'voisinage') && deformer}
          </div>

          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[14px]" data-readings>
            {outil === 'courbure' && bilan && (
              <>
                {forme.bilan?.(r) ? (
                  <p className="basis-full"><MathText text={forme.bilan(r)!} /></p>
                ) : forme.faits.compacte === 'oui' && forme.faits.bord === 'aucun' ? (
                  <Lecture nom="Courbure totale" valeur={`${enPi(bilan.total.total)}, soit $2\\pi\\chi$ avec $\\chi=${forme.faits.chi}$`} />
                ) : (
                  <Lecture nom="$K$ sur ce morceau" valeur={`de ${math(bilan.bornes[0])} à ${math(bilan.bornes[1])}`} />
                )}
                {point && <Lecture nom="$K$ au point" valeur={math(point.c.K)} />}
              </>
            )}
            {outil === 'tangent' && point && (
              <>
                <Lecture nom="$K=k_1k_2$" valeur={math(point.c.K)} />
                <Lecture nom="$H=k_1+k_2$" valeur={math(point.c.H)} />
                {point.ombilic ? <Lecture nom="$k_1=k_2$" valeur={`${math(point.c.k1)} : aucune direction n’est privilégiée`} /> : <Lecture nom="$k_1,\;k_2$" valeur={`${math(point.c.k1)} et ${math(point.c.k2)}`} />}
              </>
            )}
            {outil === 'normale' && (
              <Lecture nom="Au retour" valeur={e.tour < 0.995 ? 'termine le tour' : forme.faits.orientable === 'oui' ? 'la normale est revenue à elle-même' : 'la normale est passée de l’autre côté'} />
            )}
            {outil === 'geodesiques' && cercle && (
              <>
                <Lecture nom="Longueur du cercle" valeur={cercle.longueur === null ? 'il sort du dessin' : math(cercle.longueur)} />
                <Lecture nom="À plat, $2\pi\rho$" valeur={math(2 * PI * rho)} />
                {cercle.longueur !== null && <Lecture nom="Donc" valeur={Math.abs(cercle.longueur / (2 * PI * rho) - 1) < 0.003 ? 'comme sur un plan' : cercle.longueur < 2 * PI * rho ? 'plus court : la courbure rassemble' : 'plus long : la courbure disperse'} />}
              </>
            )}
          </dl>
        </div>

        <aside className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-6" key={forme.id}>
          <h2 className="font-serif text-[24px] leading-tight">{forme.nom}</h2>
          <p className="mt-1.5 text-[14.5px] text-text-2"><MathText text={forme.idee} /></p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-surface-2 px-3 py-3 text-center text-[15.5px]"><MathText text={`$\\displaystyle ${forme.formule}$`} /></div>

          <section className="mt-4" data-testid="question">
            <h3 className="font-serif text-[18.5px]">Est-ce une variété ?</h3>
            {e.reponse === null && !e.ouverte ? (
              <>
                <p className="mb-2.5 mt-0.5 text-[13.5px] text-text-2">Autour de chaque point, elle doit ressembler à un disque.</p>
                <div className="space-y-1.5">
                  {VERDICTS.map((v) => (
                    <button key={v.id} type="button" data-verdict={v.id} onClick={() => maj({ reponse: { choix: v.id, juste: verdict }, ouverte: true })} className="flex w-full cursor-pointer items-center rounded-xl border border-line px-3.5 py-2 text-left text-[14px] transition-colors hover:border-line-strong hover:bg-surface-2">
                      {v.label}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => maj({ ouverte: true })} className="mt-2 cursor-pointer px-1 text-[13px] text-text-3 underline hover:text-text" data-testid="voir-fiche">Voir la fiche sans répondre</button>
              </>
            ) : (
              <div className="anim-rise mt-2">
                <div className="rounded-xl p-3.5 text-[14.5px]" style={{ background: e.reponse && e.reponse.choix !== e.reponse.juste ? 'var(--st-miss-bg)' : 'var(--st-proved-bg)' }} data-testid="verdict" aria-live="polite">
                  {e.reponse && (
                    <p className="mb-1 font-medium">{e.reponse.choix === e.reponse.juste ? '✓ Bien vu.' : `Pas tout à fait : « ${VERDICTS.find((v) => v.id === e.reponse!.juste)!.label} ».`}</p>
                  )}
                  {(changeant || !e.reponse) && <p className="mb-1 font-medium">{changeant ? `Avec ce réglage : ${court.charAt(0).toLowerCase()}${court.slice(1)}` : court}.</p>}
                  <p><MathText text={forme.pourquoi(r)} /></p>
                </div>
                {forme.outils.includes('voisinage') && outil !== 'voisinage' && (
                  <Button variant="ghost" className="mt-2" onClick={() => setVoulu('voisinage')}>Regarder tout près</Button>
                )}
                <dl className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-[14px]" data-testid="identite">
                  {([['Compacte', forme.faits.compacte], ['Bord', forme.faits.bord], ['Orientable', forme.faits.orientable], ['$\\chi$', `$${forme.faits.chi}$`], ['Courbure', forme.faits.courbure]] as const).map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-text-3"><MathText text={k} /></dt>
                      <dd><MathText text={v} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>

          <section className="mt-4 rounded-xl border border-line p-3.5 text-[14px]" data-testid="essai">
            <p><MathText text={essai.texte} /></p>
            <Button variant="primary" className="mt-2.5" onClick={lecteur.playing ? lecteur.stop : essayer}>{lecteur.playing ? 'Arrêter' : 'Essayer'}</Button>
          </section>

          <section className="mt-4 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {forme.notions.map((n) => <TermChip key={n} id={n} />)}
            </div>
            <ul className="space-y-1 text-[13.5px]">
              {forme.scenes.map((id) => (
                <li key={id}><Link to={`/scenes/${id}`} className="hover:text-accent hover:underline"><span className="text-text-3">Scène · </span>{SCENE_BY_ID.get(id)!.title}</Link></li>
              ))}
              {forme.resultats.map((id) => {
                const c = CATALOG_BY_ID.get(id)!;
                return <li key={id}><Link to={`/theoreme/${id}`} className="hover:text-accent hover:underline"><span className="text-text-3">Résultat {c.n} · </span><MathText text={c.name} /></Link></li>;
              })}
            </ul>
          </section>
          <Button variant="ghost" className="mt-4 w-full" onClick={() => choisir(suivante.id)} data-testid="forme-suivante">Forme suivante : {suivante.nom}</Button>
        </aside>
      </div>
    </div>
  );
}
