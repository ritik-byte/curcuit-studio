import {newProject,parseProject,type Project} from './storage.ts';
export function temperatureExample():Project {
 const p=newProject('uno');p.title='Temperature lab · LM35, TMP36 and NTC';p.components[0].position={x:60,y:150};
 for(const [i,type]of ['lm35','tmp36','ntc'].entries()){
  p.components.push({id:type,type,modelVersion:'1.0.0',position:{x:430+i*230,y:100},rotation:0,properties:{temperatureC:25}});
  for(const [a,b,color]of [['VCC',type==='lm35'?'5V':'3.3V','#dc2626'],['GND','GND2','#334155'],['OUT','A'+i,'#0d9488']]){
   const x=430+i*230,lane=(a==='VCC'?360:a==='GND'?420:480)+i*16;
   const escape=a==='GND'?x+195:x-(a==='VCC'?20:35),y=a==='OUT'?150:135;
   const boardX=a==='VCC'?(type==='lm35'?136:123):a==='GND'?149:193+i*13;
   p.wires.push({id:type+'-'+a,from:{componentId:type,pinId:a},to:{componentId:'uno',pinId:b},color,points:[{x:escape,y},{x:escape,y:lane},{x:boardX,y:lane}]});
  }
 }
 p.firmware.files[0].content=`// Change each sensor's Temperature in Properties while running.
// ADC reference is the Uno's fixed 5V rail; NTC and TMP36 use a 3.3V supply.
void setup() { Serial.begin(115200); }
void loop() {
  int lm = analogRead(A0), tmp = analogRead(A1), ntc = analogRead(A2);
  float lmC = lm * 5.0 / 1024.0 * 100.0;
  float tmpC = (tmp * 5.0 / 1024.0 - 0.5) * 100.0;
  float v = ntc * 5.0 / 1024.0;
  float resistance = 10000.0 * v / (3.3 - v);
  float ntcC = 1.0 / (1.0 / 298.15 + log(resistance / 10000.0) / 3380.0) - 273.15;
  Serial.print("ADC "); Serial.print(lm); Serial.print(','); Serial.print(tmp); Serial.print(','); Serial.println(ntc);
  Serial.print("C "); Serial.print(lmC); Serial.print(','); Serial.print(tmpC); Serial.print(','); Serial.println(ntcC);
  delay(100);
}
`;
 return parseProject(p);
}
