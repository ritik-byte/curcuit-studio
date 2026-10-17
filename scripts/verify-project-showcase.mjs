import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  const showcase=page.getByRole('region',{name:'Featured interactive projects'});await showcase.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>Number(document.querySelector('[data-demo=rpm]')?.textContent.replace(/[^0-9]/g,''))>100);
  await page.getByRole('button',{name:'Motor demo power',exact:true}).click();
  await page.waitForFunction(()=>Number(document.querySelector('[data-demo=current]')?.textContent.replace(/[^0-9]/g,''))===0);
  await page.getByRole('button',{name:'Blinking LEDs',exact:true}).click();await page.locator('.bl-showcase-leds').waitFor();
  await page.getByRole('button',{name:'RC analyzer',exact:true}).click();await page.locator('.bl-charge-curve').waitFor();
  await page.getByRole('button',{name:'Object testing',exact:true}).click();assert.match(await page.locator('.bl-showcase-detail').innerText(),/Drag target objects/);
  await page.getByRole('button',{name:'Browse all examples',exact:false}).click();
  assert.equal(await page.locator('[data-library-example]').count(),23);
  await page.getByRole('searchbox',{name:'Search all projects'}).fill('DHT22');assert.equal(await page.locator('[data-library-example]').count(),2);
  await page.getByRole('searchbox',{name:'Search all projects'}).fill('impossiblequery');assert.equal(await page.locator('[data-library-example]').count(),0);
  await page.getByRole('searchbox',{name:'Search all projects'}).blur();await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'detached'});
  await page.setViewportSize({width:390,height:844});await showcase.scrollIntoViewIfNeeded();await page.locator('.bl-showcase-mobile-toggle').click();assert.ok(await page.locator('.bl-home').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.getByRole('button',{name:'DC motor',exact:true}).click();await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.bl-demo')?.dataset.running==='false');
  await page.screenshot({path:'docs/evidence/project-showcase-mobile-'+name.toLowerCase()+'.png'});
  await page.setViewportSize({width:1440,height:1000});await showcase.scrollIntoViewIfNeeded();await page.screenshot({path:'docs/evidence/project-showcase-'+name.toLowerCase()+'.png'});
  await page.getByRole('button',{name:'Open featured project: DC motor',exact:true}).click();await showcase.waitFor({state:'detached'});assert.ok(await page.evaluate(()=>window.studio.project.components.length>=3));
  assert.deepEqual(errors,[]);results.push({browser:name,liveMotor:true,switch:true,projectSelection:true,all23Examples:true,search:true,reducedMotion:true,mobile:true,launch:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/project-showcase-e2e.json',JSON.stringify(results,null,2));console.log(results);



