import {sensorExample} from './examples.ts';
import {environmentExample} from './environment-examples.ts';
import {temperatureExample} from './temperature-examples.ts';
import {parseProject,type Project} from './storage.ts';
import {writeRangeScene,type RangeScene} from './range-scene.ts';
import {sceneSensorCenter,sourceFor} from './sensor-scene.ts';
export const interactiveSensorLabs=[
 {kind:'light',name:'Light and shadow testing',description:'Move a lamp, switch it off or place a box in its path. Read the photoresistor through Arduino ADC and LCD.'},
 {kind:'motion',name:'PIR motion testing',description:'Move a person into the detection zone. Watch the motion indication and its two-second hold on the LCD.'},
 {kind:'temperature',name:'Temperature source testing',description:'Move a heater near LM35, TMP36 and NTC sensors. Compare their independently measured temperatures.'},
 {kind:'climate',name:'DHT22 climate testing',description:'Move a heater and humidifier. The DHT library reads changing temperature and humidity on the LCD.'},
 {kind:'gas',name:'MQ-2 gas leak testing',description:'Move a gas source toward the sensor. Compare its analog level and the threshold alarm on the LCD.'},
] as const;
export type InteractiveSensorKind=typeof interactiveSensorLabs[number]['kind'];
function attachLcd(p:Project,rows:number){
 p.components.push({id:'display',type:rows===4?'lcd2004':'lcd1602',modelVersion:'1.0.0',position:{x:760,y:280},rotation:0,properties:{}});
 for(const [pin,boardPin]of [['VDD','5V'],['VSS','GND'],['VO','GND'],['RW','GND'],['A','5V'],['K','GND'],['RS','D12'],['E','D11'],['D4','D5'],['D5','D4'],['D6','D3'],['D7','D6']])p.wires.push({id:'display-'+pin,from:{componentId:'display',pinId:pin},to:{componentId:'uno',pinId:boardPin}});
}
export function interactiveSensorExample(kind:InteractiveSensorKind):Project {
 const p=kind==='light'?sensorExample('photoresistor'):kind==='motion'?sensorExample('pir'):kind==='temperature'?temperatureExample():environmentExample(kind==='climate'?'dht22':'mq2');
 p.title=interactiveSensorLabs.find(l=>l.kind===kind)!.name;p.components[0].position={x:40,y:350};
 const sensors=p.components.slice(1);sensors.forEach((s,i)=>{s.position={x:400+i*210,y:420};});
 if(kind==='temperature')p.components[2].position={x:400,y:620};
 if(kind==='temperature')p.components[3].position={x:600,y:620};
 const first=sensors[0],source=sourceFor(first),center=sceneSensorCenter(first);
 if(kind!=='motion')source.y-=200;
 const scene:RangeScene={version:1,enabled:true,ambient:{temperatureC:24,humidityPercent:40,lightLux:10,gasLevel:0},objects:[source]};
 if(kind==='light')scene.objects.push({id:'blocker-1',name:'Shadow box',kind:'box',x:center.x-150,y:center.y-120,width:40,height:80});
 if(kind==='climate')scene.objects.push({id:'source-2',name:'Humidifier',kind:'humidifier',x:center.x-220,y:center.y-220,width:40,height:40,intensity:100,on:true});
 writeRangeScene(p,scene);attachLcd(p,kind==='temperature'?4:2);
 const header='#include <LiquidCrystal.h>\nLiquidCrystal lcd(12, 11, 5, 4, 3, 6);\n';
 if(kind==='climate')p.firmware.files[0].content=header+p.firmware.files[0].content
  .replace('  Serial.begin(115200);','  Serial.begin(115200);\n  lcd.begin(16, 2);')
  .replace('  else {','  else {\n    lcd.setCursor(0, 0); lcd.print("T: "); lcd.print(temperature, 1); lcd.print(" C    ");\n    lcd.setCursor(0, 1); lcd.print("RH: "); lcd.print(humidity, 1); lcd.print(" %    ");');
 else if(kind==='temperature')p.firmware.files[0].content=header+p.firmware.files[0].content
  .replace('void setup() { Serial.begin(115200); }','void setup() { Serial.begin(115200); lcd.begin(20, 4); lcd.setCursor(0, 3); lcd.print("Move the heater"); }')
  .replace('  delay(100);','  lcd.setCursor(0, 0); lcd.print("LM35: "); lcd.print(lmC, 1); lcd.print(" C   ");\n  lcd.setCursor(0, 1); lcd.print("TMP36: "); lcd.print(tmpC, 1); lcd.print(" C   ");\n  lcd.setCursor(0, 2); lcd.print("NTC: "); lcd.print(ntcC, 1); lcd.print(" C   ");\n  delay(100);');
 else if(kind==='gas')p.firmware.files[0].content=header+`void setup(){Serial.begin(115200);pinMode(2,INPUT);lcd.begin(16,2);}
void loop(){
 int value=analogRead(A0);bool alarm=digitalRead(2)==LOW;
 Serial.print("Level: ");Serial.print(value);Serial.print(", Alarm: ");Serial.println(alarm?"ON":"OFF");
 lcd.setCursor(0,0);lcd.print("Gas ADC: ");lcd.print(value);lcd.print("    ");
 lcd.setCursor(0,1);lcd.print(alarm?"Alarm: ON       ":"Alarm: OFF      ");delay(100);
}
`;
 else if(kind==='light')p.firmware.files[0].content=header+`void setup(){Serial.begin(115200);lcd.begin(16,2);lcd.print("Light ADC:");}
void loop(){int value=analogRead(A0);Serial.print("Light ADC: ");Serial.println(value);lcd.setCursor(0,1);lcd.print(value);lcd.print("    ");delay(100);}
`;
 else p.firmware.files[0].content=header+`void setup(){Serial.begin(115200);pinMode(2,INPUT);lcd.begin(16,2);lcd.print("PIR motion:");}
void loop(){bool motion=digitalRead(2)==HIGH;Serial.println(motion?"Motion":"Clear");lcd.setCursor(0,1);lcd.print(motion?"Motion          ":"Clear           ");delay(100);}
`;
 return parseProject(p);
}
