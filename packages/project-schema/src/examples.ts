import {newProject,parseProject,type Project} from './storage.ts';
export function sensorExample(kind:'potentiometer'|'photoresistor'|'pir',board:'uno'|'nano'='uno'):Project {
 const p=newProject(board==='nano'?'nano':'blank');
 p.title=(board==='nano'?'Nano':'Uno')+' · '+(kind==='potentiometer'?'Analog dial':kind==='photoresistor'?'Light meter':'Motion detector');
 p.components.push({id:kind,type:kind,modelVersion:'1.0.0',position:{x:380,y:180},rotation:0,properties:kind==='potentiometer'?{value:512}:kind==='photoresistor'?{lux:10}:{motion:false}});
 for(const [sensorPin,boardPin]of [['VCC','5V'],['GND','GND'],[kind==='pir'?'OUT':'SIG',kind==='pir'?'D2':'A0']])p.wires.push({id:'sensor-'+sensorPin,from:{componentId:kind,pinId:sensorPin},to:{componentId:board,pinId:boardPin}});
 p.firmware.files[0].content=kind==='pir'?
 '// Powered PIR: HIGH means motion detected.\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, INPUT);\n}\nvoid loop() {\n  Serial.println(digitalRead(2) == HIGH ? "Motion" : "Clear");\n  delay(100);\n}\n':
 '// Adjust the sensor while running; observe real ADC conversions.\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(13, OUTPUT);\n}\nvoid loop() {\n  int value = analogRead(A0);\n  Serial.println(value);\n  digitalWrite(13, value > 512);\n  delay(20);\n}\n';
 return parseProject(p);
}
