import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {prepareWorkbench} from './workbench-test-helpers.mjs';
const results=[];
await mkdir('docs/evidence',{recursive:true});
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  await page.getByRole('button',{name:'Open Ultrasonic distance example',exact:true}).click();
  await page.waitForFunction(()=>window.studio.project.components.some(c=>c.type==='ultrasonic'));
  await prepareWorkbench(page);
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await page.getByLabel('Selected component',{exact:true}).selectOption('ultrasonic');
  await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});
  assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');
  await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
  const reading=text=>page.waitForFunction(text=>document.querySelector('.serial').textContent.includes(text),text,{timeout:60000});
  await reading('Distance: 50 cm');
  const slider=page.getByLabel('Distance cm');assert.ok(await slider.isEnabled());
  for(const distance of [10,100,400,2]){await slider.fill(String(distance));await slider.dispatchEvent('input');await reading(`Distance: ${distance} cm`);}
  await page.getByLabel('No echo',{exact:true}).check();await reading('No echo');
  await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');
  const cycle=await page.evaluate(()=>window.studio.cycle);
  await page.getByLabel('No echo',{exact:true}).uncheck();await slider.fill('75');await slider.dispatchEvent('input');
  assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);
  await click('Resume');await reading('Distance: 75 cm');
  await page.screenshot({path:`docs/evidence/ultrasonic-${name.toLowerCase()}.png`,fullPage:true});
  await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.equal(await slider.inputValue(),'50');
  await click('Run');await reading('Distance: 50 cm');await click('Stop');
  await page.waitForFunction(()=>window.studio.workers===0);assert.deepEqual(errors,[]);
  results.push({browser:name,version:browser.version(),compiledFirmware:true,distancesCm:[2,10,50,75,100,400],noEchoTimeout:true,pauseResume:true,reset:true,workersReleased:true,errors,passed:true});
  console.log(name+' ultrasonic passed');
  await page.evaluate(async()=>{const token=sessionStorage.getItem('circuit-studio.session');if(token)await fetch('/api/session',{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token}});});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/ultrasonic-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
