import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
async function fresh():Promise<any>{return(await WebAssembly.instantiate(await readFile(new URL('../target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url)))).instance.exports;}
test('servo pulse widths map to bounded angles and reset clears an incomplete pulse',async()=>{
 const c=await fresh();assert.equal(c.robotics_configure(1,1,1),0);
 for(const [width,angle]of [[8000n,0],[24000n,9000],[40000n,18000]]as const){
  c.robotics_reset();c.robotics_observe(100n,13,1);c.robotics_observe(100n+width,13,0);assert.equal(c.robotics_servo(),angle);
 }
 c.robotics_observe(100000n,13,1);c.robotics_reset();c.robotics_observe(101000n,13,0);assert.equal(c.robotics_servo(),9000);
 c.robotics_observe(200000n,13,1);c.robotics_observe(200100n,13,0);assert.equal(c.robotics_servo(),9000);
});
test('stepper counts rising edges, direction and microsteps without host timing',async()=>{
 const c=await fresh();c.robotics_configure(4,8,1);c.robotics_observe(1n,12,1);
 assert.equal(c.robotics_observe(20n,13,1),4);assert.equal(c.robotics_steps(),2);
 c.robotics_observe(40n,13,1);assert.equal(c.robotics_steps(),2);
 c.robotics_observe(50n,13,0);c.robotics_observe(60n,12,0);c.robotics_observe(80n,13,1);assert.equal(c.robotics_steps(),0);
 c.robotics_configure(4,1,0);c.robotics_observe(100n,12,1);c.robotics_observe(120n,13,1);assert.equal(c.robotics_steps(),0);
});
test('relay follows strong HIGH and returns to deenergized on reset',async()=>{
 const c=await fresh();c.robotics_configure(2,1,1);assert.equal(c.robotics_observe(1n,13,3),0);
 assert.equal(c.robotics_observe(2n,13,1),2);assert.equal(c.robotics_relay(),1);
 c.robotics_reset();assert.equal(c.robotics_relay(),0);
});
