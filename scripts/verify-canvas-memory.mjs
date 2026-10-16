import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {panel} from './workbench-test-helpers.mjs';
const baseline=process.argv.includes('--baseline'),results=[];
await mkdir('docs/evidence',{recursive:true});
for(const [name,executablePath]of (baseline?[['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe']]:[['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']])){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('crash',()=>errors.push('PAGE_CRASH'));
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  await page.getByRole('button',{name:'Open Ultrasonic object testing',exact:true}).click();
  await panel(page,'Components',false);await panel(page,'Properties',false);await panel(page,'Serial',false);
  await page.getByRole('button',{name:'Fit',exact:true}).click();
  const cdp=await page.context().newCDPSession(page);
  const sample=async label=>{await cdp.send('HeapProfiler.collectGarbage');const heap=await cdp.send('Runtime.getHeapUsage'),rendering=await page.evaluate(()=>window.studio.rendering);return {label,heapBytes:heap.usedSize,graphicsContexts:rendering.graphicsContexts};};
  const redraw=async frames=>page.evaluate(async frames=>{
   const canvas=document.querySelector('.workspace canvas'),rect=canvas.getBoundingClientRect();
   for(let i=0;i<frames;i++){
    canvas.dispatchEvent(new PointerEvent('pointermove',{clientX:rect.left+100+i%200,clientY:rect.top+80,bubbles:true}));
    await new Promise(requestAnimationFrame);
   }
  },frames);
  await redraw(30);const samples=[await sample('warm')];
  await redraw(120);samples.push(await sample('120 redraws'));console.log(name,JSON.stringify(samples));
  await redraw(120);samples.push(await sample('240 redraws'));console.log(name,JSON.stringify(samples.at(-1)));
  if(!baseline){
   const warm=samples[0],last=samples.at(-1);assert.ok(warm.graphicsContexts>0);
   assert.ok(last.graphicsContexts<=warm.graphicsContexts+20,`Graphics contexts grew: ${JSON.stringify(samples)}`);
   assert.ok(last.heapBytes-warm.heapBytes<32*1024*1024,`Retained heap grew: ${JSON.stringify(samples)}`);
   await page.getByRole('button',{name:'Build sketch',exact:true}).click();await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');
   await page.getByRole('button',{name:'Run',exact:true}).click();await page.waitForFunction(()=>String(window.studio.actuators.display?.lcdText).includes('50 cm'),{},{timeout:60000});
   await redraw(120);samples.push(await sample('running LCD after redraws'));
   assert.ok(samples.at(-1).graphicsContexts<samples[0].graphicsContexts+100);
   await page.getByRole('button',{name:'Stop',exact:true}).click();await page.waitForFunction(()=>window.studio.workers===0);
  }
  assert.deepEqual(errors,[]);results.push({browser:name,baseline,samples,errors,passed:!baseline});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/canvas-memory'+(baseline?'-before':'')+'.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
