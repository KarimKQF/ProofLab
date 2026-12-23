/**
 * Toile 3D commune (React Three Fiber + contrôles orbitaux officiels de Three.js) :
 * caméra réinitialisable, rotation et zoom au clavier, points de vue animés (`view`),
 * étiquettes HTML projetées, rendu à la demande (aucune image calculée au repos), qualité
 * réglable pour les machines sans GPU performant. La molette ne zoome que si la toile est
 * active (cliquée ou atteinte au clavier) : elle ne bloque jamais le défilement de la page.
 * Au doigt, même règle : glisser vers le haut ou le bas fait défiler la page, glisser de côté
 * tourne la vue.
 * Aucune dépendance à @react-three/drei.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Spherical, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { cx } from '@/components/ui';
import { auDoigt } from '@/components/doigt';
import { etiquetteHtml } from '@/components/Math';
import { useGame } from '@/storage/store';
import { Segment3 } from './primitives';
import { QualityContext, readQuality, type Quality } from './quality';

export interface Label3 {
  id: string;
  p: readonly number[];
  text: string;
  color: string;
}

type Command = { kind: string; n: number } | null;
const VIEW_MS = 900;
const FOV = 42;

/** Coordonnées sphériques autour de l'axe vertical x₃ (camera.up). */
const toSpherical = (v: Vector3) => new Spherical().setFromCartesianCoords(v.x, v.z, v.y);
const fromSpherical = (s: Spherical) => {
  const v = new Vector3().setFromSpherical(s);
  return new Vector3(v.x, v.z, v.y);
};

/** Contrôles orbitaux : souris ou toucher sur la toile, commandes des boutons et du clavier, points de vue animés. */
function Controls({ command, view, active, reduce }: { command: Command; view?: readonly [number, number, number]; active: boolean; reduce: boolean }) {
  const { camera, gl, invalidate } = useThree();
  const controls = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  const travel = useRef<{ from: Spherical; to: Spherical; t: number } | null>(null);
  const first = useRef(true);

  useEffect(() => {
    controls.connect();
    // Les contrôles réservent tous les gestes à la toile ; on rend le défilement vertical à la page.
    gl.domElement.style.touchAction = 'pan-y';
    controls.enableDamping = !reduce;
    controls.dampingFactor = 0.12;
    controls.rotateSpeed = 0.8;
    const onChange = () => invalidate();
    const onStart = () => {
      travel.current = null;
    };
    controls.addEventListener('change', onChange);
    controls.addEventListener('start', onStart);
    return () => {
      controls.removeEventListener('change', onChange);
      controls.removeEventListener('start', onStart);
      controls.dispose();
    };
  }, [controls, gl, invalidate, reduce]);

  useEffect(() => {
    controls.enableZoom = active;
  }, [controls, active]);

  useEffect(() => {
    if (!command) return;
    travel.current = null;
    if (command.kind === 'reset') controls.reset();
    else {
      const s = toSpherical(new Vector3().subVectors(camera.position, controls.target));
      if (command.kind === 'left') s.theta -= 0.15;
      if (command.kind === 'right') s.theta += 0.15;
      if (command.kind === 'up') s.phi = Math.max(0.05, s.phi - 0.12);
      if (command.kind === 'down') s.phi = Math.min(Math.PI - 0.05, s.phi + 0.12);
      if (command.kind === 'in') s.radius = Math.max(2, s.radius * 0.88);
      if (command.kind === 'out') s.radius = Math.min(60, s.radius / 0.88);
      camera.position.copy(fromSpherical(s).add(controls.target));
      controls.update();
    }
    invalidate();
  }, [command, camera, controls, invalidate]);

  // Point de vue demandé par la scène : la caméra y glisse, sans jamais bloquer la main de l'utilisateur.
  const [vx, vy, vz] = view ?? [];
  useEffect(() => {
    if (vx === undefined || vy === undefined || vz === undefined) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const to = toSpherical(new Vector3(vx, vy, vz));
    if (reduce) {
      camera.position.copy(fromSpherical(to).add(controls.target));
      controls.update();
    } else {
      const from = toSpherical(new Vector3().subVectors(camera.position, controls.target));
      // Chemin le plus court en longitude.
      while (to.theta - from.theta > Math.PI) to.theta -= 2 * Math.PI;
      while (to.theta - from.theta < -Math.PI) to.theta += 2 * Math.PI;
      travel.current = { from, to, t: 0 };
    }
    invalidate();
  }, [vx, vy, vz, reduce, camera, controls, invalidate]);

  useFrame((_, delta) => {
    const go = travel.current;
    if (go) {
      go.t = Math.min(1, go.t + Math.min(delta, 0.05) / (VIEW_MS / 1000));
      const k = go.t * go.t * (3 - 2 * go.t);
      const s = new Spherical(go.from.radius + (go.to.radius - go.from.radius) * k, go.from.phi + (go.to.phi - go.from.phi) * k, go.from.theta + (go.to.theta - go.from.theta) * k);
      camera.position.copy(fromSpherical(s).add(controls.target));
      if (go.t >= 1) travel.current = null;
      controls.update();
      invalidate();
    } else if (controls.enableDamping) controls.update();
  });
  return null;
}

/** Place les étiquettes HTML à la projection écran de leur point 3D, à chaque image rendue. */
function LabelProjector({ labels, refs, boutons }: { labels: Label3[]; refs: React.RefObject<Map<string, HTMLSpanElement>>; /** Des boutons occupent le coin en haut à droite. */ boutons: boolean }) {
  const { camera, size, invalidate } = useThree();
  const v = useMemo(() => new Vector3(), []);
  // Largeur de chaque étiquette, mesurée une fois par texte : la lire à chaque image forcerait un calcul de page.
  const largeurs = useMemo(() => new WeakMap<HTMLSpanElement, { texte: string; w: number }>(), []);
  useEffect(() => invalidate(), [labels, invalidate]);
  useFrame(() => {
    for (const l of labels) {
      const el = refs.current.get(l.id);
      if (!el) continue;
      v.set(l.p[0] ?? 0, l.p[1] ?? 0, l.p[2] ?? 0).project(camera);
      const inside = v.z > -1 && v.z < 1;
      el.style.display = inside ? '' : 'none';
      if (!inside) continue;
      let m = largeurs.get(el);
      if (!m || m.texte !== l.text) largeurs.set(el, (m = { texte: l.text, w: el.offsetWidth }));
      // Une étiquette dont le point est à l'image y reste en entier, et ne passe pas sous les boutons du coin.
      const x = ((v.x + 1) / 2) * size.width;
      const haut = ((1 - v.y) / 2) * size.height;
      const y = haut > -14 && haut < size.height + 14 ? Math.max(2, Math.min(haut - 20, size.height - 25)) : haut - 20;
      const coin = boutons && y < 44 && y > -24 ? 88 : 4;
      const gx = x >= 0 && x <= size.width ? Math.max(4, Math.min(x + 8, size.width - m.w - coin)) : x + 8;
      el.style.transform = `translate(${gx}px, ${y}px)`;
    }
  });
  return null;
}

/** Écran étroit : on élargit le champ pour garder à l'image ce qui tient en largeur sur un grand écran. */
function Champ({ etroit }: { etroit: number }) {
  const { camera, size, invalidate } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.fov = aspect >= etroit ? FOV : (360 / Math.PI) * Math.atan((Math.tan((FOV * Math.PI) / 360) * etroit) / aspect);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, aspect, etroit, invalidate]);
  return null;
}

function Axes({ size }: { size: number }) {
  return (
    <group>
      <Segment3 a={[-size, 0, 0]} b={[size, 0, 0]} color="#d95926" width={0.7} />
      <Segment3 a={[0, -size, 0]} b={[0, size, 0]} color="#199e70" width={0.7} />
      <Segment3 a={[0, 0, -size]} b={[0, 0, size]} color="#3987e5" width={0.7} />
    </group>
  );
}

const TOOL = 'inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-line bg-surface/85 px-1.5 text-[13px] text-text-2 backdrop-blur hover:text-text hover:border-line-strong cursor-pointer';

/**
 * Convention : les coordonnées mathématiques (x₁, x₂, x₃) sont dessinées telles quelles,
 * x₃ vertical ; la caméra regarde l'origine depuis un point de vue oblique.
 */
const DEFAULT_AXES: [string, string, string] = ['x₁', 'x₂', 'x₃'];

export default function Canvas3D({
  children,
  label,
  labels = [],
  axes = 4,
  height = 440,
  camera = [7, 5, 6],
  view,
  axisLabels = DEFAULT_AXES,
  showAxes = true,
  etroit,
  outils = true,
}: {
  children: ReactNode;
  label: string;
  labels?: Label3[];
  axes?: number;
  /** Hauteur en pixels, ou longueur CSS (« min(60vh, 560px) »). */
  height?: number | string;
  camera?: [number, number, number];
  /** Point de vue demandé : la caméra s'y déplace quand il change. */
  view?: readonly [number, number, number];
  /** Noms des axes (par défaut x₁, x₂, x₃). */
  axisLabels?: [string, string, string];
  /** Afficher les axes de coordonnées (inutiles pour un tore ou un ruban, par exemple). */
  showAxes?: boolean;
  /** Rapport largeur / hauteur en dessous duquel le champ s'élargit, pour ne rien couper sur les côtés. */
  etroit?: number;
  /** Boutons de la vue ; à retirer sur une vignette, où ils couvriraient la figure. */
  outils?: boolean;
}) {
  const reduce = useGame((s) => s.save.settings.reduceMotion);
  const [command, setCommand] = useState<Command>(null);
  const [quality, setQuality] = useState<Quality>(readQuality);
  const [active, setActive] = useState(false);
  const [tools, setTools] = useState(false);
  const [doigt] = useState(auDoigt);
  const counter = useRef(0);
  const labelRefs = useRef(new Map<string, HTMLSpanElement>());
  const send = (kind: string) => setCommand({ kind, n: ++counter.current });
  const [c0, c1, c2] = camera;
  // Dépend des valeurs, pas du tableau : un curseur qui bouge ne doit pas ramener la caméra au départ.
  const cam = useMemo(() => ({ position: [c0, c1, c2] as [number, number, number], fov: FOV, up: [0, 0, 1] as [number, number, number] }), [c0, c1, c2]);
  const allLabels = useMemo<Label3[]>(
    () => [
      ...(showAxes
        ? [
            { id: 'axe-1', p: [axes, 0, 0], text: axisLabels[0], color: '#d95926' },
            { id: 'axe-2', p: [0, axes, 0], text: axisLabels[1], color: '#199e70' },
            { id: 'axe-3', p: [0, 0, axes], text: axisLabels[2], color: '#3987e5' },
          ]
        : []),
      ...labels,
    ],
    [labels, axes, axisLabels, showAxes],
  );

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('[data-outils-3d]')) return;
    const map: Record<string, string> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'in', '=': 'in', '-': 'out', r: 'reset', R: 'reset' };
    const k = map[e.key];
    if (k) {
      e.preventDefault();
      send(k);
    }
  };

  return (
    <QualityContext.Provider value={quality}>
      <div
        className="canvas-3d-fond group relative overflow-hidden rounded-xl border border-line focus-visible:ring-2 focus-visible:ring-accent"
        style={{ height }}
        tabIndex={0}
        role="application"
        aria-label={`${label}. Flèches : faire tourner la vue ; + et − : zoomer ; R : réinitialiser la caméra.`}
        onKeyDown={onKey}
        onFocus={() => setActive(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setActive(false)}
        onPointerDown={() => setActive(true)}
        onPointerLeave={() => setActive(false)}
        data-testid="canvas-3d"
      >
        <Canvas flat frameloop="demand" camera={cam} dpr={quality === 'faible' ? 1 : [1, 2]} gl={{ antialias: quality !== 'faible', preserveDrawingBuffer: true, alpha: true }}>
          <ambientLight intensity={1.05} />
          <hemisphereLight args={['#ffffff', '#8b97ad', 0.9]} position={[0, 0, 8]} />
          <directionalLight position={[6, 4, 10]} intensity={1.5} />
          <directionalLight position={[-7, -5, 3]} intensity={0.45} />
          {showAxes && <Axes size={axes} />}
          {children}
          {etroit !== undefined && <Champ etroit={etroit} />}
          <Controls command={command} view={view} active={active} reduce={reduce} />
          <LabelProjector labels={allLabels} refs={labelRefs} boutons={outils} />
        </Canvas>
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {allLabels.map((l) => (
            <span
              key={l.id}
              ref={(el) => {
                if (el) labelRefs.current.set(l.id, el);
                else labelRefs.current.delete(l.id);
              }}
              className="etiquette-3d absolute left-0 top-0 whitespace-nowrap"
              style={{ color: l.color, transform: 'translate(-9999px, 0)' }}
              dangerouslySetInnerHTML={{ __html: etiquetteHtml(l.text) }}
            />
          ))}
        </div>
        <div className={cx('absolute right-2 top-2 items-center gap-1', outils ? 'flex' : 'hidden')} data-outils-3d>
          {tools && (
            <div className="flex flex-wrap items-center justify-end gap-1 anim-rise">
              <button type="button" className={TOOL} onClick={() => send('left')} aria-label="Tourner à gauche">←</button>
              <button type="button" className={TOOL} onClick={() => send('right')} aria-label="Tourner à droite">→</button>
              <button type="button" className={TOOL} onClick={() => send('in')} aria-label="Zoomer">＋</button>
              <button type="button" className={TOOL} onClick={() => send('out')} aria-label="Dézoomer">－</button>
              <label className={cx(TOOL, 'gap-1.5')}>
                Qualité 3D
                <select
                  value={quality}
                  onChange={(e) => {
                    const q = e.target.value as Quality;
                    setQuality(q);
                    try {
                      localStorage.setItem('prooflab:qualite3d', q);
                    } catch {
                      /* préférence non conservée */
                    }
                  }}
                  className="rounded bg-surface-2 px-1 py-0.5"
                >
                  <option value="normale">Normale</option>
                  <option value="faible">Faible (machine modeste)</option>
                </select>
              </label>
            </div>
          )}
          <button type="button" className={TOOL} onClick={() => send('reset')} aria-label="Réinitialiser la caméra" title="Revenir au point de vue de départ">⟲</button>
          <button type="button" className={TOOL} onClick={() => setTools((v) => !v)} aria-expanded={tools} aria-label="Outils de la vue 3D" title="Outils de la vue 3D">⋯</button>
        </div>
        <p className={cx('pointer-events-none absolute bottom-2 left-3 text-[11.5px] text-text-3 transition-opacity', !doigt && 'opacity-0 group-hover:opacity-100')} aria-hidden>
          {doigt ? 'Glisse de côté pour tourner' : `Glisse pour tourner${active ? ' · molette pour zoomer' : ''}`}
        </p>
      </div>
    </QualityContext.Provider>
  );
}
