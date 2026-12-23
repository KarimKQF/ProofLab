import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui';
import { MathText } from '@/components/Math';
import { teinteDe } from '@/components/matieres';
import { Vignette } from '@/components/vignettes/Vignette';
import { coursDuLabo, famillePrincipale } from '@/content/matieres';
import { useGame } from '@/storage/store';

export const LAB_LIST = [
  { id: 'projection', tag: 'A', title: 'Projection sur un convexe', body: 'Déplace un point, change de convexe, observe l’inégalité caractéristique. Retire une hypothèse pour voir ce qui tombe.' },
  { id: 'riesz-lax-milgram', tag: 'B', title: 'Riesz et Lax–Milgram', body: 'Choisis un produit scalaire et une forme bilinéaire. Coercivité et continuité sont décidées exactement.' },
  { id: 'convergences', tag: 'C', title: 'Convergences faible et forte', body: 'Des suites de fonctions dont les limites sont établies par le calcul, jamais par le graphique.' },
  { id: 'compacite', tag: 'D', title: 'Rellich et Aubin–Lions', body: 'Bornes en espace, bornes en temps : ce qu’il faut pour extraire une sous-suite fortement convergente.' },
  { id: 'galerkin', tag: 'E', title: 'Méthode de Galerkin', body: String.raw`Le problème parabolique sur $]0,1[$, en dix étapes de preuve qui déverrouillent chacune une visualisation.` },
  { id: 'sobolev-trace', tag: 'F', title: 'Sobolev et traces', body: String.raw`Surface, niveaux, coupes et trace sur les quatre côtés du carré : ce que dit $\gamma:H^1(\Omega)\to H^{1/2}(\partial\Omega)$, et pourquoi $H^1$ n'est pas dans $L^\infty$ en dimension 2.` },
  { id: 'groupes-lie', tag: 'G', title: 'Groupes de Lie', body: String.raw`Flots, exponentielle, rotations, revêtement $SU(2)\to SO(3)$, orbites, intégration symplectique : six scènes reliées aux résultats 35 à 45.` },
  { id: 'demonstration', tag: 'H', title: 'Démonstration', body: 'Les démonstrations des énoncés, de la preuve modèle à la page blanche, en blocs logiques, avec un guide et des coups de pouce.' },
];

/** Dessin de chaque laboratoire : celui d'un résultat qu'il illustre, ou d'un cours. */
const DESSIN: Record<string, { id: string; kind?: 'cours' }> = {
  projection: { id: 'projection' },
  'riesz-lax-milgram': { id: 'lax-milgram' },
  convergences: { id: 'banach-alaoglu' },
  compacite: { id: 'aubin-lions' },
  galerkin: { id: 'galerkin' },
  'sobolev-trace': { id: 'trace' },
  'groupes-lie': { id: 'revetement-su2' },
  demonstration: { id: 'logique', kind: 'cours' },
};

export function LabsPage() {
  const labs = useGame((s) => s.save.labs);
  return (
    <div className="mx-auto max-w-6xl px-6 py-9 md:px-10">
      <PageHeader title="Laboratoires">
        Déplace, modifie, observe. Chaque quantité affichée indique si elle est une formule exacte, une valeur numérique ou une simple illustration : une image ne démontre rien.
      </PageHeader>
      <ul className="grid gap-4 md:grid-cols-2">
        {LAB_LIST.map((l) => {
          const cles = labs[l.id]?.length ?? 0;
          return (
            <li key={l.id}>
              <Link to={`/labo/${l.id}`} className="tuile grid h-full overflow-hidden sm:grid-cols-[150px_minmax(0,1fr)]" style={teinteDe(famillePrincipale(coursDuLabo(l.id)))} data-lab={l.id}>
                <span className="teinte flex items-center justify-center p-3">
                  <Vignette {...DESSIN[l.id]!} className="max-w-[190px]" />
                </span>
                <span className="block p-4">
                  <span className="flex items-baseline justify-between gap-2 text-[12.5px] text-text-3">
                    <span>Laboratoire {l.tag}</span>
                    {cles > 0 && <span className="text-proved">{cles} clé{cles > 1 ? 's' : ''} obtenue{cles > 1 ? 's' : ''}</span>}
                  </span>
                  <span className="mb-1 block font-serif text-[19px] leading-snug">{l.title}</span>
                  <span className="block text-[13.5px] text-text-2"><MathText text={l.body} /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
