import {timer1Config,portBConfig,portEConfig,portHConfig,portLConfig,type AVRTimerConfig} from 'avr8js';

// ATmega2560 addresses and word-addressed vectors, checked against avr-libc
// iomxx0_1.h. Only counter / compare-A interrupt access is exposed by the adapter.
export function servoTimers(mega:boolean):AVRTimerConfig[]{
 if(!mega)return [{...timer1Config}];
 return [
  {base:0x80,flag:0x36,mask:0x6f,vector:16,port:portBConfig.PORT,pin:5},
  {base:0x90,flag:0x38,mask:0x71,vector:31,port:portEConfig.PORT,pin:3},
  {base:0xa0,flag:0x39,mask:0x72,vector:41,port:portHConfig.PORT,pin:3},
  {base:0x120,flag:0x3a,mask:0x73,vector:46,port:portLConfig.PORT,pin:3},
 ].map(t=>({...timer1Config,TCCRA:t.base,TCCRB:t.base+1,TCCRC:t.base+2,
  TCNT:t.base+4,ICR:t.base+6,OCRA:t.base+8,OCRB:t.base+10,OCRC:t.base+12,
  TIFR:t.flag,TIMSK:t.mask,captureInterrupt:t.vector*2,compAInterrupt:(t.vector+1)*2,
  compBInterrupt:(t.vector+2)*2,compCInterrupt:(t.vector+3)*2,ovfInterrupt:(t.vector+4)*2,
  OCFC:8,OCIEC:8,compPortA:t.port,compPinA:t.pin,compPortB:t.port,compPinB:t.pin+1,
  compPortC:t.port,compPinC:t.pin+2}));
}
