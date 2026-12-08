import { test, expect } from '@playwright/test';

test('home renders the hero, work and contact', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I build AI products');
  await expect(page.getByRole('heading', { name: 'Selected work' })).toBeVisible();
  await expect(page.locator('.pill')).toHaveCount(33);
  expect(errors).toEqual([]);
});

test('work page filters projects', async ({ page }) => {
  await page.goto('/work');
  await expect(page.locator('.prow')).toHaveCount(14);
  await page.getByRole('button', { name: /AI products/ }).click();
  await expect(page.locator('.prow')).toHaveCount(6);
});

test('about page lists every job', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('.job')).toHaveCount(5);
});

test('contact form validates, then sends', async ({ page, request }) => {
  const bad = await request.post('/api/contact', { data: { name: 'A', email: 'nope', message: 'hi' } });
  expect(bad.status()).toBe(400);
  const ok = await request.post('/api/contact', { data: { name: 'Test Bot', email: 'bot@example.com', message: 'Hello from the smoke test.' } });
  expect(ok.status()).toBe(201);
});

test('screenshots', async ({ page }, info) => {
  for (const path of ['/', '/work', '/about']) {
    await page.goto(path);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `test-results/shots/${info.project.name}${path === '/' ? '-home' : path.replace('/', '-')}.png`, fullPage: true });
  }
});
