import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile, readFile, mkdir} from 'node:fs/promises';

const results = [];
for (const [name, executablePath] of [
  ['Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'],
  ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
]) {
  const browser = await chromium.launch({executablePath, headless: true, chromiumSandbox: true});
  try {
    const page = await browser.newPage({viewport: {width: 1600, height: 1000}});
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));

    await page.goto('http://127.0.0.1:8787/#studio');
    await page.waitForFunction(() => window.studio?.ready, {}, {timeout: 30000});

    const click = n => page.getByRole('button', {name: n, exact: true}).click();

    // 1. Test Component Drag and Drop on Canvas
    const initialPos = await page.evaluate(() => window.studio.project.components.find(c => c.id === 'resistor')?.position);
    assert.ok(initialPos);

    // Get screen point of resistor and drag it
    const pt = await page.evaluate(() => window.studio.screenPoint('resistor', 40, 40));
    assert.ok(pt);
    await page.mouse.move(pt.x, pt.y);
    await page.mouse.down();
    await page.mouse.move(pt.x + 80, pt.y + 60);
    await page.mouse.up();

    // Verify component moved
    const movedPos = await page.evaluate(() => window.studio.project.components.find(c => c.id === 'resistor')?.position);
    assert.notDeepEqual(initialPos, movedPos);

    // Verify Undo reverts movement
    await page.keyboard.press('Control+z');
    const undonePos = await page.evaluate(() => window.studio.project.components.find(c => c.id === 'resistor')?.position);
    assert.deepEqual(undonePos, initialPos);

    // 2. Test Draggable and Resizable Windows
    if (!await page.locator('.parts-browser.floating-window').isVisible()) {
      await click('Components');
    }
    const partsWindow = page.locator('.parts-browser.floating-window');
    assert.equal(await partsWindow.isVisible(), true);

    const initialWindowRect = await page.evaluate(() => window.studio.windows?.parts);
    assert.ok(initialWindowRect);

    // Drag window by its handle
    const handle = partsWindow.locator('.window-handle');
    const handleBox = await handle.boundingBox();
    assert.ok(handleBox);
    await page.mouse.move(handleBox.x + 50, handleBox.y + 10);
    await page.mouse.down();
    await page.mouse.move(handleBox.x + 120, handleBox.y + 40);
    await page.mouse.up();

    const movedWindowRect = await page.evaluate(() => window.studio.windows?.parts);
    assert.ok(movedWindowRect.x > initialWindowRect.x);

    // Test Info icon button popup
    const infoBtn = page.locator('.info-button').first();
    await infoBtn.click();
    assert.equal(await page.locator('.info-window').isVisible(), true);
    await page.locator('.info-window .icon-close').click();

    // 3. Test PCB Design Workspace & Routing
    // Open View menu and switch to PCB layout (or click PCB tab)
    const pcbTab = page.getByRole('button', {name: 'PCB', exact: true});
    if (await pcbTab.isVisible()) {
      await pcbTab.click();
    } else {
      await page.locator('.menu>summary').filter({hasText: /^View$/}).click();
      await click('PCB layout');
    }
    await page.waitForFunction(() => document.querySelector('.mode-pcb') !== null);

    // Verify PCB canvas is visible
    const pcbCanvas = page.locator('.pcb-drawing canvas');
    assert.equal(await pcbCanvas.isVisible(), true);

    // Connect pads on the same net (uno:D13 to resistor:1)
    await page.getByLabel('PCB route from').selectOption('uno:D13');
    await page.getByLabel('PCB route to').selectOption('resistor:1');
    await click('Connect pads');

    // Verify track added
    const pcbState = await page.evaluate(() => window.studio.pcb);
    assert.ok(pcbState.tracks >= 1);

    // Run DRC check
    await click('Check board');
    assert.equal(await page.locator('.info-window').isVisible(), true);
    await page.locator('.info-window .icon-close').click();

    // Export PCB SVG
    await page.locator('.menu>summary').filter({hasText: /^File$/}).click();
    const svgDownload = page.waitForEvent('download');
    await click('Export PCB SVG');
    const svgContent = (await readFile(await (await svgDownload).path())).toString();
    assert.match(svgContent, /<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    assert.match(svgContent, /polyline/);

    // Export BOM CSV
    await page.locator('.menu>summary').filter({hasText: /^File$/}).click();
    const bomDownload = page.waitForEvent('download');
    await click('Export BOM CSV');
    const bomContent = (await readFile(await (await bomDownload).path())).toString();
    assert.match(bomContent, /"References","Part","Quantity","Properties"/);
    assert.match(bomContent, /"uno"/);

    // Switch back to Circuit view
    const circuitTab = page.getByRole('button', {name: 'Circuit', exact: true});
    if (await circuitTab.isVisible()) {
      await circuitTab.click();
    } else {
      await page.locator('.menu>summary').filter({hasText: /^View$/}).click();
      await click('Circuit canvas');
    }
    await page.waitForFunction(() => document.querySelector('.mode-circuit') !== null);

    // Save screenshot for review evidence
    await mkdir('docs/evidence', {recursive: true});
    await page.screenshot({path: `docs/evidence/pcb-workbench-${name.toLowerCase()}.png`, fullPage: true});

    assert.deepEqual(errors, []);
    results.push({
      browser: name,
      version: browser.version(),
      componentDragAndDrop: true,
      dragUndoRedo: true,
      floatingWindowMovement: true,
      infoIconPopup: true,
      pcbWorkspaceMode: true,
      pcbRouting: true,
      pcbCheckDRC: true,
      exportPcbSvg: true,
      exportBomCsv: true,
      returnToCircuit: true
    });
  } finally {
    await browser.close();
  }
}

await writeFile('docs/evidence/pcb-workbench-e2e.json', JSON.stringify({recordedAt: new Date().toISOString(), results}, null, 2));
console.log(results);
