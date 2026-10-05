import {panel,prepareWorkbench,openExample} from './workbench-test-helpers.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
const buttonProject=JSON.parse(await readFile('tests/fixtures/uno-led-button.project.json','utf8'));
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1200}}),errors=[],targets=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(r.url().endsWith('/api/builds')&&r.method()==='POST')targets.push(r.postDataJSON().target);});
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  await prepareWorkbench(page);
  const click=label=>/example|^New /.test(label)?openExample(page,label):page.getByRole('button',{name:label,exact:true}).click();
  const build=async()=>{await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded',await page.getByRole('status').innerText());};
  const start=async()=>{await click('Run');await page.waitForFunction(()=>window.studio.state==='Running'||window.studio.state==='Failed');assert.equal(await page.evaluate(()=>window.studio.state),'Running',await page.getByRole('status').innerText());};
  const stop=async()=>{await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped'&&window.studio.workers===0);};
  for(const label of ['Analog dial example','Nano analog example']){
   await click(label);await page.getByLabel('Selected component').selectOption('potentiometer');await build();await start();
   await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('512\n')||document.querySelector('.serial').textContent.includes('512\r\n'));
   const slider=page.getByLabel('Potentiometer value');assert.equal(await slider.isEnabled(),true);
   await slider.fill('1023');await slider.dispatchEvent('input');
   await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('1023'));
   await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');
   const cycle=await page.evaluate(()=>window.studio.cycle);await slider.fill('0');await slider.dispatchEvent('input');assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);
   await click('Resume');await page.waitForFunction(()=>window.studio.inputs.some(i=>i.value===0));
   await page.waitForFunction(()=>window.studio.trace.some(e=>e.byte===48));
   await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.equal(await slider.inputValue(),'512');
   await start();await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('512'));await stop();
  }
  assert.deepEqual(targets.slice(0,2),['arduino:avr:uno','arduino:avr:nano:cpu=atmega328']);
  await click('Light meter example');await page.getByLabel('Selected component').selectOption('photoresistor');await build();await start();
  await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('512'));
  await page.getByLabel('Light level').fill('0');await page.getByLabel('Light level').dispatchEvent('input');await page.waitForFunction(()=>window.studio.inputs.some(i=>i.componentId==='photoresistor'&&i.value===0));await stop();
  await click('Motion detector example');await page.getByLabel('Selected component').selectOption('pir');await build();await start();
  await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('Clear'));
  await click('Trigger motion');await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('Motion'));await click('Clear motion');await stop();
  const switched=structuredClone(buttonProject),contact=switched.components.find(c=>c.type==='button');contact.type='switch';contact.properties={closed:false};
  const load=async p=>page.locator('input[type=file]').setInputFiles({name:'project.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});
  await load(switched);await page.getByLabel('Selected component').selectOption(contact.id);await build();await start();
  await click('Toggle switch');await page.waitForFunction(()=>window.studio.led===true);await click('Toggle switch');await page.waitForFunction(()=>window.studio.led===false);await stop();
  const shorted=structuredClone(buttonProject);shorted.wires.push({id:'power-short',from:{componentId:'uno',pinId:'5V'},to:{componentId:'uno',pinId:'GND'}});
  await load(shorted);await build();await click('Run');await page.waitForFunction(()=>window.studio.state==='Failed');assert.match(await page.getByRole('status').innerText(),/shorted/);
  const legacyNano=structuredClone(buttonProject);legacyNano.board.profile='nano-digital-poc-v1';legacyNano.firmware.target='arduino:avr:nano';legacyNano.components.find(c=>c.type==='uno').type='nano';
  await load(legacyNano);await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);await build();assert.equal(targets.at(-1),'arduino:avr:nano:cpu=atmega328');
  await page.getByLabel('Project title').fill('Edited title');await click('Undo');assert.equal(await page.getByRole('button',{name:'Run',exact:true}).isDisabled(),true);
  await click('New ESP32 project (layout only)');assert.equal(await page.getByRole('button',{name:'Build sketch',exact:true}).isDisabled(),true);
  assert.match(await page.locator('.capabilities').innerText(),/layout only/);
  await click('New blink project');await page.evaluate(()=>window.studio.setSource('void setup() {\n  does_not_exist();\n}\nvoid loop() {}\n'));await click('Build sketch');
  await page.waitForFunction(()=>window.studio.buildState==='failed',{},{timeout:70000});
  const markers=await page.evaluate(()=>window.monaco.editor.getModelMarkers({owner:'compiler'}));assert.ok(markers.some(m=>m.startLineNumber===2));
  await page.locator('.diagnostic-link').first().click();assert.equal(await page.evaluate(()=>window.monaco.editor.getEditors()[0].getPosition().lineNumber),2);
  await click('Nano analog example');await build();await start();await page.waitForFunction(()=>document.querySelector('.serial').textContent.includes('512'));await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');
  await page.screenshot({path:`docs/evidence/hardware-ide-${name.toLowerCase()}.png`,fullPage:true});
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),targets,adc:true,serial:true,liveSensors:true,pauseReset:true,pirActiveHigh:true,liveSwitch:true,powerShortRejected:true,legacyNanoReload:true,undoInvalidatesFirmware:true,compilerMarkers:true,esp32LayoutOnly:true,passed:true});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/hardware-ide-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
