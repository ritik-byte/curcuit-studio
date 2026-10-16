import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const goHome=async()=>{await click('ByteLab home');await page.locator('.bl-home').waitFor();const more=page.getByRole('button',{name:'Show all 16 examples',exact:true});if(await more.count())await more.click();};
  await page.goto('http://127.0.0.1:8787');await page.waitForFunction(()=>window.studio?.ready);
  assert.equal(await page.title(),'ByteLab | Design. Code. Test.');
  assert.equal(await page.locator('.studio-shell').evaluate(el=>el.inert),true);
  assert.equal(await page.getByRole('heading',{level:1}).count(),1);
  assert.equal(await page.locator('.bl-lab-card').count(),6);
  await click('Show all 16 examples');assert.equal(await page.locator('.bl-lab-card').count(),16);
  await page.locator('.bl-lab-art img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
  assert.ok(await page.locator('.bl-lab-art img').evaluateAll(images=>images.every(img=>img.naturalWidth>0)));
  assert.equal(new Set(await page.locator('.bl-lab-art img').evaluateAll(images=>images.map(img=>img.src))).size,16);
  await click('Show fewer examples');assert.equal(await page.locator('.bl-lab-card').count(),6);
  await click('Show all 16 examples');
  await page.screenshot({path:'docs/evidence/bytelab-home-'+name.toLowerCase()+'.png'});
  await click('No code');assert.equal(await page.locator('.bl-lab-card').count(),3);
  await click('Arduino');assert.equal(await page.locator('.bl-lab-card').count(),6);await click('Show all 13 examples');assert.equal(await page.locator('.bl-lab-card').count(),13);await click('All labs');assert.equal(await page.locator('.bl-lab-card').count(),6);await click('Show all 16 examples');
  await click('Create a blank circuit');assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);
  assert.equal(await page.locator('.studio-shell').evaluate(el=>el.inert),false);
  assert.ok(await page.getByRole('button',{name:'Build sketch',exact:true}).isDisabled());
  await page.getByLabel('Project title',{exact:true}).fill('My ByteLab bench');await click('Save project');
  const savedId=await page.evaluate(()=>window.studio.project.id);await goHome();
  assert.match(await page.getByRole('region',{name:'Your local projects'}).innerText(),/My ByteLab bench/);
  await page.keyboard.press('r');assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);
  await click('Open workspace');assert.equal(await page.evaluate(()=>window.studio.project.id),savedId);
  await goHome();await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.equal(await page.locator('.bl-home').count(),1);
  await page.getByRole('region',{name:'Your local projects'}).getByRole('button').filter({hasText:'My ByteLab bench'}).click();assert.equal(await page.evaluate(()=>window.studio.project.id),savedId);
  await goHome();
  for(const [label,type,run]of [['Arduino Uno','uno',true],['Arduino Nano','nano',true],['Arduino Mega','mega',true],['ESP32','esp32',false],['Raspberry Pi Pico','pico',false],['STM32','stm32-l031',false]]){
   await page.locator('.bl-starters button,.bl-layout-row button').filter({hasText:label}).click();
   assert.deepEqual(await page.evaluate(()=>window.studio.project.components.map(c=>c.type)),[type]);
   assert.equal(await page.getByRole('button',{name:'Build sketch',exact:true}).isEnabled(),run);
   if(!run)assert.equal(await page.getByRole('button',{name:'Project status',exact:true}).innerText(),'Layout only');
   await goHome();
  }
  await click('Open motor example');await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
  const sw=await page.evaluate(()=>window.studio.screenPoint('switch',55,44));await page.mouse.click(sw.x,sw.y);await page.waitForFunction(()=>window.studio.actuators.motor?.rpm>100);
  await goHome();assert.equal(await page.evaluate(()=>window.studio.workers),0);assert.equal(await page.evaluate(()=>window.studio.state),'Stopped');
  await click('Open Light at the push of a button');await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
  await page.waitForFunction(()=>window.studio.actuators.led?.lit===0);
  const hold=page.getByRole('button',{name:'Hold button',exact:true});await hold.focus();await page.keyboard.down('Space');await page.waitForFunction(()=>window.studio.actuators.led?.lit===1);await page.keyboard.up('Space');await page.waitForFunction(()=>window.studio.actuators.led?.lit===0);await goHome();
  await click('Open Two LEDs, one rhythm');await click('Build sketch');
  await page.waitForFunction(()=>['succeeded','failed'].includes(window.studio.buildState),null,{timeout:70000});
  assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded',await page.getByRole('status').innerText());
  await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
  await page.waitForFunction(()=>Object.values(window.studio.actuators).some(a=>a.lit));await goHome();
  for(const [label,component]of [['DHT22 temperature and humidity example','dht22'],['MQ-2 gas alarm example','mq2'],['Ultrasonic distance example','ultrasonic'],['Build a live LCD dashboard','lcd1602'],['Measure a changing world','lm35'],['Give your project more room','mega']]){
   await click('Open '+label);assert.ok(await page.evaluate(t=>window.studio.project.components.some(c=>c.type===t),component));assert.ok(await page.evaluate(()=>window.studio.getSource().length>0));await goHome();
  }
  await click('Getting started');await page.locator('.bl-faq summary').filter({hasText:'Why is my project not running?'}).click();assert.ok(await page.getByText(/Needs build means/).isVisible());
  await click('Open workspace');await page.evaluate(()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='circuit-studio.projects.v1')throw new Error('quota');return window.originalSetItem.call(this,k,v);};});
  await page.getByLabel('Project title',{exact:true}).fill('Unsaved work must survive');const unsavedId=await page.evaluate(()=>window.studio.project.id);await goHome();await click('Create a blank circuit');assert.equal(await page.locator('.bl-home').count(),1);assert.match(await page.locator('.bl-home').getByRole('alert').innerText(),/not saved|export/i);assert.equal(await page.evaluate(()=>window.studio.project.id),unsavedId);
  await page.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});await click('Open workspace');assert.equal(await page.getByLabel('Project title',{exact:true}).inputValue(),'Unsaved work must survive');await click('Save project');await goHome();
  for(const width of [320,390,768]){
   await page.setViewportSize({width,height:844});assert.ok(await page.locator('.bl-home').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Home must fit at '+width);
  }
  await page.setViewportSize({width:390,height:844});await page.locator('.bl-home').evaluate(el=>el.scrollTop=0);await page.screenshot({path:'docs/evidence/bytelab-mobile-'+name.toLowerCase()+'.png'});
  await click('Create a blank circuit');assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);
  await page.goBack();await page.locator('.bl-home').waitFor();await page.goForward();await page.locator('.studio-shell:not([aria-hidden])').waitFor();
  assert.deepEqual(errors,[]);
  results.push({browser:name,version:browser.version(),brand:true,blankAndBoardStarters:7,exampleLaunches:9,motorAndLedRunWithoutCode:true,avrBuildAndRun:true,homeStopsWorker:true,localResumeAndReload:true,saveFailurePreservesWork:true,responsiveWidths:[320,390,768,1440],historyNavigation:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/bytelab-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
