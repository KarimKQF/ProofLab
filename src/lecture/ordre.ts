/**
 * Ordre d'affichage des réponses d'un passage : fixe pour un passage donné, mais différent d'un
 * passage à l'autre, pour que la bonne réponse ne soit pas toujours à la même place.
 */
export function ordreDesChoix(id: string, n: number): number[] {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const ordre = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((h / 2 ** 32) * (i + 1));
    [ordre[i], ordre[j]] = [ordre[j]!, ordre[i]!];
  }
  return ordre;
}
