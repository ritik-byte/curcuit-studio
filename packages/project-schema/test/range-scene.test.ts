import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ultrasonicExample} from '../src/examples.ts';
import {objectTestingExample} from '../src/object-testing-example.ts';
import {parseProject} from '../src/storage.ts';
import {RANGE_SCENE_KEY,rangeSceneFor,writeRangeScene,validRangeScene,targetFor,sensorPose,measureScene,type RangeScene} from '../src/range-scene.ts';
const sensor=()=>ultrasonicExample().components[1];
const scene=(distance=50):RangeScene=>({version:1,enabled:true,objects:[targetFor(sensor(),'target-1',distance)]});
test('target surface distance follows placement and nearest object occludes a farther object',()=>{
 const s=sensor(),world=scene();assert.equal(measureScene(s,world).distanceCm,50);
 world.objects[0].y+=30;assert.equal(measureScene(s,world).distanceCm,20);
 world.objects.push(targetFor(s,'farther',100));assert.equal(measureScene(s,world).objectId,'target-1');
 world.objects[0].x+=150;assert.equal(measureScene(s,world).objectId,'farther');assert.equal(measureScene(s,world).distanceCm,100);
});
test('targets behind, outside the cone, too close and beyond maximum range produce no echo',()=>{
 const s=sensor(),pose=sensorPose(s);
 for(const distance of [1,401])assert.equal(measureScene(s,scene(distance)).distanceCm,0);
 const behind=scene();behind.objects[0].y=pose.y+10;assert.equal(measureScene(s,behind).distanceCm,0);
 const outside=scene();outside.objects[0].x+=100;assert.equal(measureScene(s,outside).distanceCm,0);
 assert.equal(measureScene(s,{version:1,enabled:true,objects:[]}).distanceCm,0);
 for(const distance of [2,10,100,400])assert.equal(measureScene(s,scene(distance)).distanceCm,distance);
});
test('sensor rotations transform the sensing direction and different sensors resolve independently',()=>{
 for(const rotation of [0,90,180,270]){const s=sensor();s.rotation=rotation;const world:RangeScene={version:1,enabled:true,objects:[targetFor(s,'target',75)]};assert.equal(measureScene(s,world).distanceCm,75);}
 const a=sensor(),b=sensor();b.position.x+=300;const world=scene();assert.equal(measureScene(a,world).distanceCm,50);assert.equal(measureScene(b,world).distanceCm,0);
});
test('wide targets partially crossing the sensing cone are detected at the nearest clipped surface',()=>{
 const s=sensor(),pose=sensorPose(s),world:RangeScene={version:1,enabled:true,objects:[{id:'wall',name:'Wall',x:pose.x+5,y:pose.y-120,width:40,height:20}]};
 const measured=measureScene(s,world);assert.equal(measured.objectId,'wall');assert.ok(measured.distanceCm>100&&measured.distanceCm<101);
});
test('scene objects round trip with the project, and malformed or unbounded scenes are rejected',()=>{
 const p=objectTestingExample(),loaded=parseProject(JSON.parse(JSON.stringify(p)));assert.deepEqual(rangeSceneFor(loaded),rangeSceneFor(p));
 for(const bad of [{version:2,enabled:true,objects:[]},{version:1,enabled:true,objects:Array(33).fill(scene().objects[0])},{version:1,enabled:true,objects:[{...scene().objects[0],width:-1}]},{version:1,enabled:true,objects:[{...scene().objects[0],x:Infinity}]}])assert.equal(validRangeScene(bad),false);
 p.extensions![RANGE_SCENE_KEY]={version:1,enabled:true,objects:[{...scene().objects[0],width:0}]};assert.throws(()=>parseProject(p),/INVALID_RANGE_SCENE/);
 const original=scene(),other=ultrasonicExample();writeRangeScene(other,original);original.objects[0].y=0;assert.notEqual(rangeSceneFor(other)!.objects[0].y,0);
});
