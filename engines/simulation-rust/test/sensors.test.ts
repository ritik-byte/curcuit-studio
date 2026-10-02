import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
async function fresh():Promise<any>{return(await WebAssembly.instantiate(await readFile(new URL('../target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url)))).instance.exports;}
test('ideal potentiometer and declared LDR curve give bounded repeatable voltages',async()=>{
 const c=await fresh();assert.equal(c.sensor_voltage(1,0,5000),0);assert.equal(c.sensor_voltage(1,1023,5000),5000);
 assert.equal(c.sensor_voltage(1,512,5000),2502);assert.equal(c.sensor_voltage(1,1023,3300),3300);
 assert.equal(c.sensor_voltage(2,0,5000),0);assert.equal(c.sensor_voltage(2,10,5000),2500);
 assert.ok(c.sensor_voltage(2,100,5000)>4100);assert.ok(c.sensor_voltage(2,100,5000)<4200);
 assert.equal(c.sensor_voltage(1,1024,5000)>>>0,0xffffffff);
});
test('analog inputs share deterministic queue ordering and reset their configured baseline',async()=>{
 const c=await fresh();c.configure(100n);assert.equal(c.configure_inputs(0,0,512,500),0);c.command(1n,1);
 assert.equal(c.analog_input(1n,1n,10n,1,0),0);assert.equal(c.analog_input(1n,2n,10n,1,1023),0);
 assert.equal(c.step_budget(100n),10n);c.commit_step(11n);assert.equal(c.input_due(),1n);assert.equal(c.sensor_value(1),0);
 assert.equal(c.input_due(),2n);assert.equal(c.sensor_value(1),1023);c.command(2n,5);assert.equal(c.sensor_value(1),512);
});
test('PIR drives HIGH for motion and LOW otherwise, with strong-driver contention checks',async()=>{
 const c=await fresh();c.configure(100n);c.configure_inputs(1,0,512,500);c.command(1n,1);
 assert.equal(c.resolve_d2(2),0);assert.equal(c.resolve_d2(3),0);
 c.input(1n,1n,0n,1);c.input_due();assert.equal(c.resolve_d2(2),1);assert.equal(c.resolve_d2(0),3);assert.equal(c.state(),5);
});
