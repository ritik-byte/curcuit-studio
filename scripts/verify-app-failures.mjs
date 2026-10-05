import {panel,prepareWorkbench,openExample} from './workbench-test-helpers.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const fixture=JSON.parse(await readFile('tests/fixtures/uno-led-button.project.json','utf8'));
const results=[];
for(const [name,executablePath] of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:1100}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
  await prepareWorkbench(page);
  async function edit(source){await panel(page,'Properties',false);await panel(page,'Output',false);await panel(page,'Code',true);await page.locator('.monaco-editor .view-lines').click();await page.keyboard.press('Control+A');await page.keyboard.insertText(source);await panel(page,'Code',false);await panel(page,'Properties',true);}
  async function build(){await page.getByRole('button',{name:'Build sketch',exact:true}).click();await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});}
  await edit('void setup( BROKEN\n');await build();assert.equal(await page.evaluate(()=>window.studio.buildState),'failed');assert.ok(await page.getByRole('button',{name:'Run',exact:true}).isDisabled());assert.match(await page.locator('.diagnostics').innerText(),/error:/);
  await edit('void setup(){pinMode(13,OUTPUT);}\nvoid loop(){digitalWrite(13,digitalRead(2));}\n');await build();assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded');
  await page.getByRole('button',{name:'Run',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Failed');assert.match(await page.getByRole('status').innerText(),/no defined level/);
  await edit('void setup(){pinMode(13,OUTPUT);pinMode(2,OUTPUT);digitalWrite(2,HIGH);}\nvoid loop(){}\n');await build();
  await page.getByRole('button',{name:'Run',exact:true}).click();await page.waitForFunction(()=>window.studio.state==='Running'&&BigInt(window.studio.cycle)>10000n);
  await page.getByRole('button',{name:'Hold button',exact:true}).dispatchEvent('pointerdown');await page.waitForFunction(()=>window.studio.state==='Failed');assert.match(await page.getByRole('status').innerText(),/drivers conflict/);assert.equal(await page.evaluate(()=>window.studio.workers),0);
  // A newer project cannot replace current editor data silently.
  await page.locator('input[type=file]').setInputFiles({name:'future.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...fixture,schemaVersion:2}))});assert.match(await page.getByRole('status').innerText(),/UNSUPPORTED_VERSION/);
  await page.getByRole('button',{name:'Save project',exact:true}).click();
  await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError');};});
  await page.getByLabel('Project title').fill('Unsaved after quota');await page.getByRole('button',{name:'Save project',exact:true}).click();assert.match(await page.getByRole('status').innerText(),/not saved/);
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export project',exact:true}).click();const download=await downloadPromise;
  const exported=JSON.parse(await readFile(await download.path(),'utf8'));assert.equal(exported.title,'Unsaved after quota');assert.match(exported.firmware.files[0].content,/digitalWrite\(2,HIGH\)/);
  // API denial from another web origin never returns source or compiler artifacts.
  const cors=await page.evaluate(async()=>{const r=await fetch('/api/builds',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"source":"hello"}'});return {status:r.status,body:await r.text()};});assert.equal(cors.status,403);assert.match(cors.body,/ORIGIN_REJECTED/);
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),compilerError:true,floatingInput:true,driverContention:true,futureVersion:true,quotaPreservesExport:true,missingClientHeaderDenied:true});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/app-failures.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
