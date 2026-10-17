import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analogCircuit,analogSample,analogCsv,type AnalogResult} from '../../../packages/simulation-dc/src/analog.ts';
import {analogExample,analogExamples} from '../../../packages/project-schema/src/analog-examples.ts';
import {parseProject,newProject} from '../../../packages/project-schema/src/storage.ts';
import {dcLedExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {analogModels,newAnalogTypes,requiresAnalogAnalysis} from '../../../packages/project-schema/src/analog-models.ts';
import {temperatureExample} from '../../../packages/project-schema/src/temperature-examples.ts';
import {configureHardware} from '../src/hardware.ts';
import {continuityReading} from '../../../packages/simulation-dc/src/instruments.ts';

test('all analog examples preserve physical values, connections and ground through project round trip',()=>{
 for(const example of analogExamples){const p=analogExample(example.id),c=analogCircuit(JSON.parse(JSON.stringify(p)));assert.deepEqual(c.project,p);assert.ok(c.elements.length>0);assert.ok(c.elements.some(e=>e.nodes.includes(0)));assert.ok(requiresAnalogAnalysis(p.components));}
});
test('analog parameter schema rejects nonfinite, out-of-range, fractional enums and unknown properties',()=>{
 for(const type of newAnalogTypes){
  const p=analogExample('rc'),part=p.components.find(c=>c.id==='c')!;part.type=type;part.properties={};p.wires=p.wires.filter(w=>w.from.componentId!=='c'&&w.to.componentId!=='c');parseProject(p);
  for(const [key,spec]of Object.entries(analogModels[type].parameters)){
   part.properties={[key]:spec.min};parseProject(p);part.properties={[key]:spec.max};parseProject(p);
   for(const value of [NaN,Infinity,spec.min-Math.max(Math.abs(spec.min)*.01,1),spec.max+Math.max(Math.abs(spec.max)*.01,1)]){part.properties={[key]:value};assert.throws(()=>parseProject(p));}
   if(spec.integer){part.properties={[key]:.5};assert.throws(()=>parseProject(p));}
  }
  part.properties={unrecognized:1};assert.throws(()=>parseProject(p));
 }
});
test('analog converter preserves series junctions, saved contacts and implicit battery reference',()=>{
 const p=dcLedExample(),open=analogCircuit(p);assert.equal(open.elements.find(e=>e.id==='button')!.parameters.resistanceOhms,1e12);
 const resistor=open.elements.find(e=>e.id==='resistor')!,led=open.elements.find(e=>e.id==='led')!;assert.equal(resistor.nodes[1],led.nodes[0]);assert.equal(open.terminals['battery:-'],0);
 p.components.find(c=>c.id==='battery')!.properties.internalResistanceOhms=2;const sag=analogCircuit(p);assert.equal(sag.elements.find(e=>e.id==='battery internal')!.parameters.resistanceOhms,2);
 assert.notEqual(sag.elements.find(e=>e.id==='battery')!.nodes[0],sag.terminals['battery:+']);
});
test('unsupported and ungrounded circuits fail rather than silently omitting components',()=>{
 assert.throws(()=>analogCircuit(newProject('uno')),/co-simulation/);
 const p=analogExample('rc');p.components=p.components.filter(c=>c.type!=='analog-ground');p.wires=p.wires.filter(w=>w.from.componentId!=='ground'&&w.to.componentId!=='ground');assert.throws(()=>analogCircuit(p),/ground/);
 const invalid=dcLedExample();invalid.components.push({id:'sensor',type:'ultrasonic',modelVersion:'1.0.0',rotation:0,position:{x:0,y:0},properties:{}});assert.throws(()=>analogCircuit(invalid),/No analog model/);
});
test('analysis cursor feeds real terminal probes and CSV preserves complex values',()=>{
 const c=analogCircuit(analogExample('rc'));
 const r:AnalogResult={engine:'ngspice',modelRevision:'test',mode:'tran',variables:[{name:'time',unit:'time'},{name:'v(1)',unit:'voltage'},{name:'v(2)',unit:'voltage'},{name:'i(vsense1)',unit:'current'}],values:[[.001,1,.632,.000368]],currents:{r:'i(vsense1)'},diagnostics:'',netlist:''};
 const snapshot=analogSample(c,r,0)!;assert.equal(snapshot.terminals['c:1'].voltageV,.632);assert.equal(snapshot.branches[0].currentMa,.368);assert.ok(snapshot.branches[0].powerW!>0);
 r.imaginary=[[0,0,-.5,0]];assert.equal(analogSample(c,r,0),undefined);assert.match(analogCsv(r),/v\(2\) real,v\(2\) imaginary/);assert.match(analogCsv(r),/0.632,-0.5/);
});
test('AVR refuses analog-only sensor settings and continuity uses configured winding resistance',()=>{
 const p=temperatureExample(),sensor=p.components.find(c=>c.type==='tmp36')!;
 sensor.properties.noiseRmsV=.001;assert.throws(()=>configureHardware(p),/ANALOG_PROFILE_ONLY/);
 const rlc=analogExample('rlc');assert.equal(continuityReading(rlc,'l:1','l:2').value,.1);
 const motor=analogExample('motor');motor.components.find(c=>c.id==='motor')!.properties.windingResistanceOhms=27;
 assert.equal(continuityReading(motor,'motor:+','motor:-').value,27);
});
