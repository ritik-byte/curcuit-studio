export interface BoardCapability {
  id:string; component:string; name:string; target:string; engine:'avr8js'|null;
  runnable:boolean; applicationBytes:number; analogChannels:number; clockHz:number;
}
export const boards:Record<string,BoardCapability>={
  'uno-digital-poc-v1':{id:'uno-digital-poc-v1',component:'uno',name:'Arduino Uno',target:'arduino:avr:uno',engine:'avr8js',runnable:true,applicationBytes:32256,analogChannels:6,clockHz:16000000},
  'nano-digital-poc-v1':{id:'nano-digital-poc-v1',component:'nano',name:'Arduino Nano',target:'arduino:avr:nano:cpu=atmega328',engine:'avr8js',runnable:true,applicationBytes:30720,analogChannels:8,clockHz:16000000},
  'esp32-digital-poc-v1':{id:'esp32-digital-poc-v1',component:'esp32',name:'ESP32 DevKit',target:'esp32:esp32:esp32',engine:null,runnable:false,applicationBytes:1310720,analogChannels:0,clockHz:240000000},
};
export function boardFor(project:{board:{profile:string}}):BoardCapability {
  const board=boards[project.board.profile];if(!board)throw new Error('UNKNOWN_BOARD');return board;
}
