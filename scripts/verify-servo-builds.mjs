import {mkdir,writeFile} from 'node:fs/promises';
import {servoLibraryExample} from '../packages/project-schema/src/robotics-examples.ts';
import {newProject,newBoardProject,parseProject} from '../packages/project-schema/src/storage.ts';
const headers={Origin:'http://127.0.0.1:8787','X-Circuit-Client':'1','Content-Type':'application/json'};
async function api(path,method='GET',body){const r=await fetch('http://127.0.0.1:8787/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const v=await r.json();if(!r.ok)throw new Error(v.error);return v;}
function boardProject(board){
 const p=servoLibraryExample(),base=board==='mega'?newBoardProject('mega'):newProject(board),old=p.components[0].id;
 p.board=base.board;p.firmware.target=base.firmware.target;p.components[0]=base.components[0];
 for(const w of p.wires)for(const end of [w.from,w.to])if(end.componentId===old)end.componentId=base.components[0].id;
 return parseProject(p);
}
function many(board,count){
 const p=board==='mega'?newBoardProject('mega'):newProject(board),id=p.components[0].id;
 for(let i=0;i<count;i++){
  p.components.push({id:'servo-'+i,type:'servo',modelVersion:'1.0.0',position:{x:350+i%6*150,y:Math.floor(i/6)*150},rotation:0,properties:{}});
  for(const [pin,to]of [['V+','5V'],['GND','GND'],['PWM','D'+(i+2)]])p.wires.push({id:'wire-'+p.wires.length,from:{componentId:'servo-'+i,pinId:pin},to:{componentId:id,pinId:to}});
 }
 p.firmware.files[0].content=`#include <Servo.h>\nServo motors[${count}];\nvoid setup(){for(int i=0;i<${count};i++){motors[i].attach(i+2,500,2500);motors[i].writeMicroseconds(750+i*30);}}\nvoid loop(){delay(20);}\n`;
 return parseProject(p);
}
const lifecycle=`#include <Servo.h>
Servo a,b;
void setup(){
 a.attach(13,500,2500); b.attach(12,500,2500);
 a.writeMicroseconds(750); b.writeMicroseconds(2250);
 delay(80); a.detach();
 delay(80); b.writeMicroseconds(1500); a.attach(13,500,2500); a.writeMicroseconds(1250);
}
void loop(){delay(20);}
`;
headers['X-Circuit-Session']=(await api('session','POST')).token;const results=[];
try{
 const cases=[...['uno','nano','mega'].map(b=>['dual-'+b,boardProject(b)]),['many-uno',many('uno',12)],['many-mega',many('mega',48)],...['uno','mega'].map(b=>{const p=boardProject(b);p.firmware.files[0].content=lifecycle;return ['lifecycle-'+b,p];})];
 for(const [name,project]of cases){
  const source=project.firmware.files[0].content,target=project.firmware.target;let job=await api('builds','POST',{source,target});const start=Date.now();
  while(['queued','running'].includes(job.state)){if(Date.now()-start>90000)throw new Error('Build timeout');await new Promise(r=>setTimeout(r,150));job=await api('builds/'+job.id);}
  if(job.state!=='succeeded')throw new Error(name+': '+job.diagnostics);
  const evidence={name,target,state:job.state,sourceHash:job.sourceHash,firmwareHash:job.firmwareHash,library:'Servo 1.3.0'};
  const dir='tests/fixtures/compiled/servo-library-'+name;await mkdir(dir,{recursive:true});
  await writeFile(dir+'/sketch.ino',source);await writeFile(dir+'/project.json',JSON.stringify(project,null,2));await writeFile(dir+'/firmware.bin',Buffer.from(job.firmware,'base64'));await writeFile(dir+'/build.json',JSON.stringify(evidence,null,2));results.push(evidence);console.log(name+' compiled');
 }
}finally{await api('session','DELETE');}
await writeFile('docs/evidence/servo-library-builds.json',JSON.stringify({recordedAt:new Date().toISOString(),results},null,2));
