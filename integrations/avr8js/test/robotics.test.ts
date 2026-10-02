import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
import{createRuntime,type RuntimeEvent}from'../src/runtime.ts';import{roboticsExample}from'../../../packages/project-schema/src/robotics-examples.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const firmware=async(name:string)=>readFile(new URL('../../../tests/fixtures/compiled/'+name+'/firmware.bin',import.meta.url));
test('compiled servo pulses follow ADC knob input and replay across instruction batches',async()=>{
 const run=async(quantum:number)=>{
  const r=await createRuntime(wasm,await firmware('servo'),16000000n,roboticsExample('servo'));r.command(1n,1);r.analog(1n,600000n,'potentiometer',0);r.analog(2n,1200000n,'potentiometer',1023);
  const events:RuntimeEvent[]=[];while(r.cycle()<2000000n)events.push(...r.advance(2000000n,quantum));
  const angles=events.filter(e=>e.actuator?.property==='angle').map(e=>Number(e.actuator!.value));
  assert.ok(angles.some(a=>a>89&&a<92));assert.ok(angles.some(a=>a<2));assert.ok(angles.some(a=>a>179));
  r.command(2n,5);r.command(3n,1);const reset:RuntimeEvent[]=[];while(r.cycle()<500000n)reset.push(...r.advance(500000n));
  assert.ok(reset.some(e=>e.actuator?.property==='angle'&&Number(e.actuator.value)>89&&Number(e.actuator.value)<92));
  return events;
 };assert.deepEqual(await run(4096),await run(32));
});
test('compiled STEP/DIR firmware moves twenty steps forward and back',async()=>{
 const run=async(quantum:number)=>{
  const r=await createRuntime(wasm,await firmware('stepper'),16000000n,roboticsExample('stepper'));r.command(1n,1);const events:RuntimeEvent[]=[];
  while(r.cycle()<9000000n)events.push(...r.advance(9000000n,quantum));
  const positions=events.filter(e=>e.actuator?.property==='steps').map(e=>Number(e.actuator!.value));
  assert.deepEqual(positions,[...Array.from({length:20},(_,i)=>i+1),...Array.from({length:20},(_,i)=>19-i)]);return events;
 };assert.deepEqual(await run(4096),await run(32));
});
test('compiled relay sketch changes contacts from the actual button input',async()=>{
 const r=await createRuntime(wasm,await firmware('relay'),16000000n,roboticsExample('relay'));r.command(1n,1);r.input(1n,200000n,true);r.input(2n,1400000n,false);
 const events:RuntimeEvent[]=[];while(r.cycle()<2400000n)events.push(...r.advance(2400000n));
 assert.deepEqual(events.filter(e=>e.actuator?.property==='energized').map(e=>e.actuator!.value),[true,false]);
});
test('actuator wiring rejects missing supply, reset and motor driver instead of inventing motion',async()=>{
 for(const pin of ['VMOT','RESET']){const p=roboticsExample('stepper');p.wires=p.wires.filter(w=>w.from.pinId!==pin);await assert.rejects(()=>createRuntime(wasm,new Uint8Array([0,0]),1000n,p),pin==='VMOT'?/SENSOR_POWER/:/ACTUATOR_WIRING/);}
 const p=roboticsExample('stepper');p.components=p.components.filter(c=>c.type!=='a4988');p.wires=p.wires.filter(w=>w.from.componentId!=='a4988'&&w.to.componentId!=='a4988');
 await assert.rejects(()=>createRuntime(wasm,new Uint8Array([0,0]),1000n,p),/MOTOR_DRIVER_REQUIRED/);
});
