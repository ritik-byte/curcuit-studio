import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {dcMotorExample} from '../packages/project-schema/src/dc-examples.ts';
import {alternatingLedsExample} from '../packages/project-schema/src/examples.ts';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const full=async()=>{await page.locator('.menu>summary').filter({hasText:/^View$/}).click();await click('Full canvas');};
  const load=async p=>{await page.locator('input[type=file]').setInputFiles({name:'meter.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});await page.waitForFunction(id=>window.studio.project.id===id,p.id);};
  const p=dcMotorExample();p.components.find(c=>c.id==='switch').properties.closed=true;await load(p);await full();await click('Fit');await click('Instruments');
  const panel=page.getByRole('region',{name:'Instruments',exact:true}),value=panel.getByLabel('Measurement value',{exact:true});
  assert.match(await panel.innerText(),/Run to measure/);await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
  const probe=async(which,id,pin)=>{await page.getByLabel('Place '+which+' probe on canvas',{exact:true}).click();const pt=await page.evaluate(([id,pin])=>window.studio.pinScreen(id,pin),[id,pin]);await page.mouse.click(pt.x,pt.y);await page.waitForFunction(([which,id,pin])=>document.querySelector(`[aria-label="${which} probe terminal"]`).value===id+':'+pin,[which==='red'?'Red':'Black',id,pin]);};
  await probe('red','battery','+');await probe('black','battery','-');await page.waitForFunction(()=>document.querySelector('[aria-label="Measurement value"]').textContent==='9.000');assert.equal(await page.evaluate(()=>window.studio.project.wires.length),3);assert.equal(await page.evaluate(()=>window.studio.wiring.source),undefined);
  await click('Swap probes');assert.equal(await value.innerText(),'-9.000');await click('Swap probes');
  await click('A ⎓ DC current');await page.getByLabel('Current measurement branch',{exact:true}).selectOption('motor');await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Measurement value"]').textContent)>0);
  await click('Hold reading');const held=await value.innerText();await page.waitForTimeout(250);assert.equal(await value.innerText(),held);assert.match(await panel.innerText(),/HOLD/);await click('Release hold');
  await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');assert.match(await panel.innerText(),/PAUSED/);
  await click('↔ Continuity');assert.match(await panel.innerText(),/Stop to test/);await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');
  await page.getByLabel('Red probe terminal',{exact:true}).selectOption('switch:1');await page.getByLabel('Black probe terminal',{exact:true}).selectOption('switch:2');assert.equal(await value.innerText(),'0.000');assert.match(await panel.innerText(),/PATH FOUND/);
  await page.getByLabel('Red probe terminal',{exact:true}).selectOption('motor:+');await page.getByLabel('Black probe terminal',{exact:true}).selectOption('motor:-');assert.equal(await value.innerText(),'18.000');
  await page.getByLabel('Place red probe on canvas',{exact:true}).click();await page.keyboard.press('Escape');assert.equal(await page.getByLabel('Place red probe on canvas',{exact:true}).getAttribute('aria-pressed'),'false');
  const before=await panel.boundingBox(),handle=page.getByLabel('Move Instruments',{exact:true}),h=await handle.boundingBox();await page.mouse.move(h.x+100,h.y+16);await page.mouse.down();await page.mouse.move(h.x,h.y+46,{steps:5});await page.mouse.up();const after=await panel.boundingBox();assert.ok(after.x<before.x-90&&after.y>before.y+20);
  await page.getByRole('button',{name:'Resize Instruments',exact:true}).focus();await page.keyboard.press('Shift+ArrowLeft');assert.ok((await panel.boundingBox()).width<after.width);
  await click('V ⎓ DC voltage');assert.match(await panel.innerText(),/Run to measure/);await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');await page.getByLabel('Red probe terminal',{exact:true}).selectOption('battery:+');await page.getByLabel('Black probe terminal',{exact:true}).selectOption('battery:-');await page.waitForFunction(()=>document.querySelector('[aria-label="Measurement value"]').textContent==='9.000');
  await page.screenshot({path:'docs/evidence/instruments-'+name.toLowerCase()+'.png'});
  await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.match(await panel.innerText(),/Run to measure/);await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');
  const open=dcMotorExample();await load(open);await click('↔ Continuity');await page.getByLabel('Red probe terminal',{exact:true}).selectOption('switch:1');await page.getByLabel('Black probe terminal',{exact:true}).selectOption('switch:2');assert.equal(await value.innerText(),'OL');
  // Real AVR build verifies the optional DC telemetry does not affect the other runtime.
  const avr=alternatingLedsExample();await load(avr);await click('A ⎓ DC current');await click('Build sketch');await page.waitForFunction(()=>window.studio.buildState==='succeeded',null,{timeout:90000});await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');const led=avr.components.find(c=>c.type==='led').id;await page.getByLabel('Current measurement branch',{exact:true}).selectOption(led);await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Measurement value"]').textContent)>1);await click('V ⎓ DC voltage');assert.match(await panel.innerText(),/No sample|Connect probes/);await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');
  for(const width of [320,390,768]){await page.setViewportSize({width,height:844});await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth));assert.ok(await panel.locator('.inside').evaluate(e=>e.scrollWidth<=e.clientWidth));}
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:'docs/evidence/instruments-mobile-'+name.toLowerCase()+'.png'});assert.deepEqual(errors,[]);
  results.push({browser:name,liveCanvasProbes:true,wireCountUnchanged:true,voltagePolarity:true,currentHold:true,pausedState:true,continuityInterlock:true,openClosedAndMotorContinuity:true,escapeCancels:true,dragBothAxes:true,resize:true,resetClearsSample:true,avrBuildAndCurrent:true,mobileNoOverflow:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/instruments-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
