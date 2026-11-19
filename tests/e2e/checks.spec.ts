import { test, expect } from '@playwright/test';

test('CV downloads as a PDF', async ({ request }) => {
  const response = await request.get('/youcef-chehboub-cv.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type'] ?? '').toContain('pdf');
});

test('mailto exists and internal links resolve', async ({ page, request, baseURL }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href]').evaluateAll(anchors =>
    anchors.map(anchor => anchor.getAttribute('href') ?? ''),
  );
  expect(hrefs.some(href => href.startsWith('mailto:'))).toBe(true);

  const internal = [
    ...new Set(
      hrefs
        .filter(href => href.startsWith('/') && !href.startsWith('//'))
        .map(href => href.split('#')[0])
        .filter(Boolean),
    ),
  ];
  expect(internal.length).toBeGreaterThan(3);
  for (const href of internal) {
    const response = await request.get(`${baseURL}${href}`);
    expect(response.status(), href).toBeLessThan(400);
  }
});

test('prerendered text survives with JavaScript off', async ({ browser }) => {
  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto('/');
  await expect(noJsPage.locator('.hero .type-line')).toHaveText('AI engineer, full-stack developer and automation engineer.');
  await expect(noJsPage.locator('[data-project-frame]')).toHaveCount(5);
  expect(await noJsPage.locator('[data-frame-sequence]').first().evaluate(node => getComputedStyle(node).animationName)).toBe('none');
  for (const process of ['agent', 'automation', 'pipeline']) {
    const steps = noJsPage.locator(`[data-process="${process}"] .process-step`);
    await expect(steps).toHaveCount(3);
    for (let index = 0; index < 3; index++) await expect(steps.nth(index)).toBeVisible();
  }
  const withoutJs = (await noJsPage.locator('body').innerText()).split(/\s+/).filter(Boolean);
  await noJsContext.close();

  const jsContext = await browser.newContext();
  const jsPage = await jsContext.newPage();
  await jsPage.goto('/');
  const withJs = (await jsPage.locator('body').innerText()).split(/\s+/).filter(Boolean);
  await jsContext.close();

  const vocabulary = new Set(withoutJs);
  const covered = withJs.filter(word => vocabulary.has(word)).length / withJs.length;
  expect(covered).toBeGreaterThanOrEqual(0.95);
});
