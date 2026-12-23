import { expect, test, type Page } from '@playwright/test';

/**
 * Scènes guidées, dans un vrai Chrome (WebGL compris) : une scène suivie geste par geste, puis
 * toutes les scènes parcourues jusqu'à « Ce que la figure ne prouve pas » et au mode libre.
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

const SCENES = ['ceinture', 'transport', 'courbure-moyenne', 'clifford', 'cercle-dirac', 'projecteurs-bord', 'balance-reilly', 'cone-dec', 'moyenne-conditionnelle', 'loi-des-sommes', 'coupe-gaussienne', 'loupe', 'niveaux', 'cartes-sphere', 'recollements', 'geodesiques', 'gauss-bonnet', 'plier', 'peigner', 'droite-tore', 'hopf', 'brownien-loupe', 'poids-girsanov'];

test('scène guidée : rien n’est validé avant le geste, la prédiction est reprise avec la formule', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/scenes/cercle-dirac');
  const scene = page.locator('[data-scene="cercle-dirac"]');
  const suivant = page.getByTestId('suivant');
  await expect(scene).toHaveAttribute('data-etape', 'predire');
  await expect(suivant).toBeDisabled();
  await page.locator('[data-prediction="0"]').click();
  await suivant.click();

  // Premier geste : la figure ne valide rien d'elle-même.
  await expect(scene).toHaveAttribute('data-etape', 'geste');
  await expect(page.getByTestId('vu')).toHaveCount(0);
  await expect(suivant).toHaveText('Passer');
  const curseur = scene.getByRole('slider').first();
  await curseur.focus();
  for (let i = 0; i < 200 && (await page.getByTestId('vu').count()) === 0; i++) await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('vu')).toBeVisible();
  await expect(suivant).toHaveText('Suivant');
  await suivant.click();

  // Deuxième geste : arrivée sans validation, même après un geste réussi.
  await expect(page.getByTestId('vu')).toHaveCount(0);
  while ((await scene.getAttribute('data-etape')) === 'geste') await suivant.click();
  await expect(scene).toHaveAttribute('data-etape', 'formule');
  await expect(page.getByTestId('bilan-prediction')).toContainText(/Ta prédiction était juste|Tu avais prédit autre chose/);
  await suivant.click();
  await expect(page.getByTestId('limites')).toContainText('Ce que la figure ne prouve pas');
  expect(errors).toEqual([]);
});

// En deux moitiés : chacune reste loin de la durée maximale d'un test.
for (const [k, moitie] of [SCENES.slice(0, 12), SCENES.slice(12)].entries())
test(`toutes les scènes se parcourent jusqu’aux limites de la figure (${k + 1} sur 2)`, async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/scenes');
  await expect(page.locator('[data-scene-carte]')).toHaveCount(SCENES.length);
  for (const id of moitie) {
    await page.goto(`/#/scenes/${id}`);
    const scene = page.locator(`[data-scene="${id}"]`);
    await expect(scene, id).toHaveAttribute('data-etape', 'predire');
    await page.locator('[data-prediction="0"]').click();
    for (let i = 0; i < 9 && (await scene.getAttribute('data-etape')) !== 'preuve'; i++) await page.getByTestId('suivant').click();
    await expect(page.getByTestId('limites'), id).toBeVisible();
    await expect(scene.locator('svg, canvas').first(), id).toBeVisible();
    await page.getByRole('button', { name: 'Explorer librement' }).click();
    await expect(page.getByTestId('mode-libre'), id).toBeVisible();
  }
  expect(errors).toEqual([]);
});
