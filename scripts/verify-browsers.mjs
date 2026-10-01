import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const bundle=await build({stdin:{contents:'export {createRuntime} from "./integrations/avr8js/src/runtime.ts";',resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',platform:'browser',write:false});
const assets=new Map([
 ['/runtime.js', ['text/javascript',bundle.outputFiles[0].contents]],
 ['/core.wasm',['application/wasm',await readFile('engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm')]],
 ['/blink.bin',['application/octet-stream',await readFile('tests/fixtures/compiled/blink/firmware.bin')]],
]);
const server=createServer((req,res)=>{const asset=assets.get(req.url);if(asset){res.writeHead(200,{'Content-Type':asset[0]});res.end(asset[1]);}else if(req.url==='/'){res.end('<!doctype html><title>Circuit Studio feasibility test</title>');}else{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const report={recordedAt:new Date().toISOString(),mode:'headless installed desktop browsers; Worker benchmark',browsers:[]};
let expected;
try {
 for(const [name,executablePath] of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
  const browser=await chromium.launch({executablePath,headless:true,chromiumSandbox:true});
  try{
   const page=await browser.newPage();await page.goto(origin);
   const result=await page.evaluate(async origin=>{
    const source=`import {createRuntime} from '${origin}/runtime.js';
self.onmessage=async({data:{cycles,repeats}})=>{try{
 const wasm=new Uint8Array(await(await fetch('${origin}/core.wasm')).arrayBuffer());
 const program=new Uint8Array(await(await fetch('${origin}/blink.bin')).arrayBuffer());
 const traces=[];const times=[];let largestSlice=0;let yieldMilliseconds=0;
 const channel=new MessageChannel();
 const yieldTask=()=>new Promise(resolve=>{channel.port1.onmessage=resolve;channel.port2.postMessage(0)});
 for(let n=0;n<repeats;n++){
  const run=await createRuntime(wasm,program,960000000n);run.command(1n,1);
  const trace=[];const started=performance.now();let lastYield=started;
  while(run.cycle()<BigInt(cycles)){
   trace.push(...run.advance(BigInt(cycles),4096));
   const now=performance.now();if(now-lastYield>=8){largestSlice=Math.max(largestSlice,now-lastYield);await yieldTask();lastYield=performance.now();yieldMilliseconds+=lastYield-now;}
  }
  times.push(performance.now()-started);traces.push(trace);
 }
 channel.port1.close();channel.port2.close();self.postMessage({traces,times,largestSlice,yieldMilliseconds});
}catch(error){self.postMessage({error:String(error)})}};`;
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    const worker=new Worker(url,{type:'module'});
    const run=(cycles,repeats)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Worker watchdog')),120000);worker.onmessage=e=>{clearTimeout(timer);e.data.error?reject(new Error(e.data.error)):resolve(e.data)};worker.onerror=e=>{clearTimeout(timer);reject(new Error(e.message))};worker.postMessage({cycles,repeats});});
    try{return {conformance:await run(3300000,10),benchmark:await run(160000000,1)};}finally{worker.terminate();URL.revokeObjectURL(url);}
   },origin);
   for(const trace of result.conformance.traces){if(expected)assert.deepEqual(trace,expected);else expected=trace;}
   assert.equal(result.benchmark.traces[0].filter(e=>e.pin==='D13').length,101);
   const milliseconds=result.benchmark.times[0];
   report.browsers.push({name,version:browser.version(),repetitions:10,traceSHA256:createHash('sha256').update(JSON.stringify(expected)).digest('hex'),virtualSeconds:10,wallMilliseconds:milliseconds,yieldMilliseconds:result.benchmark.yieldMilliseconds,largestObservedSliceMs:result.benchmark.largestSlice,throughputPass:milliseconds<=20000});
   console.log(`${name} ${browser.version()}: ten traces match; 10 simulated seconds in ${(milliseconds/1000).toFixed(3)} wall seconds`);
  }finally{await browser.close();}
 }
}finally{await new Promise(resolve=>server.close(resolve));await writeFile('docs/evidence/browser-preflight.json',JSON.stringify(report,null,2)+'\n');}
assert.ok(report.browsers.every(b=>b.throughputPass),'Browser throughput gate failed; see recorded measurements');
