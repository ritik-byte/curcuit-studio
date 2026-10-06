import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  await click('Open See what happens under load');assert.equal(await page.evaluate(()=>window.studio.project.title),'Battery sag and motor load');
  await page.locator('.menu>summary').filter({hasText:/^Circuit$/}).click();await click('Electrical checks');assert.match(await page.locator('.info-content').innerText(),/8.100 V.*450.00 mA.*405.00 mW/);await click('Close information');
  await click('Run');await page.waitForFunction(()=>window.studio.actuators.motor?.rpm>600);await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');
  const sample=await page.evaluate(()=>window.studio.actuators);assert.ok(sample.battery.voltageV<9);assert.ok(Math.abs(sample.battery.voltageV-(9-sample.battery.currentMa/1000*2))<1e-8);assert.ok(Math.abs(sample.battery.currentMa-sample.motor.currentMa)<1e-7);
  await click('Instruments');await click('A ⎓ DC current');await page.getByLabel('Current measurement branch',{exact:true}).selectOption('battery');await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Measurement value"]').textContent)>280);
  await click('Close instruments');await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');await click('Properties');await page.getByLabel('Selected component',{exact:true}).selectOption('motor');
  const set=async(label,v)=>{const input=page.getByLabel(label,{exact:true});await input.fill(String(v));await input.press('Tab');};
  await set('Opposing load (mN·m)',10);await page.getByLabel('Selected component',{exact:true}).selectOption('battery');await set('Internal resistance (Ω)',-1);assert.equal(await page.getByLabel('Internal resistance (Ω)',{exact:true}).inputValue(),'2');assert.equal(await page.evaluate(()=>window.studio.project.components.find(c=>c.id==='battery').properties.internalResistanceOhms),2);
  await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.equal(await page.evaluate(()=>window.studio.project.components.find(c=>c.id==='motor').properties.loadTorqueMNm),10);
  await page.locator('.menu>summary').filter({hasText:/^View$/}).click();await click('Full canvas');await click('Run');await page.waitForFunction(()=>window.studio.actuators.motor?.stalled===1);const stalled=await page.evaluate(()=>window.studio.actuators);assert.equal(stalled.motor.rpm,0);assert.ok(Math.abs(stalled.motor.currentMa-450)<1e-7);assert.ok(Math.abs(stalled.motor.lossW-3.645)<1e-7);
  await click('Instruments');await page.getByLabel('Red probe terminal',{exact:true}).selectOption('battery:+');await page.getByLabel('Black probe terminal',{exact:true}).selectOption('battery:-');await page.waitForFunction(()=>document.querySelector('[aria-label="Measurement value"]').textContent==='8.100');
  await page.screenshot({path:'docs/evidence/dc-power-'+name.toLowerCase()+'.png'});await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');await click('Close instruments');await click('Properties');await page.getByLabel('Selected component',{exact:true}).selectOption('battery');await set('Trip threshold (mA)',400);await click('Close properties');await click('Run');await page.waitForFunction(()=>window.studio.state==='Failed');
  await click('Output');assert.match(await page.locator('.runtime-diagnostic').innerText(),/450.00 mA exceeds the 400 mA trip/);await page.screenshot({path:'docs/evidence/dc-power-trip-'+name.toLowerCase()+'.png'});await click('Close output');await click('Properties');await set('Trip threshold (mA)',600);await click('Close properties');await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.deepEqual(await page.evaluate(()=>window.studio.actuators),{});await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');
  await click('Properties');for(const width of [320,390,768]){await page.setViewportSize({width,height:844});await page.waitForTimeout(50);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);assert.ok(await page.locator('.power-properties').evaluate(e=>e.scrollWidth<=e.clientWidth));}
  assert.deepEqual(errors,[]);results.push({browser:name,landingLab:true,startupPreflight:true,voltageSag:true,supplyCurrentInMeter:true,loadAndStall:true,resistiveLoss:true,invalidSettingRejected:true,saveReload:true,overcurrentDiagnostic:true,recoveryAndReset:true,responsive:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/dc-power-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
