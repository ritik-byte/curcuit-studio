import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  const hero=page.locator('.bl-platform-hero');await page.waitForFunction(()=>document.querySelector('.bl-platform-hero')?.dataset.storyRunning==='true');
  const initial=await hero.getAttribute('data-story-stage');await page.waitForFunction(initial=>document.querySelector('.bl-platform-hero').dataset.storyStage!==initial,initial,{timeout:7000});
  await page.getByRole('button',{name:'Pause landing animation',exact:true}).click();const paused=await hero.getAttribute('data-story-stage');await page.waitForTimeout(3100);assert.equal(await hero.getAttribute('data-story-stage'),paused);assert.equal(await hero.getAttribute('data-story-running'),'false');
  await page.getByRole('button',{name:'Show measure step',exact:true}).click();assert.equal(await hero.getAttribute('data-story-stage'),'2');assert.match(await page.locator('.bl-preview-result').innerText(),/ILLUSTRATIVE EXAMPLE.*60.0.*cm/s);
  await page.screenshot({path:'docs/evidence/landing-animation-'+name.toLowerCase()+'.png'});
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.bl-process-pause').disabled);assert.ok(await page.getByRole('button',{name:'Play landing animation',exact:true}).isDisabled());assert.equal(await page.locator('.bl-platform-copy').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.getByRole('button',{name:'Show code step',exact:true}).click();assert.equal(await hero.getAttribute('data-story-stage'),'1');assert.equal(await hero.getAttribute('data-story-running'),'false');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.getByRole('button',{name:'Play landing animation',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.bl-platform-hero').dataset.storyRunning==='true');
  await page.setViewportSize({width:1440,height:600});await page.locator('.bl-compact-footer').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('.bl-platform-hero').dataset.storyRunning==='false');await page.locator('.bl-home').evaluate(el=>el.scrollTop=0);await page.waitForFunction(()=>document.querySelector('.bl-platform-hero').dataset.storyRunning==='true');
  await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Show design step',exact:true}).click();assert.equal(await hero.getAttribute('data-story-stage'),'0');assert.ok(await page.locator('.bl-hero-process').isVisible());assert.ok(await page.locator('.bl-home').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.getByRole('button',{name:'Start designing',exact:true}).click();await hero.waitFor({state:'detached'});assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);
  assert.deepEqual(errors,[]);results.push({browser:name,automaticStory:true,pause:true,manualSteps:true,reducedMotion:true,offscreenSuspension:true,mobile:true,illustrationLabeled:true,workspaceLaunch:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/home-animation-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
