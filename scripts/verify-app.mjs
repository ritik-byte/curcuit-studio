import {panel,prepareWorkbench,openExample} from './workbench-test-helpers.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
const results=[];
for(const [name,executablePath] of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1100}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#studio');
  await page.waitForFunction(()=>window.studio?.ready,{},{timeout:30000});
  await prepareWorkbench(page);
  while(await page.evaluate(()=>window.studio.rendering.primitives)<100)await page.getByRole('button',{name:'Connect',exact:true}).click();
  await page.getByRole('button',{name:'Build sketch',exact:true}).click();
  await page.waitForFunction(()=>window.studio?.buildState==='succeeded',{},{timeout:70000});
  await page.getByRole('button',{name:'Run',exact:true}).click();
  await page.waitForFunction(()=>window.studio?.state==='Running');
  await page.waitForFunction(()=>BigInt(window.studio?.cycle??0)>10000n);
  await page.getByRole('button',{name:'Hold button',exact:true}).dispatchEvent('pointerdown');
  await page.waitForFunction(()=>window.studio?.led===true);
  await page.getByRole('button',{name:'Hold button',exact:true}).dispatchEvent('pointerup');
  await page.waitForFunction(()=>window.studio?.led===false);
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.waitForFunction(()=>window.studio?.state==='Paused');
  const cycle=await page.evaluate(()=>window.studio.cycle);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.studio.cycle),cycle);
  await page.getByRole('button',{name:'Reset',exact:true}).click();await page.waitForFunction(()=>window.studio?.state==='Ready');
  assert.equal(await page.evaluate(()=>window.studio.cycle),'0');
  await page.getByRole('button',{name:'Run',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Running'&&BigInt(window.studio.cycle)>10000n);
  await page.getByRole('button',{name:'Stop',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Stopped'&&window.studio.workers===0);
  await page.getByRole('button',{name:'Reset',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Ready');assert.equal(await page.evaluate(()=>window.studio.cycle),'0');
  // Control acceptance: each cycle recreates a run after Stop and resets its
  // existing engine once. Count live simulation Workers independently of Monaco.
  for(let i=0;i<100;i++) {
   await page.getByRole('button',{name:'Run',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Running');
   await page.getByRole('button',{name:'Reset',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Ready');
   assert.equal(await page.evaluate(()=>window.studio.cycle),'0');
   await page.getByRole('button',{name:'Stop',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Stopped'&&window.studio.workers===0);
  }
  const metrics=await page.evaluate(()=>({latency:window.studio.latency,rendering:window.studio.rendering}));
  const sorted=metrics.latency.slice().sort((a,b)=>a-b), p95=sorted[Math.ceil(sorted.length*.95)-1];assert.ok(sorted.length>=100);assert.ok(p95<=100,`Control p95 ${p95}ms`);
  const frames=metrics.rendering.frameMs.slice().sort((a,b)=>a-b),fps=1000/frames[Math.floor(frames.length/2)];assert.ok(fps>=30,`Median rendering ${fps}fps`);
  // Incomplete graphs are saveable, but Run gives an actionable topology error.
  await page.getByRole('button',{name:'Clear wires',exact:true}).click();
  await page.getByRole('button',{name:'Run',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Failed');
  assert.match(await page.getByRole('status').innerText(),/button pin to D2/);
  await page.getByRole('button',{name:'Save project',exact:true}).click();
  await page.reload();await page.waitForFunction(()=>window.studio?.ready);
  assert.equal(await page.getByLabel('Project title').inputValue(),'Button light');
  assert.equal(await page.getByRole('button',{name:/^Remove wire /}).count(),0);
  // Restore the example for the review screenshot. The incomplete saved copy stays.
  await openExample(page,"New button project");
  await mkdir('docs/evidence',{recursive:true});await page.screenshot({path:`docs/evidence/app-${name.toLowerCase()}.png`,fullPage:true});
  assert.deepEqual(errors,[]);
  results.push({browser:name,version:browser.version(),passed:true,controlSamples:sorted.length,controlP95ms:p95,resetStopCycles:100,liveSimulationWorkersAfterStop:0,medianFps:fps,scenePrimitives:metrics.rendering.primitives});
 } finally {await browser.close();}
}
await writeFile('docs/evidence/app-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
console.log(results);
