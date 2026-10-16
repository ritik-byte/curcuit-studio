import {ultrasonicExample} from './examples.ts';
import {parseProject} from './storage.ts';
import {targetFor,writeRangeScene} from './range-scene.ts';
export function objectTestingExample(){
 const p=ultrasonicExample();p.title='Ultrasonic object testing';
 p.components[0].position={x:40,y:260};const sensor=p.components[1];sensor.position={x:400,y:350};
 writeRangeScene(p,{version:1,enabled:true,objects:[targetFor(sensor)]});
 p.components.push({id:'display',type:'lcd1602',modelVersion:'1.0.0',position:{x:650,y:230},rotation:0,properties:{}});
 for(const [pin,boardPin]of [['VDD','5V'],['VSS','GND'],['VO','GND'],['RW','GND'],['A','5V'],['K','GND'],['RS','D12'],['E','D11'],['D4','D5'],['D5','D4'],['D6','D3'],['D7','D2']])p.wires.push({id:'display-'+pin,from:{componentId:'display',pinId:pin},to:{componentId:'uno',pinId:boardPin}});
 p.firmware.files[0].content='#include <LiquidCrystal.h>\nLiquidCrystal lcd(12, 11, 5, 4, 3, 2);\n'+p.firmware.files[0].content
  .replace('void setup() {','void setup() {\n  lcd.begin(16, 2);\n  lcd.print("Distance:");')
  .replace('  if (duration == 0)', '  lcd.setCursor(0, 1);\n  lcd.print("                ");\n  lcd.setCursor(0, 1);\n  if (duration == 0) lcd.print("No echo");\n  else { lcd.print((duration + 29) / 58); lcd.print(" cm"); }\n  if (duration == 0)');
 return parseProject(p);
}
