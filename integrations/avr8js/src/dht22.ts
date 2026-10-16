// Nominal DHT22 module with an ideal built-in pull-up, at 16 MHz.
export function dht22Bytes(temperatureC:number,humidityPercent:number):number[]{
 const humidity=Math.round(humidityPercent*10),temperature=Math.round(Math.abs(temperatureC)*10)|(temperatureC<0?0x8000:0);
 const bytes=[humidity>>8,humidity&255,temperature>>8,temperature&255];
 return [...bytes,bytes.reduce((sum,n)=>sum+n,0)&255];
}
export class Dht22Sensor {
 private low?:bigint;
 private cycle=0n;
 private nextRead=0n;
 private edges:{at:bigint;level:number}[]=[];
 private index=0;
 private level=1;
 reset(){this.low=undefined;this.cycle=0n;this.nextRead=0n;this.edges=[];this.index=0;this.level=1;}
 nextTransition(){return this.edges[this.index]?.at;}
 tick(cycle:bigint,drive:string|undefined,temperatureC:number,humidityPercent:number){
  this.cycle=cycle;
  if(drive==='LOW'&&this.low===undefined)this.low=cycle;
  else if(drive!==undefined&&drive!=='LOW'&&this.low!==undefined){
   if(cycle-this.low>=16000n&&cycle>=this.nextRead){
    this.nextRead=cycle+32000000n;this.edges=[];this.index=0;this.level=1;
    let at=cycle+480n;
    const add=(level:number,micros:number)=>{this.edges.push({at,level});at+=BigInt(micros*16);};
    add(0,80);add(1,80);
    for(const byte of dht22Bytes(temperatureC,humidityPercent))for(let bit=7;bit>=0;bit--){add(0,50);add(1,byte&(1<<bit)?70:26);}
    add(0,50);add(1,0);
   }
   this.low=undefined;
  }
  while(this.index<this.edges.length&&this.edges[this.index].at<=this.cycle)this.level=this.edges[this.index++].level;
 }
 resolve(drive:number){if(drive===0)return 0;if(drive===1&&this.level===0)return 3;return this.level;}
}
