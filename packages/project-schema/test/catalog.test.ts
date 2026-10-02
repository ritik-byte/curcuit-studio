import{test}from'node:test';import assert from'node:assert/strict';
import{catalog,searchParts}from'../src/catalog.ts';import{newProject,parseProject}from'../src/storage.ts';
test('every insertable catalog component has validated stable pins and bounded properties',()=>{
 assert.ok(catalog.length>=80);assert.equal(new Set(catalog.map(p=>p.type)).size,catalog.length);
 for(const part of catalog.filter(p=>!p.board&&p.status!=='planned')){
  const p=newProject('blank');p.components.push({id:'part',type:part.type,position:{x:320,y:100},rotation:0,modelVersion:'1.0.0',properties:{...part.defaults}});
  if(part.pins.length)p.wires.push({id:'wire',from:{componentId:'uno',pinId:'GND'},to:{componentId:'part',pinId:part.pins[0]}});
  assert.doesNotThrow(()=>parseProject(p),part.type);assert.equal(new Set(part.pins).size,part.pins.length,part.type);
 }
});
test('library search combines category, words, pin names and execution status',()=>{
 assert.ok(searchParts('step','Motors & control',true).some(p=>p.type==='a4988'));
 assert.equal(searchParts('ESP32','Boards',true).length,0);
 assert.equal(searchParts('SDA','Displays').some(p=>p.type==='oled'),true);
 assert.equal(searchParts('nonexistent part').length,0);
});
