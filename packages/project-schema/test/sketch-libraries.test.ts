import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sketchLibraries,searchSketchLibraries,includeLibrary,includedHeaders,sketchLibraryExample} from '../src/sketch-libraries.ts';
test('catalog has a pinned dependency closure and honest simulation coverage',()=>{
 assert.equal(sketchLibraries.length,14);const names=new Set(sketchLibraries.map(l=>l.name));assert.equal(names.size,14);
 for(const l of sketchLibraries){for(const dependency of l.dependencies)assert.ok(names.has(dependency));assert.ok(l.documentation.startsWith('https://'));}
 assert.deepEqual(searchSketchLibraries('','All categories','simulation').map(l=>l.name),['ArduinoJson','Bounce2','DHT sensor library','LiquidCrystal','Servo']);
 assert.equal(searchSketchLibraries('adafruit ssd').length,1);assert.equal(searchSketchLibraries('Stepper')[0].capability,'compile');assert.equal(searchSketchLibraries('not-a-library').length,0);
});
test('include preserves source, handles quotes/comments/BOM/CRLF and does not duplicate',()=>{
 const source='\uFEFF// Keep this sketch\r\nvoid setup() {}\r\nvoid loop() {}\r\n';const next=includeLibrary(source,'Servo');assert.ok(next.startsWith('\uFEFF#include <Servo.h>\r\n'));assert.ok(next.endsWith(source.slice(1)));assert.equal(includeLibrary(next,'Servo'),next);
 for(const code of ['# include "Servo.h"\n','#include /* note */ <Servo.h>\n'])assert.equal(includeLibrary(code,'Servo'),code);
 for(const code of ['// #include <Servo.h>\n','/*\n#include <Servo.h>\n*/\n'])assert.ok(includeLibrary(code,'Servo').startsWith('#include <Servo.h>\n'));
 assert.ok(includedHeaders('const char *url="https://example.com";\n#include <Servo.h>').has('Servo.h'));assert.throws(()=>includeLibrary('', 'untrusted'),/Unknown library/);
});
test('simulation examples preserve their matching hardware and require explicit known names',()=>{
 assert.ok(sketchLibraryExample('Bounce2').components.some(c=>c.type==='button'));assert.equal(sketchLibraryExample('ArduinoJson').components.length,1);assert.ok(sketchLibraryExample('LiquidCrystal').components.some(c=>c.type==='lcd1602'));assert.equal(sketchLibraryExample('Servo').components.filter(c=>c.type==='servo').length,2);assert.throws(()=>sketchLibraryExample('Stepper'),/No simulation example/);
});
