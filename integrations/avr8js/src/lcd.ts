import type{DisplayPlan}from'./hardware.ts';
export interface LcdFrame {text:string;cells:number[];glyphs:number[];cursor:number;cursorOn:boolean;blink:boolean;on:boolean;backlight:boolean}
// HD44780 write-only 4-bit profile. Bytes arrive from observed E falling edges,
// never from sketch text. DDRAM/CGRAM and entry/shift state belong to each LCD.
export class CharacterLcd {
 private ram=new Uint8Array(128).fill(32);private cgram=new Uint8Array(64);
 private address=0;private cg=false;private increment=true;private autoscroll=false;
 private on=false;private cursorOn=false;private blink=false;private shift=0;
 private fourBit=false;private high:number|undefined;private rsHigh=false;
 private rise:bigint|undefined;private busyUntil=0n;private previousEnable:string|undefined;
 readonly plan:DisplayPlan;
 constructor(plan:DisplayPlan){this.plan=plan;}
 reset(){this.ram.fill(32);this.cgram.fill(0);this.address=0;this.cg=false;this.increment=true;this.autoscroll=false;this.on=false;this.cursorOn=false;this.blink=false;this.shift=0;this.fourBit=false;this.high=undefined;this.rise=undefined;this.busyUntil=0n;this.previousEnable=undefined;}
 observe(pin:string,drive:string,cycle:bigint,drives:Map<string,string>):LcdFrame|undefined {
  if(pin!==this.plan.enable)return;
  const previous=this.previousEnable;this.previousEnable=drive;
  if(drive==='HIGH'){this.rise=cycle;return;}
  if(previous!=='HIGH')return;
  if(drive!=='LOW'||this.rise===undefined)throw new Error('LCD_SIGNAL:'+this.plan.id);
  if(cycle-this.rise<8n)throw new Error('LCD_TIMING:'+this.plan.id);
  const bit=(pin:string)=>{const d=drives.get(pin);if(d!=='HIGH'&&d!=='LOW')throw new Error('LCD_SIGNAL:'+this.plan.id);return d==='HIGH'?1:0;};
  const rs=!!bit(this.plan.rs),nibble=this.plan.data.reduce((v,p,i)=>v|bit(p)<<i,0),before=JSON.stringify(this.frame());
  if(!this.fourBit){if(rs)throw new Error('LCD_INITIALIZATION:'+this.plan.id);if(nibble===2){this.fourBit=true;this.high=undefined;}else if(nibble!==3)throw new Error('LCD_INITIALIZATION:'+this.plan.id);return;}
  if(this.high===undefined){if(cycle<this.busyUntil)throw new Error('LCD_BUSY:'+this.plan.id);this.high=nibble;this.rsHigh=rs;return;}
  if(rs!==this.rsHigh)throw new Error('LCD_SIGNAL:'+this.plan.id);
  const byte=this.high<<4|nibble;this.high=undefined;this.write(byte,rs);
  this.busyUntil=cycle+(rs||byte>3?592n:24320n);
  const frame=this.frame();return JSON.stringify(frame)===before?undefined:frame;
 }
 private next(delta:number){if(this.cg)this.address=(this.address+delta+64)%64;else{let a=this.address+delta;if(a===40)a=64;if(a===104)a=0;if(a===63)a=39;if(a<0)a=103;this.address=a&127;}}
 private write(byte:number,data:boolean){
  if(data){if(this.cg)this.cgram[this.address&63]=byte&31;else this.ram[this.address]=byte;this.next(this.increment?1:-1);if(this.autoscroll&&!this.cg)this.shift=(this.shift+(this.increment?1:39))%40;return;}
  if(byte===1){this.ram.fill(32);this.address=0;this.cg=false;this.shift=0;this.increment=true;}
  else if((byte&0xfe)===2){this.address=0;this.cg=false;this.shift=0;}
  else if(byte&128){this.cg=false;this.address=byte&127;}
  else if(byte&64){this.cg=true;this.address=byte&63;}
  else if(byte&32){if(byte&16){this.fourBit=false;this.high=undefined;return;}if(byte&4)throw new Error('LCD_FONT_UNSUPPORTED:'+this.plan.id);}
  else if(byte&16){if(byte&8)this.shift=(this.shift+(byte&4?39:1))%40;else this.next(byte&4?1:-1);}
  else if(byte&8){this.on=!!(byte&4);this.cursorOn=!!(byte&2);this.blink=!!(byte&1);}
  else if(byte&4){this.increment=!!(byte&2);this.autoscroll=!!(byte&1);}
 }
 frame():LcdFrame {
  const offsets=[0,64,this.plan.columns,64+this.plan.columns],cells:number[]=[],rows:string[]=[];let cursor=-1;
  for(let row=0;row<this.plan.rows;row++){let text='';for(let col=0;col<this.plan.columns;col++){
   const base=offsets[row],address=(base&64)+(base%64+col+this.shift)%40,value=this.on?this.ram[address]:32;
   if(this.on&&!this.cg&&address===this.address)cursor=cells.length;cells.push(value);text+=value<16?'▧':value>=32&&value<=126?String.fromCharCode(value):'�';
  }rows.push(text);}
  return{text:rows.join('\n'),cells,glyphs:Array.from(this.cgram),cursor,cursorOn:this.cursorOn,blink:this.blink,on:this.on,backlight:this.plan.backlight};
 }
}
