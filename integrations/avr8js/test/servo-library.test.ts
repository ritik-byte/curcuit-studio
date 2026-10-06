import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRuntime,type Runtime,type RuntimeEvent} from '../src/runtime.ts';
import {UnoAdapter} from '../src/adapter.ts';
import {servoTimers} from '../src/servo-timers.ts';
import {words} from '../../../tests/fixtures/avr-programs.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
async function runtime(name:string){
 const base=new URL('../../../tests/fixtures/compiled/servo-library-'+name+'/',import.meta.url);
 return createRuntime(wasm,await readFile(new URL('firmware.bin',base)),16000000n,JSON.parse(await readFile(new URL('project.json',base),'utf8')));
}
function take(r:Runtime,until:bigint,quantum=4096){const events:RuntimeEvent[]=[];while(r.cycle()<until)events.push(...r.advance(until,quantum));return events;}
function angles(events:RuntimeEvent[],id:string){return events.filter(e=>e.actuator?.componentId===id&&e.actuator.property==='angle').map(e=>Number(e.actuator!.value));}
function pulses(events:RuntimeEvent[],pin:string){let rise:bigint|undefined;const values:{cycle:bigint;width:number}[]=[];
 for(const e of events)if(e.pin===pin){if(e.drive==='HIGH')rise=BigInt(e.cycle);else if(rise!==undefined){if(e.drive==='LOW')values.push({cycle:rise,width:Number(BigInt(e.cycle)-rise)/16});rise=undefined;}}return values;
}
for(const board of ['uno','nano','mega'])test('Servo.h dual knob, pulse calibration and deterministic reset: '+board,async()=>{
 const run=async(quantum:number)=>{const r=await runtime('dual-'+board);r.command(1n,1);r.analog(1n,1000000n,'potentiometer',0);r.analog(2n,2400000n,'potentiometer',1023);
  const events=take(r,3800000n,quantum);
  for(const id of ['servo','servo-secondary']){const values=angles(events,id);assert.ok(values.some(a=>a<1),id+' low');assert.ok(values.some(a=>a>179),id+' high');}
  const left=pulses(events,'D13');assert.ok(left.some(p=>p.width>=498&&p.width<510));assert.ok(left.some(p=>p.width>=2498&&p.width<2510));
  assert.ok(left.length>7);for(let i=2;i<left.length;i++)assert.ok(Number(left[i].cycle-left[i-1].cycle)/16>=19900);
  r.command(2n,5);r.command(3n,1);const reset=take(r,800000n,quantum);
  assert.deepEqual(reset.map(e=>({...e,generation:'0'})),events.filter(e=>BigInt(e.cycle)<=800000n).map(e=>({...e,generation:'0'})));
  return events;
 };assert.deepEqual(await run(4096),await run(32));
});
for(const [board,count]of [['uno',12],['mega',48]]as const)test('Servo.h independent channels across timer boundaries: '+board,async()=>{
 const r=await runtime('many-'+board);r.command(1n,1);const events=take(r,2000000n);
 for(let i=0;i<count;i++){
  const expected=(750+i*30-500)*180/2000,values=angles(events,'servo-'+i);assert.ok(values.some(v=>Math.abs(v-expected)<1),'servo '+i+' angle '+values);
  // Concurrent Mega ISRs add measured latency; keep a 20 us bound.
  const widths=pulses(events,'D'+(i+2)).map(p=>p.width);assert.ok(widths.length>=2,'servo '+i+' repeats');assert.ok(widths.every(w=>Math.abs(w-(750+i*30))<20),'servo '+i+' pulse widths '+widths);
 }
});
for(const board of ['uno','mega'])test('Servo.h detach stops pulses, reattach resumes and other servo continues: '+board,async()=>{
 const r=await runtime('lifecycle-'+board);r.command(1n,1);const events=take(r,4000000n),first=pulses(events,'D13'),second=pulses(events,'D12');
 assert.ok(first.some(p=>Math.abs(p.width-750)<12));assert.ok(first.some(p=>Math.abs(p.width-1250)<12));
 assert.equal(first.filter(p=>p.cycle>1600000n&&p.cycle<2400000n).length,0);assert.ok(second.some(p=>p.cycle>1600000n&&p.cycle<2400000n));
 assert.ok(second.some(p=>Math.abs(p.width-2250)<12));assert.ok(second.some(p=>Math.abs(p.width-1500)<12));
});
test('Servo timer profile keeps PWM, other interrupts and unrelated peripherals closed',()=>{
 const ldi=(v:number)=>0xe000|((v&240)<<4)|(v&15);
 for(const mega of [false,true])for(const t of servoTimers(mega)){
  for(const [address,value]of [[t.TIMSK,1],[t.TCCRA,128],[t.TCCRB,10],[t.OCRB,0],[t.ICR,0],[0x70,2],[0xbc,1]]){
   const e=new UnoAdapter(words(ldi(value),0x9300,address),{mega,servoTimers:true});e.step();assert.throws(()=>e.step(),/UNSUPPORTED_IO_WRITE/);
  }
  const e=new UnoAdapter(words(ldi(2),0x9300,t.TIMSK),{mega,servoTimers:true});e.step();assert.throws(()=>e.step(),/SERVO_TIMER_MODE/);
 }
});
