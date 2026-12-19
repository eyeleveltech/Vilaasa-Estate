import { expect, test, type Locator } from '@playwright/test';

test.use({ baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:8080' });

test('navbar Contact remains legible on hover', async ({ page }) => {
  await page.goto('/home');
  await page.evaluate(() => document.fonts.ready);
  const contact = page.locator('.site-nav a[href="/contact"]:visible').first();
  await expectContained(contact);
  await contact.hover();
  await expect(contact).toHaveCSS('background-color', 'rgba(7, 13, 10, 0.6)');
  await expect(contact).toHaveCSS('color', 'rgb(250, 250, 250)');
});

test('mobile navigation releases the scroll lock at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/contact');
  const trigger = page.getByRole('button', { name: 'Open menu' });
  await trigger.click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('#mobile-menu')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow-y', 'hidden');
});

test('reduced motion pauses the hero and the concierge returns keyboard focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/home');
  await expect(page.locator('header video').first()).toHaveJSProperty('paused', true);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const launcher = page.getByRole('button', { name: 'Live Concierge' });
  await launcher.click();
  await expect(page.locator('.concierge-panel button').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(launcher).toBeFocused();
  await expect(page.locator('.concierge-panel')).toHaveCount(0);
});

test('franchise figures share typography and label baselines', async ({ page }) => {
  await page.goto('/franchise/carlton-wellness-salons');
  const figures = page.locator('#franchise-stats > div > div > p:first-child');
  await expect(figures.first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const rows = await figures.evaluateAll(nodes => nodes.map(node => ({
    font: getComputedStyle(node).fontFamily,
    size: getComputedStyle(node).fontSize,
    labelTop: node.nextElementSibling?.getBoundingClientRect().top,
  })));
  expect(rows.length).toBeGreaterThanOrEqual(3);
  expect(rows[0].font).toContain('Manrope');
  for (const row of rows.slice(1, 3)) expect(row).toEqual(rows[0]);
});

test('country picker follows its field when the contact form changes columns', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/contact');
  const country = page.getByRole('combobox', { name: /country calling code/i }).first();
  await expect(country).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await country.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await country.click();
  const picker = page.getByRole('dialog');
  await expectContained(picker);
  await expect(picker.getByPlaceholder('Search country...')).toBeFocused();
  for (const [width, height] of [[667, 375], [390, 844], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expectContained(picker);
  }
  await page.keyboard.press('Escape');
  await expect(picker).toHaveCount(0);
});

async function expectContained(element: Locator) {
  await expect(element).toBeVisible();
  await expect.poll(() => element.evaluate(node => {
    const box = node.getBoundingClientRect();
    return box.left >= -1 && box.top >= -1 &&
      box.right <= innerWidth + 1 && box.bottom <= innerHeight + 1 &&
      node.scrollWidth <= node.clientWidth + 1;
  })).toBe(true);
}

for (const viewport of [{ width: 320, height: 568 }, { width: 667, height: 375 }]) {
  test.describe(`Public controls at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test('advisory desk stays aligned with an accessible close button', async ({ page }) => {
      await page.goto('/franchise/carlton-wellness-salons');
      await page.getByRole('button', { name: /know more details/i }).first().click();
      const modal = page.getByRole('dialog');
      await expectContained(modal);
      const card = modal.locator('#franchise-modal-card');
      await expectContained(card);
      await card.evaluate(e => { e.scrollTop = e.scrollHeight; });
      await modal.getByRole('button', { name: 'Close' }).click();
      await expect(modal).toBeHidden();
    });

    test('inspection date, slots, details and actions fit the dialog', async ({ page }) => {
      // Mount the real component in the local Vite server without submitting a visit.
      await page.route('**/site-visits/slots?*', route => route.fulfill({
        json: { success: true, data: { bookedSlots: ['10:00 AM'] } },
      }));
      await page.route('**/inspection-preview', route => route.fulfill({
        contentType: 'text/html',
        body: `<html class="dark"><body><div id="preview"></div><script type="module">
          import Refresh from '/@react-refresh';
          import '/src/index.css';
          Refresh.injectIntoGlobalHook(window);
          window.$RefreshReg$ = () => {};
          window.$RefreshSig$ = () => x => x;
          window.__vite_plugin_react_preamble_installed__ = true;
          const React = (await import('/node_modules/.vite/deps/react.js')).default;
          const {createRoot} = (await import('/node_modules/.vite/deps/react-dom_client.js')).default;
          const {CalanderDialog} = await import('/src/components/CalanderDialog.tsx');
          createRoot(document.getElementById('preview')).render(React.createElement(CalanderDialog,
            { open: true, propertyName: 'Solarium Crest Estate 4852', onConfirm() {}, onOpenChange() {} }));
        </script></body></html>`,
      }));
      await page.goto('/inspection-preview');
      const modal = page.getByRole('dialog');
      await expectContained(modal);
      const confirm = modal.getByRole('button', { name: /confirm private inspection/i });
      await expect(confirm).toBeDisabled();
      const dates = modal.locator('td button:enabled');
      if (!(await dates.count())) await modal.getByRole('button', { name: /next month/i }).click();
      await dates.first().click();
      await expect(modal.getByText('10:00 AM')).toBeDisabled();
      await modal.getByText('11:00 AM').click();
      await modal.getByPlaceholder('e.g. Rahul Sharma').fill('Test Visitor');
      await modal.getByPlaceholder('+91 98765 43210').fill('9000000000');
      await expect(confirm).toBeDisabled();
      await modal.getByPlaceholder('client@investment.com').fill('visitor@example.com');
      await expect(confirm).toBeEnabled();
      await confirm.scrollIntoViewIfNeeded();
      await expectContained(confirm);
      await expectContained(modal);
      await expect(modal.getByRole('button', { name: 'Close' })).toBeInViewport();
    });

    test('estate options fit and the last option can be reached', async ({ page }) => {
      await page.goto('/calendar');
      const estate = page.locator('button[role=combobox]').first();
      await expect(estate).toBeEnabled();
      await estate.click();
      const list = page.getByRole('listbox');
      await expectContained(list);
      await page.keyboard.press('End');
      await expect(list.getByRole('option').last()).toBeInViewport();
    });

    test('country search and results stay visible', async ({ page }) => {
      await page.goto('/contact');
      const country = page.getByRole('combobox').filter({ hasText: '+91' });
      await country.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await country.click();
      await expectContained(page.getByRole('dialog'));
      const search = page.getByPlaceholder('Search country...');
      await expectContained(search);
      await search.fill('India');
      await expect(page.getByRole('option').filter({ hasText: 'India' }).first()).toBeInViewport();
    });

    test('comparison retains its actions when scrolled', async ({ page }) => {
      await page.goto('/franchise/carlton-wellness-salons');
      await page.getByRole('button', { name: /FOCO vs FOFO/ }).click();
      const dialog = page.getByRole('dialog');
      await expectContained(dialog);
      const content = dialog.getByRole('region', { name: 'Franchise model comparison' });
      await content.evaluate(e => { e.scrollTop = e.scrollHeight; });
      await expectContained(dialog.getByRole('button', { name: /request fofo details/i }));
      await dialog.getByRole('button', { name: 'Close', exact: true }).first().click();
      await expect(dialog).toBeHidden();
    });

    test('concierge stays inside the window and reaches the last desk', async ({ page }) => {
      await page.goto('/home');
      await page.getByRole('button', { name: 'Live Concierge' }).click();
      await expectContained(page.locator('.concierge-panel'));
      const last = page.getByRole('button', { name: /Franchise Support/ });
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport();
    });
  });
}
