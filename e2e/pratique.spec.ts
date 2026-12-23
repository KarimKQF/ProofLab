import { expect, test, type Page } from '@playwright/test';

/**
 * S'entraîner, dans un vrai Chrome : un calcul à nombres nouveaux, la séance du jour menée d'un
 * bout à l'autre, la galerie de formes en 3D et la lecture guidée de l'article.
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

test('un calcul : une réponse fausse n’avance pas, la réponse montrée mène au bilan, les nombres changent', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/entrainement/projection?n=3');
  await expect(page.locator('[data-question="1"]')).toBeVisible();
  await expect(page.locator('[data-question="2"]')).toHaveCount(0);
  for (let q = 1; q < 9 && !(await page.getByTestId('bilan').count()); q++) {
    const question = page.locator(`[data-question="${q}"]`);
    for (let essai = 0; essai < 3; essai++) {
      for (const champ of await question.getByRole('textbox').all()) await champ.fill(String(1000 + essai));
      await question.getByTestId('verifier-calcul').click();
      await expect(question.getByRole('status')).toContainText('Incorrect');
      await expect(question.getByTestId('correction')).toHaveCount(0);
    }
    await question.getByTestId('montrer-formule').click();
    await question.getByTestId('verifier-calcul').click();
    await expect(question.getByTestId('correction')).toBeVisible();
  }
  await expect(page.getByTestId('bilan')).toBeVisible();
  const enonce = await page.locator('main header').first().textContent();
  await page.getByTestId('autres-nombres').click();
  await expect(page.getByTestId('bilan')).toHaveCount(0);
  await expect.poll(() => page.locator('main header').first().textContent()).not.toBe(enonce);
  expect(errors).toEqual([]);
});

test('séance du jour : les notions notées, puis chaque étape à la suite, jusqu’au bilan', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/seance');
  await expect(page.locator('[data-etape-programme]')).toHaveCount(4);
  await expect(page.getByTestId('barre-seance')).toHaveCount(0);
  await page.getByTestId('commencer-seance').click();
  await expect(page).toHaveURL(/#\/seance\/notions$/);
  const barre = page.getByTestId('barre-seance');
  await expect(barre).toHaveAttribute('data-etape-seance', 'revoir');
  const fin = page.getByTestId('revision-notions-fin');
  for (let i = 0; i < 8 && !(await fin.count()); i++) {
    await page.getByTestId('voir-reponse').click();
    await page.getByTestId('note-4').click();
  }
  await fin.getByRole('link', { name: /Suite de la séance/ }).click();
  await expect(barre).toHaveAttribute('data-etape-seance', 'voir');
  await barre.getByRole('button', { name: 'Passer' }).click();
  await expect(barre).toHaveAttribute('data-etape-seance', 'calculer');
  await expect(page.locator('[data-question="1"]')).toBeVisible();
  await barre.getByRole('button', { name: 'Passer' }).click();
  await expect(barre).toHaveAttribute('data-etape-seance', 'demontrer');
  await expect(page.getByTestId('editeur-blocs')).toBeVisible();
  await barre.getByRole('button', { name: 'Passer' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Séance terminée' })).toBeVisible();
  await expect(page.locator('[data-etape-programme="revoir"]')).toHaveAttribute('data-etat', 'fait');
  await expect(page.locator('[data-etape-programme="voir"]')).toHaveAttribute('data-etat', 'passe');
  expect(errors).toEqual([]);
});

const FORMES = ['sphere', 'ellipsoide', 'tore', 'deux-trous', 'klein', 'boy', 'cylindre', 'moebius', 'paraboloide', 'selle', 'catenoide', 'helicoide', 'enneper', 'pseudosphere', 'cube', 'cone', 'double-cone', 'deux-plans', 'antenne', 'parapluie'];

test('galerie : les vingt formes et leurs outils se dessinent en 3D, la question se corrige', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watchErrors(page);
  await page.goto('/#/formes?forme=double-cone');
  const atelier = page.locator('[data-atelier]');
  await page.locator('[data-verdict="lisse"]').click();
  await expect(page.getByTestId('verdict')).toContainText('Pas tout à fait');
  await page.getByText('Regarder tout près').click();
  await expect(atelier).toHaveAttribute('data-outil', 'voisinage');
  await expect(page.getByTestId('loupe')).toContainText('Deux cercles séparés');

  for (const id of FORMES) {
    await page.goto(`/#/formes?forme=${id}`);
    await expect(atelier, id).toHaveAttribute('data-atelier', id);
    await expect(atelier.locator('canvas').first(), id).toBeVisible();
    const outils = await page.locator('[aria-label="Outil"] [data-choice]').evaluateAll((l) => l.map((b) => b.getAttribute('data-choice')!));
    expect(outils.length, id).toBeGreaterThan(1);
    for (const o of outils) {
      await page.locator(`[aria-label="Outil"] [data-choice="${o}"]`).click();
      await expect(atelier, `${id}, ${o}`).toHaveAttribute('data-outil', o);
    }
  }
  // Une toile vide se verrait : l'image change quand on fait tourner la forme.
  const toile = atelier.locator('canvas').first();
  const image = () => toile.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(600);
  const avant = await image();
  const b = (await toile.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 120, b.y + b.height / 2 + 20, { steps: 8 });
  await page.mouse.up();
  await expect.poll(image).not.toBe(avant);
  expect(errors).toEqual([]);
});

test('lecture guidée : une mauvaise réponse explique sans valider, la bonne ouvre le passage suivant', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/lecture');
  await expect(page.locator('[data-passage]')).toHaveCount(16);
  await page.getByRole('link', { name: 'Commencer la lecture' }).click();
  const question = page.getByTestId('question');
  const choix = question.locator('[data-choix]');
  await expect(choix.first()).toBeVisible();
  const premier = await page.locator('[data-lecture]').getAttribute('data-lecture');
  let fausses = 0;
  for (let i = 0; i < (await choix.count()); i++) {
    await choix.nth(i).click();
    await expect(question.getByTestId('retour')).toBeVisible();
    if ((await choix.nth(i).getAttribute('data-verdict')) === 'juste') break;
    await expect(question.getByTestId('passage-suivant')).toHaveCount(0);
    fausses++;
  }
  await question.getByTestId('passage-suivant').click();
  await expect.poll(() => page.locator('[data-lecture]').getAttribute('data-lecture')).not.toBe(premier);
  expect(fausses).toBeLessThan(await choix.count());

  // Chaque passage s'ouvre, sa figure se dessine, sans une erreur.
  await page.goto('/#/lecture');
  const passages = await page.locator('[data-passage]').evaluateAll((l) => l.map((e) => e.getAttribute('data-passage')!));
  for (const id of passages) {
    await page.goto(`/#/lecture/${id}`);
    await expect(page.locator('[data-lecture]'), id).toHaveAttribute('data-lecture', id);
    await expect(page.locator('main h1'), id).toBeVisible();
  }
  expect(errors).toEqual([]);
});
