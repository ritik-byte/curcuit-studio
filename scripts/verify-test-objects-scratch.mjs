import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {environmentExample} from '../packages/project-schema/src/environment-examples.ts';
import {sceneSensorCenter,sceneSensorInputs} from '../packages/project-schema/src/sensor-scene.ts';
import {panel} from './workbench-test-helpers.mjs';
await mkdir('docs/evidence',{recursive:true});const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1800,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  await page.locator('.bl-starters button').filter({hasText:'Arduino Uno'}).click();
  await click('Test objects');assert.ok(await page.getByRole('button',{name:'Add Heater',exact:true}).isDisabled());
  await click('Circuit parts');await click('Add DHT22 temperature / humidity');await panel(page,'Components',false);
  const sensor=await page.evaluate(()=>window.studio.project.components.find(c=>c.type==='dht22'));
  await panel(page,'Properties',true);
  for(const [pin,boardPin]of [['VCC','5V'],['GND','GND'],['DATA','D2']]){
   await page.getByLabel('Wire from',{exact:true}).selectOption(sensor.id+':'+pin);await page.getByLabel('Wire to',{exact:true}).selectOption('uno:'+boardPin);await click('Connect');
  }
  await click('Test objects');for(const label of ['Target box','Lamp','Heater','Humidifier','Gas source','Person'])assert.ok(await page.getByRole('button',{name:'Add '+label,exact:true}).isEnabled());
  await page.getByLabel('Search test objects',{exact:true}).fill('heater');assert.equal(await page.locator('[data-test-object]').count(),1);await click('Add Heater');await page.getByLabel('Search test objects',{exact:true}).fill('');
  const transfer=await page.evaluateHandle(()=>new DataTransfer());await page.locator('[data-test-object=humidifier]').dispatchEvent('dragstart',{dataTransfer:transfer});await page.locator('.workspace').dispatchEvent('dragover',{dataTransfer:transfer,clientX:1100,clientY:520});await page.locator('.workspace').dispatchEvent('drop',{dataTransfer:transfer,clientX:1100,clientY:520});await transfer.dispose();
  const project=await page.evaluate(()=>window.studio.project),scene=await page.evaluate(()=>window.studio.environment);
  assert.equal(project.components.length,2);assert.equal(project.wires.length,3);assert.equal(scene.enabled,true);assert.deepEqual(scene.objects.map(o=>o.kind),['heater','humidifier']);
  await page.evaluate(source=>window.studio.setSource(source),environmentExample('dht22').firmware.files[0].content);
  await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.deepEqual(await page.evaluate(()=>window.studio.environment),scene);
  await click('Test objects');await page.screenshot({path:`docs/evidence/test-objects-scratch-${name.toLowerCase()}.png`,fullPage:true});
  await panel(page,'Properties',false);await panel(page,'Components',false);await panel(page,'Serial',true);await click('Fit');
  await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');await click('Run');
  const read=async()=>{const current=await page.evaluate(()=>({sensor:window.studio.project.components.find(c=>c.type==='dht22'),scene:window.studio.environment})),values=sceneSensorInputs(current.sensor,current.scene),text=`Temperature: ${values.temperatureC.toFixed(1)} C, Humidity: ${values.humidityPercent.toFixed(1)} %`;await page.waitForFunction(text=>document.querySelector('.serial')?.textContent.includes(text),text,{timeout:60000});return values;};
  const before=await read(),center=sceneSensorCenter(sensor),heater=scene.objects[0];
  const geometry=await page.evaluate(id=>{const s=window.studio.project.components.find(c=>c.type==='dht22'),a=window.studio.screenPoint(s.id,0,0),b=window.studio.screenPoint(s.id,1,0);return {start:window.studio.targetScreen(id),scale:Math.hypot(b.x-a.x,b.y-a.y)};},heater.id);
  await page.mouse.move(geometry.start.x,geometry.start.y);await page.mouse.down();await page.mouse.move(geometry.start.x+(center.x-20-heater.x)*geometry.scale,geometry.start.y+(center.y-50-heater.y)*geometry.scale,{steps:12});await page.mouse.up();
  const after=await read();assert.ok(after.temperatureC>before.temperatureC,JSON.stringify({before,after,scene:await page.evaluate(()=>window.studio.environment),view:await page.evaluate(()=>window.studio.view)}));assert.equal(after.humidityPercent,before.humidityPercent);
  await panel(page,'Properties',true);await page.getByLabel('Target object',{exact:true}).selectOption(heater.id);await page.getByLabel('Scene source on',{exact:true}).uncheck();assert.equal((await read()).temperatureC,24);
  await click('Stop');await page.waitForFunction(()=>window.studio.workers===0);assert.deepEqual(errors,[]);results.push({browser:name,fromEmptyUno:true,sensorAddedAndWired:true,libraryDiscoverable:true,search:true,dragFromLibrary:true,allSixChoices:true,sceneAutoEnabled:true,auxiliaryObjectsNeedNoWires:true,saveReload:true,realBuildAndSerial:true,dragChangesTemperature:true,humidityIndependent:true,powerOff:true,errors,passed:true});console.log(name+' scratch test objects passed');
  await page.evaluate(async()=>{const token=sessionStorage.getItem('circuit-studio.session');if(token)await fetch('/api/session',{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token}});});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/test-objects-scratch-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
