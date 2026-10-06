import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  await page.getByRole('button',{name:'Who it’s for',exact:true}).click();
  const tabs=page.getByRole('tablist',{name:'Choose how you use ByteLab'});
  await tabs.getByRole('tab',{name:'Students',exact:true}).focus();await page.keyboard.press('ArrowRight');
  assert.equal(await tabs.getByRole('tab',{name:'Educators',exact:true}).getAttribute('aria-selected'),'true');
  assert.ok(await page.getByRole('tabpanel',{name:'Educators',exact:true}).isVisible());
  await page.keyboard.press('End');assert.equal(await tabs.getByRole('tab',{name:'Engineers',exact:true}).getAttribute('aria-selected'),'true');
  await page.keyboard.press('Home');assert.equal(await tabs.getByRole('tab',{name:'Students',exact:true}).getAttribute('aria-selected'),'true');
  await page.locator('.bl-home').evaluate(el=>el.scrollTop=document.querySelector('#bl-audiences').offsetTop-25);
  await page.screenshot({path:'docs/evidence/bytelab-audiences-'+name.toLowerCase()+'.png'});
  for(const [audience,action,component,codeFree]of [
   ['Students','Start learning','led',true],['Educators','Open a teaching lab','uno',false],
   ['Makers','Explore a motor circuit','dc-motor',true],['Engineers','Explore the sensor lab','lm35',false],
  ]){
   await tabs.getByRole('tab',{name:audience,exact:true}).click();
   await page.getByRole('tabpanel',{name:audience,exact:true}).getByRole('button',{name:action,exact:true}).click();
   assert.ok(await page.evaluate(t=>window.studio.project.components.some(c=>c.type===t),component));
   assert.ok(await page.evaluate(()=>window.studio.project.wires.length>0));
   assert.equal(await page.getByRole('button',{name:'Build sketch',exact:true}).isDisabled(),codeFree);
   await page.getByRole('button',{name:'ByteLab home',exact:true}).click();
  }
  for(const width of [320,390,768,900]){await page.setViewportSize({width,height:844});assert.ok(await page.locator('.bl-home').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow at '+width);}
  await page.setViewportSize({width:390,height:844});await page.locator('.bl-home').evaluate(el=>el.scrollTop=document.querySelector('#bl-audiences').offsetTop);await page.screenshot({path:'docs/evidence/bytelab-audiences-mobile-'+name.toLowerCase()+'.png'});
  const response=await page.request.get('http://127.0.0.1:8787/healthz');assert.equal(response.status(),200);assert.deepEqual(await response.json(),{service:'bytelab',status:'ok'});assert.deepEqual(errors,[]);
  results.push({browser:name,audiences:4,exampleLaunches:4,keyboardTabs:true,responsiveWidths:[320,390,768,900,1440],localHealth:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/bytelab-audiences-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
