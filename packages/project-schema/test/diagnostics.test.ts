import{test}from'node:test';import assert from'node:assert/strict';import{parseDiagnostics}from'../../../apps/web/src/diagnostics.ts';
test('compiler diagnostics retain sketch locations and ignore unrelated library files',()=>{
 assert.deepEqual(parseDiagnostics('/scratch/sketch/sketch.ino:8:3: error: expected semicolon\r\nC:\\build\\sketch.ino:12:1: warning: unused value\n/core/Print.cpp:2:4: error: other file'),[
  {line:8,column:3,severity:'error',message:'expected semicolon'},{line:12,column:1,severity:'warning',message:'unused value'}]);
 assert.deepEqual(parseDiagnostics('sketch.ino:0:0: error: invalid location\nBuild complete'),[]);
});
