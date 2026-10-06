import{newProject,parseProject,type Project}from'./storage.ts';
import{parts}from'./catalog.ts';
export function servoLibraryExample():Project{
 const p=roboticsExample('servo');p.title='Servo library · dual control';
 p.components.find(c=>c.id==='servo')!.position={x:440,y:40};
 p.components.push({id:'servo-secondary',type:'servo',modelVersion:'1.0.0',position:{x:620,y:170},rotation:0,properties:{}});
 for(const [pin,boardPin]of [['V+','5V'],['GND','GND'],['PWM','D12']])p.wires.push({id:'secondary-'+pin.replace('+','power'),from:{componentId:'servo-secondary',pinId:pin},to:{componentId:'uno',pinId:boardPin}});
 p.firmware.files[0].content=`#include <Servo.h>

// Two independent servos: signals D13 and D12; shared 5V and GND.
// Knob: A0, 5V, GND. Match ByteLab's 500..2500 us servo calibration.
// Real servo supplies must be sized for their load; current is not modeled here.
Servo leftServo;
Servo rightServo;
void setup() {
  Serial.begin(115200);
  leftServo.attach(13, 500, 2500);
  rightServo.attach(12, 500, 2500);
  Serial.println("Servo control ready");
}
void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  leftServo.write(angle);
  rightServo.write(180 - angle);
  delay(20);
}
`;
 return parseProject(p);
}
export const roboticsSketches={
 servo:`// Servo control pulses: 500..2500 us over a 20 ms frame.
// The potentiometer controls the commanded position.
void setup() { pinMode(13, OUTPUT); Serial.begin(115200); }
void loop() {
  int value = analogRead(A0);
  int pulse = map(value, 0, 1023, 500, 2500);
  digitalWrite(13, HIGH);
  delayMicroseconds(pulse);
  digitalWrite(13, LOW);
  delayMicroseconds(20000 - pulse);
  Serial.println(map(value, 0, 1023, 0, 180));
}
`,
 stepper:`// A4988 STEP=D13, DIR=D12. 200 full steps per revolution.
void setup() { pinMode(13, OUTPUT); pinMode(12, OUTPUT); Serial.begin(115200); }
void loop() {
  for (int direction = 1; direction >= 0; direction--) {
    digitalWrite(12, direction);
    for (int step = 0; step < 20; step++) {
      digitalWrite(13, HIGH); delayMicroseconds(10);
      digitalWrite(13, LOW); delay(10);
    }
    Serial.println(direction ? "Forward 20" : "Back 20");
    delay(100);
  }
}
`,
 relay:`// Active-HIGH relay module controlled by a pull-up button.
void setup() { pinMode(13, OUTPUT); pinMode(2, INPUT_PULLUP); Serial.begin(115200); }
void loop() {
  bool on = digitalRead(2) == LOW;
  digitalWrite(13, on);
  Serial.println(on ? "COM connected to NO" : "COM connected to NC");
  delay(50);
}
`,
};
export function roboticsExample(kind:keyof typeof roboticsSketches):Project{
 const p=newProject('uno');p.title=kind==='servo'?'Servo knob':kind==='stepper'?'Stepper direction control':'Button relay control';
 function add(type:string,x:number,y:number){p.components.push({id:type,type,modelVersion:'1.0.0',position:{x,y},rotation:0,properties:{...parts[type].defaults}});}
 function wire(a:string,b:string){const[c,pin]=a.split(':'),[d,pin2]=b.split(':');p.wires.push({id:'wire-'+p.wires.length,from:{componentId:c,pinId:pin},to:{componentId:d,pinId:pin2}});}
 if(kind==='servo'){
  add('servo',440,70);add('potentiometer',400,290);
  for(const[a,b]of [['servo:V+','uno:5V'],['servo:GND','uno:GND'],['servo:PWM','uno:D13'],['potentiometer:VCC','uno:5V'],['potentiometer:GND','uno:GND'],['potentiometer:SIG','uno:A0']])wire(a,b);
 }else if(kind==='relay'){
  add('relay',400,80);add('button',400,280);
  for(const[a,b]of [['relay:VCC','uno:5V'],['relay:GND','uno:GND'],['relay:IN','uno:D13'],['button:1','uno:D2'],['button:2','uno:GND']])wire(a,b);
 }else{
  p.components[0].position={x:20,y:100};add('a4988',310,50);add('stepper',560,80);add('supply12',350,310);
  for(const[a,b]of [['a4988:VDD','uno:5V'],['a4988:GND','uno:GND'],['a4988:GND2','uno:GND'],['a4988:VMOT','supply12:+'],['supply12:-','uno:GND'],['a4988:RESET','uno:5V'],['a4988:SLEEP','uno:5V'],['a4988:STEP','uno:D13'],['a4988:DIR','uno:D12'],['a4988:ENABLE','uno:GND'],['a4988:MS1','uno:GND'],['a4988:MS2','uno:GND'],['a4988:MS3','uno:GND'],['a4988:1B','stepper:B-'],['a4988:1A','stepper:B+'],['a4988:2A','stepper:A+'],['a4988:2B','stepper:A-']])wire(a,b);
 }
 p.firmware.files[0].content=roboticsSketches[kind];return parseProject(p);
}
