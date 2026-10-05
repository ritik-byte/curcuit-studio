import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {temperatureExample} from '../packages/project-schema/src/temperature-examples.ts';
import {newProject,newBoardProject} from '../packages/project-schema/src/storage.ts';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const full=async()=>{await page.locator('.menu>summary').filter({hasText:/^View$/}).click();await click('Full canvas');};
  const checks=async()=>{await page.locator('.menu>summary').filter({hasText:/^Circuit$/}).click();await click('Electrical checks');return page.locator('.info-content').innerText();};
  const importProject=async p=>{await page.locator('input[type=file]').setInputFiles({name:'electrical.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});await page.waitForFunction(id=>window.studio.project.id===id,p.id);await full();await click('Fit');};
  const build=async()=>{await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded',await page.getByRole('status').innerText());};
  const run=async()=>{await click('Run');await page.waitForFunction(()=>['Running','Failed'].includes(window.studio.state));assert.equal(await page.evaluate(()=>window.studio.state),'Running',await page.getByRole('status').innerText());};
  const stop=async()=>{await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped'&&window.studio.workers===0);};
  const serialContains=async text=>page.waitForFunction(text=>window.studio.trace.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte)).join('').includes(text),text);
  assert.ok((await page.locator('.menubar').boundingBox()).y<(await page.locator('.workspace').boundingBox()).y);
  await click('Examples');await click('Temperature lab example');await full();await click('Fit');await build();await run();await serialContains('ADC 51,153,337');
  await click('Properties');await page.getByLabel('Selected component',{exact:true}).selectOption('tmp36');await page.getByLabel('Temperature Celsius',{exact:true}).fill('-40');await serialContains('ADC 51,20,337');
  await page.getByLabel('Selected component',{exact:true}).selectOption('ntc');await page.getByLabel('Temperature Celsius',{exact:true}).fill('50');await serialContains('ADC 51,20,198');
  await click('Selected part information');assert.match(await page.locator('.specification-content').innerText(),/3380 K/);assert.ok(await page.locator('.specification-content a[href*="murata.com"]').count());
  await click('Close information');await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');assert.match(await checks(),/ntc: 970 mV at 50 °C/);
  await page.screenshot({path:'docs/evidence/electrical-temperature-'+name.toLowerCase()+'.png'});await full();await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');await click('Run');await serialContains('ADC 51,153,337');await stop();
  const p=newProject('blink');await importProject(p);await click('Properties');await page.getByLabel('Selected component',{exact:true}).selectOption('resistor');await page.getByLabel('Resistance ohms').fill('1000');await page.getByLabel('Resistance ohms').press('Tab');await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.equal(await page.evaluate(()=>window.studio.project.components.find(c=>c.type==='resistor').properties.resistanceOhms),1000);await full();
  assert.match(await checks(),/3.00 mA/);await full();await build();await run();await page.waitForFunction(()=>window.studio.actuators.led?.currentMa===3);await stop();
  const bad=temperatureExample();bad.wires.find(w=>w.id==='lm35-VCC').to.pinId='3.3V';await importProject(bad);assert.match(await checks(),/SUPPLY_RANGE/);await full();await build();await click('Run');await page.waitForFunction(()=>window.studio.state==='Failed');assert.match(await page.getByRole('status').innerText(),/LM35 requires at least 4V/);assert.equal(await page.getByRole('button',{name:'Project status',exact:true}).innerText(),'Simulation failed');
  const pico=newBoardProject('pico');pico.wires.push({id:'bad-supply',from:{componentId:'pico',pinId:'VBUS'},to:{componentId:'pico',pinId:'GP2'}});await importProject(pico);assert.match(await checks(),/GPIO_OVERVOLTAGE/);assert.ok(await page.getByRole('button',{name:'Build sketch',exact:true}).isDisabled());await full();await click('Properties');await click('Selected part information');assert.match(await page.locator('.specification-content').innerText(),/cannot compile or execute/);assert.ok(await page.locator('.specification-content a[href*="raspberrypi.com"]').count());
  await page.screenshot({path:'docs/evidence/electrical-specifications-'+name.toLowerCase()+'.png'});
  await full();await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);assert.deepEqual(errors,[]);
  await page.evaluate(async()=>{const token=sessionStorage.getItem('circuit-studio.session');if(token)await fetch('/api/session',{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token}});});
  results.push({browser:name,version:browser.version(),compiledTemperatureLab:true,independentLiveSensors:true,reset:true,manufacturerLinks:true,resistorEditSaveReload:true,currentTelemetry:true,wrongSupplyFailure:true,picoElectricalCheck:true,honestBoardStatus:true,topMenus:true,mobileOverflow:false,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/electrical-models-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
