import {chromium} from 'playwright-core';
import {launchHomeExample} from './home-test-helpers.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {interactiveSensorLabs} from '../packages/project-schema/src/interactive-sensor-examples.ts';
import {sceneSensorCenter,sceneSensorInputs} from '../packages/project-schema/src/sensor-scene.ts';
import {temperatureVoltage} from '../packages/project-schema/src/electrical-models.ts';
import {panel} from './workbench-test-helpers.mjs';
await mkdir('docs/evidence',{recursive:true});const results=[];
const adc=(mv)=>Math.min(1023,Math.floor(mv*1024/5000));
function expectation(kind,p,scene){
 const sensors=p.components.filter(c=>['photoresistor','lm35','tmp36','ntc','dht22','mq2'].includes(c.type));
 if(kind==='light'){const lux=sceneSensorInputs(sensors[0],scene).lux,n=adc(lux===0?0:Math.round(5000/(1+(10/lux)**.7)));return {serial:'Light ADC: '+n,lcd:String(n)};}
 if(kind==='gas'){const value=sceneSensorInputs(sensors[0],scene).value,n=adc(Math.round(5000*value/1023)),alarm=value>=512?'ON':'OFF';return {serial:`Level: ${n}, Alarm: ${alarm}`,lcd:'Alarm: '+alarm};}
 if(kind==='climate'){const v=sceneSensorInputs(sensors[0],scene);return {serial:`Temperature: ${v.temperatureC.toFixed(1)} C, Humidity: ${v.humidityPercent.toFixed(1)} %`,lcd:'RH: '+v.humidityPercent.toFixed(1),temperature:v.temperatureC};}
 if(kind==='temperature'){const values=sensors.map(s=>adc(temperatureVoltage(s.type,sceneSensorInputs(s,scene).temperatureC,s.type==='lm35'?5000:3300)));return {serial:'ADC '+values.join(','),lcd:'LM35:'};}
 return {serial:'Clear',lcd:'Clear'};
}
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1100}}),errors=[],labs=[];let builds=0;
  page.on('pageerror',e=>errors.push(String(e)));page.on('crash',()=>errors.push('PAGE_CRASH'));page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/builds'))builds++;});
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const cdp=await page.context().newCDPSession(page);
  const read=async expected=>page.waitForFunction(e=>{
   const serial=document.querySelector('.serial')?.textContent??'',lcd=String(window.studio.actuators.display?.lcdText??'');
   return serial.includes(e.serial)&&lcd.includes(e.lcd)&&(e.temperature===undefined||lcd.includes('T: '+e.temperature.toFixed(1)));
  },expected,{timeout:60000});
  const currentExpected=async kind=>{const data=await page.evaluate(()=>({p:window.studio.project,scene:window.studio.environment}));return expectation(kind,data.p,data.scene);};
  const drag=async(id,x,y)=>{
   const geometry=await page.evaluate(id=>{const o=window.studio.environment.objects.find(o=>o.id===id),s=window.studio.project.components.find(c=>['photoresistor','pir','lm35','dht22','mq2'].includes(c.type)),a=window.studio.screenPoint(s.id,0,0),b=window.studio.screenPoint(s.id,1,0);return {start:window.studio.targetScreen(id),object:o,scale:Math.hypot(b.x-a.x,b.y-a.y)};},id);
   await page.mouse.move(geometry.start.x,geometry.start.y);await page.mouse.down();await page.mouse.move(geometry.start.x+(x-geometry.object.x)*geometry.scale,geometry.start.y+(y-geometry.object.y)*geometry.scale,{steps:12});await page.mouse.up();
  };
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  for(const lab of interactiveSensorLabs){
   await launchHomeExample(page,lab.name);await panel(page,'Components',false);await panel(page,'Code',false);await panel(page,'Properties',false);await panel(page,'Serial',true);await click('Fit');await page.locator('.tool-group button').filter({hasText:'Select'}).click();
   const initial=await page.evaluate(()=>window.studio.project),initialScene=await page.evaluate(()=>window.studio.environment),sensor=initial.components.find(c=>['photoresistor','pir','lm35','dht22','mq2'].includes(c.type)),center=sceneSensorCenter(sensor),initialExpected=expectation(lab.kind,initial,initialScene);
   await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');await click('Run');await read(initialExpected);
   await drag('source-1',center.x-20,center.y-(lab.kind==='motion'?120:50));
   if(lab.kind==='motion'){
    await read({serial:'Motion',lcd:'Motion'});await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const cycle=await page.evaluate(()=>window.studio.cycle);await drag('source-1',center.x-15,center.y-120);assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);await click('Resume');
    await page.waitForFunction(()=>window.studio.actuators.pir?.active===false,{},{timeout:60000});await read({serial:'Clear',lcd:'Clear'});
   }else{
    const changed=await currentExpected(lab.kind);assert.notEqual(changed.serial,initialExpected.serial);await read(changed);
    if(lab.kind==='climate'){await drag('source-2',center.x-20,center.y-50);await read(await currentExpected(lab.kind));}
    if(lab.kind==='light'){await drag('blocker-1',center.x-10,center.y-20);await read(await currentExpected(lab.kind));}
    await panel(page,'Properties',true);await page.getByLabel('Target object',{exact:true}).selectOption('source-1');await page.getByLabel('Scene source on',{exact:true}).uncheck();await read(await currentExpected(lab.kind));await panel(page,'Properties',false);
   }
   const inputs=await page.evaluate(()=>window.studio.inputs);assert.ok(inputs.length>0);assert.deepEqual(await page.evaluate(()=>window.studio.project.components),initial.components);
   await page.screenshot({path:`docs/evidence/scene-${lab.kind}-${name.toLowerCase()}.png`,fullPage:true});
   await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.deepEqual(await page.evaluate(()=>window.studio.environment),initialScene);await click('Run');await read(initialExpected);await click('Stop');await page.waitForFunction(()=>window.studio.workers===0);
   await cdp.send('HeapProfiler.collectGarbage');const memory=await cdp.send('Runtime.getHeapUsage'),rendering=await page.evaluate(()=>window.studio.rendering);assert.ok(rendering.graphicsContexts<1000,JSON.stringify(rendering));assert.ok(memory.usedSize<160*1024*1024,String(memory.usedSize));
   labs.push({kind:lab.kind,realBuild:true,mouseInteraction:true,serialAndLcd:true,powerOrMotionHold:true,reset:true,inputsRecorded:true,circuitUnchanged:true,heapBytes:memory.usedSize,graphicsContexts:rendering.graphicsContexts,passed:true});console.log(name+' '+lab.kind+' passed');await click('ByteLab home');
  }
  assert.equal(builds,5);assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),labs,builds,errors,passed:true});
  await page.evaluate(async()=>{const token=sessionStorage.getItem('circuit-studio.session');if(token)await fetch('/api/session',{method:'DELETE',headers:{'X-Circuit-Client':'1','X-Circuit-Session':token}});});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/interactive-sensors-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
