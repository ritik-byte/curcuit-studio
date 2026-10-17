import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const fixture=JSON.parse(await readFile('tests/fixtures/uno-led-button.project.json','utf8'));
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  await page.evaluate(f=>localStorage.setItem('circuit-studio.projects.v1',JSON.stringify(Array.from({length:20},(_,i)=>({...f,id:'project-limit-'+i,title:'Saved circuit '+i})))),fixture);
  await page.reload();await page.waitForFunction(()=>window.studio?.ready);
  await page.getByRole('button',{name:'Start designing',exact:true}).click();await page.getByRole('button',{name:'ByteLab home',exact:true}).click();
  await page.getByRole('button',{name:'Start designing',exact:true}).click();await page.locator('.bl-alert').waitFor();assert.match(await page.locator('.bl-alert').innerText(),/20 saved projects/);
  await page.getByRole('button',{name:'Manage saved projects',exact:true}).click();assert.equal(await page.locator('[data-saved-project]').count(),20);
  const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'Export saved project: Saved circuit 0',exact:true}).click();const d=await downloading;const exported=JSON.parse(await readFile(await d.path(),'utf8'));assert.equal(exported.id,'project-limit-0');
  await page.getByRole('button',{name:'Delete saved project: Saved circuit 0',exact:true}).click();await page.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(await page.locator('[data-saved-project]').count(),20);
  await page.getByRole('button',{name:'Delete saved project: Saved circuit 0',exact:true}).click();await page.getByRole('button',{name:'Confirm delete saved project: Saved circuit 0',exact:true}).click();assert.equal(await page.locator('[data-saved-project]').count(),19);
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'Start designing',exact:true}).click();await page.locator('.bl-home').waitFor({state:'detached'});assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('circuit-studio.projects.v1')).length),20);
  await page.getByRole('button',{name:'ByteLab home',exact:true}).click();await page.reload();await page.waitForFunction(()=>window.studio?.ready);
  const current=await page.evaluate(()=>window.studio.project);await page.getByRole('button',{name:'My projects',exact:true}).click();await page.getByRole('button',{name:'Delete saved project: '+current.title,exact:true}).click();await page.getByRole('button',{name:'Confirm delete saved project: '+current.title,exact:true}).click();
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'Start designing',exact:true}).click();await page.locator('.bl-home').waitFor({state:'detached'});assert.ok(await page.evaluate(id=>!JSON.parse(localStorage.getItem('circuit-studio.projects.v1')).some(p=>p.id===id),current.id));
  assert.deepEqual(errors,[]);results.push({browser:name,limitRecovery:true,exportBackup:true,deleteConfirmation:true,cancelPreserves:true,currentCopyStaysDeleted:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/project-management-e2e.json',JSON.stringify(results,null,2));console.log(results);

