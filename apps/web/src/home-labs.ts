import {dcMotorExample,dcLedExample,dcPowerExample} from '../../../packages/project-schema/src/dc-examples.ts';
import {alternatingLedsExample,ultrasonicExample} from '../../../packages/project-schema/src/examples.ts';
import {displayExample,megaDashboardExample} from '../../../packages/project-schema/src/display-examples.ts';
import {temperatureExample} from '../../../packages/project-schema/src/temperature-examples.ts';
import {environmentExample} from '../../../packages/project-schema/src/environment-examples.ts';
import {objectTestingExample} from '../../../packages/project-schema/src/object-testing-example.ts';
import {interactiveSensorLabs,interactiveSensorExample} from '../../../packages/project-schema/src/interactive-sensor-examples.ts';

export const labs=[
 ...interactiveSensorLabs.map(lab=>({id:'scene-'+lab.kind,category:'Arduino Uno',kind:lab.kind,name:lab.name,description:lab.description,parts:'Movable sources · LCD · sketch included',next:'Build sketch → Run → move a source',make:()=>interactiveSensorExample(lab.kind)})),
 {id:'object-testing',category:'Arduino Uno',kind:'ultrasonic',name:'Ultrasonic object testing',description:'Drag target objects in front of the sensor. Your Arduino sketch measures distance and shows it in Serial and on an LCD.',parts:'Movable targets · LCD · sketch included',next:'Build sketch → Run → drag a target',make:objectTestingExample},
 {id:'dht22',category:'Arduino Uno',kind:'dht22',name:'DHT22 temperature and humidity example',description:'Read a timed digital sensor with DHT.h. Change temperature and humidity live and inspect Serial.',parts:'DHT library included',next:'Build sketch → Run',make:()=>environmentExample('dht22')},
 {id:'mq2',category:'Arduino Uno',kind:'mq2',name:'MQ-2 gas alarm example',description:'Adjust a simulated gas level and alarm threshold. Compare the analog reading with the digital alarm.',parts:'Generic module · not calibrated ppm',next:'Build sketch → Run',make:()=>environmentExample('mq2')},
 {id:'ultrasonic',category:'Arduino Uno',kind:'ultrasonic',name:'Ultrasonic distance example',description:'Measure distance with an HC-SR04. Adjust the distance live and test no-echo timeouts in Serial.',parts:'HC-SR04 · C++ sketch included',next:'Build sketch → Run',make:ultrasonicExample},
 {id:'power',category:'No code',kind:'motor',name:'See what happens under load',description:'Measure battery voltage sag, motor current and mechanical load. Change the settings and compare.',parts:'3 parts · configurable models',next:'Run → open Instruments',make:dcPowerExample},
 {id:'motor',category:'No code',kind:'motor',name:'Make your first motor turn',description:'A 9V battery, a switch, and a DC motor. Close the circuit and watch it accelerate.',parts:'3 parts',next:'Run → click the switch',make:dcMotorExample},
 {id:'led',category:'No code',kind:'led',name:'Light at the push of a button',description:'Explore a complete LED circuit with a current-limiting resistor and a momentary button.',parts:'4 parts',next:'Run → hold the button',make:dcLedExample},
 {id:'blink',category:'Arduino Uno',kind:'blink',name:'Two LEDs, one rhythm',description:'Start with a wired circuit and a sketch that alternates two LEDs. Make the timing your own.',parts:'C++ sketch included',next:'Build sketch → Run',make:alternatingLedsExample},
 {id:'lcd',category:'Arduino Uno',kind:'lcd',name:'Build a live LCD dashboard',description:'Display readings on a 16 × 2 screen using the installed LiquidCrystal library.',parts:'LiquidCrystal included',next:'Build sketch → Run',make:()=>displayExample()},
 {id:'temperature',category:'Arduino Uno',kind:'temperature',name:'Measure a changing world',description:'Compare LM35, TMP36 and NTC readings. Adjust temperature and inspect the serial output.',parts:'3 sensor models',next:'Build sketch → Run',make:temperatureExample},
 {id:'mega',category:'Arduino Mega',kind:'mega',name:'Give your project more room',description:'Explore a Mega 2560 dashboard with a character display and multiple analog inputs.',parts:'C++ sketch included',next:'Build sketch → Run',make:megaDashboardExample},
];
