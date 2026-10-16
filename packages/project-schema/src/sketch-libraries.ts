import lock from '../../../config/arduino-libraries.lock.json' with {type:'json'};
import {newProject,parseProject,type Project} from './storage.ts';
import {displayExample} from './display-examples.ts';
import {servoLibraryExample} from './robotics-examples.ts';
import {environmentExample} from './environment-examples.ts';
export const sketchLibraries=[...lock.libraries.map(l=>({...l,bundled:false})),...lock.coreLibraries.map(l=>({...l,bundled:true}))].sort((a,b)=>a.name.localeCompare(b.name));
export type SketchLibrary=typeof sketchLibraries[number];
export function searchSketchLibraries(query:string,category='All categories',capability='all'){
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return sketchLibraries.filter(l=>(category==='All categories'||l.category===category)&&(capability==='all'||l.capability===capability)&&terms.every(t=>[l.name,l.author,l.category,...l.headers,...l.dependencies].join(' ').toLowerCase().includes(t)));
}
export function includedHeaders(source:string):Set<string>{
 const code=source.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g,m=>m.startsWith('/')?m.replace(/[^\r\n]/g,' '):m);
 return new Set([...code.matchAll(/^\s*#\s*include\s*[<"]([^>"\r\n]+)[>"]/gm)].map(m=>m[1]));
}
export function includeLibrary(source:string,name:string):string{
 const library=sketchLibraries.find(l=>l.name===name);if(!library)throw new Error('Unknown library');
 const existing=includedHeaders(source),missing=library.headers.filter(h=>!existing.has(h));if(!missing.length)return source;
 const eol=source.includes('\r\n')?'\r\n':'\n',bom=source.startsWith('\uFEFF')?'\uFEFF':'';
 return bom+missing.map(h=>'#include <'+h+'>').join(eol)+eol+source.slice(bom.length);
}
export function sketchLibraryExample(name:string):Project{
 if(name==='DHT sensor library')return environmentExample('dht22');
 if(name==='Servo')return servoLibraryExample();
 if(name==='LiquidCrystal')return displayExample();
 const p=newProject(name==='Bounce2'?'button':'uno');
 if(name==='Bounce2'){
  p.title='Bounce2 button and LED';
  p.firmware.files[0].content=`#include <Bounce2.h>

// Button: D2 to GND. LED: D13 through its resistor to GND.
// ByteLab contacts are ideal; the library still applies its debounce interval.
Bounce2::Button button;
bool ledOn = false;
void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  button.attach(2, INPUT_PULLUP);
  button.interval(5);
  button.setPressedState(LOW);
  Serial.println("Bounce2 ready");
}
void loop() {
  button.update();
  if (button.pressed()) {
    ledOn = !ledOn;
    digitalWrite(13, ledOn);
    Serial.println(ledOn ? "LED ON" : "LED OFF");
  }
}
`;
 }else if(name==='ArduinoJson'){
  p.title='ArduinoJson serial lab';
  p.firmware.files[0].content=`#include <ArduinoJson.h>

// A small document suited to the Uno's limited SRAM.
void setup() {
  Serial.begin(115200);
  JsonDocument message;
  message["lab"] = "ByteLab";
  message["ready"] = true;
  message["value"] = 42;
  serializeJson(message, Serial);
  Serial.println();
}
void loop() {}
`;
 }else throw new Error('No simulation example for this library');
 return parseProject(p);
}
