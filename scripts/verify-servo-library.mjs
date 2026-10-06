import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const build=async()=>{await click('Build sketch');await page.waitForFunction(()=>['succeeded','failed'].includes(window.studio.buildState),null,{timeout:90000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');};
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  await click('Examples');await click('New Arduino Uno project');await click('Code');await click('Libraries');await page.getByLabel('Search sketch libraries',{exact:true}).fill('Servo');
  assert.match(await page.locator('[data-library="Servo"]').innerText(),/Supported simulation profile/);await click('Open Servo example');
  assert.equal(await page.evaluate(()=>window.studio.project.components.filter(c=>c.type==='servo').length),2);
  await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.match(await page.evaluate(()=>window.studio.getSource()),/attach\(13, 500, 2500\)/);
  for(const board of ['uno','mega']){
   if(board==='mega'){
    const project=JSON.parse(await readFile('tests/fixtures/compiled/servo-library-dual-mega/project.json','utf8'));
    await page.locator('input[type=file]').setInputFiles({name:'servo-mega.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});await page.waitForFunction(id=>window.studio.project.id===id,project.id);
   }
   await click('Fit');await click('Properties');await page.getByLabel('Selected component').selectOption('potentiometer');await build();await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');
   await page.getByLabel('Potentiometer value').fill('0');await page.waitForFunction(()=>window.studio.actuators.servo?.angle<1&&window.studio.actuators['servo-secondary']?.angle>179);
   await page.getByLabel('Potentiometer value').fill('1023');await page.waitForFunction(()=>window.studio.actuators.servo?.angle>179&&window.studio.actuators['servo-secondary']?.angle<1);
   await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const cycle=await page.evaluate(()=>window.studio.cycle);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);
   if(board==='uno')await page.screenshot({path:'docs/evidence/servo-library-'+name.toLowerCase()+'.png'});
   await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.deepEqual(await page.evaluate(()=>window.studio.actuators),{});
   await click('Run');await page.waitForFunction(()=>window.studio.actuators.servo?.angle>88&&window.studio.actuators.servo.angle<92);await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');await click('Close properties');
  }
  // The UI must explain an unsupported timer mode instead of silently animating.
  await page.evaluate(()=>window.studio.setSource('#include <Servo.h>\nServo s;\nvoid setup(){s.attach(13,500,2500); TCCR5B=3;}\nvoid loop(){}'));
  await build();await click('Run');await page.waitForFunction(()=>window.studio.state==='Failed');assert.match(await page.getByRole('status').innerText(),/servo timer was changed to an unsupported mode/);
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),libraryBadge:true,example:true,saveReload:true,boards:['uno','mega'],oppositeKnobMotion:true,pause:true,reset:true,faultMessage:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/servo-library-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
