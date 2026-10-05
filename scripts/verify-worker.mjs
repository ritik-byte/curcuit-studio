import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const project=JSON.parse(await readFile('tests/fixtures/uno-led-button.project.json','utf8'));
const blink=Array.from(await readFile('tests/fixtures/compiled/blink/firmware.bin'));
const button=Array.from(await readFile('tests/fixtures/compiled/button/firmware.bin'));
const report={recordedAt:new Date().toISOString(),results:[]};let expected;
for(const [name,executablePath] of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]) {
 const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
 try {
  const page=await browser.newPage();await page.goto('http://127.0.0.1:8787/#studio');
  const result=await page.evaluate(async({project,blink,button})=>{
   async function run(program,mode) {
    const w=new Worker('/simulation.js',{type:'module'});let trace=[],inputs=[],started=0,backpressureCycle,held=false,control=1;
    return await new Promise((resolve,reject)=>{
     const watchdog=setTimeout(()=>{w.terminate();reject(Error('worker test timeout'));},30000);
     function finish(result){clearTimeout(watchdog);w.terminate();resolve(result);}
     w.onerror=e=>{clearTimeout(watchdog);w.terminate();reject(Error(e.message));};
     w.onmessage=({data:m})=>{
      if(m.type==='error'){clearTimeout(watchdog);w.terminate();reject(Error(m.error));return;}
      if(m.type==='ready') {
       started=performance.now();w.postMessage({type:'speed',fast:true});w.postMessage({type:'command',id:String(control++),kind:1});
       if(mode==='button')for(const [id,at,pressed] of [[1,'100000',true],[2,'200000',false],[3,'200000',true],[4,'300000',false]])w.postMessage({type:'input',id:String(id),at,pressed});
      }
      if(m.type==='batch'){
       trace.push(...m.events);inputs.push(...m.inputs);
       const target=mode==='blink'?160000000:400000;
       if(mode==='backpressure'&&!held){held=true;backpressureCycle=m.cycle;setTimeout(()=>{w.postMessage({type:'command',id:String(control++),kind:2});},120);return;}
       if(Number(m.cycle)>=target){finish({milliseconds:performance.now()-started,trace:trace.filter(e=>Number(e.cycle)<=target),inputs});return;}
       w.postMessage({type:'ack',batch:m.batch});
      }
      if(mode==='backpressure'&&m.type==='ack'&&m.state===3)finish({cycle:m.cycle,backpressureCycle,state:m.state});
     };
     w.postMessage({type:'init',program:new Uint8Array(program),project});
    });
   }
   const backpressure=await run(blink,'backpressure');
   const traces=[];for(let i=0;i<10;i++)traces.push(await run(button,'button'));
   return {backpressure,traces,benchmark:await run(blink,'blink')};
  },{project,blink,button});
  assert.equal(result.backpressure.cycle,result.backpressure.backpressureCycle,'unacknowledged batch must stop execution');
  for(const trace of result.traces) {
   if(expected)assert.deepEqual({events:trace.trace,inputs:trace.inputs},expected);else expected={events:trace.trace,inputs:trace.inputs};
   assert.equal(trace.inputs.length,4);assert.equal(trace.trace.filter(e=>e.pin==='D13').map(e=>e.drive).join(','),'LOW,HIGH,LOW');
  }
  assert.ok(result.benchmark.milliseconds<=20000,`10 virtual seconds took ${result.benchmark.milliseconds}ms`);
  assert.equal(result.benchmark.trace.filter(e=>e.pin==='D13').length,101);
  report.results.push({browser:name,version:browser.version(),tenButtonTracesMatch:true,traceHash:createHash('sha256').update(JSON.stringify(expected)).digest('hex'),backpressure:result.backpressure,tenSimulatedSecondsWallMs:result.benchmark.milliseconds});
  console.log(name,report.results.at(-1));
 }finally{await browser.close();}
}
await writeFile('docs/evidence/worker-acceptance.json',JSON.stringify(report,null,2));
