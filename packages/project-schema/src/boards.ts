export interface BoardCapability {
  id:string; component:string; name:string; target:string; engine:'avr8js'|'dc'|null;
  runnable:boolean; applicationBytes:number; analogChannels:number; clockHz:number;
}
export const boards:Record<string,BoardCapability>={
  "stm32-l031-layout-v1":{"id":"stm32-l031-layout-v1","component":"stm32-l031","name":"STM32 Nucleo L031K6","target":"STMicroelectronics:stm32:Nucleo_32:pnum=NUCLEO_L031K6","engine":null,"runnable":false,"applicationBytes":32768,"analogChannels":7,"clockHz":32000000},
  "pico-layout-v1":{"id":"pico-layout-v1","component":"pico","name":"Raspberry Pi Pico","target":"rp2040:rp2040:rpipico","engine":null,"runnable":false,"applicationBytes":2097152,"analogChannels":3,"clockHz":133000000},
  "mega-digital-v1":{"id":"mega-digital-v1","component":"mega","name":"Arduino Mega 2560","target":"arduino:avr:mega","engine":"avr8js","runnable":true,"applicationBytes":253952,"analogChannels":16,"clockHz":16000000},
  'uno-digital-poc-v1':{id:'uno-digital-poc-v1',component:'uno',name:'Arduino Uno',target:'arduino:avr:uno',engine:'avr8js',runnable:true,applicationBytes:32256,analogChannels:6,clockHz:16000000},
  'nano-digital-poc-v1':{id:'nano-digital-poc-v1',component:'nano',name:'Arduino Nano',target:'arduino:avr:nano:cpu=atmega328',engine:'avr8js',runnable:true,applicationBytes:30720,analogChannels:8,clockHz:16000000},
  'esp32-digital-poc-v1':{id:'esp32-digital-poc-v1',component:'esp32',name:'ESP32 DevKit',target:'esp32:esp32:esp32',engine:null,runnable:false,applicationBytes:1310720,analogChannels:0,clockHz:240000000},
};
export function boardFor(project:{board:{profile:string}}):BoardCapability {
  if(project.board.profile==='dc-circuit-v1')return{id:'dc-circuit-v1',component:'',name:'Circuit without code',target:'none',engine:'dc',runnable:true,applicationBytes:0,analogChannels:0,clockHz:16000000};
  const board=boards[project.board.profile];if(!board)throw new Error('UNKNOWN_BOARD');return board;
}

export const isCodeFree=(project:{board:{profile:string}})=>project.board.profile==='dc-circuit-v1';
