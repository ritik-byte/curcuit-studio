import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {analogExample,analogExamples} from '../packages/project-schema/src/analog-examples.ts';
const evidence=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  const dialog=page.getByRole('dialog',{name:'Analog analysis'});
  async function solve(){await dialog.getByRole('button',{name:'Solve circuit',exact:true}).click();await dialog.getByRole('button',{name:'Export analysis',exact:true}).waitFor({timeout:15000});const event=page.waitForEvent('download');await dialog.getByRole('button',{name:'Export analysis',exact:true}).click();const file=await event;return JSON.parse(await readFile(await file.path(),'utf8'));}
  const runs=[];
  for(const example of analogExamples){
   const p=analogExample(example.id);await page.locator('input[type=file]').setInputFiles({name:example.id+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});await page.waitForFunction(id=>window.studio.project.id===id,p.id);
   await page.getByRole('button',{name:'Run',exact:true}).click();await dialog.waitFor();
   await dialog.getByLabel('Analysis mode',{exact:true}).selectOption('tran');const data=await solve();
   assert.equal(data.result.engine,'ngspice');assert.equal(data.result.engineVersion,'ngspice-42');assert.ok(data.result.values.length>10);assert.ok(data.result.values.at(-1)[0]>=.019999);
   assert.ok(data.result.values.flat().every(Number.isFinite));assert.equal(await dialog.locator('canvas').count(),1);
   await dialog.getByLabel('Analysis sample cursor',{exact:true}).fill(String(data.result.values.length-1));
   if(example.id==='rc'){
    const k=data.result.variables.findIndex(v=>v.name==='v(2)');assert.ok(Math.abs(data.result.values.at(-1)[k]-1)<.001);
    await dialog.getByLabel('Analysis mode',{exact:true}).selectOption('ac');assert.equal(await dialog.getByRole('button',{name:'Export analysis',exact:true}).count(),0);
    const ac=await solve();assert.ok(ac.result.imaginary.length>10);await dialog.getByLabel('AC display',{exact:true}).selectOption('phase');
    await dialog.getByLabel('Analysis mode',{exact:true}).selectOption('noise');await dialog.getByLabel('Noise output node',{exact:true}).selectOption('2');await dialog.getByLabel('Noise input reference source',{exact:true}).selectOption('source');
    const noise=await solve();assert.ok(noise.result.variables.some(v=>v.name.includes('onoise')));
    assert.equal(await dialog.getByLabel('Noise output node',{exact:true}).inputValue(),'2');assert.equal(await dialog.getByLabel('Noise input reference source',{exact:true}).inputValue(),'source');
    assert.equal(await dialog.getByLabel('Waveform variable',{exact:true}).inputValue(),String(noise.result.variables.findIndex(v=>v.name==='onoise_spectrum')));
   }
   if(example.id==='noise'){const first=data.result.values;const second=await solve();assert.deepEqual(first,second.result.values);}
   if(example.id==='battery'){const k=data.result.variables.findIndex(v=>v.name==='v(soc0)');assert.ok(data.result.values.at(-1)[k]<1);}
   runs.push({example:example.id,samples:data.result.values.length});
   await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);await page.setViewportSize({width:1440,height:1000});
   if(example.id==='rc')await page.screenshot({path:'docs/evidence/analog-'+name.toLowerCase()+'.png'});
   await dialog.getByRole('button',{name:'Close analog analysis',exact:true}).click();
  }
  assert.deepEqual(errors,[]);evidence.push({browser:name,version:browser.version(),runs,ac:true,noiseSpectrum:true,noiseReplay:true,exports:true,mobile:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/analog-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),evidence},null,2));console.log(JSON.stringify(evidence,null,2));
