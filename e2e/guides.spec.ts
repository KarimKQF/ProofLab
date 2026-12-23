import { expect, test, type Page } from '@playwright/test';

/**
 * Parcours d'un lecteur, dans un vrai Chrome : choisir un objectif et continuer, trouver un
 * cours et ses notions, commencer un laboratoire avec son guide, et retrouver les cinq
 * entrées sur un téléphone.
 */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`exception : ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console : ${m.text()}`);
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`ressource ${r.status()} : ${r.url()}`);
  });
  return errors;
}

test('accueil : changer d’objectif change la prochaine étape, « Ouvrir la fiche » y mène', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  const chemin = page.getByTestId('chemin-objectif');
  await expect(chemin).toBeVisible();
  await page.getByRole('button', { name: 'Changer d’objectif' }).click();
  await page.locator('[data-objectif="spineurs"]').click();
  const objectif = page.getByRole('heading', { level: 2, name: /^Objectif : / });
  await expect(objectif).toContainText('spineurs au bord');
  // Le chemin se termine par le résultat visé.
  await expect(chemin.locator('a').last()).toHaveAttribute('href', /theoreme\/raulot$/);
  const suite = page.getByTestId('continuer');
  const titre = await suite.getByRole('heading', { level: 2 }).innerText();
  await suite.getByRole('link', { name: 'Ouvrir la fiche' }).click();
  await expect(page).toHaveURL(/#\/theoreme\//);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(titre.split('\n')[0]!.slice(0, 12));
  // L'objectif est conservé après rechargement.
  await page.goto('/');
  await page.reload();
  await expect(objectif).toContainText('spineurs au bord');
  expect(errors).toEqual([]);
});

test('matières : un cours mène à ses notions, le filtre du dictionnaire reste en place', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/matieres');
  await page.locator('[data-cours="mesure"]').first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Théorie de la mesure' })).toBeVisible();
  await page.getByTestId('notions-du-cours').getByRole('link', { name: /dans le dictionnaire/ }).click();
  await expect(page).toHaveURL(/#\/dictionnaire\?cours=mesure$/);
  const entrees = page.locator('[data-entree]');
  await expect(entrees.first()).toBeVisible();
  const filtrees = await entrees.count();
  expect(filtrees).toBeGreaterThan(5);
  await page.locator('[data-entree="tribu"]').click();
  await expect(page.getByRole('heading', { level: 2, name: /^Tribu/ })).toBeVisible();
  // La fiche dit à quels cours la notion appartient, et la liste reste filtrée.
  await expect(page.getByTestId('cours-de-la-notion')).toContainText('Théorie de la mesure');
  await expect(page).toHaveURL(/cours=mesure/);
  await expect(entrees).toHaveCount(filtrees);
  expect(errors).toEqual([]);
});

test('laboratoire : trois gestes, une remarque sur demande, un guide qui se referme et se rouvre', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/labo/galerkin');
  const guide = page.locator('[data-guide="galerkin"]');
  await expect(guide).toHaveAttribute('data-geste', '1');
  await expect(page.getByTestId('a-remarquer')).toHaveCount(0);
  for (let i = 1; i <= 3; i++) {
    await expect(guide).toHaveAttribute('data-geste', String(i));
    await guide.getByRole('button', { name: 'C’est fait, que voir ?' }).click();
    await expect(page.getByTestId('a-remarquer')).toBeVisible();
    await guide.getByRole('button', { name: i < 3 ? 'Geste suivant' : 'Explorer librement' }).click();
  }
  await expect(guide).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('rouvrir-guide')).toBeVisible();
  await page.getByTestId('rouvrir-guide').click();
  await expect(guide).toHaveAttribute('data-geste', '1');
  expect(errors).toEqual([]);
});

test('téléphone : cinq entrées en bas, sous-onglets en haut, aucune page ne déborde', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const barre = page.getByRole('navigation', { name: 'Sections' });
  await expect(barre.getByRole('link')).toHaveCount(5);
  for (const [entree, onglet, titre] of [
    ['Apprendre', 'Matières', 'Matières'],
    ['Voir', 'Laboratoires', 'Laboratoires'],
    ['Démontrer', 'Trouver l’erreur', 'Trouver l’erreur'],
    ['Réviser', 'Bilan des pièges', 'Bilan des pièges'],
    ['Moi', 'Carnet', 'Carnet'],
  ] as const) {
    await barre.getByRole('link', { name: entree }).click();
    await page.getByRole('navigation', { name: `Pages de « ${entree} »` }).getByRole('link', { name: onglet, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(titre);
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(debord, onglet).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
