import{chromium}from'playwright-core';import assert from'node:assert/strict';import{writeFile,readFile}from'node:fs/promises';
const results=[];
for(const[name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready,{},{timeout:30000});
  const click=n=>page.getByRole('button',{name:n,exact:true}).click();
  const example=async n=>{await click('Examples');await click(n);};
  const build=async()=>{await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded',await page.getByRole('status').innerText());};
  const run=async()=>{await click('Run');await page.waitForFunction(()=>['Running','Failed'].includes(window.studio.state));assert.equal(await page.evaluate(()=>window.studio.state),'Running',await page.getByRole('status').innerText());};
  const stop=async()=>{await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped'&&window.studio.workers===0);};
  assert.equal(await page.locator('.menubar .menu').count(),6);
  await page.locator('.menu>summary').filter({hasText:/^View$/}).click();await click('Full canvas');
  await page.waitForFunction(()=>document.querySelector('.workspace').getBoundingClientRect().width>=1550);
  const full=await page.locator('.workspace').boundingBox();assert.ok(full.width>=1550&&full.height>=650,JSON.stringify(full));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight),1000);
  await page.locator('.menu>summary').filter({hasText:/^File$/}).click();const imageDownload=page.waitForEvent('download');await click('Export canvas PNG');const png=await readFile(await(await imageDownload).path());assert.equal(png.subarray(1,4).toString(),'PNG');
  await click('✋ Pan');const before=await page.evaluate(()=>window.studio.view);await page.mouse.move(full.x+full.width*.75,full.y+200);await page.mouse.down();await page.mouse.move(full.x+full.width*.75+90,full.y+245);await page.mouse.up();const after=await page.evaluate(()=>window.studio.view);assert.ok(after.panX-before.panX>=85);assert.ok(after.panY-before.panY>=40);
  await page.mouse.wheel(0,-100);assert.ok((await page.evaluate(()=>window.studio.view.zoom))>after.zoom);await click('Fit');await click('↖ Select');
  await click('Components');await page.getByLabel('Search components').fill('servo');assert.equal(await page.locator('.part-card').count(),1);
  const photo=page.locator('.part-card img');await photo.scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('.part-card img')?.naturalWidth>0);assert.match(await photo.getAttribute('src'),/photo-servo/);
  await page.getByLabel('Search components').fill('SSD1306');assert.match(await page.locator('.part-card').innerText(),/Layout only/);
  await page.getByLabel('Search components').fill('');await page.getByLabel('Component category').selectOption('Motors & control');assert.ok(await page.locator('.part-card').count()>=9);
  if(name==='Chrome')await page.route('**/simulation.js',async route=>{await new Promise(r=>setTimeout(r,2500));await route.continue();},{times:1});
  await example('Servo knob example');await click('Properties');await page.getByLabel('Selected component').selectOption('potentiometer');await click('Fit');await build();await run();
  await page.waitForFunction(()=>window.studio.actuators.servo?.angle>89&&window.studio.actuators.servo.angle<92);
  await page.getByLabel('Potentiometer value').fill('0');await page.waitForFunction(()=>window.studio.actuators.servo?.angle<2);
  await page.getByLabel('Potentiometer value').fill('1023');await page.waitForFunction(()=>window.studio.actuators.servo?.angle>=179);
  await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const paused=await page.evaluate(()=>window.studio.cycle);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>window.studio.cycle),paused);
  await page.screenshot({path:`docs/evidence/workbench-${name.toLowerCase()}.png`,fullPage:true});
  await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.deepEqual(await page.evaluate(()=>window.studio.actuators),{});await stop();
  await example('Stepper example');await build();await run();await page.waitForFunction(()=>window.studio.trace.some(e=>e.actuator?.property==='steps'&&e.actuator.value===20));await page.waitForFunction(()=>window.studio.trace.some(e=>e.actuator?.property==='steps'&&e.actuator.value===0));await stop();
  await example('Relay example');await build();await run();await page.getByRole('button',{name:'Hold button',exact:true}).dispatchEvent('pointerdown');await page.waitForFunction(()=>window.studio.actuators.relay?.energized===true);await page.getByRole('button',{name:'Hold button',exact:true}).dispatchEvent('pointerup');await page.waitForFunction(()=>window.studio.actuators.relay?.energized===false);await stop();
  await click('Code');assert.equal(await page.locator('.editor').isVisible(),true);await page.evaluate(()=>window.studio.setSource('void setup(){\n  invalid_name();\n}\nvoid loop(){}'));await click('Build sketch');await page.waitForFunction(()=>window.studio.buildState==='failed',{},{timeout:70000});assert.ok(await page.locator('.diagnostic-link').count());
  await page.locator('.diagnostic-link').first().click();assert.equal(await page.evaluate(()=>window.monaco.editor.getEditors()[0].getPosition().lineNumber),2);
  const credit=await page.request.get('http://127.0.0.1:8787/photo-credits.html');assert.equal(credit.status(),200);assert.match(await credit.text(),/Creative|CC BY/);
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),fullCanvas:full,menus:6,panZoom:true,pngExport:true,mobileOverflow:false,search:true,realPhoto:true,servo:true,stepper:true,relay:true,reset:true,compilerNavigation:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/workbench-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
