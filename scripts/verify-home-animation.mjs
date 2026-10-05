import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  const gap=await page.evaluate(()=>document.querySelector('.bl-hero-copy').getBoundingClientRect().top-document.querySelector('.bl-nav').getBoundingClientRect().bottom);assert.ok(gap<=40,gap+'px gap');
  const rpm=()=>page.locator('[data-demo=rpm]').innerText().then(parseFloat);
  await page.waitForFunction(()=>parseFloat(document.querySelector('[data-demo=rpm]').textContent)>1000);
  const a=await page.locator('.bl-demo-rotor').getAttribute('transform');await page.waitForTimeout(150);assert.notEqual(await page.locator('.bl-demo-rotor').getAttribute('transform'),a);
  assert.equal(await page.locator('.bl-demo').getAttribute('data-running'),'true');
  await page.getByRole('button',{name:'Pause circuit demo',exact:true}).click();const paused=await rpm(),angle=await page.locator('.bl-demo-rotor').getAttribute('transform');await page.waitForTimeout(200);assert.equal(await rpm(),paused);assert.equal(await page.locator('.bl-demo-rotor').getAttribute('transform'),angle);
  await page.getByRole('button',{name:'Play circuit demo',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.bl-demo').dataset.running==='true');
  await page.getByRole('button',{name:'Toggle circuit demo switch',exact:true}).click();assert.equal(await page.locator('[data-demo=current]').innerText(),'0 mA');const coasting=await rpm();await page.waitForTimeout(400);assert.ok(await rpm()<coasting);
  assert.equal(await page.locator('.bl-demo-current').evaluate(e=>getComputedStyle(e).opacity),'0');
  await page.getByRole('button',{name:'Motor demo power',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Toggle circuit demo switch',exact:true}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Motor demo power',exact:true}).focus();await page.keyboard.press('Space');assert.equal(await page.getByRole('button',{name:'Motor demo power',exact:true}).getAttribute('aria-pressed'),'false');await page.keyboard.press('Space');
  await page.screenshot({path:'docs/evidence/bytelab-animated-'+name.toLowerCase()+'.png'});
  await page.locator('.bl-home').evaluate(el=>el.scrollTop=document.querySelector('.bl-guide').offsetTop);await page.waitForFunction(()=>document.querySelector('.bl-demo').dataset.running==='false');
  await page.locator('.bl-home').evaluate(el=>el.scrollTop=0);await page.waitForFunction(()=>document.querySelector('.bl-demo').dataset.running==='true');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.bl-demo').dataset.running==='false');assert.equal(await page.locator('.bl-demo-current').evaluate(el=>getComputedStyle(el).animationName),'none');
  for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});assert.ok(await page.locator('.bl-home').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow at '+width);}
  await page.setViewportSize({width:390,height:844});await page.locator('.bl-hero-visual').scrollIntoViewIfNeeded();await page.screenshot({path:'docs/evidence/bytelab-demo-mobile-'+name.toLowerCase()+'.png'});
  await page.emulateMedia({reducedMotion:'no-preference'});await page.getByRole('button',{name:'Play circuit demo',exact:true}).click();
  await page.evaluate(()=>window.detachedDemoRotor=document.querySelector('.bl-demo-rotor'));await page.getByRole('button',{name:'Open motor example',exact:true}).click();
  const detached=await page.evaluate(()=>window.detachedDemoRotor.getAttribute('transform'));await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>window.detachedDemoRotor.getAttribute('transform')),detached,'Leaving home must cancel its frame callback');assert.equal(await page.evaluate(()=>window.studio.project.components.length),3);
  assert.deepEqual(errors,[]);results.push({browser:name,heroGap:gap,liveReadings:true,switchAndCoasting:true,pause:true,offscreenSuspension:true,reducedMotion:true,keyboard:true,cleanup:true,responsive:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/home-animation-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
