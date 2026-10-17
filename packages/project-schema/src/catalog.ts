import profile from '../uno-profile.json' with {type:'json'};
import {analogModels,newAnalogTypes} from './analog-models.ts';

export const categories=['All parts','Analog analysis','Boards','Motors & control','Sensors','Inputs','LEDs','Displays','Logic','Communication','Power & tools'] as const;
export type PartCategory=typeof categories[number];
export interface PartDefinition {
 type:string;name:string;category:PartCategory;pins:string[];status:'simulation'|'layout'|'planned';
 description:string;visual:'board'|'motor'|'driver'|'relay'|'sensor'|'input'|'led'|'display'|'chip'|'tool';
 defaults:Record<string,string|number|boolean>;board?:boolean;reference?:string;
}
const reference=(slug:string)=>'https://docs.wokwi.com/parts/'+slug;
function part(type:string,name:string,category:PartCategory,pins:string,visual:PartDefinition['visual'],description:string,slug?:string):PartDefinition{
 return {type,name,category,pins:pins.split(' ').filter(Boolean),visual,description,status:'layout',defaults:{},...(slug?{reference:reference(slug)}:{})};
}
const existing:PartDefinition[]=[
 ['uno','Arduino Uno','Boards','ATmega328P; 16 MHz; D2–D13 GPIO, ADC and serial TX.'],
 ['nano','Arduino Nano','Boards','Classic ATmega328P Nano with eight ADC inputs.'],
 ['esp32','ESP32 DevKit','Boards','Layout editing; a separate Xtensa engine is required.'],
 ['led','LED','LEDs','Independent GPIO output with a series resistor and nominal current calculation.'],
 ['resistor','Resistor','Power & tools','Adjustable 1 Ω–10 MΩ; nominal LED branch current and resistor power calculation.'],
 ['button','Pushbutton','Inputs','Momentary contact between a D2–D13 input and GND.'],
 ['switch','Slide switch','Inputs','Ideal two-terminal contact on D2–D13.'],
 ['buzzer','Active buzzer','Motors & control','Visual GPIO activity; audio is not modeled.'],
 ['pir','PIR motion sensor','Sensors','Powered active-HIGH motion output on D2–D13.'],
 ['potentiometer','Potentiometer','Inputs','Powered ideal voltage divider connected to an ADC pin.'],
 ['photoresistor','Photoresistor module','Sensors','Declared LDR divider curve connected to an ADC pin.'],
 ['ultrasonic','HC-SR04 ultrasonic sensor','Sensors','Timed trigger/echo distance sensor; adjust distance live (0 = no echo).'],
 ['dht22','DHT22 temperature / humidity','Sensors','Timed 40-bit temperature/humidity response with checksum; live controls and DHT.h support.'],
].map(([type,name,category,description])=>({type,name,category:category as PartCategory,description,pins:[...(profile.pins as Record<string,string[]>)[type]],visual:category==='Boards'?'board':category==='Inputs'?'input':category==='LEDs'?'led':'sensor',status:type==='esp32'?'layout':'simulation',defaults:{},board:category==='Boards'}));
const additions:PartDefinition[]=[
 ...newAnalogTypes.map((type):PartDefinition=>({type,name:analogModels[type].name,category:'Power & tools',pins:analogModels[type].pins,status:'simulation',visual:'chip',description:'SPICE analog analysis: operating point, transient, AC and noise. Configure physical parameters in Properties; use Circuit → Analog analysis.',defaults:Object.fromEntries(Object.entries(analogModels[type].parameters).map(([k,v])=>[k,v.default]))})),
 ...([{"type":"mega","name":"Arduino Mega 2560","category":"Boards","pins":["D0","D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","D12","D13","D14","D15","D16","D17","D18","D19","D20","D21","D22","D23","D24","D25","D26","D27","D28","D29","D30","D31","D32","D33","D34","D35","D36","D37","D38","D39","D40","D41","D42","D43","D44","D45","D46","D47","D48","D49","D50","D51","D52","D53","A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","A12","A13","A14","A15","GND","GND2","5V","3.3V","VIN","RESET","AREF","IOREF"],"visual":"board","description":"ATmega2560, 16 MHz, D2–D53 digital GPIO, 16 ADC inputs and Serial TX.","status":"simulation","defaults":{},"board":true},{"type":"pico","name":"Raspberry Pi Pico","category":"Boards","pins":["GP0","GP1","GP2","GP3","GP4","GP5","GP6","GP7","GP8","GP9","GP10","GP11","GP12","GP13","GP14","GP15","GP16","GP17","GP18","GP19","GP20","GP21","GP22","GP26","GP27","GP28","GND","GND2","3V3","3V3_EN","VBUS","VSYS","ADC_VREF","AGND","RUN"],"visual":"board","description":"Layout and routing only. Compiler and execution engine are not installed for this architecture.","status":"layout","defaults":{},"board":true},{"type":"stm32-l031","name":"STM32 Nucleo L031K6","category":"Boards","pins":["D0","D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","D12","D13","A0","A1","A2","A3","A4","A5","A6","A7","GND","GND2","3V3","5V","VIN","RESET","AREF"],"visual":"board","description":"Layout and routing only. Compiler and execution engine are not installed for this architecture.","status":"layout","defaults":{},"board":true}] as PartDefinition[]),
 part('servo','Micro servo','Motors & control','PWM V+ GND','motor','5V servo; GPIO pulses of 500–2500 microseconds command 0–180 degrees.','wokwi-servo'),
 part('stepper','Bipolar stepper motor','Motors & control','A- A+ B+ B-','motor','200 full steps per revolution, driven by the A4988 example.','wokwi-stepper-motor'),
 part('a4988','A4988 stepper driver','Motors & control','ENABLE MS1 MS2 MS3 RESET SLEEP STEP DIR VDD GND 1B 1A 2A 2B VMOT GND2','driver','STEP/DIR motion with hardware enable, reset, sleep and microstep selection.','wokwi-a4988'),
 part('relay','Relay module','Motors & control','VCC GND IN NC COM NO','relay','Active-HIGH module input on a GPIO; contact state is shown, load current is not solved.','wokwi-relay-module'),
 part('dc-motor','DC motor','Motors & control','+ -','motor','Code-free DC motor: battery, switch and closed return path. Speed, current and direction respond to voltage.'),
 part('l298n','L298N dual H-bridge','Motors & control','VS GND 5V ENA IN1 IN2 IN3 IN4 ENB OUT1 OUT2 OUT3 OUT4','driver','Dual motor driver; layout and wiring only.'),
 part('uln2003','ULN2003 driver','Motors & control','IN1 IN2 IN3 IN4 VCC GND OUT1 OUT2 OUT3 OUT4 COM','driver','Darlington driver for a unipolar stepper; layout only.'),
 part('stepper-unipolar','28BYJ-48 stepper','Motors & control','COM A B C D','motor','Five-wire geared stepper; layout only.'),
 part('stepper-dual','Biaxial stepper','Motors & control','A1- A1+ B1+ B1- A2- A2+ B2+ B2-','motor','Two independent coaxial stepper shafts; layout only.','wokwi-biaxial-stepper'),
 part('relay-dpdt','DPDT relay','Motors & control','COIL1 COIL2 NC1 COM1 NO1 NC2 COM2 NO2','relay','Two mechanically linked changeover contacts; layout only.','wokwi-ks2e-m-dc5'),
 part('ntc','NTC temperature module','Sensors','VCC OUT GND','sensor','10k thermistor divider, B=3380 K. Live temperature drives a real ADC conversion.'),
 part('lm35','LM35 temperature sensor','Sensors','VCC OUT GND','sensor','5V supply; nominal 10 mV/°C output, 2–150°C in the single-supply model.'),
 part('tmp36','TMP36 temperature sensor','Sensors','VCC OUT GND','sensor','3.3V or 5V supply; 500 mV offset + 10 mV/°C, −40–125°C.'),
 part('ds18b20','DS18B20 temperature sensor','Sensors','VCC DQ GND','sensor','One-Wire thermometer; layout only.','wokwi-ds18b20'),
 part('bmp180','BMP180 pressure sensor','Sensors','VCC GND SCL SDA','sensor','I2C barometric pressure and temperature; layout only.','board-bmp180'),
 part('mpu6050','MPU6050 accelerometer / gyro','Sensors','VCC GND SCL SDA XDA XCL AD0 INT','sensor','Six-axis motion module; layout only.','wokwi-mpu6050'),
 part('mq2','MQ-2 gas module','Sensors','VCC GND AO DO','sensor','Generic analog level and active-LOW threshold alarm; no calibrated ppm model.','wokwi-gas-sensor'),
 part('hx711','HX711 load-cell amplifier','Sensors','VCC GND DT SCK E+ E- A+ A- B+ B-','sensor','Load-cell bridge interface; layout only.','wokwi-hx711'),
 part('load-cell','Load cell','Sensors','E+ E- A+ A-','sensor','Four-wire strain-gauge bridge; layout only.'),
 part('ds1307','DS1307 real-time clock','Sensors','VCC GND SDA SCL SQW','sensor','I2C clock and SRAM module; layout only.','wokwi-ds1307'),
 part('button-mini','Mini pushbutton','Inputs','1 2','input','Compact momentary contact on D2–D13. Use INPUT_PULLUP and connect the other terminal to GND.','wokwi-pushbutton-6mm'),
 part('dip-switch','8-way DIP switch','Inputs','1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16','input','Eight individual switch contacts; layout only.','wokwi-dip-switch-8'),
 part('keypad','4×4 keypad','Inputs','R1 R2 R3 R4 C1 C2 C3 C4','input','Row/column matrix keyboard; layout only.','wokwi-membrane-keypad'),
 part('joystick','Analog joystick','Inputs','VCC GND VRX VRY SW','input','Two analog axes and push switch; layout only.','wokwi-analog-joystick'),
 part('slide-pot','Slide potentiometer','Inputs','VCC SIG GND','input','Powered ideal ADC slider; adjust its value during simulation.','wokwi-slide-potentiometer'),
 part('encoder','KY-040 rotary encoder','Inputs','CLK DT SW VCC GND','input','Quadrature rotary input; layout only.','wokwi-ky-040'),
 part('rgb-led','RGB LED','LEDs','R G B COM','led','Common-cathode RGB LED. Each R/G/B channel needs its own current-limiting resistor to a GPIO; COM to GND.','wokwi-rgb-led'),
 part('led-bar','LED bar graph','LEDs','A1 A2 A3 A4 A5 A6 A7 A8 A9 A10 K1 K2 K3 K4 K5 K6 K7 K8 K9 K10','led','Ten independent LED segments; layout only.','wokwi-led-bar-graph'),
 part('neopixel','WS2812 LED','LEDs','VDD VSS DIN DOUT','led','Addressable RGB pixel; timing engine pending.','wokwi-neopixel'),
 part('led-ring','WS2812 ring','LEDs','VCC GND DIN DOUT','led','Addressable RGB ring; layout only.','wokwi-led-ring'),
 part('led-strip','WS2812 strip','LEDs','VCC GND DIN DOUT','led','Addressable RGB strip; layout only.','wokwi-led-strip'),
 part('led-matrix','WS2812 matrix','LEDs','VCC GND DIN DOUT','display','Addressable RGB panel; layout only.','wokwi-led-matrix'),
 part('neopixel-meter','NeoPixel meter','Power & tools','DIN GND','tool','Planned protocol measurement; layout only.'),
 part('nlsf595','NLSF595 LED driver','Logic','VCC GND SI SCK RCK SCLR OE SO R0 G0 B0 R1 G1 B1 R2 G2 B2','chip','Serial LED driver, functional terminal diagram; layout only.','wokwi-nlsf595'),
 part('lcd1602','LCD 1602','Displays','VSS VDD VO RS RW E D0 D1 D2 D3 D4 D5 D6 D7 A K','display','16×2 HD44780 character LCD; write-only 4-bit GPIO interface, VDD 5V, VSS/RW/VO grounded.','wokwi-lcd1602'),
 part('lcd2004','LCD 2004','Displays','VSS VDD VO RS RW E D0 D1 D2 D3 D4 D5 D6 D7 A K','display','20×4 HD44780 character LCD; write-only 4-bit GPIO interface, VDD 5V, VSS/RW/VO grounded.','wokwi-lcd2004'),
 part('lcd-i2c','LCD 1602 I2C backpack','Displays','GND VCC SDA SCL','display','PCF8574 backpack and character display; layout only.','wokwi-lcd1602'),
 part('oled','SSD1306 OLED','Displays','GND VCC SCL SDA','display','128×64 I2C display; layout only.','board-ssd1306'),
 part('sh1107','SH1107 OLED','Displays','GND VCC SCL SDA','display','128×128 I2C display; layout only.','board-grove-oled-sh1107'),
 part('nokia5110','Nokia 5110 LCD','Displays','VCC GND SCE RST DC DN SCLK LED','display','84×48 SPI display; layout only.','wokwi-nokia-5110-screen'),
 part('tft','ILI9341 TFT','Displays','VCC GND CS RESET DC SDI SCK LED SDO','display','240×320 SPI color display; layout only.','wokwi-ili9341'),
 part('tft-touch','ILI9341 touch display','Displays','VCC GND CS RESET DC SDI SCK SDO SDA SCL INT','display','SPI display with I2C touch, functional terminal diagram; layout only.'),
 part('epaper','2.9-inch e-paper','Displays','VCC GND DIN CLK CS DC RST BUSY','display','SPI e-paper module; layout only.'),
 part('max7219','MAX7219 matrix','Displays','VCC GND DIN CS CLK DOUT','display','8×8 matrix driver; layout only.','wokwi-max7219-matrix'),
 part('seven-segment','Seven-segment display','Displays','A B C D E F G DP COM','display','Common-cathode digit. Each A–G/DP segment needs its own series resistor; COM to GND. Unwired segments remain dark.','wokwi-7segment'),
 part('tm1637','TM1637 four-digit display','Displays','VCC GND CLK DIO','display','Two-wire four-digit module; layout only.','wokwi-tm1637-7segment'),
 part('tv','PAL television','Displays','VIDEO GND','display','Analog video monitor; layout only.','wokwi-tv'),
 part('ir-receiver','IR receiver','Communication','VCC GND OUT','sensor','38 kHz infrared demodulator; layout only.','wokwi-ir-receiver'),
 part('ir-remote','IR remote','Communication','','input','Handheld infrared controller; layout only.','wokwi-ir-remote'),
 part('rfid','MFRC522 RFID reader','Communication','3V3 GND RST IRQ MISO MOSI SCK SDA','sensor','SPI RFID module; layout only.','board-mfrc522'),
 part('microsd','microSD module','Communication','VCC GND CS SCK MOSI MISO','tool','SPI storage module; layout only.','wokwi-microsd-card'),
 part('74hc595','74HC595 shift register','Logic','VCC GND DS SHCP STCP MR OE Q0 Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q7S','chip','Serial input and eight parallel outputs; layout only.','wokwi-74hc595'),
 part('74hc165','74HC165 input register','Logic','VCC GND PL CP CE DS Q7 Q7N D0 D1 D2 D3 D4 D5 D6 D7','chip','Parallel input and serial output; layout only.','wokwi-74hc165'),
 ...['NOT','AND','OR','XOR','NAND'].map(g=>part('gate-'+g.toLowerCase(),g+' gate','Logic',g==='NOT'?'A Y':'A B Y','chip','Functional logic symbol; layout only.')),
 part('mux','Multiplexer','Logic','A B S Y','chip','2-to-1 logic selection; layout only.'),
 part('flipflop','D flip-flop','Logic','D CLK Q QN','chip','Clocked D storage element; layout only.'),
 part('flipflop-dsr','D/S/R flip-flop','Logic','D CLK SET RESET Q QN','chip','Clocked storage with set/reset; layout only.'),
 part('clock','Clock generator','Power & tools','CLK GND','tool','Digital clock source; layout only.','wokwi-clock-generator'),
 part('analyzer','Logic analyzer','Power & tools','D0 D1 D2 D3 D4 D5 D6 D7 GND','tool','Eight-channel probe; acquisition engine pending.','wokwi-logic-analyzer'),
 part('battery9v','9V battery','Power & tools','+ -','tool','9V source with optional internal resistance and current-trip threshold in code-free DC circuits. AVR VIN remains an ideal regulated supply.'),
 part('supply12','12V motor supply','Power & tools','+ -','tool','Ideal 12V source for the A4988 example. No load current model.'),
 part('breadboard','Breadboard','Power & tools',Array.from({length:10},(_,r)=>['a','b','c','d','e','f','g','h','i','j'].map(c=>c+(r+1)).join(' ')).join(' '),'tool','10-column prototyping breadboard with connected vertical tie-strips.','wokwi-breadboard-half'),
 part('text','Text annotation','Power & tools','','tool','A note for the circuit diagram.','wokwi-text'),
];
for(const type of ['dc-motor','ntc','lm35','tmp36','servo','stepper','a4988','relay','supply12','breadboard','battery9v','lcd1602','lcd2004','rgb-led','seven-segment','button-mini','slide-pot'])additions.find(p=>p.type===type)!.status='simulation';
additions.find(p=>p.type==='text')!.defaults={text:'Circuit note'};
const plannedBoards=['Arduino Mega 2560','ATtiny85','Raspberry Pi Pico','STM32 Blue Pill','STM32 Nucleo C031','STM32 Nucleo L031','ESP32-S2','ESP32-S3','ESP32-C3','ESP32-C5','ESP32-C6','ESP32-C61','ESP32-H2','ESP32-P4','ESP32-S31'].map((name,i):PartDefinition=>({type:'planned-board-'+i,name,category:'Boards',pins:[],visual:'board',status:'planned',defaults:{},board:true,description:'Separate MCU engine and compiler integration required; cannot be added yet.'}));
export const catalog:PartDefinition[]=[...existing,...additions,...plannedBoards.filter(p=>!['Arduino Mega 2560','Raspberry Pi Pico','STM32 Nucleo L031'].includes(p.name))];
export const parts:Record<string,PartDefinition>=Object.fromEntries(catalog.map(p=>[p.type,p]));
Object.assign(parts.led.defaults,{color:'red'});Object.assign(parts.resistor.defaults,{resistanceOhms:220});
Object.assign(parts.switch.defaults,{closed:false});Object.assign(parts.pir.defaults,{motion:false});
Object.assign(parts.potentiometer.defaults,{value:512});Object.assign(parts['slide-pot'].defaults,{value:512});Object.assign(parts.photoresistor.defaults,{lux:500});
Object.assign(parts.ultrasonic.defaults,{distanceCm:50});Object.assign(parts.dht22.defaults,{temperatureC:24,humidityPercent:50});
parts.mq2.status='simulation';Object.assign(parts.mq2.defaults,{value:200,threshold:512});
export function searchParts(query:string,category='All parts',simulationOnly=false):PartDefinition[]{
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return catalog.filter(p=>(category==='All parts'||(category==='Analog analysis'?!!analogModels[p.type]||['battery9v','buzzer','switch','button','button-mini','breadboard','text'].includes(p.type):p.category===category))&&(!simulationOnly||p.status==='simulation')&&terms.every(t=>(p.name+' '+p.type+' '+p.description+' '+p.pins.join(' ')).toLowerCase().includes(t)));
}

for(const type of ['ntc','lm35','tmp36'])parts[type].defaults.temperatureC=25;
