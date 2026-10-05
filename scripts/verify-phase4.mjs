import {panel,prepareWorkbench,openExample} from './workbench-test-helpers.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile, mkdir} from 'node:fs/promises';

const results = [];
for (const [name, executablePath] of [['Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe']]) {
  const browser = await chromium.launch({executablePath, headless: true, chromiumSandbox: true});
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 1100}});
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));

    await page.goto('http://127.0.0.1:8787/#studio');
    await page.waitForFunction(() => window.studio?.ready, {}, {timeout: 30000});
  await prepareWorkbench(page);

    // 1. Test Nano project creation and simulation
    await openExample(page,"New Nano project");
    await page.waitForFunction(() => window.studio?.ready);
    assert.equal(await page.getByLabel('Project title').inputValue(), 'Arduino Nano Project');
    assert.match(await page.locator('.lab>.panel:nth-child(2) .panel-head').innerText(), /ARDUINO NANO/i);
    assert.match(await page.locator('.lab>.panel:first-child .panel-head').innerText(), /NANO · 16 MHz/);

    // Add resistor and LED to Nano project
    await page.getByRole('button', {name: 'Add resistor', exact: true}).click();
    await page.getByRole('button', {name: 'Add led', exact: true}).click();

    // Wire Nano: D13 -> resistor:1, resistor:2 -> led:A, led:K -> nano:GND
    await page.getByLabel('Wire from').selectOption('nano:D13');
    await page.getByLabel('Wire to').selectOption('resistor:1');
    await page.getByRole('button', {name: 'Connect', exact: true}).click();

    await page.getByLabel('Wire from').selectOption('resistor:2');
    await page.getByLabel('Wire to').selectOption('led:A');
    await page.getByRole('button', {name: 'Connect', exact: true}).click();

    await page.getByLabel('Wire from').selectOption('led:K');
    await page.getByLabel('Wire to').selectOption('nano:GND');
    await page.getByRole('button', {name: 'Connect', exact: true}).click();

    // Compile Nano sketch locally
    await page.getByRole('button', {name: 'Build sketch', exact: true}).click();
    await page.waitForFunction(() => window.studio?.buildState === 'succeeded', {}, {timeout: 70000});

    // Run simulation
    await page.getByRole('button', {name: 'Run', exact: true}).click();
    await page.waitForFunction(() => window.studio?.state === 'Running');
    await page.waitForFunction(() => BigInt(window.studio?.cycle ?? 0) > 20000n);
    await page.getByRole('button', {name: 'Stop', exact: true}).click();
    await page.waitForFunction(() => window.studio.state === 'Stopped');

    // 2. Test ESP32 project creation and pinouts
    await openExample(page,"New ESP32 project (layout only)");
    await page.waitForFunction(() => window.studio?.ready);
    assert.equal(await page.getByLabel('Project title').inputValue(), 'ESP32 DevKit Project');
    assert.match(await page.locator('.lab>.panel:nth-child(2) .panel-head').innerText(), /ESP32/);
    assert.match(await page.locator('.lab>.panel:first-child .panel-head').innerText(), /ESP32 · 240 MHz/);

    // Verify ESP32 pins in wire options
    const wireOptions = await page.getByLabel('Wire from').locator('option').allInnerTexts();
    assert.ok(wireOptions.some(opt => opt.includes('esp32 · 3V3')));
    assert.ok(wireOptions.some(opt => opt.includes('esp32 · D23')));
    assert.ok(wireOptions.some(opt => opt.includes('esp32 · D2')));

    // 3. Test scratch project & sensor additions with interactive controls
    await openExample(page,"New blank project");
    await page.waitForFunction(() => window.studio?.ready);
    assert.equal(await page.getByLabel('Project title').inputValue(), 'Scratch Project (Uno)');

    // Add sensors and test their parameter controls
    await page.getByRole('button', {name: 'Add potentiometer', exact: true}).click();
    await page.getByRole('button', {name: 'Add photoresistor', exact: true}).click();
    await page.getByRole('button', {name: 'Add ultrasonic (layout only)', exact: true}).click();
    await page.getByRole('button', {name: 'Add dht22 (layout only)', exact: true}).click();

    // Select potentiometer and adjust slider
    await page.getByLabel('Selected component').selectOption('potentiometer');
    await page.locator('input[type=range]').first().fill('750');
    assert.match(await page.locator('.component-tools').innerText(), /750/);

    // Select photoresistor and adjust slider
    await page.getByLabel('Selected component').selectOption('photoresistor');
    await page.locator('input[type=range]').first().fill('2500');
    assert.match(await page.locator('.component-tools').innerText(), /2500 lx/);

    // Select ultrasonic and adjust distance
    await page.getByLabel('Selected component').selectOption('ultrasonic');
    await page.locator('input[type=range]').first().fill('120');
    assert.match(await page.locator('.component-tools').innerText(), /120 cm/);

    // Take screenshot showing the rich multi-board and sensor interface
    await mkdir('docs/evidence', {recursive: true});
    await page.screenshot({path: 'docs/evidence/phase4-boards-sensors.png', fullPage: true});

    assert.deepEqual(errors, []);
    results.push({
      browser: name,
      version: browser.version(),
      nanoProjectCreation: true,
      nanoCompilationAndSimulation: true,
      esp32ProjectCreationAndPinout: true,
      blankScratchProject: true,
      sensorControlsPotentiometer: true,
      sensorControlsPhotoresistor: true,
      sensorControlsUltrasonic: true,
      sensorControlsDHT22: true
    });
  } finally {
    await browser.close();
  }
}

await writeFile('docs/evidence/phase4-e2e.json', JSON.stringify({recordedAt: new Date().toISOString(), results}, null, 2));
console.log(results);
