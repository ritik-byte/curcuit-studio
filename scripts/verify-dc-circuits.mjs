import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';import {dcMotorExample} from '../packages/project-schema/src/dc-examples.ts';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];let builds=0;page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/api/builds'))builds++;});
 await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
 const click=n=>page.getByRole('button',{name:n,exact:true}).click();
 const full=async()=>{await page.locator('.menu>summary').filter({hasText:/^View$/}).click();await click('Full canvas');};
 const example=async n=>{await click('Examples');await click(n);};
 assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);assert.ok(await page.getByRole('button',{name:'Build sketch',exact:true}).isDisabled());
 await example('New Arduino Uno project');assert.equal(await page.evaluate(()=>window.studio.project.components[0].type),'uno');
 await example('New blank project');assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);assert.equal(await page.evaluate(()=>window.studio.getSource()),'');
 const add=async name=>{await click('+ Add Part');await page.locator('.quick-add-dropdown button').filter({hasText:name}).click();};
 for(const n of ['9V battery','DC motor','Slide Switch'])await add(n);
 await click('Properties');for(const [id,x,y]of [['battery9v',80,140],['switch',360,100],['dc-motor',600,140]]){await page.getByLabel('Selected component',{exact:true}).selectOption(id);await page.getByLabel('Component X',{exact:true}).fill(String(x));await page.getByLabel('Component X',{exact:true}).press('Tab');await page.getByLabel('Component Y',{exact:true}).fill(String(y));await page.getByLabel('Component Y',{exact:true}).press('Tab');}
 await full();await click('Fit');
 const pin=async(id,p)=>{const a=await page.evaluate(([id,p])=>window.studio.pinScreen(id,p),[id,p]);assert.ok(a);await page.mouse.click(a.x,a.y);};
 for(const [a,ap,b,bp]of [['battery9v','+','switch','1'],['switch','2','dc-motor','+'],['dc-motor','-','battery9v','-']]){await pin(a,ap);await pin(b,bp);}
 assert.equal(await page.evaluate(()=>window.studio.project.wires.length),3);await click('Save project');await page.reload();await page.waitForFunction(()=>window.studio?.ready);assert.equal(await page.evaluate(()=>window.studio.project.components.length),3);await full();await click('Fit');
 await click('Run');await page.waitForFunction(()=>window.studio.state==='Running');await page.waitForFunction(()=>window.studio.actuators['dc-motor']?.rpm===0);
 const sw=await page.evaluate(()=>window.studio.screenPoint('switch',55,44));await page.mouse.click(sw.x,sw.y);await page.waitForFunction(()=>window.studio.actuators['dc-motor']?.rpm>500);
 await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const paused=await page.evaluate(()=>window.studio.actuators['dc-motor'].rpm);await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>window.studio.actuators['dc-motor'].rpm),paused);await click('Resume');await page.waitForFunction(()=>window.studio.state==='Running');
 await page.mouse.click(sw.x,sw.y);await page.waitForFunction(()=>Math.abs(window.studio.actuators['dc-motor']?.currentMa)<0.00001);await page.waitForFunction(p=>Math.abs(window.studio.actuators['dc-motor']?.rpm)<p/2,paused);
 await click('Properties');await page.getByLabel('Selected component',{exact:true}).selectOption('dc-motor');await page.screenshot({path:'docs/evidence/dc-motor-'+name.toLowerCase()+'.png'});await full();await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');await click('Run');await page.waitForFunction(()=>window.studio.actuators['dc-motor']?.rpm===0);await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped');assert.equal(builds,0,'No compiler request should be made for this workflow.');
 const bad=dcMotorExample();bad.wires.push({id:'short',from:{componentId:'battery',pinId:'+'},to:{componentId:'battery',pinId:'-'}});await page.locator('input[type=file]').setInputFiles({name:'short.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});await page.waitForFunction(id=>window.studio.project.id===id,bad.id);await click('Run');await page.waitForFunction(()=>window.studio.state==='Failed');assert.match(await page.getByRole('status').innerText(),/battery terminals are directly shorted/);
 await example('New blank project');await add('9V battery');await add('Arduino Uno');assert.equal(await page.evaluate(()=>window.studio.project.components.length),2);assert.ok(await page.evaluate(()=>window.studio.project.components.some(c=>c.type==='battery9v')));assert.ok(await page.getByRole('button',{name:'Build sketch',exact:true}).isEnabled());
 await full();await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);assert.deepEqual(errors,[]);
 results.push({browser:name,version:browser.version(),trueBlank:true,separateUno:true,manualPartsAndCanvasWiring:true,saveReload:true,codeFreeRun:true,compilerRequests:builds,liveSwitch:true,pauseResume:true,coasting:true,reset:true,shortDiagnosis:true,addBoardPreservesParts:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/dc-circuits-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
