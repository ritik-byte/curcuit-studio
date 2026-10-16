import test from 'node:test';
import assert from 'node:assert/strict';
import {wiringExplanation} from '../../../apps/web/src/wiring-download.ts';
import {newProject} from '../src/storage.ts';
import {interactiveSensorExample} from '../src/interactive-sensor-examples.ts';
test('Wiring explanations list actual endpoints, configured sensors, and scene objects',()=>{
 const p=interactiveSensorExample('climate'),text=wiringExplanation(p);
 for(const w of p.wires){assert.ok(text.includes(w.id));assert.ok(text.includes(`[${w.from.componentId}] pin ${w.from.pinId}`));assert.ok(text.includes(`[${w.to.componentId}] pin ${w.to.pinId}`));}
 assert.match(text,/Humidifier/);assert.match(text,/temperatureC:/);assert.match(text,/Build sketch/);
});
test('Empty and layout-only circuit guides describe their actual execution mode',()=>{
 assert.match(wiringExplanation(newProject('blank')),/No wires have been connected/);
 assert.match(wiringExplanation(newProject('blank')),/Press Run/);
 assert.match(wiringExplanation(newProject('esp32')),/layout only; firmware execution is unavailable/);
});
