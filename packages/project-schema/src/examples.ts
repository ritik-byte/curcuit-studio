import {newProject,parseProject,type Project} from './storage.ts';
export function ultrasonicExample():Project {
 const p=newProject('uno');p.title='Ultrasonic distance';
 p.components.push({id:'ultrasonic',type:'ultrasonic',modelVersion:'1.0.0',position:{x:400,y:180},rotation:0,properties:{distanceCm:50}});
 for(const [sensorPin,boardPin]of [['VCC','5V'],['GND','GND'],['TRIG','D9'],['ECHO','D10']])p.wires.push({id:'ultrasonic-'+sensorPin,from:{componentId:'ultrasonic',pinId:sensorPin},to:{componentId:'uno',pinId:boardPin}});
 p.firmware.files[0].content=`// HC-SR04: TRIG D9, ECHO D10, VCC 5V, GND.
// Change Distance in Properties during Run. Zero simulates no echo.
void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
}
void loop() {
  digitalWrite(9, LOW);
  delayMicroseconds(2);
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  unsigned long duration = pulseInLong(10, HIGH, 30000UL);
  if (duration == 0) Serial.println("No echo");
  else {
    Serial.print("Distance: ");
    Serial.print((duration + 29) / 58);
    Serial.println(" cm");
  }
  delay(65);
}
`;
 return parseProject(p);
}
export function breadboardExample():Project{
 const p=newProject('blink');p.title='Breadboard blink';p.components.push({id:'breadboard',type:'breadboard',modelVersion:'1.0.0',position:{x:340,y:430},rotation:0,properties:{}});
 p.wires=p.wires.flatMap((w,i)=>[{id:w.id+'-in',from:w.from,to:{componentId:'breadboard',pinId:'a'+(i+1)}},{id:w.id+'-out',from:{componentId:'breadboard',pinId:'e'+(i+1)},to:w.to}]);return parseProject(p);
}
export function sensorExample(kind:'potentiometer'|'photoresistor'|'pir',board:'uno'|'nano'='uno'):Project {
 const p=newProject(board==='nano'?'nano':'uno');
 p.title=(board==='nano'?'Nano':'Uno')+' · '+(kind==='potentiometer'?'Analog dial':kind==='photoresistor'?'Light meter':'Motion detector');
 p.components.push({id:kind,type:kind,modelVersion:'1.0.0',position:{x:380,y:180},rotation:0,properties:kind==='potentiometer'?{value:512}:kind==='photoresistor'?{lux:10}:{motion:false}});
 for(const [sensorPin,boardPin]of [['VCC','5V'],['GND','GND'],[kind==='pir'?'OUT':'SIG',kind==='pir'?'D2':'A0']])p.wires.push({id:'sensor-'+sensorPin,from:{componentId:kind,pinId:sensorPin},to:{componentId:board,pinId:boardPin}});
 p.firmware.files[0].content=kind==='pir'?
 '// Powered PIR: HIGH means motion detected.\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, INPUT);\n}\nvoid loop() {\n  Serial.println(digitalRead(2) == HIGH ? "Motion" : "Clear");\n  delay(100);\n}\n':
 '// Adjust the sensor while running; observe real ADC conversions.\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(13, OUTPUT);\n}\nvoid loop() {\n  int value = analogRead(A0);\n  Serial.println(value);\n  digitalWrite(13, value > 512);\n  delay(20);\n}\n';
 return parseProject(p);
}

export function alternatingLedsExample():Project {
 const p=newProject('uno');p.title='Red and green LEDs';p.components[0].position={x:40,y:160};
 for(const [id,type,x,y,properties]of [
  ['red','led',540,70,{color:'red'}],['green','led',540,250,{color:'green'}],
  ['resistor-red','resistor',370,70,{resistanceOhms:220}],['resistor-green','resistor',370,250,{resistanceOhms:220}],
  ['breadboard','breadboard',740,110,{}]
 ] as const)p.components.push({id,type,modelVersion:'1.0.0',position:{x,y},rotation:0,properties});
 const wire=(from:string,to:string,color:string)=>{const [a,ap]=from.split(':'),[b,bp]=to.split(':');p.wires.push({id:'wire-'+p.wires.length,from:{componentId:a,pinId:ap},to:{componentId:b,pinId:bp},color});};
 for(const [name,pin,hole,color]of [['red','D13','b1','#dc2626'],['green','D12','c1','#0d9488']]){
  wire('uno:'+pin,'resistor-'+name+':1',color);wire('resistor-'+name+':2',name+':A',color);wire(name+':K','breadboard:'+hole,'#334155');
 }
 wire('uno:GND','breadboard:a1','#334155');
 p.firmware.files[0].content=`// Two independent LED branches share the breadboard ground strip.
const int redLED = 13;
const int greenLED = 12;
void setup() {
  pinMode(redLED, OUTPUT);
  pinMode(greenLED, OUTPUT);
}
void loop() {
  digitalWrite(redLED, HIGH);
  digitalWrite(greenLED, LOW);
  delay(1000);
  digitalWrite(redLED, LOW);
  digitalWrite(greenLED, HIGH);
  delay(1000);
}
`;
 return parseProject(p);
}
