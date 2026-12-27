import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { unzipSync, strFromU8 } from 'fflate';

test('installation site offers a real limited-permission extension ZIP and readable mobile practice links', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Show it once.');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download extension ZIP', exact: false }).click();
  const download = await downloadPromise;
  const filename = await download.path();
  expect(filename).toBeTruthy();
  const files = unzipSync(new Uint8Array(await readFile(filename!)));
  expect(Object.keys(files).sort()).toEqual(
    [
      'INSTALL.txt',
      'LICENSE',
      'background.js',
      'content.js',
      'icons/128.png',
      'icons/16.png',
      'icons/32.png',
      'icons/48.png',
      'manifest.json',
      'popup.css',
      'popup.html',
      'popup.js',
    ].sort(),
  );
  const manifest = JSON.parse(strFromU8(files['manifest.json']!));
  expect(manifest.manifest_version).toBe(3);
  expect(manifest.permissions).toEqual(['storage', 'activeTab', 'scripting']);
  expect(manifest.host_permissions).toBeUndefined();
  expect(manifest.externally_connectable).toBeUndefined();
  expect(manifest.content_scripts).toBeUndefined();
  expect(strFromU8(files['INSTALL.txt']!)).toContain('manual installation');
  const practiceLink = page.getByRole('link', { name: 'Open practice page', exact: false }).first();
  const practiceUrl = new URL('practice.html', page.url()).href;
  await expect(practiceLink).toHaveJSProperty('href', practiceUrl);
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: /support/i }),
  ).toHaveAttribute('href', 'https://buymeacoffee.com/ufodia');
  await page.screenshot({ path: info.outputPath('site.png'), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  const [practicePage] = await Promise.all([page.waitForEvent('popup'), practiceLink.click()]);
  practicePage.on('pageerror', (error) => errors.push(error.message));
  await expect(practicePage).toHaveURL(practiceUrl);
  await practicePage.getByRole('button', { name: 'Open preferences', exact: true }).click();
  await practicePage.getByRole('button', { name: 'Notifications', exact: true }).click();
  await practicePage.getByRole('button', { name: 'Save preferences', exact: true }).click();
  await expect(practicePage.getByRole('status')).toContainText('Nothing was sent');
  expect(errors).toEqual([]);
});

test('practice controls wait for their script before accepting a click', async ({ page }) => {
  let release!: () => void;
  const scriptAllowed = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requested!: () => void;
  const scriptRequested = new Promise<void>((resolve) => {
    requested = resolve;
  });
  await page.context().route('**/practice.js', async (route) => {
    requested();
    await scriptAllowed;
    await route.continue();
  });
  try {
    await page.goto('/practice.html', { waitUntil: 'commit' });
    await scriptRequested;
    const open = page.getByRole('button', { name: 'Open preferences', exact: true });
    await expect(open).toBeDisabled();
    release();
    await expect(open).toBeEnabled();
    await open.click();
    await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();
  } finally {
    release();
  }
});

test('source commands remain keyboard scrollable at 400 percent reflow width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  const commands = page.getByRole('region', { name: 'Local build commands', exact: true });
  for (
    let i = 0;
    i < 20 && !(await commands.evaluate((element) => element === document.activeElement));
    i++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(commands).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => commands.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press('Tab');
  await expect(commands).not.toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
