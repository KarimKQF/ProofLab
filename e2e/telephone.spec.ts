/**
 * Au téléphone : les figures se lisent, laissent défiler la page, et un point saisi au doigt glisse.
 */
import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const haut = (page: Page) => page.evaluate(() => Math.round(document.scrollingElement!.scrollTop));

/** Pose le doigt au centre de l'élément (décalé de dx0) et le fait glisser. */
async function glisser(page: Page, cdp: CDPSession, cible: Locator, dx: number, dy: number, dx0 = 0) {
  await cible.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  const b = (await cible.boundingBox())!;
  const x = b.x + b.width / 2 + dx0;
  const y = b.y + b.height / 2;
  const avant = await haut(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * i) / 12, y: y + (dy * i) / 12 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
  return (await haut(page)) - avant;
}

test('glisser sur une figure fait défiler la page ; glisser un point le déplace sans la faire défiler', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await page.goto('/#/labo/projection');
  const figure = page.locator('main svg[role="img"]').filter({ has: page.locator('g[role="slider"]') }).first();
  await expect(figure).toBeVisible();
  expect(await glisser(page, cdp, figure, 0, -150, -150)).toBeGreaterThan(80);

  const point = figure.locator('g[role="slider"]').first();
  const lieu = () => point.locator('circle').nth(1).evaluate((e) => [Number(e.getAttribute('cx')), Number(e.getAttribute('cy'))]);
  const avant = await lieu();
  expect(await glisser(page, cdp, point.locator('circle').nth(1), 20, -50)).toBe(0);
  const apres = await lieu();
  expect(Math.abs(apres[1]! - avant[1]!)).toBeGreaterThan(20);
});

test('une vue 3D laisse défiler la page de haut en bas et tourne de côté', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await page.goto('/#/scenes/courbure-moyenne');
  const toile = page.locator('[data-testid="canvas-3d"] canvas').first();
  await expect(toile).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await glisser(page, cdp, toile, 0, -150)).toBeGreaterThan(80);
  await toile.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(600);
  const image = () => toile.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const avant = await image();
  expect(await glisser(page, cdp, toile, 90, 6, -40)).toBe(0);
  expect(await image()).not.toBe(avant);
});

test('les textes des figures restent lisibles et rien ne déborde', async ({ page }) => {
  test.setTimeout(120_000);
  for (const route of ['scenes/cercle-dirac', 'scenes/clifford', 'scenes/loi-des-sommes', 'labo/convergences', 'labo/galerkin', 'atlas/15', 'atlas/20', 'atlas/23', 'atlas/89', 'atlas/operateurs/norme-operateur']) {
    await page.goto(`/#/${route}`);
    await expect(page.locator('main svg').first(), route).toBeVisible();
    await page.waitForTimeout(700);
    const m = await page.evaluate(() => {
      const tailles = [...document.querySelectorAll('main svg text')]
        .filter((t) => t.textContent!.trim() && !t.closest('.vignette') && t.getBoundingClientRect().width > 0)
        .map((t) => {
          const k = (t as SVGTextElement).getScreenCTM()!;
          return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(k.a, k.b);
        });
      return { min: Math.min(99, ...tailles), deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(m.min, `${route} : plus petit texte`).toBeGreaterThan(8.5);
    expect(m.deborde, `${route} : débordement`).toBeLessThanOrEqual(0);
  }
});
