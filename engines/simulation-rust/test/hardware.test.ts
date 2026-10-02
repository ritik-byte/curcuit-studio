import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
async function core():Promise<any>{return(await WebAssembly.instantiate(await readFile(new URL('../target/wasm32-unknown-unknown/release/circuit_sim_core.wasm',import.meta.url)))).instance.exports;}
test('powered ADC sensors have independent channels and power/ground nets',async()=>{
 const c=await core();c.hardware_clear(1|64|128);
 for(const [a,b] of [[9,19],[2,21],[11,20],[9,22],[2,24],[12,23]])assert.equal(c.hardware_wire(a,b),0);
 assert.equal(c.hardware_validate(),0);assert.equal(c.hardware_channel(1),0);assert.equal(c.hardware_channel(2),1);
 c.hardware_wire(9,2);assert.equal(c.hardware_validate(),11);
});
test('sensor power, multiple analog drivers and unconnected signal fail distinctly',async()=>{
 const c=await core();c.hardware_clear(65);assert.equal(c.hardware_validate(),17);
 c.hardware_wire(9,19);c.hardware_wire(2,21);assert.equal(c.hardware_validate(),18);
 c.hardware_wire(11,20);assert.equal(c.hardware_validate(),0);
 c.hardware_clear(193);for(const [a,b] of [[9,19],[2,21],[11,20],[9,22],[2,24],[11,23]])c.hardware_wire(a,b);
 assert.equal(c.hardware_validate(),19);
});
test('optional digital motifs keep diode orientation and resistor checks',async()=>{
 const c=await core();c.hardware_clear(7);for(const [a,b]of[[0,5],[6,3],[4,2]])c.hardware_wire(a,b);assert.equal(c.hardware_validate(),0);
 c.hardware_wire(5,6);assert.equal(c.hardware_validate(),14);
 c.hardware_clear(7);for(const [a,b]of[[0,5],[6,4],[3,2]])c.hardware_wire(a,b);assert.equal(c.hardware_validate(),12);
});
