import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {analogExamples} from '../packages/project-schema/src/analog-examples.ts';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787');await page.waitForFunction(()=>window.studio?.ready);
  const home=page.locator('.bl-home'),section=page.getByRole('tabpanel',{name:'Analog analysis',exact:true});
  await page.getByRole('tab',{name:'Analog analysis',exact:true}).click();
  assert.equal(await section.locator('[data-home-example]').count(),3);
  for(const text of ['DC operating point','Transient waveform','AC magnitude / phase','Noise spectra'])assert.ok((await section.innerText()).includes(text));
  await page.screenshot({path:'docs/evidence/home-analog-'+name.toLowerCase()+'.png'});
  for(const example of analogExamples){
   await page.getByLabel('Search example circuits',{exact:true}).fill(example.name.replace('SPICE: ',''));
   await section.locator('[data-home-example="'+example.id+'"]').getByRole('button').click();await home.waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>window.studio.project.title),example.name);
   await page.getByRole('button',{name:'Run',exact:true}).click();await page.getByRole('dialog',{name:'Analog analysis'}).waitFor();await page.getByRole('button',{name:'Close analog analysis',exact:true}).click();
   await page.getByRole('button',{name:'ByteLab home',exact:true}).click();await home.waitFor();
  }
  await section.getByRole('button',{name:'Build your own analog circuit →',exact:true}).click();await home.waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);
  assert.equal(await page.getByLabel('Component category',{exact:true}).inputValue(),'Analog analysis');
  for(const [type,label]of [['voltage-source','Voltage / signal source'],['resistor','Resistor'],['capacitor','Capacitor'],['analog-ground','Analog ground']]){
   await page.getByLabel('Search components',{exact:true}).fill(label);await page.locator('[data-part="'+type+'"]').getByRole('button',{name:'Add '+label,exact:true}).click();
  }
  await page.getByLabel('Search components',{exact:true}).fill('');
  await page.getByRole('button',{name:'Properties',exact:true}).click();
  const selected=page.getByLabel('Selected component',{exact:true});
  await selected.selectOption('voltage-source');await page.getByLabel('DC voltage / signal offset (V)',{exact:true}).fill('1');await page.getByLabel('DC voltage / signal offset (V)',{exact:true}).press('Tab');
  await selected.selectOption('resistor');await page.getByLabel('Resistance ohms',{exact:true}).fill('1000');await page.getByLabel('Resistance ohms',{exact:true}).press('Tab');
  for(const [from,to]of [['voltage-source:+','resistor:1'],['resistor:2','capacitor:1'],['capacitor:2','voltage-source:-'],['analog-ground:GND','voltage-source:-']]){
   await page.getByLabel('Wire from',{exact:true}).selectOption(from);await page.getByLabel('Wire to',{exact:true}).selectOption(to);await page.getByRole('button',{name:'Connect',exact:true}).click();
  }
  assert.equal(await page.evaluate(()=>window.studio.project.wires.length),4);
  await page.locator('details.menu').filter({hasText:/^Circuit/}).locator('summary').click();await page.getByRole('button',{name:'Analog analysis',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Analog analysis'});await dialog.getByRole('button',{name:'Solve circuit',exact:true}).click();await dialog.getByRole('button',{name:'Export analysis',exact:true}).waitFor();
  const event=page.waitForEvent('download');await dialog.getByRole('button',{name:'Export analysis',exact:true}).click();const downloaded=await event,data=JSON.parse(await readFile(await downloaded.path(),'utf8'));
  const k=data.result.variables.findIndex(v=>v.name==='v(2)');assert.ok(k>=0);assert.ok(Math.abs(data.result.values.at(-1)[k]-1)<.001);
  const nearTau=data.result.values.reduce((best,row)=>Math.abs(row[0]-.001)<Math.abs(best[0]-.001)?row:best);assert.ok(Math.abs(nearTau[k]-.63212)<.01);
  await dialog.getByRole('button',{name:'Close analog analysis',exact:true}).click();await page.getByRole('button',{name:'ByteLab home',exact:true}).click();
  for(const width of [320,390,768]){await page.setViewportSize({width,height:844});assert.ok(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Home overflow at '+width);}
  await page.setViewportSize({width:390,height:844});await section.scrollIntoViewIfNeeded();await page.screenshot({path:'docs/evidence/home-analog-mobile-'+name.toLowerCase()+'.png'});
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),sevenHomeExamples:true,customBlankEntry:true,filteredComponents:true,customCircuitBuiltAndSolved:true,analyticalRcReading:true,mobile:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/home-analog-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
