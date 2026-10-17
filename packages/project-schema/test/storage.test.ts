import {test} from "node:test";
import assert from "node:assert/strict";
import fixture from "../../../tests/fixtures/uno-led-button.project.json" with {type:"json"};
import {ProjectStore} from "../src/storage.ts";
test("local projects round trip incomplete wiring; failed save preserves prior record",()=>{
 const values=new Map<string,string>(); let fail=false;
 const backend={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{if(fail)throw new Error("quota");values.set(k,v);}};
 const store=new ProjectStore(backend); const p=structuredClone(fixture); p.wires=[];
 store.save(p); assert.deepEqual(store.list(),[p]);
 fail=true; p.title="unsaved"; assert.throws(()=>store.save(p),/STORAGE_WRITE/); assert.equal(store.list()[0].title,fixture.title);
 fail=false; store.remove(p.id); assert.deepEqual(store.list(),[]);
});
test("corrupt storage and future schema are reported without destructive recovery",()=>{
 let raw='{"broken":true}'; const store=new ProjectStore({getItem:()=>raw,setItem:(_k,v)=>{raw=v;}});
 assert.throws(()=>store.list(),/STORAGE_CORRUPT/); assert.throws(()=>store.save(fixture)); assert.equal(raw,'{"broken":true}');
 raw=JSON.stringify([{...fixture,schemaVersion:2}]); assert.throws(()=>store.list(),/UNSUPPORTED_VERSION/);
});
test("project limit preserves all copies and deleting one allows another save",()=>{
 let raw:string|null=null;
 const store=new ProjectStore({getItem:()=>raw,setItem:(_k,v)=>{raw=v;}});
 for(let i=0;i<20;i++)store.save({...structuredClone(fixture),id:'project-limit-'+i});
 const before=raw;
 const next={...structuredClone(fixture),id:'project-limit-next'};
 assert.throws(()=>store.save(next),/PROJECT_LIMIT/);assert.equal(raw,before);
 store.save({...store.list()[0],title:'Updated existing copy'});assert.equal(store.list().length,20);
 store.remove('project-limit-1');assert.equal(store.list().length,19);
 store.save(next);assert.equal(store.list().length,20);
 assert.ok(!store.list().some(p=>p.id==='project-limit-1'));
 assert.ok(store.list().some(p=>p.id===next.id));
});
