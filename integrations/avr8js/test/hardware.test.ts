import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRuntime} from '../src/runtime.ts';
import {newProject} from '../../../packages/project-schema/src/storage.ts';
import {blink} from '../../../tests/fixtures/avr-programs.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));

test('an unwired duplicate LED cannot borrow another LED terminal',async()=>{
 const p=newProject();p.components.push({...structuredClone(p.components.find(c=>c.type==='led')!),id:'led-2'});
 await assert.rejects(()=>createRuntime(wasm,blink,1000n,p),/UNSUPPORTED_TOPOLOGY/);
});
test('ESP32 cannot run AVR bytes under a different clock badge',async()=>{
 await assert.rejects(()=>createRuntime(wasm,blink,1000n,newProject('esp32')),/BOARD_ENGINE_UNAVAILABLE/);
});
test('UART-reserved GPIO cannot alias D13',async()=>{
 const p=newProject();p.wires[0].from.pinId='D0';
 await assert.rejects(()=>createRuntime(wasm,blink,1000n,p),/UNSUPPORTED_SIMULATION_PIN/);
});
test('5V and ground are distinct, and shorting them blocks Run',async()=>{
 const p=newProject();p.wires.push({id:'short',from:{componentId:'uno',pinId:'5V'},to:{componentId:'uno',pinId:'GND'}});
 await assert.rejects(()=>createRuntime(wasm,blink,1000n,p),/POWER_SHORT/);
});
test('unimplemented timing-protocol sensors do not borrow button behavior',async()=>{
 const p=newProject('blank');p.components.push({id:'dht',type:'dht22',modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties:{temperatureC:24,humidityPercent:50}});
 await assert.rejects(()=>createRuntime(wasm,blink,1000n,p),/MODEL_NOT_IMPLEMENTED:dht22/);
});
test('a circuit without a digital input cannot receive phantom button presses',async()=>{
 const runtime=await createRuntime(wasm,blink,1000n,newProject('blank'));runtime.command(1n,1);
 assert.throws(()=>runtime.input(1n,0n,true),/DIGITAL_INPUT_REQUIRED/);
});
test('circuit wired through breadboard tie-points resolves and runs',async()=>{
 const p=newProject('blink');
 p.components.push({id:'bb',type:'breadboard',modelVersion:'1.0.0',position:{x:200,y:200},rotation:0,properties:{}});
 p.wires = p.wires.filter(w=>!(w.from.componentId==='uno'&&w.from.pinId==='D13'&&w.to.componentId==='resistor'));
 p.wires.push(
  {id:'w-bb1',from:{componentId:'uno',pinId:'D13'},to:{componentId:'bb',pinId:'a1'}},
  {id:'w-bb2',from:{componentId:'bb',pinId:'b1'},to:{componentId:'resistor',pinId:'1'}}
 );
 const runtime=await createRuntime(wasm,blink,1000n,p);
 assert.ok(runtime);
});
