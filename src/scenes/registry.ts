/** Figures des scènes guidées, chargées à la demande : `figures/<id>.tsx`. */
import type { ComponentType } from 'react';

const loaders = import.meta.glob<{ default: ComponentType }>('./figures/*.tsx');
const key = (id: string) => `./figures/${id}.tsx`;

export const sceneLoader = (id: string): (() => Promise<{ default: ComponentType }>) | undefined => loaders[key(id)];
export const SCENES_DESSINEES: string[] = Object.keys(loaders).map((k) => /figures\/(.+)\.tsx$/.exec(k)![1]!);
