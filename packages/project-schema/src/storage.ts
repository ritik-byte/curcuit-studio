import fixture from "../../../tests/fixtures/uno-led-button.project.json" with {type:"json"};
import {validateProject} from "./validate.ts";

export type Project = Omit<typeof fixture,"components"|"board"|"extensions"|"wires"> & {
  wires: {id:string;from:{componentId:string;pinId:string};to:{componentId:string;pinId:string};points?:{x:number;y:number}[];color?:string}[];
  extensions?: Record<string, any>;
  board: {
    profile: string;
    mcu: string;
    clockHz: number;
    flashBytes: number;
    sramBytes: number;
    applicationBytes: number;
  };
  components: {
    id: string;
    type: string;
    modelVersion: string;
    position: { x: number; y: number };
    rotation: number;
    properties: {
      [key:string]:string|number|boolean|undefined;
      resistanceOhms?: number;
      color?: "red" | "green" | "blue" | "yellow";
      closed?: boolean;
      motion?: boolean;
      value?: number;
      lux?: number;
      distanceCm?: number;
      temperatureC?: number;
      humidityPercent?: number;
    };
  }[];
};

export function parseProject(value: unknown): Project {
  const result=validateProject(value);
  if(!result.valid) throw new Error(result.issues[0].code+" "+result.issues[0].path);
  const project=structuredClone(value) as Project;
  if(project.board.profile==='nano-digital-poc-v1'){
    project.board.applicationBytes=30720;project.firmware.target='arduino:avr:nano:cpu=atmega328';
  }
  return project;
}
const KEY="circuit-studio.projects.v1";
export class ProjectStore {
  private backend: Pick<Storage,"getItem"|"setItem">;
  constructor(backend: Pick<Storage,"getItem"|"setItem">) { this.backend=backend; }
  list(): Project[] {
    let raw:string|null;
    try { raw=this.backend.getItem(KEY); } catch { throw new Error("STORAGE_READ: browser storage is unavailable"); }
    if(raw===null) return [];
    let values:unknown;
    try { values=JSON.parse(raw); } catch { throw new Error("STORAGE_CORRUPT: export your current work before repairing storage"); }
    if(!Array.isArray(values)||values.length>20) throw new Error("STORAGE_CORRUPT");
    const projects=values.map(parseProject);
    if(new Set(projects.map(p=>p.id)).size!==projects.length)throw new Error("STORAGE_CORRUPT");
    return projects;
  }
  save(value:unknown): void {
    const project=parseProject(value), projects=this.list();
    const index=projects.findIndex(p=>p.id===project.id);
    if(index>=0)projects.splice(index,1); projects.push(project);
    if(projects.length>20)throw new Error("PROJECT_LIMIT: export and delete an older project first");
    this.write(projects);
  }
  remove(id:string): void { this.write(this.list().filter(p=>p.id!==id)); }
  private write(projects:Project[]): void {
    try { this.backend.setItem(KEY,JSON.stringify(projects)); }
    catch { throw new Error("STORAGE_WRITE: not saved; export a file to keep your changes"); }
  }
}
export function newProject(sample:"blink"|"button"|"blank"|"uno"|"nano"|"esp32"="button"):Project {
  if(sample==='blank'){
    const p=structuredClone(fixture) as unknown as Project;p.id='project-'+crypto.randomUUID();p.title='Blank circuit';
    p.board={profile:'dc-circuit-v1',mcu:'none',clockHz:16000000,flashBytes:0,sramBytes:0,applicationBytes:0};
    p.components=[];p.wires=[];p.firmware.target='none';p.firmware.files[0].content='';return p;
  }
  if (sample === "uno") {
    const p = structuredClone(fixture) as unknown as Project;
    p.id = "project-" + crypto.randomUUID();
    p.title = "Scratch Project (Uno)";
    const uno = p.components.find(c => c.type === "uno")!;
    uno.position = { x: 80, y: 100 };
    p.components = [uno];
    p.wires = [];
    p.firmware.files[0].content = "// Standalone Uno project from scratch\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}\n";
    return p;
  }
  if (sample === "nano") {
    const p = structuredClone(fixture) as unknown as Project;
    p.id = "project-" + crypto.randomUUID();
    p.title = "Arduino Nano Project";
    p.board = {
      profile: "nano-digital-poc-v1",
      mcu: "atmega328p",
      clockHz: 16000000,
      flashBytes: 32768,
      sramBytes: 2048,
      applicationBytes: 30720
    };
    p.firmware.target = "arduino:avr:nano:cpu=atmega328";
    p.components = [{
      id: "nano",
      type: "nano",
      modelVersion: "1.0.0",
      position: { x: 100, y: 100 },
      rotation: 0,
      properties: {}
    }];
    p.wires = [];
    p.firmware.files[0].content = "// Arduino Nano project\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(200);\n  digitalWrite(13, LOW);\n  delay(200);\n}\n";
    return p;
  }
  if (sample === "esp32") {
    const p = structuredClone(fixture) as unknown as Project;
    p.id = "project-" + crypto.randomUUID();
    p.title = "ESP32 DevKit Project";
    p.board = {
      profile: "esp32-digital-poc-v1",
      mcu: "esp32",
      clockHz: 240000000,
      flashBytes: 4194304,
      sramBytes: 524288,
      applicationBytes: 1310720
    };
    (p.firmware as any).target = "esp32:esp32:esp32";
    p.components = [{
      id: "esp32",
      type: "esp32",
      modelVersion: "1.0.0",
      position: { x: 100, y: 100 },
      rotation: 0,
      properties: {}
    }];
    p.wires = [];
    p.firmware.files[0].content = "// ESP32 DevKit project\nvoid setup() {\n  pinMode(2, OUTPUT); // Onboard blue LED on GPIO2\n}\n\nvoid loop() {\n  digitalWrite(2, HIGH);\n  delay(300);\n  digitalWrite(2, LOW);\n  delay(300);\n}\n";
    return p;
  }
  const p = structuredClone(fixture) as unknown as Project;
  p.id = "project-" + crypto.randomUUID();
  p.title = sample === "blink" ? "Blink study" : "Button light";
  p.components.forEach(c => {
    const pos = ({
      uno: { x: 80, y: 100 },
      resistor: { x: 360, y: 100 },
      led: { x: 550, y: 100 },
      button: { x: 400, y: 290 }
    } as Record<string, { x: number; y: number }>)[c.type];
    if (pos) c.position = pos;
  });
  p.firmware.files[0].content = sample === "blink"
    ? "// D13 → 220 Ω → LED → GND\nvoid setup() {\n  pinMode(13, OUTPUT);\n  pinMode(2, INPUT_PULLUP);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(100);\n  digitalWrite(13, LOW);\n  delay(100);\n}\n"
    : "// Hold the button to light the LED.\nvoid setup() {\n  pinMode(13, OUTPUT);\n  pinMode(2, INPUT_PULLUP);\n}\n\nvoid loop() {\n  bool pressed = digitalRead(2) == LOW;\n  digitalWrite(13, pressed ? HIGH : LOW);\n}\n";
  return p;
}

export function newBoardProject(type:'mega'|'pico'|'stm32-l031'):Project {
 const definitions={"mega":{"profile":"mega-digital-v1","mcu":"atmega2560","clockHz":16000000,"flashBytes":262144,"sramBytes":8192,"applicationBytes":253952,"target":"arduino:avr:mega","analogChannels":16,"name":"Arduino Mega 2560","runnable":true},"pico":{"profile":"pico-layout-v1","mcu":"rp2040","clockHz":133000000,"flashBytes":2097152,"sramBytes":270336,"applicationBytes":2097152,"target":"rp2040:rp2040:rpipico","analogChannels":3,"name":"Raspberry Pi Pico","runnable":false},"stm32-l031":{"profile":"stm32-l031-layout-v1","mcu":"stm32l031k6","clockHz":32000000,"flashBytes":32768,"sramBytes":8192,"applicationBytes":32768,"target":"STMicroelectronics:stm32:Nucleo_32:pnum=NUCLEO_L031K6","analogChannels":7,"name":"STM32 Nucleo L031K6","runnable":false}};const d=definitions[type],p=newProject('uno');
 p.title=d.name+' project';p.board={profile:d.profile,mcu:d.mcu,clockHz:d.clockHz,flashBytes:d.flashBytes,sramBytes:d.sramBytes,applicationBytes:d.applicationBytes};p.firmware.target=d.target;p.components=[{id:type,type,modelVersion:'1.0.0',position:{x:60,y:100},rotation:0,properties:{}}];return parseProject(p);
}
