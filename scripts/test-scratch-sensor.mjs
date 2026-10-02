import {panel,prepareWorkbench,openExample} from './workbench-test-helpers.mjs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

console.log('Testing Scratch Project Creation, Monaco Code Editing, Isolated Compilation, and PIR Sensor Simulation...');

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

  // 1. Create a blank project from scratch
  console.log('Step 1: Creating blank project from scratch...');
  await openExample(page,"New blank project");
  await page.waitForTimeout(300);

  // Verify only Uno is present, 0 wires
  const initialComponents = await page.locator('.workspace').evaluate(() => {
    const text = document.querySelector('.canvas-foot')?.textContent ?? '';
    return text;
  });
  console.log(`Canvas status: ${initialComponents}`);
  assert.ok(initialComponents.includes('1 components / 0 wires'), `Expected 1 component / 0 wires, got: ${initialComponents}`);

  // 2. Edit code in Monaco editor
  console.log('Step 2: Editing code in Monaco editor...');
  const newSketch = `// Custom scratch project: fast blink
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(50);
  digitalWrite(13, LOW);
  delay(50);
}
`;
  await page.evaluate((code) => window.studio.setSource(code), newSketch);
  await page.waitForTimeout(300);

  // 3. Compile in isolated WSL2 builder
  console.log('Step 3: Compiling sketch with isolated WSL2 builder...');
  await page.getByRole('button', { name: 'Build sketch', exact: true }).click();
  
  // Wait for build to complete
  await page.waitForFunction(
    () => window.studio.buildState === 'succeeded' || window.studio.buildState === 'failed',
    {},
    { timeout: 45000 }
  );

  const buildState = await page.evaluate(() => window.studio.buildState);
  assert.equal(buildState, 'succeeded', `Build failed. Diagnostics: ${await page.locator('.diagnostics').textContent()}`);
  console.log('✓ Sketch compiled successfully!');

  // 4. Run standalone Uno simulation
  console.log('Step 4: Running standalone Uno simulation...');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await page.waitForFunction(() => Number(window.studio.cycle) > 1600000, {}, { timeout: 15000 });
  const cycleAfterRun = await page.evaluate(() => window.studio.cycle);
  console.log(`✓ Standalone simulation running! Cycles elapsed: ${cycleAfterRun}`);

  // Stop simulation
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.waitForTimeout(300);

  // 5. Add PIR sensor and circuit components
  console.log('Step 5: Adding PIR sensor, LED, and resistor...');
  await page.getByRole('button', { name: 'Add pir', exact: true }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Add led', exact: true }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Add resistor', exact: true }).click();
  await page.waitForTimeout(200);

  // Wire them up
  console.log('Step 6: Wiring PIR sensor and LED circuit...');
  const wireConnections = [
    ['uno:D13', 'resistor:1'],
    ['resistor:2', 'led:A'],
    ['led:K', 'uno:GND'],
    ['pir:VCC', 'uno:5V'],
    ['pir:OUT', 'uno:D2'],
    ['pir:GND', 'uno:GND']
  ];

  for (const [fromPin, toPin] of wireConnections) {
    await page.getByLabel('Wire from').selectOption(fromPin);
    await page.getByLabel('Wire to').selectOption(toPin);
    await page.getByRole('button', { name: 'Connect', exact: true }).click();
    await page.waitForTimeout(100);
  }

  const wireCount = await page.locator('.wire-row').count();
  assert.equal(wireCount, 6, `Expected 6 wires connected, got ${wireCount}`);
  console.log('✓ 6 wires successfully connected!');

  // 7. Write sketch that reads PIR motion and controls LED
  console.log('Step 7: Writing PIR motion-activated sketch...');
  const pirSketch = `// PIR motion sensor with LED alert
void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT);
}

void loop() {
  bool motion = digitalRead(2) == HIGH;
  digitalWrite(13, motion ? HIGH : LOW);
}
`;
  await page.evaluate((code) => window.studio.setSource(code), pirSketch);
  await page.waitForTimeout(300);

  // 8. Compile the PIR sketch
  console.log('Step 8: Compiling PIR sketch...');
  await page.getByRole('button', { name: 'Build sketch', exact: true }).click();
  await page.waitForFunction(
    () => window.studio.buildState === 'succeeded' || window.studio.buildState === 'failed',
    {},
    { timeout: 45000 }
  );
  assert.equal(await page.evaluate(() => window.studio.buildState), 'succeeded');
  console.log('✓ PIR sketch compiled successfully!');

  // 9. Run the simulation
  console.log('Step 9: Running PIR simulation...');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await page.waitForFunction(() => Number(window.studio.cycle) > 500000, {}, { timeout: 15000 });

  // Initially motion is false, LED should be off
  assert.equal(await page.evaluate(() => window.studio.led), false, 'LED should initially be OFF without motion');
  console.log('✓ LED is initially OFF');

  // 10. Trigger motion
  console.log('Step 10: Triggering PIR motion...');
  await page.getByLabel('Selected component').selectOption('pir');
  await page.getByRole('button', { name: 'Trigger motion', exact: true }).click();
  await page.waitForFunction(() => window.studio.led === true, {}, { timeout: 10000 });
  assert.equal(await page.evaluate(() => window.studio.led), true, 'LED should turn ON when motion is triggered');
  console.log('✓ LED turned ON upon motion detection!');

  // Release motion
  await page.getByRole('button', { name: 'Clear motion', exact: true }).click();
  await page.waitForFunction(() => window.studio.led === false, {}, { timeout: 10000 });
  assert.equal(await page.evaluate(() => window.studio.led), false, 'LED should turn OFF when motion clears');
  console.log('✓ LED turned OFF when motion stopped!');

  // Stop simulation
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await page.waitForTimeout(300);

  // Verify no unhandled page errors
  assert.deepEqual(errors, [], `Unexpected page errors: ${JSON.stringify(errors)}`);
  console.log('✓ All scratch project, code editing, compilation, and PIR sensor tests PASSED!');
} finally {
  await browser.close();
}
