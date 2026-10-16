import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  await click('Code');await click('Libraries');assert.ok(await page.getByRole('button',{name:'Use Servo',exact:true}).isDisabled());
  await click('Examples');await click('New Arduino Uno project');await click('Libraries');const manager=page.getByRole('region',{name:'Code',exact:true}).locator('.sketch-library-manager');
  assert.equal(await manager.locator('.library-package').count(),14);await page.getByLabel('Library simulation support',{exact:true}).selectOption('simulation');assert.equal(await manager.locator('.library-package').count(),5);await page.getByLabel('Library simulation support',{exact:true}).selectOption('all');
  await page.getByLabel('Library category',{exact:true}).selectOption('Displays');assert.equal(await manager.locator('.library-package').count(),3);await page.getByLabel('Library category',{exact:true}).selectOption('All categories');
  const search=page.getByLabel('Search sketch libraries',{exact:true});await search.fill('adafruit ssd');assert.equal(await manager.locator('.library-package').count(),1);await manager.locator('summary').click();assert.match(await manager.innerText(),/Adafruit GFX Library \(installed\)/);assert.match(await manager.innerText(),/Compile only/);
  await search.fill('unknown library');assert.match(await manager.innerText(),/No matching libraries/);await search.fill('Servo');const before=await page.evaluate(()=>window.studio.getSource());await click('Use Servo');assert.equal(await page.evaluate(()=>window.studio.getSource()),'#include <Servo.h>\n'+before);await click('Libraries');await click('Use Servo');assert.equal((await page.evaluate(()=>window.studio.getSource())).match(/#include <Servo.h>/g).length,1);
  await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.match(await page.evaluate(()=>window.studio.getSource()),/#include <Servo.h>/);
  await click('Code');await click('Libraries');await page.screenshot({path:'docs/evidence/sketch-libraries-'+name.toLowerCase()+'.png'});
  await click('Open DHT sensor library example');assert.ok(await page.evaluate(()=>window.studio.project.components.some(c=>c.type==='dht22')));await click('Libraries');
  await click('Open ArduinoJson example');await click('Build sketch');await page.waitForFunction(()=>window.studio.buildState==='succeeded',null,{timeout:90000});await click('Run');await click('Serial');
  await page.waitForFunction(()=>/}\r?\n/.test(document.querySelector('.serial')?.textContent??''));
  assert.deepEqual(JSON.parse((await page.locator('.serial').innerText()).trim()),{lab:'ByteLab',ready:true,value:42});
  await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');await click('Close serial');
  await click('Libraries');await click('Open Bounce2 example');await click('Build sketch');await page.waitForFunction(()=>window.studio.buildState==='succeeded',null,{timeout:90000});await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');await page.waitForTimeout(150);await page.getByRole('button',{name:'Hold button',exact:true}).focus();await page.keyboard.down('Space');await page.waitForFunction(()=>window.studio.actuators.led?.lit===true);await page.keyboard.up('Space');await page.waitForTimeout(60);await page.keyboard.down('Space');await page.waitForFunction(()=>window.studio.actuators.led?.lit===false);await page.keyboard.up('Space');await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');
  await click('Libraries');for(const width of [320,390,768]){await page.setViewportSize({width,height:844});await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);assert.ok(await manager.evaluate(e=>e.scrollWidth<=e.clientWidth));}
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/evidence/sketch-libraries-mobile-'+name.toLowerCase()+'.png'});assert.deepEqual(errors,[]);
  results.push({browser:name,libraries:14,simulationProfiles:5,filters:true,dependencies:true,compileOnlyLabels:true,noCodeGuard:true,includePreservesSource:true,noDuplicateIncludes:true,saveReload:true,jsonBuildAndSerial:true,bounceBuildAndButton:true,responsive:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/sketch-libraries-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
