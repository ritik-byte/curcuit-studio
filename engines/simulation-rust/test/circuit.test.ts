import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
async function fresh(): Promise<any> {
  const bytes = await readFile(new URL("../target/wasm32-unknown-unknown/release/circuit_sim_core.wasm", import.meta.url));
  return (await WebAssembly.instantiate(bytes)).instance.exports;
}
const valid = [[0,5],[6,3],[4,2],[1,7],[8,2]];
function graph(c: any, edges = valid, mask = 15) {
  c.net_clear(mask); for (const [a,b] of edges) assert.equal(c.net_wire(a,b),0);
  return c.net_validate();
}
test("circuit: both series orders and either resistor/button orientation work", async () => {
  const c = await fresh(); assert.equal(graph(c),0);
  assert.equal(graph(c, [[0,3],[4,6],[5,2],[1,8],[7,2]]),0);
  assert.equal(c.net_wire(9,0),2);
});
test("circuit: missing, shorted, reversed, floating and bypassed parts have distinct errors", async () => {
  const c = await fresh();
  assert.equal(graph(c,valid,13),10);
  assert.equal(graph(c,[...valid,[0,2]]),11);
  assert.equal(graph(c,[[0,5],[6,4],[3,2],[1,7],[8,2]]),12);
  assert.equal(graph(c,valid.slice(0,4)),13);
  assert.equal(graph(c,[...valid,[5,6]]),14);
  assert.equal(graph(c,[[0,3],[4,2],[1,7],[8,2]]),14);
  assert.equal(graph(c,[...valid,[1,0]]),15);
});
test("input: future order, same boundary last wins, idempotence, generation and reset", async () => {
  const c = await fresh(); c.configure(100n); c.command(1n,1);
  assert.equal(c.input(1n,1n,10n,1),0);
  assert.equal(c.input(1n,1n,10n,1),0);
  assert.equal(c.input(1n,1n,10n,0),3);
  assert.equal(c.input(1n,2n,10n,0),0);
  assert.equal(c.input(1n,3n,5n,1),0);
  assert.equal(c.step_budget(99n),5n);
  c.commit_step(6n); assert.equal(c.input_due(),3n); assert.equal(c.button(),1);
  assert.equal(c.input_due(),0n);
  c.commit_step(11n); assert.equal(c.input_due(),1n); assert.equal(c.button(),1);
  assert.equal(c.input_due(),2n); assert.equal(c.button(),0);
  assert.equal(c.input(0n,4n,12n,1),3);
  assert.equal(c.input(1n,4n,9n,1),4);
  c.command(2n,5); assert.equal(c.button(),0); assert.equal(c.input_due(),0n);
  assert.equal(c.input(1n,4n,12n,1),3);
});
test("net resolver: ground overrides pull-up, floating stays unknown, strong conflict fails", async () => {
  const c = await fresh(); c.configure(100n); c.command(1n,1);
  assert.equal(c.resolve_d2(2),2); assert.equal(c.resolve_d2(3),1);
  c.input(1n,1n,0n,1); c.input_due();
  assert.equal(c.resolve_d2(3),0); assert.equal(c.resolve_d2(2),0);
  assert.equal(c.resolve_d2(1),3); assert.equal(c.state(),5);
});
test("input queue is bounded without silently losing accepted commands", async () => {
  const c = await fresh(); c.configure(100n); c.command(1n,1);
  for(let id=1n; id<=1024n; id++) assert.equal(c.input(1n,id,10n,1),0);
  assert.equal(c.input(1n,1025n,10n,0),5);
  c.commit_step(10n);
  for(let id=1n; id<=1024n; id++) assert.equal(c.input_due(),id);
  assert.equal(c.input_due(),0n);
});
