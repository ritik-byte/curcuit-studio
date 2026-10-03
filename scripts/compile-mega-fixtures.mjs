import{mkdir,writeFile}from'node:fs/promises';import{displayExample,megaDashboardExample}from'../packages/project-schema/src/display-examples.ts';
const base='http://127.0.0.1:8787/api/',headers={'Origin':'http://127.0.0.1:8787','X-Circuit-Client':'1','Content-Type':'application/json'};
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers,body:body?JSON.stringify(body):undefined});const v=await r.json();if(!r.ok)throw new Error(v.error);return v;}
headers['X-Circuit-Session']=(await api('session','POST')).token;
try{for(const kind of ['mega-dashboard','mega-gpio']){
 const p=megaDashboardExample();if(kind==='mega-gpio')p.firmware.files[0].content=`#ifndef ARDUINO_AVR_MEGA2560
#error Wrong board
#endif
volatile byte ram[4096];
void setup(){Serial.begin(115200);pinMode(53,OUTPUT);pinMode(22,INPUT_PULLUP);pinMode(8,OUTPUT);ram[4095]=77;}
void loop(){digitalWrite(53,digitalRead(22)==LOW);digitalWrite(8,HIGH);Serial.print(ram[4095]);Serial.print(',');Serial.println(analogRead(A15));delay(20);digitalWrite(8,LOW);delay(20);}
`;const source=p.firmware.files[0].content;let job=await api('builds','POST',{source,target:p.firmware.target});
 while(['queued','running'].includes(job.state)){await new Promise(r=>setTimeout(r,200));job=await api('builds/'+job.id);}
 if(job.state!=='succeeded')throw new Error(job.diagnostics||job.state);
 const dir='tests/fixtures/compiled/'+kind;await mkdir(dir,{recursive:true});await writeFile(dir+'/sketch.ino',source);await writeFile(dir+'/firmware.bin',Buffer.from(job.firmware,'base64'));await writeFile(dir+'/build.json',JSON.stringify({target:job.target,profile:job.profile,sourceHash:job.sourceHash,firmwareHash:job.firmwareHash,libraries:kind==='mega-dashboard'?{LiquidCrystal:'1.0.7'}:{}},null,2));console.log(kind+' compiled');
}}finally{await api('session','DELETE');}
