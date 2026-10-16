import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {panel} from './workbench-test-helpers.mjs';
await mkdir('docs/evidence',{recursive:true});const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[];let builds=0;
  page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/builds'))builds++;});
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const reading=async value=>{await page.waitForFunction(value=>{
   const text=document.querySelector('.serial')?.textContent?.trim().split(/\r?\n/).at(-1),lcd=window.studio.actuators.display?.lcdText??'';
   return text===(value==='No echo'?value:'Distance: '+value+' cm')&&lcd.includes(value==='No echo'?value:value+' cm');
  },String(value),{timeout:60000});};
  const drag=async(dx,dy)=>{
   const geometry=await page.evaluate(()=>{const start=window.studio.targetScreen('target-1'),a=window.studio.screenPoint('ultrasonic',70,12),b=window.studio.screenPoint('ultrasonic',71,12);return {start,scale:Math.hypot(b.x-a.x,b.y-a.y)};});
   await page.mouse.move(geometry.start.x,geometry.start.y);await page.mouse.down();await page.mouse.move(geometry.start.x+dx*geometry.scale,geometry.start.y+dy*geometry.scale,{steps:10});await page.mouse.up();
  };
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  await click('Open Ultrasonic object testing');await panel(page,'Properties',true);await panel(page,'Serial',true);await click('Fit');
  assert.ok(await page.getByLabel('Use movable objects',{exact:true}).isChecked());
  await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);
  assert.equal(await page.evaluate(()=>window.studio.environment.objects.length),1);
  await panel(page,'Properties',true);await panel(page,'Serial',true);await click('Fit');
  await page.locator('.tool-group button').filter({hasText:'Select'}).click();
  const initial=await page.evaluate(()=>window.studio.project);
  await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');
  await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');await reading(50);
  await drag(0,30);await reading(20);
  const originalPosition=initial.extensions['bytelab:range-scene'].objects[0];
  assert.equal(await page.evaluate(()=>window.studio.environment.objects[0].y),originalPosition.y+30);
  assert.deepEqual(await page.evaluate(()=>window.studio.project.components),initial.components);
  await click('Add target box');assert.equal(await page.evaluate(()=>window.studio.environment.objects.length),2);await reading(20);
  await click('Remove target');assert.equal(await page.evaluate(()=>window.studio.environment.objects.length),1);
  const target=await page.evaluate(()=>window.studio.targetScreen('target-1'));await page.mouse.click(target.x,target.y);await page.keyboard.press('ArrowUp');await reading(25);
  await click('+');await reading(25);
  await drag(150,0);await reading('No echo');
  await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const cycle=await page.evaluate(()=>window.studio.cycle);
  await drag(-150,-75);assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);
  await click('Resume');await reading(100);
  const accepted=await page.evaluate(()=>window.studio.inputs);for(const value of [20,0,100])assert.ok(accepted.some(i=>i.componentId==='ultrasonic'&&i.value===value));
  assert.equal(builds,1);assert.equal(await page.evaluate(()=>window.studio.project.extensions['bytelab:range-scene'].objects[0].y),originalPosition.y);
  await panel(page,'Properties',false);await click('Fit');await page.screenshot({path:`docs/evidence/object-testing-${name.toLowerCase()}.png`,fullPage:true});
  await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.equal(await page.evaluate(()=>window.studio.environment.objects[0].y),originalPosition.y);
  await click('Run');await reading(50);await click('Stop');await page.waitForFunction(()=>window.studio.workers===0);
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),landingLaunch:true,sceneSaveReload:true,mouseDrag:true,keyboardMovement:true,zoomIndependent:true,serialAndLcdFromFirmware:true,nearestTarget:true,outOfConeNoEcho:true,pauseResume:true,resetRestoresScene:true,circuitUnchanged:true,oneBuild:true,acceptedDistanceInputs:true,errors,passed:true});console.log(name+' object testing passed');
  await page.evaluate(async()=>{const token=sessionStorage.getItem('circuit-studio.session');if(token)await fetch('/api/session',{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token}});});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/object-testing-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
