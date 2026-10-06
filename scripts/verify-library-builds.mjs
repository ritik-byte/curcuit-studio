import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {sketchLibraries,sketchLibraryExample} from '../packages/project-schema/src/sketch-libraries.ts';
const headers={'Origin':'http://127.0.0.1:8787','X-Circuit-Client':'1','Content-Type':'application/json'};
async function api(path,method='GET',body){const r=await fetch('http://127.0.0.1:8787/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined});const v=await r.json();if(!r.ok)throw new Error(v.error);return v;}
const sources={
 LiquidCrystal:'#include <LiquidCrystal.h>\nLiquidCrystal lcd(12,11,5,4,3,2);\nvoid setup(){lcd.begin(16,2);lcd.print("ByteLab");}\nvoid loop(){}',
 Servo:'#include <Servo.h>\nServo motor;\nvoid setup(){motor.attach(13);motor.write(90);}\nvoid loop(){}',
 Stepper:'#include <Stepper.h>\nStepper motor(200,8,9,10,11);\nvoid setup(){motor.setSpeed(30);motor.step(2);}\nvoid loop(){}',
 Bounce2:sketchLibraryExample('Bounce2').firmware.files[0].content,
 ArduinoJson:sketchLibraryExample('ArduinoJson').firmware.files[0].content,
 'DHT sensor library':'#include <DHT.h>\nDHT sensor(2,DHT22);\nvoid setup(){Serial.begin(115200);sensor.begin();Serial.println(sensor.readTemperature());}\nvoid loop(){}',
 'Adafruit Unified Sensor':'#include <Adafruit_Sensor.h>\n#include <DHT_U.h>\nDHT_Unified sensor(2,DHT22);\nvoid setup(){sensor.begin();sensors_event_t e;sensor.temperature().getEvent(&e);}\nvoid loop(){}',
 'Adafruit BusIO':'#include <Adafruit_I2CDevice.h>\nAdafruit_I2CDevice device(0x3c);\nvoid setup(){device.begin();}\nvoid loop(){}',
 'Adafruit GFX Library':'#include <Adafruit_GFX.h>\nGFXcanvas1 image(16,16);\nvoid setup(){image.drawPixel(2,3,1);image.drawLine(0,0,15,15,1);}\nvoid loop(){}',
 'Adafruit SSD1306':'#include <Adafruit_SSD1306.h>\nAdafruit_SSD1306 display(128,64,&Wire,-1);\nvoid setup(){display.begin(SSD1306_SWITCHCAPVCC,0x3c);display.clearDisplay();display.drawPixel(3,3,WHITE);display.display();}\nvoid loop(){}',
 Wire:'#include <Wire.h>\nvoid setup(){Wire.begin();Wire.beginTransmission(0x3c);Wire.write(0);Wire.endTransmission();}\nvoid loop(){}',
 SPI:'#include <SPI.h>\nvoid setup(){SPI.begin();SPI.beginTransaction(SPISettings(1000000,MSBFIRST,SPI_MODE0));SPI.transfer(42);SPI.endTransaction();}\nvoid loop(){}',
 EEPROM:'#include <EEPROM.h>\nvoid setup(){EEPROM.update(0,42);Serial.begin(115200);Serial.println(EEPROM.read(0));}\nvoid loop(){}',
 SoftwareSerial:'#include <SoftwareSerial.h>\nSoftwareSerial port(2,3);\nvoid setup(){port.begin(9600);port.println("test");}\nvoid loop(){}'
};
headers['X-Circuit-Session']=(await api('session','POST')).token;
const results=[];
try{
 for(const target of ['arduino:avr:uno','arduino:avr:nano:cpu=atmega328','arduino:avr:mega'])for(const library of sketchLibraries){
  const source=sources[library.name];if(!source)throw new Error('Missing smoke sketch');let job=await api('builds','POST',{source,target});const start=Date.now();
  while(['queued','running'].includes(job.state)){if(Date.now()-start>90000)throw new Error('Build poll timeout');await new Promise(r=>setTimeout(r,150));job=await api('builds/'+job.id);}
  if(job.state!=='succeeded')throw new Error(library.name+' '+target+'\n'+job.diagnostics);
  results.push({library:library.name,version:library.version,target,state:job.state,firmwareHash:job.firmwareHash,sourceHash:job.sourceHash});console.log(library.name+' '+library.version+' · '+target+' compiled');
  if(target==='arduino:avr:uno'&&['Bounce2','ArduinoJson'].includes(library.name)){
   const dir='tests/fixtures/compiled/library-'+library.name.toLowerCase();await mkdir(dir,{recursive:true});await writeFile(dir+'/sketch.ino',source);await writeFile(dir+'/firmware.bin',Buffer.from(job.firmware,'base64'));await writeFile(dir+'/build.json',JSON.stringify(results.at(-1),null,2));
  }
 }
}finally{await api('session','DELETE');}
const lock=await readFile('config/arduino-libraries.lock.json');await writeFile('docs/evidence/library-builds.json',JSON.stringify({recordedAt:new Date().toISOString(),lockSha256:createHash('sha256').update(lock).digest('hex'),results},null,2));
