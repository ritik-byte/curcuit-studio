import{Container,Graphics,Text}from'pixi.js';import{parts}from'../../../packages/project-schema/src/catalog.ts';
import type{Project}from'../../../packages/project-schema/src/storage.ts';
export const legacyParts=new Set(['uno','nano','esp32','led','resistor','button','switch','buzzer','pir','potentiometer','photoresistor','ultrasonic','dht22']);
export function partSize(type:string):[number,number]{if(type==='breadboard')return[240,230];if(type==='text')return[180,70];return[180,Math.max(150,Math.ceil((parts[type]?.pins.length??0)/2)*15+50)];}
export function partPin(type:string,pin:string):[number,number]{
 const p=parts[type],i=p.pins.indexOf(pin),[w,h]=partSize(type);if(type==='breadboard')return[35+i%10*18,45+Math.floor(i/10)*17];
 const half=Math.ceil(p.pins.length/2);return i<half?[10,35+i*15]:[w-10,35+(i-half)*15];
}
export function drawPart(box:Container,c:Project['components'][number],value:Record<string,number|boolean>={}){
 const p=parts[c.type];if(!p)return;const[w,h]=partSize(c.type);
 const text=(s:string,x:number,y:number,size=11,color=0xe2e8f0)=>{const t=new Text({text:s,style:{fontFamily:'Segoe UI, sans-serif',fontSize:size,fill:color,wordWrap:true,wordWrapWidth:w-36}});t.position.set(x,y);box.addChild(t);};
 const g=new Graphics();box.addChild(g);
 if(c.type==='servo'){
  g.roundRect(37,34,105,78,9).fill(0x2563eb).stroke({color:0x93c5fd,width:2});g.rect(25,58,12,28).fill(0x1e40af).rect(142,58,12,28).fill(0x1e40af);
  const angle=Number(value.angle??90),a=(angle-90)*Math.PI/180;
  g.circle(90,72,17).fill(0xdbeafe).moveTo(90,72).lineTo(90+44*Math.cos(a),72+44*Math.sin(a)).stroke({color:0xffffff,width:10});g.circle(90,72,5).fill(0x475569);
  text(angle.toFixed(1)+'°',67,119,13);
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
  g.roundRect(20,27,200,195,6).fill(0xf1f5f9);g.moveTo(23,34).lineTo(215,34).stroke({color:0xef4444,width:2});g.moveTo(23,215).lineTo(215,215).stroke({color:0x3b82f6,width:2});
 }else if(c.type==='text'){text(String(c.properties.text??'Circuit note'),18,28,13,0xf8fafc);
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
