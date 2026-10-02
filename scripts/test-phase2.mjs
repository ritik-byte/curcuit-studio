import {panel,prepareWorkbench,openExample} from './workbench-test-helpers.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

console.log('Testing Phase 2 features (Option A + Option C)...');

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));

  await page.goto('http://127.0.0.1:8787');
  await page.waitForFunction(() => window.studio?.ready, {}, { timeout: 30000 });
  await prepareWorkbench(page);

  // 1. Test Undo / Redo initial state
  assert.equal(await page.evaluate(() => window.studio.canUndo), false, 'Initially canUndo should be false');
  assert.equal(await page.evaluate(() => window.studio.canRedo), false, 'Initially canRedo should be false');

  // 2. Add Switch component
  await page.getByRole('button', { name: 'Add switch', exact: true }).click();
  await page.waitForTimeout(200);

  // Undo should now be enabled
  assert.equal(await page.evaluate(() => window.studio.canUndo), true, 'After adding switch, canUndo should be true');

  // 3. Test Undo
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => window.studio.canUndo), false, 'After undo, canUndo should be false');
  assert.equal(await page.evaluate(() => window.studio.canRedo), true, 'After undo, canRedo should be true');

  // 4. Test Redo
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => window.studio.canUndo), true, 'After redo, canUndo should be true');
  assert.equal(await page.evaluate(() => window.studio.canRedo), false, 'After redo, canRedo should be false');

  // 5. Test Add Buzzer
  await page.getByRole('button', { name: 'Add buzzer', exact: true }).click();
  await page.waitForTimeout(200);

  // 6. Test LED Color selection
  await page.getByLabel('Selected component').selectOption('led');
  await page.waitForTimeout(100);
  await page.getByLabel('LED Color').selectOption('green');
  await page.waitForTimeout(200);

  // 7. Test Toggle Switch
  await page.getByLabel('Selected component').selectOption('switch');
  await page.waitForTimeout(100);
  await page.getByRole('button', { name: 'Toggle switch', exact: true }).click();
  await page.waitForTimeout(200);

  // 8. Test Wire Selection & Deletion
  const wireRows = page.locator('.wire-row');
  const count = await wireRows.count();
  assert.ok(count > 0, 'Should have initial wires');
  await wireRows.first().click();
  await page.waitForTimeout(100);

  const deleteWireBtn = page.getByRole('button', { name: 'Delete wire', exact: true });
  assert.ok(await deleteWireBtn.isVisible(), 'Delete wire button should appear when wire is selected');
  await deleteWireBtn.click();
  await page.waitForTimeout(200);

  const countAfterDelete = await wireRows.count();
  assert.equal(countAfterDelete, count - 1, 'Wire count should decrement after delete');

  // 9. Undo wire deletion
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.waitForTimeout(200);
  assert.equal(await wireRows.count(), count, 'Wire should be restored after undo');

  // 10. Check no page errors
  assert.deepEqual(errors, [], 'No page errors should occur');
  console.log('✓ All Phase 2 interactive features (Undo/Redo, Wire Selection/Deletion, LED Colors, Switch, Buzzer) passed!');
} finally {
  await browser.close();
}
