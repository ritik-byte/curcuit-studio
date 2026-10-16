import {test} from 'node:test';
import assert from 'node:assert/strict';
import {interactiveSensorExample,interactiveSensorLabs} from '../src/interactive-sensor-examples.ts';
import {sceneSensorInputs,sceneSensorCenter,personInView,sceneMotion} from '../src/sensor-scene.ts';
import {rangeSceneFor,validRangeScene} from '../src/range-scene.ts';
import {parseProject} from '../src/storage.ts';
test('light follows lamp position, power and opaque shadows independently of unrelated sources',()=>{
 const p=interactiveSensorExample('light'),s=p.components[1],scene=rangeSceneFor(p)!,original=sceneSensorInputs(s,scene).lux;
 const c=sceneSensorCenter(s),lamp=scene.objects[0];lamp.x=c.x-20;lamp.y=c.y-50;assert.ok(sceneSensorInputs(s,scene).lux>original);
 lamp.on=false;assert.equal(sceneSensorInputs(s,scene).lux,10);lamp.on=true;
 scene.objects[1]={id:'shadow',name:'Shadow',kind:'box',x:c.x-10,y:c.y-20,width:20,height:5};assert.equal(sceneSensorInputs(s,scene).lux,10);
 scene.objects[1].on=false;assert.ok(sceneSensorInputs(s,scene).lux>original);
});
test('heat and humidity fields affect independent channels, respect domains and combine sources',()=>{
 const p=interactiveSensorExample('climate'),s=p.components[1],scene=rangeSceneFor(p)!,before=sceneSensorInputs(s,scene),c=sceneSensorCenter(s);
 scene.objects[0].x=c.x-20;scene.objects[0].y=c.y-20;const hot=sceneSensorInputs(s,scene);assert.equal(hot.temperatureC,80);assert.equal(hot.humidityPercent,before.humidityPercent);
 scene.objects[1].x=c.x-20;scene.objects[1].y=c.y-20;assert.equal(sceneSensorInputs(s,scene).humidityPercent,100);
 scene.objects.forEach(o=>o.on=false);scene.ambient={temperatureC:-40,humidityPercent:0};assert.deepEqual(sceneSensorInputs(s,scene),{temperatureC:-40,humidityPercent:0});
});
test('gas source proximity and power change a bounded generic level',()=>{
 const p=interactiveSensorExample('gas'),s=p.components[1],scene=rangeSceneFor(p)!,before=sceneSensorInputs(s,scene).value,c=sceneSensorCenter(s);
 scene.objects[0].x=c.x-20;scene.objects[0].y=c.y-20;assert.equal(sceneSensorInputs(s,scene).value,1000);assert.ok(before<512);
 scene.objects[0].on=false;assert.equal(sceneSensorInputs(s,scene).value,0);scene.ambient={gasLevel:1023};assert.equal(sceneSensorInputs(s,scene).value,1023);
});
test('PIR responds only to changed enabled persons in its rotated, bounded zone',()=>{
 const p=interactiveSensorExample('motion'),s=p.components[1],before=rangeSceneFor(p)!,after=structuredClone(before),person=after.objects[0],c=sceneSensorCenter(s);
 assert.equal(personInView(s,person),false);person.x=c.x-20;person.y=c.y-120;assert.equal(sceneMotion(s,before,after),true);assert.equal(sceneMotion(s,after,after),false);
 person.on=false;assert.equal(personInView(s,person),false);person.on=true;person.y=c.y+20;assert.equal(personInView(s,person),false);
 s.rotation=90;const rotated=sceneSensorCenter(s);person.x=rotated.x+100;person.y=rotated.y-20;assert.equal(personInView(s,person),true);
 person.x+=400;assert.equal(personInView(s,person),false);
});
test('all interactive examples round-trip, while invalid source settings and ambient inputs fail validation',()=>{
 for(const lab of interactiveSensorLabs){const p=interactiveSensorExample(lab.kind);assert.ok(parseProject(JSON.parse(JSON.stringify(p))));assert.ok(p.components.some(c=>c.type.startsWith('lcd')));}
 const scene=rangeSceneFor(interactiveSensorExample('light'))!;
 for(const bad of [{...scene,ambient:{temperatureC:81}},{...scene,objects:[{...scene.objects[0],kind:'unknown'}]},{...scene,objects:[{...scene.objects[0],intensity:101}]},{...scene,ambient:{unknown:1}}])assert.equal(validRangeScene(bad),false);
});
