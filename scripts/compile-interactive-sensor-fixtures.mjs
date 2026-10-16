import {mkdir,writeFile} from 'node:fs/promises';
import {interactiveSensorLabs,interactiveSensorExample} from '../packages/project-schema/src/interactive-sensor-examples.ts';
const base='http://127.0.0.1:8787/api/',headers={Origin:'http://127.0.0.1:8787','X-Circuit-Client':'1','Content-Type':'application/json'};
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers,body:body?JSON.stringify(body):undefined});const v=await r.json();if(!r.ok)throw new Error(v.error);return v;}
headers['X-Circuit-Session']=(await api('session','POST')).token;
try{for(const {kind}of interactiveSensorLabs){
 const p=interactiveSensorExample(kind),source=p.firmware.files[0].content;let job=await api('builds','POST',{source,target:p.firmware.target});const deadline=Date.now()+70000;
 while(['queued','running'].includes(job.state)&&Date.now()<deadline){await new Promise(r=>setTimeout(r,200));job=await api('builds/'+job.id);}
 if(job.state!=='succeeded')throw new Error(job.diagnostics||job.state);
 const dir='tests/fixtures/compiled/scene-'+kind;await mkdir(dir,{recursive:true});await writeFile(dir+'/sketch.ino',source);await writeFile(dir+'/firmware.bin',Buffer.from(job.firmware,'base64'));
 await writeFile(dir+'/build.json',JSON.stringify({target:job.target,profile:job.profile,sourceHash:job.sourceHash,firmwareHash:job.firmwareHash,libraries:{LiquidCrystal:'1.0.7',...(kind==='climate'?{'DHT sensor library':'1.4.7'}:{})}},null,2));console.log('scene '+kind+' compiled');
}}finally{await api('session','DELETE');}
