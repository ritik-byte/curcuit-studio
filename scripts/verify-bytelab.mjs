import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const results=[];
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#home');await page.waitForFunction(()=>window.studio?.ready);
  const home=page.locator('.bl-home'),tabs=page.getByRole('tablist',{name:'Circuit workflow'});
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const goHome=async()=>{await click('ByteLab home');await home.waitFor();};
  assert.equal(await page.getByRole('heading',{level:1}).count(),1);assert.equal(await page.locator('.studio-shell').evaluate(el=>el.inert),true);
  assert.match(await page.locator('.bl-platform-description').innerText(),/ByteLab.*circuit design.*Arduino programming.*analog analysis/);
  assert.equal(await page.locator('.bl-platform-capabilities article').count(),4);
  assert.match(await page.locator('.bl-platform-audience').innerText(),/Students.*Educators.*Makers and engineers/);
  assert.ok(await page.getByRole('button',{name:'Start designing',exact:true}).isVisible());
  const introBottom=await page.locator('.bl-platform-capabilities').evaluate(el=>el.getBoundingClientRect().bottom);assert.ok(introBottom<1000,'Platform introduction must fit the first desktop viewport');
  await click('Start designing');assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);assert.ok(await page.getByLabel('Search components',{exact:true}).isVisible());await goHome();
  await click('Open distance sensor example');assert.ok(await page.evaluate(()=>window.studio.project.components.some(c=>c.type==='ultrasonic')));await goHome();
  await click('Explore what you can build');await page.waitForFunction(()=>document.querySelector('.bl-home').scrollTop>0&&document.getElementById('bl-build').getBoundingClientRect().top<innerHeight*.7);await home.evaluate(el=>el.scrollTop=0);
  await tabs.getByRole('tab',{name:'Arduino',exact:true}).focus();await page.keyboard.press('ArrowRight');assert.equal(await tabs.getByRole('tab',{name:'Analog analysis',exact:true}).getAttribute('aria-selected'),'true');
  await page.keyboard.press('End');assert.equal(await tabs.getByRole('tab',{name:'Other boards',exact:true}).getAttribute('aria-selected'),'true');await page.keyboard.press('Home');
  for(const mode of ['Arduino','Analog analysis','DC circuits','Other boards']){
   await tabs.getByRole('tab',{name:mode,exact:true}).click();
   await click('How to build your own →');const dialog=page.getByRole('dialog',{name:'Build your own circuit'});await dialog.waitFor();
   for(let i=0;i<5;i++){assert.equal(await dialog.locator('.bl-step-number').innerText(),`STEP ${i+1} OF 5`);assert.ok((await dialog.locator('.bl-design-step-content').innerText()).length>90);if(i<4)await dialog.getByRole('button',{name:'Next step →',exact:true}).click();}
   await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   const dimensions=await home.evaluate(el=>({height:el.scrollHeight,viewport:el.clientHeight}));assert.ok(dimensions.height<=1700,mode+' needs too much desktop scrolling: '+JSON.stringify(dimensions));
  }
  await tabs.getByRole('tab',{name:'Arduino',exact:true}).click();assert.equal(await home.locator('[data-home-example]').count(),3);
  const first=await home.locator('[data-home-example]').first().getAttribute('data-home-example');await click('Next examples');assert.notEqual(await home.locator('[data-home-example]').first().getAttribute('data-home-example'),first);await click('Previous examples');
  await page.getByLabel('Search example circuits',{exact:true}).fill('not-a-real-example');assert.equal(await home.locator('[data-home-example]').count(),0);assert.ok(await page.getByText('No matching examples. Try another name or clear the search.').isVisible());await page.getByLabel('Search example circuits',{exact:true}).fill('');
  for(const board of ['uno','nano','mega']){
   await page.getByLabel('Arduino board',{exact:true}).selectOption(board);await click('Create Arduino circuit');assert.deepEqual(await page.evaluate(()=>window.studio.project.components.map(c=>c.type)),[board]);assert.equal(await page.getByLabel('Component category',{exact:true}).inputValue(),'All parts');assert.ok(await page.getByLabel('Search components',{exact:true}).isVisible());await goHome();
  }
  await tabs.getByRole('tab',{name:'Other boards',exact:true}).click();for(const board of ['esp32','pico','stm32-l031']){await page.getByLabel('Layout board',{exact:true}).selectOption(board);await click('Create board layout');assert.deepEqual(await page.evaluate(()=>window.studio.project.components.map(c=>c.type)),[board]);assert.ok(await page.getByRole('button',{name:'Build sketch',exact:true}).isDisabled());await goHome();}
  await tabs.getByRole('tab',{name:'DC circuits',exact:true}).click();await click('Create a blank DC circuit');assert.equal(await page.evaluate(()=>window.studio.project.components.length),0);await page.getByLabel('Project title',{exact:true}).fill('My compact home project');await click('Save project');const savedId=await page.evaluate(()=>window.studio.project.id);await goHome();
  await click('My projects');const saved=page.getByRole('dialog',{name:'Your local projects'});await saved.getByRole('button',{name:'Open saved project: My compact home project',exact:true}).click();assert.equal(await page.evaluate(()=>window.studio.project.id),savedId);await goHome();
  await tabs.getByRole('tab',{name:'Arduino',exact:true}).click();await home.evaluate(el=>el.scrollTop=0);await page.screenshot({path:'docs/evidence/bytelab-home-'+name.toLowerCase()+'.png'});
  for(const width of [320,390,768]){
   await page.setViewportSize({width,height:844});for(const mode of ['Arduino','Analog analysis','DC circuits','Other boards']){await tabs.getByRole('tab',{name:mode,exact:true}).click();const d=await home.evaluate(el=>({width:el.scrollWidth,client:el.clientWidth,height:el.scrollHeight}));assert.ok(d.width<=d.client+1,'Overflow at '+width);if(width<640)assert.ok(d.height<=1800,mode+' mobile page is too long: '+d.height);}
  }
  await page.setViewportSize({width:390,height:844});await tabs.getByRole('tab',{name:'Arduino',exact:true}).click();await home.evaluate(el=>el.scrollTop=0);assert.ok(await page.locator('.bl-platform-audience').evaluate(el=>el.getBoundingClientRect().bottom<844));await page.screenshot({path:'docs/evidence/bytelab-mobile-'+name.toLowerCase()+'.png'});
  await click('How to build your own →');await page.getByRole('dialog').getByRole('button',{name:'Step 4: Write the sketch',exact:true}).click();assert.ok(await page.getByText('digitalWrite(13, HIGH);',{exact:false}).isVisible());await page.screenshot({path:'docs/evidence/bytelab-guide-mobile-'+name.toLowerCase()+'.png'});await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),workflows:4,guidedSteps:20,keyboardTabs:true,pagination:true,search:true,customArduinoBoards:3,customLayoutBoards:3,blankDc:true,savedProjects:true,compactDesktop:true,responsiveWidths:[320,390,768,1440],errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/bytelab-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
