/** Figures de la lecture guidée, chargées à la demande : `figures/<id>.tsx`. */
import type { ComponentType } from 'react';

const loaders = import.meta.glob<{ default: ComponentType }>('./figures/*.tsx');

export const chargerFigure = (id: string): (() => Promise<{ default: ComponentType }>) | undefined => loaders[`./figures/${id}.tsx`];
export const FIGURES_DESSINEES: string[] = Object.keys(loaders).map((k) => /figures\/(.+)\.tsx$/.exec(k)![1]!);
