import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';import{createRuntime,type RuntimeEvent}from'../src/runtime.ts';import{CharacterLcd}from'../src/lcd.ts';import{displayExample}from'../../../packages/project-schema/src/display-examples.ts';import{configureHardware}from'../src/hardware.ts';
const wasm=await readFile(new URL('../../../engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url));
for(const kind of ['lcd1602','lcd2004']as const)test(kind+': compiled LiquidCrystal writes live ADC values and resets independently',async()=>{
 const p=displayExample(kind),fw=await readFile(new URL('../../../tests/fixtures/compiled/'+kind+'/firmware.bin',import.meta.url));
 const run=async(quantum:number)=>{const r=await createRuntime(wasm,fw,16000000n,p);r.command(1n,1);r.analog(1n,2000000n,'slider',1023);const events:RuntimeEvent[]=[];while(r.cycle()<6500000n)events.push(...r.advance(6500000n,quantum));
 const frames=events.flatMap(e=>e.display?[e.display]:[]);assert.ok(frames.some(f=>f.text.includes('ADC: 512')));assert.ok(frames.some(f=>f.text.includes('ADC: 1023')));assert.ok(frames.at(-1)!.text.startsWith('Circuit Studio'));assert.equal(frames.at(-1)!.cells.length,kind==='lcd1602'?32:80);
 r.command(2n,5);r.command(3n,1);const reset:RuntimeEvent[]=[];while(r.cycle()<2000000n)reset.push(...r.advance(2000000n));assert.ok(reset.some(e=>e.display?.text.includes('ADC: 512')));return events;};assert.deepEqual(await run(4096),await run(32));
});
for(const kind of ['rgb-led','seven-segment']as const)test(kind+': real compiled GPIO drives separate color/segment channels',async()=>{
 const r=await createRuntime(wasm,await readFile(new URL('../../../tests/fixtures/compiled/'+kind+'/firmware.bin',import.meta.url)),64000000n,displayExample(kind));r.command(1n,1);const masks=new Set<number>();while(r.cycle()<18000000n)for(const e of r.advance(18000000n))if(e.actuator?.property==='channels')masks.add(Number(e.actuator.value));for(const mask of kind==='rgb-led'?[1,2,3]:[0x3f,0x06,0x5b])assert.ok(masks.has(mask));
});
test('battery polarity, LCD controls, shared resistor and missing power fail before execution',()=>{
 for(const mode of ['battery','lcd','power','8bit']){const p=displayExample();if(mode==='battery')p.wires.find(w=>w.from.componentId==='battery'&&w.from.pinId==='-')!.to.pinId='5V';if(mode==='lcd')p.wires.find(w=>w.from.pinId==='RW')!.to.pinId='D9';if(mode==='power')p.wires=p.wires.filter(w=>w.from.pinId!=='VDD');if(mode==='8bit')p.wires.push({id:'bad',from:{componentId:'display',pinId:'D0'},to:{componentId:'uno',pinId:'D8'}});assert.throws(()=>configureHardware(p),/BATTERY_WIRING|LCD_WIRING|SENSOR_POWER|LCD_4BIT_ONLY/);}
 const p=displayExample('rgb-led');p.wires.push({id:'short',from:{componentId:'r0',pinId:'1'},to:{componentId:'r0',pinId:'2'}});assert.throws(()=>configureHardware(p),/RESISTOR_BYPASSED/);
});
test('LCD CGRAM, row addresses, clear, scrolling, timing and instance isolation',()=>{
 const plan={id:'lcd',columns:20,rows:4,rs:'D12',enable:'D11',data:['D5','D4','D3','D2'],backlight:true},lcd=new CharacterLcd(plan),other=new CharacterLcd({...plan,id:'other'}),drives=new Map<string,string>();let cycle=0n;
 const nibble=(n:number,rs=false)=>{drives.set(plan.rs,rs?'HIGH':'LOW');plan.data.forEach((p,i)=>drives.set(p,n&1<<i?'HIGH':'LOW'));lcd.observe(plan.enable,'HIGH',cycle,drives);cycle+=16n;lcd.observe(plan.enable,'LOW',cycle,drives);cycle+=32000n;};const byte=(n:number,rs=false)=>{nibble(n>>4,rs);nibble(n&15,rs);};
 nibble(3);nibble(3);nibble(3);nibble(2);byte(0x28);byte(0x0f);byte(0x06);byte(0x40);for(const row of [0,10,10,0,17,14,0,0])byte(row,true);byte(0x94);byte(0,true);byte(65,true);assert.equal(lcd.frame().cells[40],0);assert.equal(lcd.frame().cells[41],65);assert.deepEqual(lcd.frame().glyphs.slice(0,8),[0,10,10,0,17,14,0,0]);assert.ok(other.frame().cells.every(c=>c===32));byte(0x18);assert.equal(lcd.frame().cells[40],65);byte(1);assert.ok(lcd.frame().cells.every(c=>c===32));
 lcd.observe(plan.enable,'HIGH',cycle,drives);assert.throws(()=>lcd.observe(plan.enable,'LOW',cycle+1n,drives),/LCD_TIMING/);
});
