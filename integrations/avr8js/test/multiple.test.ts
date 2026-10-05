import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
import{createRuntime,type RuntimeEvent}from'../src/runtime.ts';import{alternatingLedsExample,sensorExample}from'../../../packages/project-schema/src/examples.ts';import{newProject,type Project}from'../../../packages/project-schema/src/storage.ts';import{roboticsExample}from'../../../packages/project-schema/src/robotics-examples.ts';import{words,blink}from'../../../tests/fixtures/avr-programs.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
const alternating=words(0xe300,0xb904,0xe200,0xb905,0xe100,0xb905,0xcffb);
function wire(p:Project,a:string,b:string){const[x,xp]=a.split(':'),[y,yp]=b.split(':');p.wires.push({id:'w-'+p.wires.length,from:{componentId:x,pinId:xp},to:{componentId:y,pinId:yp}});}
function add(p:Project,id:string,type:string,properties:Project['components'][number]['properties']={}){p.components.push({id,type,modelVersion:'1.0.0',position:{x:0,y:0},rotation:0,properties});}
function take(r:Awaited<ReturnType<typeof createRuntime>>,until:bigint,quantum=4096){const events:RuntimeEvent[]=[];while(r.cycle()<until)events.push(...r.advance(until,quantum));return events;}

test('six parts / seven wires: two LED branches alternate independently and replay after reset',async()=>{
 const p=alternatingLedsExample();assert.equal(p.components.length,6);assert.equal(p.wires.length,7);
 const run=async(quantum:number)=>{const r=await createRuntime(wasm,alternating,1000n,p);r.command(1n,1);const events=take(r,50n,quantum),devices=events.filter(e=>e.actuator?.property==='lit');
 assert.deepEqual(devices.slice(0,3).map(e=>[e.actuator!.componentId,e.actuator!.value]),[['red',true],['green',true],['red',false]]);
 assert.ok(events.some(e=>e.pin==='D12'&&e.drive==='HIGH'));assert.ok(events.some(e=>e.pin==='D13'&&e.drive==='HIGH'));
 r.command(2n,5);r.command(3n,1);assert.deepEqual(take(r,50n,quantum).map(e=>({...e,generation:'1'})),events);return events;};assert.deepEqual(await run(1),await run(4096));
});
test('all twelve D2–D13 outputs can drive separate LEDs without terminal aliasing',async()=>{
 const p=newProject('uno');for(let i=2;i<=13;i++){add(p,'led'+i,'led',{color:'red'});add(p,'r'+i,'resistor',{resistanceOhms:220});wire(p,'uno:D'+i,'r'+i+':1');wire(p,'r'+i+':2','led'+i+':A');wire(p,'led'+i+':K','uno:GND');}
 const program=words(0xe30f,0xb904,0xef0c,0xb90a,0xb90b,0xe30f,0xb905,0xcfff),r=await createRuntime(wasm,program,100n,p);r.command(1n,1);
 assert.equal(new Set(take(r,30n).filter(e=>e.actuator?.value===true).map(e=>e.actuator!.componentId)).size,12);
});
test('LEDs on the same GPIO retain separate identities; sink branches and series resistors work',async()=>{
 const p=alternatingLedsExample();p.wires.find(w=>w.from.pinId==='D12')!.from.pinId='D13';
 for(const c of p.components)if(c.type==='resistor')c.properties.resistanceOhms=330; // Combined GPIO current stays below 20 mA.
 const r=await createRuntime(wasm,blink,100n,p);r.command(1n,1);const changes=take(r,20n).filter(e=>e.actuator?.property==='lit');assert.deepEqual(changes.slice(0,2).map(e=>e.actuator!.componentId),['red','green']);
 const sink=alternatingLedsExample();sink.wires.find(w=>w.from.pinId==='D12')!.from.pinId='5V';sink.wires.find(w=>w.from.componentId==='green'&&w.from.pinId==='K')!.to={componentId:'uno',pinId:'D12'};
 add(sink,'r-extra','resistor',{resistanceOhms:220});const w=sink.wires.find(w=>w.from.componentId==='resistor-red')!;w.from={componentId:'r-extra',pinId:'2'};wire(sink,'resistor-red:2','r-extra:1');
 const sr=await createRuntime(wasm,alternating,100n,sink);sr.command(1n,1);assert.ok(take(sr,20n).some(e=>e.actuator?.componentId==='green'&&e.actuator.value===true));
});
test('independent buttons are scheduled by component ID; conflicting retries are rejected',async()=>{
 const p=newProject('uno');for(const [id,pin]of [['one','D2'],['two','D3']]){add(p,id,'button');wire(p,id+':1','uno:'+pin);wire(p,id+':2','uno:GND');}
 const program=words(0xe00c,0xb90b,0xb119,0xcffe),r=await createRuntime(wasm,program,100n,p);r.command(1n,1);
 r.input(1n,10n,true,'one');assert.throws(()=>r.input(1n,10n,true,'two'),/CORE_3/);r.input(2n,20n,true,'two');r.input(3n,30n,false,'one');take(r,40n);
 assert.deepEqual(r.acceptedInputs().map(i=>[i.componentId,i.pressed]),[['one',true],['two',true],['one',false]]);
});
test('multiple analog sensors keep separate values, scheduled payloads and reset state',async()=>{
 const p=sensorExample('potentiometer');add(p,'pot2','potentiometer',{value:900});for(const[a,b]of [['VCC','5V'],['GND','GND'],['SIG','A1']])wire(p,'pot2:'+a,'uno:'+b);
 const fw=await readFile(new URL('../../../tests/fixtures/compiled/analog-uno/firmware.bin',import.meta.url)),r=await createRuntime(wasm,fw,16000000n,p);r.command(1n,1);
 r.analog(1n,100000n,'pot2',0);r.analog(2n,800000n,'potentiometer',1023);const output=take(r,1200000n).filter(e=>e.byte!==undefined).map(e=>String.fromCharCode(e.byte!)).join('');
 assert.match(output,/512\r\n/);assert.match(output,/1023\r\n/);assert.ok(!/(^|\n)0\r\n/.test(output));assert.deepEqual(r.acceptedInputs().map(i=>i.componentId),['pot2','potentiometer']);
});
test('multiple relay and buzzer outputs follow different pins, not global D13',async()=>{
 const p=newProject('uno');for(const[id,type,pin]of [['r1','relay','D13'],['r2','relay','D12'],['b1','buzzer','D13'],['b2','buzzer','D12']]){add(p,id,type);if(type==='relay'){wire(p,id+':VCC','uno:5V');wire(p,id+':GND','uno:GND');wire(p,id+':IN','uno:'+pin);}else{wire(p,id+':NEG','uno:GND');wire(p,id+':POS','uno:'+pin);}}
 const r=await createRuntime(wasm,alternating,100n,p);r.command(1n,1);const events=take(r,20n);assert.equal(new Set(events.filter(e=>e.actuator?.value===true).map(e=>e.actuator!.componentId)).size,4);
});
test('multiple servo and stepper systems preserve instance identity',async()=>{
 for(const kind of ['servo','stepper']as const){const p=roboticsExample(kind),original=structuredClone(p);const duplicates=original.components.filter(c=>!['uno','potentiometer'].includes(c.type));
 for(const c of duplicates)p.components.push({...c,id:c.id+'-2'});
 for(const w of original.wires){if(w.from.componentId==='potentiometer'||w.to.componentId==='potentiometer')continue;const endpoint=(e:typeof w.from)=>({...e,componentId:e.componentId==='uno'?e.componentId:e.componentId+'-2'});p.wires.push({id:w.id+'-2',from:endpoint(w.from),to:endpoint(w.to)});}
 const fw=await readFile(new URL('../../../tests/fixtures/compiled/'+kind+'/firmware.bin',import.meta.url)),r=await createRuntime(wasm,fw,16000000n,p);r.command(1n,1);const events=take(r,500000n).filter(e=>e.actuator);
 assert.ok(events.some(e=>e.actuator!.componentId===kind));assert.ok(events.some(e=>e.actuator!.componentId===kind+'-2'));
 }
});
test('bad repeated branches still reject shorts, reversed LEDs, bypasses and ADC conflicts',async()=>{
 for(const [mode,error]of [['short','POWER_SHORT'],['reverse','REVERSED_LED'],['bypass','RESISTOR_BYPASSED'],['gap','UNSUPPORTED_TOPOLOGY']]as const){const p=alternatingLedsExample();if(mode==='short')wire(p,'uno:5V','uno:GND');if(mode==='bypass')wire(p,'resistor-green:1','resistor-green:2');if(mode==='gap')p.wires.find(w=>w.from.componentId==='green')!.to.pinId='f1';if(mode==='reverse')for(const w of p.wires)for(const e of [w.from,w.to])if(e.componentId==='green')e.pinId=e.pinId==='A'?'K':'A';await assert.rejects(()=>createRuntime(wasm,alternating,100n,p),new RegExp(error));}
 const p=sensorExample('potentiometer');add(p,'pot2','potentiometer',{value:100});for(const[a,b]of [['VCC','5V'],['GND','GND'],['SIG','A0']])wire(p,'pot2:'+a,'uno:'+b);await assert.rejects(()=>createRuntime(wasm,blink,100n,p),/ANALOG_DRIVER_CONFLICT/);
});

test('a large circuit runs 200 repeated LED/resistor branches with bounded independent events',async()=>{
 const p=newProject('uno');for(let i=0;i<200;i++){add(p,'led'+i,'led',{color:'red'});add(p,'r'+i,'resistor',{resistanceOhms:100000});wire(p,'uno:D13','r'+i+':1');wire(p,'r'+i+':2','led'+i+':A');wire(p,'led'+i+':K','uno:GND');}
 const r=await createRuntime(wasm,blink,100n,p);r.command(1n,1);const events=take(r,6n);assert.equal(new Set(events.filter(e=>e.actuator?.value===true).map(e=>e.actuator!.componentId)).size,200);assert.equal(events.filter(e=>e.actuator?.value===false).length,200);
});
test('independent PIR input levels resolve actual GPIO reads',async()=>{
 const p=newProject('uno');for(const[id,pin,motion]of [['p1','D2',true],['p2','D3',false]]as const){add(p,id,'pir',{motion});for(const[a,b]of [['VCC','5V'],['GND','GND'],['OUT',pin]])wire(p,id+':'+a,'uno:'+b);}
 // DDRB=0x30; IN PIND -> shift twice -> mask D12/D13 -> OUT PORTB.
 // Bit 2 (PIR 1) maps D12, bit 3 (PIR 2) maps D13 after a single LSL twice.
 const program=words(0xe300,0xb904,0xb119,0x0f11,0x0f11,0x7310,0xb915,0xcffa);
 const r=await createRuntime(wasm,program,100n,p);r.command(1n,1);r.input(1n,20n,false,'p1');r.input(2n,20n,true,'p2');const events=take(r,40n);
 assert.ok(events.some(e=>e.pin==='D12'&&e.drive==='HIGH'));assert.ok(events.some(e=>e.pin==='D13'&&e.drive==='HIGH'));assert.ok(events.some(e=>e.pin==='D12'&&e.drive==='LOW'&&BigInt(e.cycle)>20n));
});
