import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newProject,parseProject} from '../src/storage.ts';
import {validateProject} from '../src/validate.ts';
import {boardFor} from '../src/boards.ts';
test('board, component and compiler target must describe the same hardware',()=>{
 const p=newProject('nano');p.components[0].type='uno';assert.equal(validateProject(p).issues[0]?.code,'BOARD_MISMATCH');
 const q=newProject('nano');q.firmware.target='arduino:avr:uno';assert.equal(validateProject(q).issues[0]?.code,'TARGET_MISMATCH');
});
test('Nano uses the pinned core target and its actual 30 KiB application limit',()=>{
 const p=newProject('nano');assert.equal(p.board.applicationBytes,30720);assert.equal(p.firmware.target,'arduino:avr:nano:cpu=atmega328');
 const legacy=structuredClone(p);legacy.board.applicationBytes=32256;legacy.firmware.target='arduino:avr:nano';
 const normalized=parseProject(legacy);assert.equal(normalized.board.applicationBytes,30720);assert.equal(normalized.firmware.target,p.firmware.target);assert.equal(legacy.board.applicationBytes,32256);
});
test('ESP32 remains editable but is never identified as an AVR executable target',()=>{
 const p=newProject('esp32');assert.equal(validateProject(p).valid,true);assert.equal(boardFor(p).runnable,false);assert.equal(boardFor(p).engine,null);
});
