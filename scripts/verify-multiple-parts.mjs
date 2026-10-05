import{chromium}from'playwright-core';import assert from'node:assert/strict';import{writeFile}from'node:fs/promises';import{alternatingLedsExample}from'../packages/project-schema/src/examples.ts';
const results=[];
for(const[name,executablePath]of[['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:8787/#studio');await page.waitForFunction(()=>window.studio?.ready);
 const click=n=>page.getByRole('button',{name:n,exact:true}).click();
 const importProject=async p=>{await page.locator('input[type=file]').setInputFiles({name:'multiple.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});await page.waitForFunction(id=>window.studio.project.id===id,p.id);await click('Fit');};
 const full=async()=>{await page.locator('.menu>summary').filter({hasText:/^View$/}).click();await click('Full canvas');};
 const buildRun=async()=>{await click('Build sketch');await page.waitForFunction(()=>!['idle','queued','running'].includes(window.studio.buildState),{},{timeout:70000});assert.equal(await page.evaluate(()=>window.studio.buildState),'succeeded',await page.getByRole('status').innerText());await click('Run');await page.waitForFunction(()=>['Running','Failed'].includes(window.studio.state));assert.equal(await page.evaluate(()=>window.studio.state),'Running',await page.getByRole('status').innerText());};
 const stop=async()=>{await click('Stop');await page.waitForFunction(()=>window.studio.state==='Stopped'&&window.studio.workers===0);};
 await click('Examples');await click('Red / green LEDs example');await full();await click('Fit');assert.equal(await page.evaluate(()=>window.studio.project.components.length),6);assert.equal(await page.evaluate(()=>window.studio.project.wires.length),7);await buildRun();
 await page.waitForFunction(()=>window.studio.actuators.red?.lit===true&&window.studio.actuators.green?.lit!==true);
 await page.waitForFunction(()=>window.studio.actuators.red?.lit===false&&window.studio.actuators.green?.lit===true);
 await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');assert.equal(await page.evaluate(()=>window.studio.actuators.green.lit),true);assert.equal(await page.evaluate(()=>window.studio.actuators.red.lit),false);
 await page.screenshot({path:'docs/evidence/multiple-leds-'+name.toLowerCase()+'.png'});
 const firstTrace=await page.evaluate(()=>window.studio.trace.filter(e=>e.actuator));assert.ok(firstTrace.some(e=>e.actuator.componentId==='red'&&e.actuator.value===true));assert.ok(firstTrace.some(e=>e.actuator.componentId==='green'&&e.actuator.value===true));
 await click('Reset');await page.waitForFunction(()=>window.studio.state==='Ready');assert.deepEqual(await page.evaluate(()=>window.studio.actuators),{});await click('Run');await page.waitForFunction(()=>window.studio.actuators.red?.lit===true);await stop();
 const p=alternatingLedsExample();p.title='Independent buttons and analog sensors';
 function add(id,type,x,y,properties={}){p.components.push({id,type,modelVersion:'1.0.0',position:{x,y},rotation:0,properties});}
 function wire(a,b){const[x,xp]=a.split(':'),[y,yp]=b.split(':');p.wires.push({id:'w-'+p.wires.length,from:{componentId:x,pinId:xp},to:{componentId:y,pinId:yp}});}
 for(const[id,pin,x]of[['button1','D2',40],['button2','D3',210]]){add(id,'button',x,490);wire(id+':1','uno:'+pin);wire(id+':2','uno:GND');}
 for(const[id,pin,x,value]of[['knob1','A0',430,100],['knob2','A1',610,900]]){add(id,'potentiometer',x,490,{value});for(const[a,b]of[['VCC','5V'],['GND','GND'],['SIG',pin]])wire(id+':'+a,'uno:'+b);}
 p.firmware.files[0].content=`void setup(){pinMode(13,OUTPUT);pinMode(12,OUTPUT);pinMode(2,INPUT_PULLUP);pinMode(3,INPUT_PULLUP);Serial.begin(115200);}
void loop(){digitalWrite(13,digitalRead(2)==LOW);digitalWrite(12,digitalRead(3)==LOW);Serial.print(analogRead(A0));Serial.print(",");Serial.println(analogRead(A1));delay(20);}`;
 await importProject(p);await full();await buildRun();
 const serial=()=>page.evaluate(()=>window.studio.trace.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte)).join(''));
 await page.waitForFunction(()=>window.studio.trace.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte)).join('').includes('100,900'));
 const body=id=>page.evaluate(id=>window.studio.screenPoint(id,55,44),id);
 let b=await body('button1');await page.mouse.move(b.x,b.y);await page.mouse.down();await page.waitForFunction(()=>window.studio.actuators.red?.lit===true);assert.notEqual(await page.evaluate(()=>window.studio.actuators.green?.lit),true);await page.mouse.up();await page.waitForFunction(()=>window.studio.actuators.red?.lit===false);
 b=await body('button2');await page.mouse.move(b.x,b.y);await page.mouse.down();await page.waitForFunction(()=>window.studio.actuators.green?.lit===true);assert.equal(await page.evaluate(()=>window.studio.actuators.red?.lit),false);await page.mouse.up();await page.waitForFunction(()=>window.studio.actuators.green?.lit===false);
 await click('Properties');await page.getByLabel('Selected component',{exact:true}).selectOption('knob2');await page.getByLabel('Potentiometer value',{exact:true}).fill('0');await page.waitForFunction(()=>window.studio.trace.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte)).join('').includes('100,0'));
 await page.getByLabel('Selected component',{exact:true}).selectOption('knob1');await page.getByLabel('Potentiometer value',{exact:true}).fill('1023');await page.waitForFunction(()=>window.studio.trace.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte)).join('').includes('1023,0'));
 await click('Pause');await page.waitForFunction(()=>window.studio.state==='Paused');const inputs=await page.evaluate(()=>window.studio.inputs);assert.ok(inputs.some(i=>i.componentId==='button1'));assert.ok(inputs.some(i=>i.componentId==='button2'));assert.ok(inputs.some(i=>i.componentId==='knob1'));assert.ok(inputs.some(i=>i.componentId==='knob2'));
 await full();await page.screenshot({path:'docs/evidence/multiple-inputs-'+name.toLowerCase()+'.png'});await stop();
 assert.deepEqual(errors,[]);results.push({browser:name,version:browser.version(),compiledAlternatingLeds:true,sixPartsSevenWires:true,independentCanvasButtons:true,independentAdcSensors:true,reset:true,traceComponentIds:true,errors});
 }finally{await browser.close();}
}
await writeFile('docs/evidence/multiple-parts-e2e.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));console.log(results);
