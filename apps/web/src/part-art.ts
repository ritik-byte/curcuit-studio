import{Container,Graphics,Text}from'pixi.js';import{parts}from'../../../packages/project-schema/src/catalog.ts';
import type{Project}from'../../../packages/project-schema/src/storage.ts';
import {newAnalogTypes} from '../../../packages/project-schema/src/analog-models.ts';
export const legacyParts=new Set(['uno','nano','esp32','led','resistor','button','switch','buzzer','pir','potentiometer','photoresistor','ultrasonic','dht22']);
export function partSize(type:string):[number,number]{if(type==='mega')return[440,300];if(type==='pico'||type==='stm32-l031')return[200,380];if(type==='lcd1602')return[320,185];if(type==='lcd2004')return[360,240];if(type==='breadboard')return[320,260];if(type==='text')return[180,70];return[180,Math.max(150,Math.ceil((parts[type]?.pins.length??0)/2)*15+50)];}
export function breadboardPinOffset(pin:string):[number,number]{
 const row=pin[0].toLowerCase(),col=parseInt(pin.slice(1),10)||1,x=32+col*24;
 const rowMap:Record<string,number>={a:52,b:68,c:84,d:100,e:116,f:144,g:160,h:176,i:192,j:208};
 return [x,rowMap[row]??52];
}
export function partPin(type:string,pin:string):[number,number]{
 if(type==='mega'){
  if(pin.startsWith('D')){const i=Number(pin.slice(1));return i<22?[45+i*16,28]:[390+(i%2)*25,58+Math.floor((i-22)/2)*13];}
  if(/^A[0-9]+$/.test(pin))return[45+Number(pin.slice(1))*20,276];
  return[17,65+['GND','GND2','5V','3.3V','VIN','RESET','AREF','IOREF'].indexOf(pin)*22];
 }
 if(type==='breadboard')return breadboardPinOffset(pin);
 const p=parts[type];if(!p)return[10,10];
 const i=p.pins.indexOf(pin),[w,h]=partSize(type);
 const half=Math.ceil(p.pins.length/2);return i<half?[10,35+i*15]:[w-10,35+(i-half)*15];
}
export function drawPart(box:Container,c:Project['components'][number],value:Record<string,number|boolean|string>={}){
 const p=parts[c.type];if(!p)return;const[w,h]=partSize(c.type);
 const text=(s:string,x:number,y:number,size=11,color=0xe2e8f0)=>{const t=new Text({text:s,style:{fontFamily:'Segoe UI, sans-serif',fontSize:size,fill:color,wordWrap:true,wordWrapWidth:w-36}});t.position.set(x,y);box.addChild(t);};
 const g=new Graphics();box.addChild(g);
 if(c.type === 'mega'){
   g.roundRect(-4, 24, 32, 34, 3).fill(0xc8d1d3).rect(0, 28, 22, 26).fill(0x334155);
   g.roundRect(-4, 180, 36, 44, 3).fill(0x18181b).circle(14, 202, 6).fill(0x0f172a);
   g.roundRect(38, 20, 352, 16, 2).fill(0x18181b);
   g.roundRect(38, 268, 316, 16, 2).fill(0x18181b);
   g.roundRect(10, 58, 14, 182, 2).fill(0x18181b);
   g.roundRect(382, 50, 48, 212, 2).fill(0x18181b);
   g.roundRect(185, 115, 66, 66, 2).fill(0x1e293b);
   for(let i=0;i<16;i++){g.rect(190+i*3.5,110,1,5).fill(0xc8d1d3);g.rect(190+i*3.5,181,1,5).fill(0xc8d1d3);g.rect(180,120+i*3.5,5,1).fill(0xc8d1d3);g.rect(251,120+i*3.5,5,1).fill(0xc8d1d3);}
   g.circle(192, 122, 3).fill(0x0f172a);
   text('ATMEGA2560', 196, 138, 9, 0x94a3b8); text('16AU', 208, 150, 9, 0x94a3b8);
   g.roundRect(32, 70, 10, 10, 1).fill(0x1e293b);
   g.roundRect(150, 160, 14, 24, 4).fill(0xd1d5db);
   g.roundRect(46, 62, 14, 14, 2).fill(0x94a3b8).circle(53, 69, 4).fill(0xdc2626);
   g.roundRect(280, 140, 20, 14, 2).fill(0x18181b);
   g.rect(152, 60, 6, 6).fill(value.lit ? 0xfacc15 : 0x713f12);
   if(value.lit) g.circle(155, 63, 9).fill({color: 0xfde047, alpha: 0.4});
   g.rect(152, 72, 6, 6).fill(0x22c55e);
   g.rect(152, 84, 5, 5).fill(0xef4444); g.rect(152, 94, 5, 5).fill(0x3b82f6);
   text('L', 162, 56, 8, 0xe2e8f0); text('ON', 162, 68, 8, 0x86efac); text('TX', 162, 80, 7, 0xffffff); text('RX', 162, 90, 7, 0xffffff);
   text('ARDUINO MEGA 2560', 180, 50, 14, 0xffffff);
   text('DIGITAL (PWM ~)', 200, 38, 8, 0x67e8f9); text('COMMUNICATION', 380, 28, 8, 0x67e8f9); text('ANALOG IN', 260, 258, 8, 0x67e8f9); text('POWER', 26, 244, 8, 0x67e8f9);
 }else if(p.visual==='board'){
  g.roundRect(32,42,w-78,h-87,10).fill(c.type==='pico'?0x167747:0x145575);g.roundRect(35,62,28,35,3).fill(0xcbd5e1);g.rect(w/2-27,h/2-25,54,54).fill(0x172534).stroke({color:0x94a3b8,width:1});
  text(c.type==='mega'?'ATmega2560':c.type==='pico'?'RP2040':'STM32L031',w/2-44,h/2-6,10);g.circle(70,h-65,4).fill(value.lit?0xfde047:0x6f702c);text(p.status==='simulation'?'GPIO / ADC / Serial':'LAYOUT ONLY',54,h-42,10);
 }else if(c.type==='lcd1602'||c.type==='lcd2004'){
  const cols=c.type==='lcd1602'?16:20,rows=c.type==='lcd1602'?2:4,cells=JSON.parse(String(value.lcdCells??'[]')) as number[],glyphs=JSON.parse(String(value.lcdGlyphs??'[]')) as number[];
  const lit=!!value.lcdBacklight,bg=lit?0xb9dc76:0x9eae81,ink=0x243515,cellW=(w-96)/cols,cellH=25,x=48,y=57;
  g.roundRect(31,40,w-62,rows*cellH+30,5).fill(0x1b2d24).stroke({color:0x5a8062,width:3});g.rect(40,49,w-80,rows*cellH+12).fill(bg);
  for(let r=0;r<rows;r++)for(let col=0;col<cols;col++){const i=r*cols+col,code=cells[i]??32,cx=x+col*cellW,cy=y+r*cellH;
   if(code<16){for(let row=0;row<8;row++)for(let bit=0;bit<5;bit++)if((glyphs[(code%8)*8+row]??0)&1<<(4-bit))g.rect(cx+bit*cellW/6,cy+row*2.2,cellW/7,1.8).fill(ink);}
   else if(code!==32){const ch=new Text({text:code>=32&&code<=126?String.fromCharCode(code):'?',style:{fontFamily:'monospace',fontSize:cellW*1.55,fill:ink}});ch.position.set(cx,cy-2);box.addChild(ch);}
   if(value.lcdCursorOn&&Number(value.lcdCursor)===i)g.rect(cx,cy+19,cellW-2,2).fill(ink);
  }
  text(value.lcdOn?'4-bit parallel · display on':'4-bit parallel · awaiting sketch',45,h-23,10);
 }else if(c.type==='rgb-led'){
  const mask=Number(value.channels??0),color=(mask&1?0xff0000:0)|(mask&2?0x00ff00:0)|(mask&4?0x0000ff:0);
  if(mask)g.circle(90,72,32).fill({color,alpha:.28});g.circle(90,72,24).fill(mask?color:0x334155).stroke({color:0xcbd5e1,width:3});text(['R','G','B'].map((c,i)=>c+((mask>>i)&1?' ON':' off')).join(' · '),35,120,10);
 }else if(c.type==='seven-segment'){
  const mask=Number(value.channels??0);g.roundRect(43,30,99,94,5).fill(0x0b1019);
  const lines=[[69,42,113,42],[118,48,118,72],[118,82,118,107],[69,113,113,113],[63,82,63,107],[63,48,63,72],[69,77,113,77]];
  lines.forEach(([x,y,xx,yy],i)=>g.moveTo(x,y).lineTo(xx,yy).stroke({color:mask&1<<i?0xef4444:0x39212b,width:7,cap:'round'}));g.circle(131,112,4).fill(mask&128?0xef4444:0x39212b);
 }else if(c.type==='battery9v'){
  g.roundRect(53,42,76,78,8).fill(0x334155).stroke({color:0x94a3b8,width:2}).rect(53,42,76,28).fill(0xeab308);g.rect(64,32,15,10).fill(0xcbd5e1).rect(104,32,13,10).fill(0x64748b);text('+',64,46,16,0x1e293b);text('−',104,46,16,0x1e293b);text('9V',73,79,24);text(typeof value.voltageV==='number'?value.voltageV.toFixed(2)+' V · '+Number(value.currentMa??0).toFixed(0)+' mA':Number(c.properties.internalResistanceOhms??0)>0?String(c.properties.internalResistanceOhms)+' Ω internal':'Ideal / VIN supply',30,128,10);
 }else if(c.type==='button-mini'){
  g.roundRect(53,42,76,58,5).fill(0x94a3b8);g.circle(91,70,22).fill(value.pressed?0x10b981:0x334155);text(value.pressed?'PRESSED':'Hold to press',51,120,11);
 }else if(['ntc','lm35','tmp36'].includes(c.type)){
  const temp=Number(value.temperatureC??c.properties.temperatureC??25);
  if(c.type==='ntc'){g.roundRect(42,34,96,64,5).fill(0x1e40af);g.circle(88,61,13).fill(0xf97316);text('10k · B3380',48,82,10);}
  else{g.roundRect(52,36,75,59,10).fill(0x1e293b);text(c.type.toUpperCase(),65,57,12);for(let i=0;i<3;i++)g.rect(68+i*15,95,3,16).fill(0x94a3b8);}
  text(temp.toFixed(1)+' °C',59,122,14);
 }else if(c.type==='slide-pot'){
  const v=Number(value.value??c.properties.value??512);g.roundRect(42,45,96,54,5).fill(0x334155).rect(50,68,80,5).fill(0x0f172a);g.roundRect(49+v/1023*64,54,17,34,4).fill(0xcbd5e1);text('ADC '+v,58,119,12);
 }else if(c.type==='servo'){

  g.roundRect(37,34,105,78,9).fill(0x2563eb).stroke({color:0x93c5fd,width:2});g.rect(25,58,12,28).fill(0x1e40af).rect(142,58,12,28).fill(0x1e40af);
  const angle=Number(value.angle??90),a=(angle-90)*Math.PI/180;
  g.circle(90,72,17).fill(0xdbeafe).moveTo(90,72).lineTo(90+44*Math.cos(a),72+44*Math.sin(a)).stroke({color:0xffffff,width:10});g.circle(90,72,5).fill(0x475569);
  text(angle.toFixed(1)+'°',67,119,13);
 }else if(c.type==='dc-motor'){
  const rpm=Number(value.rpm??0),a=Number(value.angle??0)*Math.PI/180;
  g.roundRect(40,35,100,70,12).fill(0x94a3b8).stroke({color:0x475569,width:3});g.rect(140,60,20,14).fill(0xcbd5e1);
  g.circle(88,70,26).fill(0x334155);for(let i=0;i<3;i++){const r=a+i*Math.PI*2/3;g.moveTo(88,70).lineTo(88+22*Math.cos(r),70+22*Math.sin(r)).stroke({color:Math.abs(rpm)>1?0x34d399:0x94a3b8,width:6});}
  text(value.stalled?'STALLED':Math.abs(rpm)<1?'Stopped':Math.abs(rpm).toFixed(0)+' RPM '+(rpm>0?'CW':'CCW'),38,118,12);text('DC motor',55,91,10);
 }else if(c.type==='stepper'||p.visual==='motor'){
  const steps=Number(value.steps??0),angle=steps*1.8*Math.PI/180;
  g.roundRect(38,31,104,88,8).fill(0x64748b).stroke({color:0xcbd5e1,width:3});g.circle(90,75,33).fill(0x1e293b).stroke({color:0x94a3b8,width:2});g.circle(90,75,10).fill(0xe2e8f0).moveTo(90,75).lineTo(90+28*Math.cos(angle),75+28*Math.sin(angle)).stroke({color:0xfbbf24,width:4});
  text(c.type==='stepper'?steps.toFixed(2)+' steps':'Motor',44,124,12);
 }else if(p.visual==='relay'){
  const on=!!value.energized;g.roundRect(38,34,100,52,5).fill(on?0x0d9488:0x2563eb);g.circle(147,39,5).fill(on?0x4ade80:0x64748b);
  g.moveTo(60,110).lineTo(on?126:98,on?99:113).stroke({color:0xf8fafc,width:3});g.circle(128,97,4).fill(0xfbbf24).circle(100,115,4).fill(0xfbbf24);text(on?'COM → NO':'COM → NC',47,128,11);
 }else if(p.visual==='display'){
  g.roundRect(30,35,w-60,h-73,5).fill(0x071d24).stroke({color:0x475569,width:2});
  if(c.type.includes('lcd')){g.rect(39,46,w-78,44).fill(0x94a862);text('16 × 2',60,55,18,0x263522);}else{for(let x=45;x<140;x+=12)for(let y=48;y<95;y+=12)g.circle(x,y,2).fill(0x1b544f);}
  text('Layout only',50,h-30,10,0x94a3b8);
 }else if(c.type==='breadboard'){
  g.roundRect(4,4,w-8,h-8,8).fill(0xfbfbfe).stroke({color:0xd4d8e0,width:1.5});
  g.moveTo(24,20).lineTo(w-24,20).stroke({color:0xef4444,width:2});
  g.moveTo(24,32).lineTo(w-24,32).stroke({color:0x3b82f6,width:2});
  text('+',12,14,11,0xef4444);text('-',13,26,13,0x3b82f6);
  g.roundRect(16,126,w-32,8,3).fill(0xe2e8f0);
  g.moveTo(24,228).lineTo(w-24,228).stroke({color:0x3b82f6,width:2});
  g.moveTo(24,240).lineTo(w-24,240).stroke({color:0xef4444,width:2});
  text('-',13,222,13,0x3b82f6);text('+',12,234,11,0xef4444);
  const rowLabels=[['a',52],['b',68],['c',84],['d',100],['e',116],['f',144],['g',160],['h',176],['i',192],['j',208]] as const;
  for(let col=1;col<=10;col++){const cx=32+col*24;text(String(col),cx-3,36,8,0x64748b);text(String(col),cx-3,214,8,0x64748b);}
  for(const [letter,ry] of rowLabels){text(letter,18,ry-5,8,0x64748b);text(letter,w-24,ry-5,8,0x64748b);}
  for(let col=1;col<=10;col++){for(const [,ry] of rowLabels){const cx=32+col*24;g.roundRect(cx-4,ry-4,8,8,1.5).fill(0x334155).stroke({color:0x94a3b8,width:0.8});}}
 }else if(c.type==='text'){text(String(c.properties.text??'Circuit note'),18,28,13,0xf8fafc);
 }else if(newAnalogTypes.includes(c.type)){
  const color=0x8ce0c3;g.stroke({color,width:2});
  if(c.type==='capacitor'){
   g.moveTo(45,75).lineTo(80,75).moveTo(80,48).lineTo(80,102).moveTo(100,48).lineTo(100,102).moveTo(100,75).lineTo(140,75).stroke({color,width:3});text(Number(c.properties.capacitanceF??1e-6).toExponential(2)+' F',47,120,11);
  }else if(c.type==='inductor'){
   g.moveTo(35,75).lineTo(48,75);for(let i=0;i<4;i++)g.bezierCurveTo(48+i*21,40,69+i*21,40,69+i*21,75);g.lineTo(145,75).stroke({color,width:3});text(Number(c.properties.inductanceH??.01).toExponential(2)+' H',47,120,11);
  }else if(c.type==='analog-ground'){
   g.moveTo(90,42).lineTo(90,75).moveTo(60,75).lineTo(120,75).moveTo(70,87).lineTo(110,87).moveTo(80,99).lineTo(100,99).stroke({color,width:3});text('Reference: 0 V',48,120,11);
  }else if(c.type==='diode'){
   g.moveTo(35,75).lineTo(70,75).moveTo(70,48).lineTo(110,75).lineTo(70,102).closePath().moveTo(112,48).lineTo(112,102).moveTo(112,75).lineTo(145,75).stroke({color,width:3});text('A → K',65,120,12);
  }else if(c.type==='opamp'){
   g.moveTo(55,42).lineTo(55,110).lineTo(130,76).closePath().stroke({color,width:3});text('+',63,51,16);text('−',63,85,16);text('Finite gain / GBW',35,128,10);
  }else if(c.type==='voltage-source'||c.type==='noise-source'||c.type==='battery-cell'){
   g.circle(90,75,31).stroke({color,width:3});text('+',84,51,16);text('−',84,80,16);text(c.type==='battery-cell'?'SOC / RC model':c.type==='noise-source'?'Seeded output noise':'DC / sine / pulse',38,122,10);
  }else{
   g.circle(90,74,33).stroke({color,width:2});g.moveTo(78,50).lineTo(78,98).moveTo(78,62).lineTo(108,46).moveTo(78,86).lineTo(108,105).stroke({color,width:3});text(c.type.toUpperCase(),65,120,12);
  }
 }else if(p.visual==='chip'||p.visual==='driver'){
  g.roundRect(53,40,74,Math.min(70,h-85),3).fill(0x0f172a).stroke({color:0x64748b,width:1});g.circle(61,48,3).fill(0xcbd5e1);text(c.type.toUpperCase(),62,64,10);if(c.type==='a4988')text('STEP / DIR',55,h-25,10);
 }else if(p.visual==='led'){
  const colors=[0xef4444,0x22c55e,0x3b82f6];for(let i=0;i<3;i++)g.circle(58+i*32,70,13).fill(colors[i]);text('Layout only',50,115,10);
 }else if(c.type==='supply12'){g.roundRect(39,40,100,60,8).fill(0x334155);text('12 V DC',55,56,20);text('Ideal supply',49,119,11);
 }else if(p.visual==='input'){
  if(c.type==='keypad'){for(let i=0;i<16;i++)g.roundRect(52+i%4*20,34+Math.floor(i/4)*20,16,16,3).fill(0x64748b);}else{g.circle(90,75,30).fill(0x334155).stroke({color:0x94a3b8,width:3});g.circle(90,75,17).fill(0x64748b);}
 }else{g.roundRect(45,37,90,63,8).fill(0x0d9488);g.circle(90,68,21).fill(0x164e63).stroke({color:0x5eead4,width:2});text('Layout only',51,119,10);}
 text(p.name,16,8,11);
}
