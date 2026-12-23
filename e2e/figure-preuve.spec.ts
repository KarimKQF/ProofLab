import { expect, test, type Page } from '@playwright/test';

/**
 * La figure à côté des preuves, dans un vrai Chrome : essayer une étape avant de la vérifier,
 * déformer la figure, agrandir et suivre au clavier, la vue en graphe, « Retire une hypothèse »,
 * l'erreur qui se casse sur la figure, la preuve libre, et le tiroir du téléphone.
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

const panneau = (page: Page) => page.getByTestId('panneau-geometrique');
const situation = (page: Page) => panneau(page).locator('[data-situation][aria-pressed="true"]').getAttribute('data-situation');

/** Démonstration de la projection, page blanche, figure chargée. */
async function projection(page: Page) {
  await page.goto('/#/labo/demonstration?resultat=projection');
  await page.locator('[data-effacement="blanche"]').click();
  await expect(page.getByTestId('bloc-0')).toHaveCount(0);
  await expect(panneau(page).locator('[data-situation]').first()).toBeVisible();
}

test('essayer une étape : sans la convexité, la figure montre un cas où tout est vrai sauf la conclusion', async ({ page }) => {
  const errors = watchErrors(page);
  await projection(page);
  const depart = await situation(page);
  await page.getByTestId('ajouter-conclusion').click();
  const bloc = page.getByTestId('bloc-0');
  for (const id of ['h-hilbert', 'h-nonvide', 'h-ferme', 'd-d']) await bloc.getByTestId(`premisse-${id}`).check();
  await bloc.getByTestId('essayer-figure').click();
  await expect(page.getByTestId('reponse-figure')).toContainText('tes prémisses sont vraies et l’affirmation fausse');
  await expect(page.getByTestId('avis-figure')).toHaveAttribute('data-genre', 'refute');
  expect(await situation(page)).not.toBe(depart);
  // Ce n'est qu'un essai : ni étape validée, ni refus compté.
  await expect(page.getByTestId('valid-steps').locator('..')).toContainText('0 valide · 0 refus');

  // La bonne prémisse ajoutée, le contre-exemple tombe sans nouveau clic ; la figure ne prouve rien pour autant.
  await bloc.getByTestId('premisse-h-convexe').check();
  await expect(page.getByTestId('avis-figure')).toHaveAttribute('data-genre', 'muet');
  await expect(page.getByTestId('reponse-figure')).toContainText('Ce n’est pas une preuve');
  expect(await situation(page)).toBe(depart);

  // Une étape refusée à la vérification ouvre le même cas, à côté du verdict.
  await bloc.getByTestId('premisse-h-convexe').uncheck();
  await bloc.getByTestId('verifier-bloc').click();
  await expect(bloc.getByTestId('verdict-bloc')).toBeVisible();
  await expect(page.getByTestId('avis-figure')).toHaveAttribute('data-genre', 'refute');
  await page.getByTestId('revenir-figure').click();
  expect(await situation(page)).toBe(depart);
  expect(errors).toEqual([]);
});

test('déformer la figure change ce qu’elle dit des lignes ; F agrandit, chiffres et flèches la pilotent, Échap ferme', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/labo/demonstration?resultat=projection');
  const figure = panneau(page);
  await expect(figure.locator('[data-situation]').first()).toBeVisible();

  // Un point se déplace au clavier comme à la souris.
  const point = figure.locator('[role="slider"]').first();
  const lieu = () => point.evaluate((e) => [...e.querySelectorAll('circle')].map((c) => `${c.getAttribute('cx')},${c.getAttribute('cy')}`).join(' '));
  const avant = await lieu();
  await point.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft');
  await expect.poll(lieu).not.toBe(avant);
  const boite = (await point.boundingBox())!;
  const milieu = await lieu();
  await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
  await page.mouse.down();
  await page.mouse.move(boite.x + boite.width / 2 + 30, boite.y + boite.height / 2 + 18, { steps: 6 });
  await page.mouse.up();
  await expect.poll(lieu).not.toBe(milieu);

  // Une fois le point lâché, F agrandit ; chiffres et flèches pilotent la figure.
  await point.evaluate((e) => (e as SVGElement).blur());
  await page.keyboard.press('f');
  await expect(figure).toHaveAttribute('data-cadre', 'grand');
  await expect(page.getByTestId('aide-clavier')).toBeVisible();
  const noms = await figure.locator('[data-situation]').evaluateAll((l) => l.map((b) => b.getAttribute('data-situation')));
  await page.keyboard.press('Digit2');
  expect(await situation(page)).toBe(noms[1]);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('ligne-regardee')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(figure).toHaveAttribute('data-cadre', 'place');
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  expect(errors).toEqual([]);
});

test('la vue en graphe garde la figure : la banque à gauche, la figure à droite', async ({ page }) => {
  const errors = watchErrors(page);
  await projection(page);
  await page.locator('[data-vue-preuve="graphe"]').click();
  await page.getByTestId('bank-fin').click();
  await page.getByTestId('premise-h-nonvide').check();
  await page.getByTestId('essayer-figure').click();
  await expect(page.getByTestId('avis-figure')).toHaveAttribute('data-genre', 'refute');
  const figure = (await panneau(page).boundingBox())!;
  const banque = (await page.locator('[data-testid^="bank-"]').first().boundingBox())!;
  expect(banque.x + banque.width).toBeLessThanOrEqual(figure.x);
  expect(errors).toEqual([]);
});

test('retirer une hypothèse d’un résultat : la conclusion devient fausse, puis l’étape qui lâche', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/theoreme/projection');
  await page.getByRole('heading', { name: 'Retire une hypothèse et regarde' }).scrollIntoViewIfNeeded();
  const convexe = page.locator('[data-hypothese="h-convexe"]');
  const conclusion = page.getByTestId('conclusion-ici');
  await expect(conclusion).toContainText('vrai ici');
  await convexe.getByRole('button', { name: 'Retirer' }).click();
  await expect(convexe).toContainText('faux ici');
  await expect(conclusion).toContainText('faux ici');
  await expect(page.getByTestId('ce-qui-lache')).toBeVisible();
  // L'étape de la preuve n'est montrée que si on la demande.
  await expect(page.getByTestId('etape-rompue')).toHaveCount(0);
  await page.getByTestId('montrer-etape').click();
  await expect(page.getByTestId('etape-rompue')).toContainText('C’est elle qui utilisait H4.');
  await convexe.getByRole('button', { name: 'Rétablir' }).click();
  await expect(conclusion).toContainText('vrai ici');
  expect(errors).toEqual([]);
});

test('l’erreur se casse sur la figure, mais seulement une fois trouvée', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(`/#/trouver-erreur/${encodeURIComponent('frobenius.intermediaire:affirmation:x-bilin')}`);
  const lignes = page.getByTestId('lignes-demonstration').locator('[data-ligne]');
  await expect(lignes.first()).toBeVisible();
  await expect(page.getByTestId('erreur-sur-figure')).toHaveCount(0);
  await page.locator('[data-nature="affirmation-fausse"]').click();
  const n = await lignes.count();
  for (let i = 0; i < n && !(await page.getByTestId('explication-erreur').count()); i++) {
    await expect(page.getByTestId('erreur-sur-figure')).toHaveCount(0);
    await lignes.nth(i).click();
    await page.getByTestId('valider-erreur').click();
  }
  await expect(page.getByTestId('explication-erreur')).toBeVisible();
  await expect(page.getByTestId('erreur-sur-figure').getByTestId('avis-figure')).toBeVisible();
  await expect(page.locator('[data-fautive="oui"] [data-ici="faux"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('preuve libre : la figure de l’énoncé à côté du texte, l’aperçu à un onglet', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/preuve-libre/poincare.facile');
  const figure = page.getByTestId('figure-preuve-libre');
  await figure.getByRole('button', { name: /Retirer|Modifier/ }).first().click();
  await expect(figure.getByTestId('ce-qui-lache')).toBeVisible();
  // Elle ne dit rien de la preuve modèle.
  await expect(figure.getByTestId('montrer-etape')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Aperçu' }).click();
  await expect(figure).toBeHidden();
  await page.getByRole('tab', { name: 'Figure' }).click();
  await expect(figure.getByTestId('ce-qui-lache')).toBeVisible();
  expect(errors).toEqual([]);
});

test('un exercice sans figure à lui a celle du résultat : on la manipule, on la replie, elle le reste', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/preuve/projection.facile');
  await expect(panneau(page).locator('[data-situation]').first()).toBeVisible();
  await expect(page.getByTestId('voisine')).toContainText('elle ne lit pas tes lignes');
  await panneau(page).locator('[data-situation="creux"]').click();
  await expect(page.getByTestId('hypothese-fausse')).toContainText('le résultat ne s’applique plus');
  await page.getByTestId('replier-figure').click();
  await expect(panneau(page)).toHaveCount(0);
  // Une figure en relief, dans la vue en graphe : le choix de la replier a suivi.
  await page.goto('/#/preuve/rodrigues.facile');
  await expect(page.getByTestId('voisine-repliee')).toBeVisible();
  await page.locator('[data-vue-preuve="graphe"]').click();
  await page.getByTestId('voisine-repliee').getByRole('button', { name: 'Montrer' }).click();
  await expect(panneau(page).locator('canvas')).toBeVisible();
  await page.getByTestId('voisine').getByRole('link').click();
  await expect(page).toHaveURL(/preuve\/rodrigues\.intermediaire/);
  await expect(panneau(page)).not.toHaveAttribute('data-voisine', /.*/);
  expect(errors).toEqual([]);
});

test('écrire une formule : une erreur classique est expliquée, une écriture équivalente est acceptée', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/#/labo/demonstration?resultat=projection');
  await page.locator('[data-effacement="ecrire"]').click();
  const etape = page.getByTestId('a-ecrire-s-cauchy');
  await etape.scrollIntoViewIfNeeded();
  const champ = etape.getByTestId('champ-formule');
  await champ.fill('2a^2+2b^2+4d^2');
  await expect(etape.getByTestId('apercu-formule').locator('.katex').last()).toBeVisible();
  await etape.getByTestId('verifier-calcul').click();
  await expect(etape.getByRole('status')).toContainText('Incorrect');
  await expect(etape.getByRole('status')).toContainText('Le signe reste négatif');
  // Une touche de l'énoncé écrit à la place du curseur ; l'ordre des termes est libre.
  await champ.fill('2(a^2+b^2)-');
  await etape.getByRole('button', { name: 'Insérer d', exact: true }).click();
  await expect(champ).toHaveValue('2(a^2+b^2)-d ');
  await champ.fill('−(2d)² + 2(a² + b²)');
  await champ.press('Enter');
  await expect(etape).toHaveCount(0);
  expect(errors).toEqual([]);
});

/** Une figure de chaque famille : géométrie, analyse, opérateurs, probabilités, spin. */
const DEMOS = [
  'resultat=projection',
  'resultat=niveau-regulier',
  'exercice=frobenius.intermediaire',
  'exercice=stokes.difficile',
  'exercice=rellich.intermediaire',
  'exercice=lumer-phillips.intermediaire',
  'exercice=girsanov.intermediaire',
  'exercice=grands-nombres.difficile',
  'exercice=dirac-cercle.difficile',
  'exercice=raulot.difficile',
];

test.describe('au téléphone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('« Voir ce cas » tire la figure par le bas, la pastille la rappelle, la fermer la rend à sa place', async ({ page }) => {
    const errors = watchErrors(page);
    await projection(page);
    await page.getByTestId('ajouter-conclusion').click();
    const bloc = page.getByTestId('bloc-0');
    await bloc.getByTestId('premisse-h-ferme').check();
    await bloc.getByTestId('essayer-figure').click();
    await expect(panneau(page)).toHaveAttribute('data-cadre', 'place');
    await page.getByTestId('voir-sur-figure').click();
    await expect(panneau(page)).toHaveAttribute('data-cadre', 'tiroir');
    await expect(panneau(page).getByTestId('avis-figure')).toHaveAttribute('data-genre', 'refute');
    // Une fois monté, le tiroir laisse la preuve utilisable au-dessus et ne dépasse pas de l'écran.
    await expect.poll(async () => { const t = (await panneau(page).boundingBox())!; return Math.round(t.y + t.height); }).toBeLessThanOrEqual(844);
    expect((await panneau(page).boundingBox())!.y).toBeGreaterThan(200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.getByTestId('fermer-figure').click();
    await expect(panneau(page)).toHaveAttribute('data-cadre', 'place');

    // Loin de la figure, une pastille la rappelle.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.getByTestId('pilule-figure').click();
    await expect(panneau(page)).toHaveAttribute('data-cadre', 'tiroir');
    expect(errors).toEqual([]);
  });

  test('la figure du résultat attend repliée, et ne pousse pas la preuve hors de l’écran', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/#/preuve/projection.facile');
    await expect(page.getByTestId('voisine-repliee')).toBeVisible();
    await expect(page.getByTestId('but-preuve')).toBeInViewport();
    await page.getByTestId('voisine-repliee').getByRole('button', { name: 'Montrer' }).click();
    await expect(panneau(page).locator('[data-figure-preuve] svg')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('les figures des preuves se lisent sur un petit écran et rien ne déborde', async ({ page }) => {
    test.setTimeout(120_000);
    for (const demo of DEMOS) {
      await page.goto(`/#/labo/demonstration?${demo}`);
      await expect(panneau(page).locator('[data-figure-preuve] svg, [data-figure-preuve] canvas').first(), demo).toBeVisible();
      await page.waitForTimeout(500);
      const m = await page.evaluate(() => {
        const tailles = [...document.querySelectorAll('[data-figure-preuve] svg text')]
          .filter((t) => t.textContent!.trim() && t.getBoundingClientRect().width > 0)
          .map((t) => {
            const k = (t as SVGTextElement).getScreenCTM()!;
            return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(k.a, k.b);
          });
        return { min: Math.min(99, ...tailles), deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect(m.min, `${demo} : plus petit texte`).toBeGreaterThan(8.5);
      expect(m.deborde, `${demo} : débordement`).toBeLessThanOrEqual(0);
    }
  });
});
