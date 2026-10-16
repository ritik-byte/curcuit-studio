// HC-SR04 nominal timing at 16 MHz: >=10 us trigger, echo = cm * 58 us.
// A fixed 200 us burst delay is a simulator assumption. No acoustics/noise model.
export class UltrasonicSensor {
  private rise?:bigint;
  private start=0n;
  private end=0n;
  private cycle=0n;
  reset(){this.rise=undefined;this.start=0n;this.end=0n;this.cycle=0n;}
  nextTransition(){return this.cycle<this.start?this.start:this.cycle<this.end?this.end:undefined;}
  tick(cycle:bigint,drive:string|undefined,distanceCm:number){
    this.cycle=cycle;
    if(drive==='HIGH'&&this.rise===undefined)this.rise=cycle;
    else if(drive!==undefined&&drive!=='HIGH'&&this.rise!==undefined){
      if(drive==='LOW'&&cycle-this.rise>=160n&&cycle>=this.end){
        this.start=cycle+3200n;
        this.end=distanceCm===0?this.start:this.start+BigInt(Math.round(distanceCm*58*16));
      }
      this.rise=undefined;
    }
  }
  resolve(drive:number){const level=Number(this.cycle>=this.start&&this.cycle<this.end);return drive<2&&drive!==level?3:level;}
}
