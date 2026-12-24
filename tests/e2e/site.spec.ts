import { expect, test, type Page } from '@playwright/test';

const cspErrors = (page: Page) => {
  const errs: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && /Content Security Policy|Refused to/i.test(m.text())) errs.push(m.text());
  });
  return errs;
};

test('homepage: CTA, categories, fixture banner, no CSP violations', async ({ page }) => {
  const errs = cspErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('PC na mieru: konfigurátor PC');
  await expect(page.getByRole('link', { name: 'Zostaviť PC' }).first()).toBeVisible();
  await expect(page.getByText('Testovacia zostava')).toBeVisible();
  await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
  expect(errs).toEqual([]);
});

test('expert configurator: pick CPU and an incompatible board, then fix it', async ({ page }) => {
  await page.goto('/konfigurator/expert/');
  const cpuRow = page.locator('main li', { hasText: 'Procesor' }).first();
  await cpuRow.getByRole('button', { name: 'Vybrať' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('listitem').filter({ hasText: 'Ukážkový procesor X6' }).getByRole('button', { name: 'Vybrať' }).click();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toBeVisible();

  // The LGA1700 board is hidden as incompatible until "show incompatible" is ticked.
  await page.locator('main li', { hasText: 'Základná doska' }).first().getByRole('button', { name: 'Vybrať' }).click();
  await expect(page.getByRole('dialog').getByText('Ukážková doska B760 DDR4')).toHaveCount(0);
  await page.getByRole('dialog').getByLabel(/Zobraziť aj nekompatibilné/).check();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukážková doska B760' }).getByRole('button', { name: 'Vybrať' }).click();
  await expect(page.getByText('Pätica procesora a základnej dosky').first()).toBeVisible();
  await expect(page.getByText(/päticu AM5, doska LGA1700/)).toBeVisible();

  await page.getByRole('button', { name: /Vymeniť: Základná doska/ }).click();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukážková doska B650M' }).getByRole('button', { name: 'Vybrať' }).click();
  await expect(page.getByText(/päticu LGA1700/)).toHaveCount(0);
});

test('expert configurator: build survives reload and opens from a share link', async ({ page, context }) => {
  await page.goto('/konfigurator/expert/');
  await page.locator('main li', { hasText: 'Procesor' }).first().getByRole('button', { name: 'Vybrať' }).click();
  await page.getByRole('dialog').getByRole('listitem').filter({ hasText: 'Ukážkový procesor X6' }).getByRole('button', { name: 'Vybrať' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toBeVisible();

  const id = await page.evaluate(() => JSON.parse(localStorage.getItem('pcnamieru:builds:v1')!).builds && Object.values(JSON.parse(localStorage.getItem('pcnamieru:builds:v1')!).builds as Record<string, { items: Array<{ id: string }> }>)[0]!.items[0]!.id);
  const fresh = await context.newPage();
  await fresh.goto(`/konfigurator/?b=cpu.${id}`);
  await expect(fresh.getByRole('heading', { name: 'Tvoja zostava' })).toBeVisible();
  await expect(fresh.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toBeVisible();
});

test('category page lists products and filters on the client', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^Procesory\b/); // SEO h1: "Procesory AMD Ryzen a Intel Core: porovnanie cien"
  await expect(page.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toBeVisible();
  await expect(page.locator('#ssr-list')).toBeHidden(); // replaced by the island once data loaded
  await page.getByPlaceholder('Hľadať model').first().fill('Y14');
  await expect(page.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Ukážkový procesor Y14 (LGA1700)' })).toBeVisible();
});

test('product page: offers, sponsored links, JSON-LD without ratings', async ({ page }) => {
  await page.goto('/komponenty/procesory/ukazkovy-procesor-x6-am5/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ukážkový procesor X6 (AM5)');
  const shopLinks = page.locator('a[rel~="sponsored"]');
  expect(await shopLinks.count()).toBeGreaterThan(0);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const product = ld.map((x) => JSON.parse(x)).find((x) => x['@type'] === 'Product');
  expect(product).toBeTruthy();
  expect(JSON.stringify(product)).not.toContain('aggregateRating');
});

test('shop links go through /go/ and the redirect page rebuilds the network link', async ({ page, baseURL }) => {
  await page.goto('/komponenty/procesory/ukazkovy-procesor-x6-am5/');
  const href = (await page.locator('a[rel~="sponsored"]').first().getAttribute('href'))!;
  expect(href).toMatch(/^\/go\/[a-z0-9-]+\/\?[ug]=/);
  // never load the shop: abort every external request and record where the page wanted to go
  let target = '';
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => {
    target ||= route.request().url();
    return route.abort();
  });
  await page.goto(href).catch(() => {});
  await expect.poll(() => target).toMatch(/^https:\/\/(ehub\.cz|tracking\.affiliateport\.eu|www\.[a-z]+\.(com|net))\//);
  // no open redirect
  target = '';
  await page.goto('/go/smarty/?g=' + encodeURIComponent('https://evil.example/')).catch(() => {});
  await page.waitForTimeout(300);
  expect(target).toBe('');
  expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
});

test('404 page', async ({ page }) => {
  const res = await page.goto('/neexistuje-xyz/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('nenašli');
});

test('staging/fixture build is never indexable', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('guide: purpose + budget → proposal → steps → summary', async ({ page }) => {
  await page.goto('/konfigurator/');
  await page.getByRole('button', { name: /^Hranie/ }).click();
  await page.getByRole('button', { name: /^1.200.€$/ }).click();
  await page.getByRole('button', { name: 'Navrhnúť zostavu' }).click();
  await expect(page.getByRole('heading', { name: 'Procesor', level: 2 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toBeVisible();
  await expect(page.getByText('Prečo tento:')).toBeVisible();
  for (let i = 0; i < 8; i++) await page.getByRole('button', { name: /Ďalší krok|Súhrn/ }).last().click();
  await expect(page.getByRole('heading', { name: 'Tvoja zostava' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /Návod na zloženie/ })).toBeVisible();
  await page.getByRole('link', { name: 'Upraviť v tabuľke (expert)' }).click();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor X6 (AM5)' })).toBeVisible();
});

test('guide: impossible budget explains why and offers a budget that works', async ({ page }) => {
  await page.goto('/konfigurator/?ucel=gaming');
  await page.getByLabel('Rozpočet na počítač').evaluate((el) => {
    (el as HTMLInputElement).value = '400';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.getByRole('button', { name: 'Navrhnúť zostavu' }).click();
  await expect(page.getByRole('alert')).toContainText('nevyjde');
});

test('assembly guide has 12 illustrated steps', async ({ page }) => {
  await page.goto('/navod/ako-poskladat-pc/');
  await expect(page.locator('main ol > li h2')).toHaveCount(12);
});

test('guide summary: measured FPS with source, build-vs-buy card, "Poskládat znovu"', async ({ page }) => {
  await page.goto('/konfigurator/?ucel=gaming');
  await page.getByRole('button', { name: /^1.200.€$/ }).click();
  await page.getByRole('button', { name: 'Navrhnúť zostavu' }).click();
  await page.getByRole('button', { name: 'Súhrn', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Tvoja zostava' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Nameraná FPS s kartou/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ComputerBase' })).toHaveAttribute('href', /computerbase\.de/);
  await expect(page.getByText('Poskladať, alebo kúpiť hotový?')).toBeVisible();
  await expect(page.locator('a[href*="test-pc"]').first()).toHaveAttribute('rel', /sponsored/);

  await page.getByRole('button', { name: 'Poskladať znova' }).first().click();
  await page.getByRole('button', { name: /Začať úplne od nuly/ }).click();
  await expect(page.getByRole('button', { name: 'Navrhnúť zostavu' })).toBeVisible();
});

test('free configurator: pick a CPU, boards filtered by socket, running summary', async ({ page }) => {
  await page.goto('/konfigurator/volny/');
  await expect(page.getByRole('heading', { name: 'Procesor', level: 2 })).toBeVisible();
  await page.getByRole('listitem').filter({ hasText: 'Ukážkový procesor X6' }).getByRole('button', { name: 'Vybrať' }).click();
  // Auto-advance to the next empty slot; the LGA1700 board is hidden for an AM5 processor.
  await expect(page.getByRole('heading', { name: 'Základná doska', level: 2 })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Ukážková doska B650M' }).first()).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Ukážková doska B760 DDR4' })).toHaveCount(0);
  await page.getByRole('listitem').filter({ hasText: 'Ukážková doska B650M' }).getByRole('button', { name: 'Vybrať' }).click();
  await expect(page.locator('#suhrn')).toContainText('Ešte chýba');
  // Start over and undo.
  await page.getByRole('button', { name: 'Poskladať znova' }).click();
  await expect(page.locator('#suhrn')).toContainText('Zatiaľ prázdna');
  await page.getByRole('button', { name: 'Vrátiť' }).click();
  await expect(page.getByRole('navigation', { name: 'Komponenty zostavy' })).toContainText('Ukážkový procesor X6');
});

test('FPS methodology page lists sources', async ({ page }) => {
  await page.goto('/metodika-fps/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('FPS');
  await expect(page.locator('a[href*="computerbase.de"]').first()).toBeVisible();
});

test('category filters: multi-select, chips, hash survives reload', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  const aside = page.getByRole('complementary', { name: 'Filtre' });
  await aside.getByRole('checkbox', { name: /^AM5/ }).check();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor Y14 (LGA1700)' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Zrušiť filter Pätica: AM5' })).toBeVisible();
  expect(page.url()).toContain('f.socket=AM5');
  await page.reload();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor Y14 (LGA1700)' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Zrušiť filter Pätica: AM5' }).click();
  await expect(page.getByRole('link', { name: 'Ukážkový procesor Y14 (LGA1700)' })).toBeVisible();
});

test('category: "only compatible with my build" after adding a processor', async ({ page }) => {
  await page.goto('/komponenty/procesory/');
  await page.getByRole('listitem').filter({ hasText: 'Ukážkový procesor X6' }).getByRole('button', { name: 'Do zostavy' }).click();
  await page.goto('/komponenty/zakladne-dosky/');
  const aside = page.getByRole('complementary', { name: 'Filtre' });
  await aside.getByLabel('Len kompatibilné s mojou zostavou').check();
  await expect(page.getByRole('link', { name: /Ukážková doska B760/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Ukážková doska B650M/ }).first()).toBeVisible();
});

test('configurator picker: "Ďalšie filtre" with parameter facets', async ({ page }) => {
  await page.goto('/konfigurator/volny/');
  await page.getByRole('button', { name: /Ďalšie filtre/ }).click();
  await expect(page.locator('summary', { hasText: /^Pätica/ }).first()).toBeVisible();
  await page.getByRole('checkbox', { name: /^LGA1700/ }).first().check();
  await expect(page.getByRole('listitem').filter({ hasText: 'Ukážkový procesor X6' })).toHaveCount(0);
});
