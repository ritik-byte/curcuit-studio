import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1500,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  await page.locator('.bl-starters button').filter({hasText:'Arduino Uno'}).click();
  await click('Start wiring tour');await page.getByRole('complementary',{name:'Wiring tour'}).waitFor();
  await click('Add DHT22 temperature / humidity');await page.waitForFunction(()=>document.querySelector('.tour-count')?.textContent==='STEP 2 OF 5');
  await click('Close components');await click('Fit');
  const first=await page.evaluate(()=>window.studio.pinScreen('uno','5V'));await page.mouse.click(first.x,first.y);
  await page.waitForFunction(()=>document.querySelector('.tour-count')?.textContent==='STEP 3 OF 5');
  const bounds=await page.locator('.workspace canvas').boundingBox(),bend={x:bounds.x+35,y:bounds.y+bounds.height-55};await page.mouse.click(bend.x,bend.y);
  await page.waitForFunction(()=>document.querySelector('.tour-count')?.textContent==='STEP 4 OF 5');
  const second=await page.evaluate(()=>window.studio.pinScreen('dht22','VCC'));await page.mouse.click(second.x,second.y);
  await page.waitForFunction(()=>document.querySelector('.tour-count')?.textContent==='STEP 5 OF 5');
  const wire=await page.evaluate(()=>window.studio.project.wires[0]);assert.equal(wire.from.pinId,'5V');assert.equal(wire.to.pinId,'VCC');assert.equal(wire.points.length,1);
  await click('Previous step');assert.equal(await page.locator('.tour-count').innerText(),'STEP 4 OF 5');await click('Next step');
  await page.screenshot({path:`docs/evidence/wiring-tour-${name.toLowerCase()}.png`});await click('Finish tour');assert.equal(await page.locator('.wiring-tour').count(),0);
  await click('Wiring tour');await click('Close wiring tour');assert.equal(await page.locator('.wiring-tour').count(),0);assert.deepEqual(errors,[]);console.log(name+' wiring tour passed');
 }finally{await browser.close();}
}
