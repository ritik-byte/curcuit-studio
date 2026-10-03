import{newProject,newBoardProject,parseProject,type Project}from'./storage.ts';import{parts}from'./catalog.ts';
export function displayExample(kind:'lcd1602'|'lcd2004'|'rgb-led'|'seven-segment'='lcd1602'):Project{
 const p=newProject('blank');p.title=kind==='lcd1602'?'Battery LCD dashboard':kind==='lcd2004'?'20×4 LCD dashboard':kind==='rgb-led'?'RGB color cycle':'Seven-segment counter';
 p.components[0].position={x:50,y:160};
 const add=(id:string,type:string,x:number,y:number)=>p.components.push({id,type,modelVersion:'1.0.0',position:{x,y},rotation:0,properties:{...parts[type].defaults}});
 const wire=(a:string,b:string)=>{const[x,xp]=a.split(':'),[y,yp]=b.split(':');p.wires.push({id:'wire-'+p.wires.length,from:{componentId:x,pinId:xp},to:{componentId:y,pinId:yp}});};
 add('battery','battery9v',40,440);wire('battery:+','uno:VIN');wire('battery:-','uno:GND');add('display',kind,520,130);
 if(kind.startsWith('lcd')){
  for(const[a,b]of [['VDD','5V'],['VSS','GND'],['VO','GND'],['RW','GND'],['A','5V'],['K','GND'],['RS','D12'],['E','D11'],['D4','D5'],['D5','D4'],['D6','D3'],['D7','D2']])wire('display:'+a,'uno:'+b);
  add('slider','slide-pot',420,430);for(const[a,b]of [['VCC','5V'],['GND','GND'],['SIG','A0']])wire('slider:'+a,'uno:'+b);
  p.firmware.files[0].content=`#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);
void setup() {
  lcd.begin(${kind==='lcd1602'?'16, 2':'20, 4'});
  lcd.print("Circuit Studio");
${kind==='lcd2004'?'  lcd.setCursor(0, 2); lcd.print("9V battery -> VIN");\n  lcd.setCursor(0, 3); lcd.print("Move the slider");':''}
}
void loop() {
  lcd.setCursor(0, 1);
  lcd.print("ADC: "); lcd.print(analogRead(A0)); lcd.print("    ");
  delay(200);
}
`;
 }else{
  wire('display:COM','uno:GND');const channels=kind==='rgb-led'?['R','G','B']:['A','B','C','D','E','F','G','DP'];
  channels.forEach((channel,i)=>{add('r'+i,'resistor',330+i%2*145,50+Math.floor(i/2)*125);wire('uno:D'+(i+2),'r'+i+':1');wire('r'+i+':2','display:'+channel);});
  p.firmware.files[0].content=kind==='rgb-led'?`// Common cathode, one 220-ohm resistor per color channel.
void setup(){for(int pin=2;pin<=4;pin++)pinMode(pin,OUTPUT);}
void loop(){for(int mask=1;mask<8;mask++){for(int i=0;i<3;i++)digitalWrite(i+2,(mask>>i)&1);delay(500);}}
`:`// Common-cathode seven-segment display with one resistor per segment.
const byte digits[]={0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f};
void setup(){for(int pin=2;pin<=9;pin++)pinMode(pin,OUTPUT);}
void loop(){for(int digit=0;digit<10;digit++){for(int bit=0;bit<8;bit++)digitalWrite(bit+2,(digits[digit]>>bit)&1);delay(500);}}
`;
 }
 return parseProject(p);
}

export function megaDashboardExample():Project {
 const p=displayExample('lcd2004'),board=newBoardProject('mega');p.title='Mega LCD dashboard';p.board=board.board;p.firmware.target=board.firmware.target;p.components[0]=board.components[0];
 for(const w of p.wires)for(const e of [w.from,w.to])if(e.componentId==='uno'){e.componentId='mega';if(e.pinId==='A0')e.pinId='A15';}
 p.firmware.files[0].content=p.firmware.files[0].content.replace('analogRead(A0)','analogRead(A15)').replace('Circuit Studio','Mega 2560');return parseProject(p);
}
