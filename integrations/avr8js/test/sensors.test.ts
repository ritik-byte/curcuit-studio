import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
import{createRuntime,type RuntimeEvent}from'../src/runtime.ts';import{sensorExample}from'../../../packages/project-schema/src/examples.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
for(const board of ['uno','nano']as const)test(board+': compiled analogRead reaches ADC and Serial.println emits actual bytes',async()=>{
 const firmware=await readFile(new URL('../../../tests/fixtures/compiled/analog-'+board+'/firmware.bin',import.meta.url));
 const run=async(quantum:number)=>{
  const runtime=await createRuntime(wasm,firmware,16000000n,sensorExample('potentiometer',board));runtime.command(1n,1);
  runtime.analog(1n,800000n,'potentiometer',0);runtime.analog(2n,1600000n,'potentiometer',1023);
  const events:RuntimeEvent[]=[];while(runtime.cycle()<2400000n)events.push(...runtime.advance(2400000n,quantum));
  const output=events.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');
  assert.match(output,/512\r\n/);assert.match(output,/0\r\n/);assert.match(output,/1023\r\n/);
  const inputs=runtime.acceptedInputs();assert.equal(inputs.length,2);
  runtime.command(2n,5);runtime.command(3n,1);const reset:RuntimeEvent[]=[];
  while(runtime.cycle()<300000n)reset.push(...runtime.advance(300000n));
  assert.match(reset.filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join(''),/512\r\n/);
  return {events,inputs};
 };
 assert.deepEqual(await run(4096),await run(1));
});
test('powered LDR module follows its declared divider model',async()=>{
 const firmware=await readFile(new URL('../../../tests/fixtures/compiled/analog-uno/firmware.bin',import.meta.url));
 const r=await createRuntime(wasm,firmware,16000000n,sensorExample('photoresistor'));r.command(1n,1);
 let output='';while(r.cycle()<300000n)for(const e of r.advance(300000n))if(e.byte!==undefined)output+=String.fromCharCode(e.byte);
 assert.match(output,/512\r\n/);
});
