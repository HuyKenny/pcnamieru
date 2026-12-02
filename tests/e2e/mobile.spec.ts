import { expect, test } from '@playwright/test';

for (const path of ['/', '/konfigurator/', '/konfigurator/expert/', '/konfigurator/volny/', '/metodika-fps/', '/komponenty/procesory/', '/zostavy/', '/navod/ako-poskladat-pc/', '/metodika-kompatibility/']) {
  test(`no horizontal scroll at 320 px: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('mobile menu opens and links work', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Menu').click();
  await page.locator('[data-menu]').getByRole('link', { name: 'PC komponenty', exact: true }).click();
  await expect(page).toHaveURL(/\/komponenty\/$/);
});

test('mobile filter dialog shows the result count', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  await page.getByRole('button', { name: /^Filtre/ }).click();
  const dlg = page.getByRole('dialog', { name: 'Filtre' });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole('button', { name: /Zobraziť \d+ produkt/ })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
