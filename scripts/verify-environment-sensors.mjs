import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {prepareWorkbench} from './workbench-test-helpers.mjs';
await mkdir('docs/evidence',{recursive:true});const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const reading=text=>page.waitForFunction(text=>document.querySelector('.serial').textContent.includes(text),text,{timeout:60000});
  const number=async(label,value)=>{const input=page.getByLabel(label,{exact:true});await input.fill(String(value));await input.press('Tab');};
  const slider=async(label,value)=>{const input=page.getByLabel(label,{exact:true});await input.fill(String(value));await input.dispatchEvent('input');};
  const launch=async(kind,title)=>{
   await click('Open '+title);await prepareWorkbench(page);
   await page.getByLabel('Selected component',{exact:true}).selectOption(kind);
   await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});
   assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded',await page.getByRole('status').innerText());
   await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
  };
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  assert.equal(await page.locator('.bl-lab-card').count(),16);
  await click('Arduino');assert.equal(await page.locator('.bl-lab-card').count(),13);
  await click('No code');assert.equal(await page.locator('.bl-lab-card').count(),3);await click('All labs');
  await launch('dht22','DHT22 temperature and humidity example');
  await reading('Temperature: 24.0 C, Humidity: 50.0 %');
  await number('DHT22 temperature Celsius',-12.3);await number('DHT22 humidity percent',65.7);
  await reading('Temperature: -12.3 C, Humidity: 65.7 %');
  const inputs=await page.evaluate(()=>window.studio.inputs);assert.ok(inputs.some(i=>i.property==='temperatureC'));assert.ok(inputs.some(i=>i.property==='humidityPercent'));
  await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const cycle=await page.evaluate(()=>window.studio.cycle);
  await number('DHT22 humidity percent',0);assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);
  await click('Resume');await reading('Temperature: -12.3 C, Humidity: 0.0 %');
  await page.screenshot({path:`docs/evidence/dht22-${name.toLowerCase()}.png`,fullPage:true});
  await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');
  assert.equal(await page.getByLabel('DHT22 temperature Celsius',{exact:true}).inputValue(),'24');assert.equal(await page.getByLabel('DHT22 humidity percent',{exact:true}).inputValue(),'50');
  await click('Run');await reading('Temperature: 24.0 C, Humidity: 50.0 %');await click('Stop');await page.waitForFunction(()=>window.studio.workers===0);
  await click('ByteLab home');
  await launch('mq2','MQ-2 gas alarm example');await reading('Level: 200, Alarm: OFF');
  await slider('MQ-2 gas level',800);await reading('Level: 800, Alarm: ON');
  await slider('MQ-2 alarm threshold',900);await reading('Level: 800, Alarm: OFF');
  await slider('MQ-2 gas level',1023);await reading('Level: 1023, Alarm: ON');
  await slider('MQ-2 gas level',0);await reading('Level: 0, Alarm: OFF');
  await page.screenshot({path:`docs/evidence/mq2-${name.toLowerCase()}.png`,fullPage:true});
  await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');
  assert.equal(await page.getByLabel('MQ-2 gas level',{exact:true}).inputValue(),'200');assert.equal(await page.getByLabel('MQ-2 alarm threshold',{exact:true}).inputValue(),'512');
  await click('Run');await reading('Level: 200, Alarm: OFF');await click('Stop');await page.waitForFunction(()=>window.studio.workers===0);
  assert.deepEqual(errors,[]);
  results.push({browser:name,version:browser.version(),landingPageAndFilters:true,dhtLibraryBuildAndRead:true,liveSignedTemperatureAndHumidity:true,propertyTrace:true,pauseResume:true,gasAdcAndThreshold:true,gasEndpoints:true,resetRestoresValues:true,workersReleased:true,errors,passed:true});
  console.log(name+' environment sensors passed');
  await page.evaluate(async()=>{const token=sessionStorage.getItem('circuit-studio.session');if(token)await fetch('/api/session',{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token}});});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/environment-sensors-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
