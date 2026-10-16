import {Application,Container,Graphics,Text} from "pixi.js";
import "pixi.js/unsafe-eval";
import type {Project} from "../../../packages/project-schema/src/storage.ts";
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};
import{legacyParts,partSize,partPin,drawPart}from'./part-art.ts';
import{parts}from'../../../packages/project-schema/src/catalog.ts';
import{wirePath,wireDistance,nearestPin,type WirePoint}from'./wire-geometry.ts';
import {routeWire,type RoutingBox} from './wire-routing.ts';
import {sensorPose,measureScene,type RangeScene} from '../../../packages/project-schema/src/range-scene.ts';
import {sceneSensorCenter} from '../../../packages/project-schema/src/sensor-scene.ts';

export function getComponentPins(type: string): string[] {
  return (profile.pins as Record<string, string[]>)[type] ?? parts[type]?.pins ?? ["1", "2"];
}

export function dimensions(type: string): [number, number] {
  if(!legacyParts.has(type))return partSize(type);
  if (type === "uno") return [240, 190];
  if (type === "nano") return [100, 230];
  if (type === "esp32") return [120, 240];
  if (type === "ultrasonic") return [140, 95];
  if (type === "potentiometer" || type === "photoresistor" || type === "dht22") return [110, 110];
  if (type === "pir") return [110, 100];
  return [110, 100];
}

export function getPinLocalOffset(type: string, pin: string): [number, number] {
  if(!legacyParts.has(type))return partPin(type,pin);
  if (type === "uno") {
    const topPins: Record<string, number> = {
      AREF: 24, GND: 37, D13: 50, D12: 63, D11: 76, D10: 89, D9: 102, D8: 115,
      D7: 133, D6: 146, D5: 159, D4: 172, D3: 185, D2: 198, D1: 211, D0: 224
    };
    if (topPins[pin] !== undefined) return [topPins[pin], 12];
    const bottomPins: Record<string, number> = {
      IOREF: 37, RESET: 50, "3.3V": 63, "5V": 76, GND2: 89, VIN: 102,
      A0: 133, A1: 146, A2: 159, A3: 172, A4: 185, A5: 198
    };
    if (bottomPins[pin] !== undefined) return [bottomPins[pin], 178];
    return [224, 12];
  }
  if (type === "nano") {
    const pins = profile.pins.nano;
    const idx = pins.indexOf(pin as any);
    if (idx >= 0 && idx < 15) {
      return [11, 26 + idx * 13.5];
    } else if (idx >= 15) {
      return [89, 26 + (idx - 15) * 13.5];
    }
    return [89, 26];
  }
  if (type === "esp32") {
    const pins = profile.pins.esp32;
    const idx = pins.indexOf(pin as any);
    if (idx >= 0 && idx < 15) {
      return [12, 26 + idx * 14];
    } else if (idx >= 15) {
      return [108, 26 + (idx - 15) * 14];
    }
    return [108, 26];
  }
  if (type === "ultrasonic") {
    if (pin === "VCC") return [35, 82];
    if (pin === "TRIG") return [57, 82];
    if (pin === "ECHO") return [83, 82];
    if (pin === "GND") return [105, 82];
  }
  if (type === "potentiometer" || type === "photoresistor") {
    if (pin === "VCC") return [28, 94];
    if (pin === "SIG") return [55, 94];
    if (pin === "GND") return [82, 94];
  }
  if (type === "dht22") {
    if (pin === "VCC") return [28, 96];
    if (pin === "DATA") return [55, 96];
    if (pin === "GND") return [82, 96];
  }
  if (type === "pir") {
    if (pin === "VCC") return [25, 90];
    if (pin === "OUT") return [55, 90];
    if (pin === "GND") return [85, 90];
  }
  if (type === "buzzer") {
    if (pin === "POS") return [25, 50];
    if (pin === "NEG") return [85, 50];
  }
  if (type === "led") {
    if (pin === "A") return [20, 50];
    if (pin === "K") return [90, 50];
  }
  // 2-pin components: resistor, button, switch
  return pin === "1" ? [15, 50] : [95, 50];
}

export async function createCanvas(
  host: HTMLElement,
  move: (id: string, x: number, y: number) => void,
  pin: (id: string, pin: string) => void,
  selectWire?: (wireId: string | undefined) => void,
  toggleSwitch?: (id: string) => void,
  triggerPir?: (id:string) => void,
  selectPart?: (id:string)=>void,
  viewChanged?: (zoom:number)=>void,
  wireActions?:{bend:(point:WirePoint)=>void;cancel:()=>void},
  pressButton?:(id:string,down:boolean)=>void,
  adjustSensor?:(id:string,value:number,key?:'value'|'lux')=>void,
  probing?:()=>boolean,
  environmentActions?:{select:(id:string)=>void;move:(id:string,x:number,y:number)=>void}
) {
  const app = new Application();
  await app.init({resizeTo:host, background:0xf2f5f4, antialias:true, resolution:Math.min(devicePixelRatio,2), autoDensity:true, preference:"webgl"});
  host.append(app.canvas);
  app.canvas.setAttribute("aria-label","Circuit workspace. Use the wiring controls below for keyboard access.");
  app.canvas.tabIndex=0;
  const tooltip=document.createElement('div');tooltip.className='pin-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;host.append(tooltip);
  const scene = new Container();
  app.stage.addChild(scene);

  let current: Project, led = false, pressed = false, locked = false, selectedWireId: string | undefined;
  let draftPin: {componentId: string; pinId: string} | undefined;
  let mouseWorld = {x: 0, y: 0};
  type PinTarget=WirePoint&{componentId:string;pinId:string};
  let hoverPin:PinTarget|undefined,draftBends:WirePoint[]=[],draftColor='#0d9488';
  let pinGesture:{startX:number;startY:number;source:PinTarget}|undefined;
  let heldButton:string|undefined;
  let environment:RangeScene|undefined,selectedTarget='',targetDrag:{id:string;x:number;y:number;startX:number;startY:number;scale:number}|undefined;
  function releaseButton(){if(heldButton){const id=heldButton;heldButton=undefined;pressButton?.(id,false);}}
  let wirePaths=new Map<string,WirePoint[]>();
  let routingKey='',routedPaths=new Map<string,WirePoint[]>();
  function updateRoutes(){
    const key=JSON.stringify([current.components.map(c=>[c.id,c.type,c.position,c.rotation]),current.wires.map(w=>[w.id,w.from,w.to,w.points])]);if(key===routingKey)return;routingKey=key;routedPaths=new Map();
    const boxes:RoutingBox[]=current.components.map(c=>{const[w,h]=dimensions(c.type),a=c.rotation*Math.PI/180,corners=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>({x:c.position.x+x*Math.cos(a)-y*Math.sin(a),y:c.position.y+x*Math.sin(a)+y*Math.cos(a)}));return{id:c.id,left:Math.min(...corners.map(p=>p.x)),right:Math.max(...corners.map(p=>p.x)),top:Math.min(...corners.map(p=>p.y)),bottom:Math.max(...corners.map(p=>p.y))};});
    const byId=new Map(current.components.map(c=>[c.id,c]));current.wires.forEach((w,i)=>{if(w.points?.length)return;const from=byId.get(w.from.componentId),to=byId.get(w.to.componentId);if(!from||!to)return;const[x,y]=point(from,w.from.pinId),[tx,ty]=point(to,w.to.pinId);routedPaths.set(w.id,routeWire({x,y,componentId:from.id},{x:tx,y:ty,componentId:to.id},boxes,i));});
  }
  let probes={red:'',black:''};
  let actuatorValues:Record<string,Record<string,number|boolean|string>>={};
  let zoom=1,panX=10,panY=10,showGrid=true,snap=true,tool:'select'|'wire'|'pan'='select';
  let panning:{x:number;y:number;px:number;py:number}|undefined;
  let drag: {id:string; startX:number; startY:number; x:number; y:number; nextX:number; nextY:number; scale:number} | undefined;
  let selectedId:string|undefined, drawFrame=0;
  const componentCache=new Map<string,{key:string;box:Container}>();
  const scheduleDraw=()=>{if(!drawFrame)drawFrame=requestAnimationFrame(()=>{drawFrame=0;draw();});};
  scene.eventMode='none';
  const frames: number[] = [];
  let last = performance.now();
  app.ticker.add(() => {
    const now = performance.now();
    frames.push(now - last);
    if(frames.length > 300) frames.shift();
    last = now;
  });

  const label = (text:string, x:number, y:number, size=11, color=0x415357) => {
    const t = new Text({text, style:{fontFamily:"Segoe UI, sans-serif", fontSize:size, fill:color}});
    t.position.set(x,y);
    return t;
  };

  function point(c: Project["components"][number], p: string): [number, number] {
    const [localX, localY] = getPinLocalOffset(c.type, p);
    const angle = c.rotation * Math.PI / 180;
    return [
      c.position.x + localX * Math.cos(angle) - localY * Math.sin(angle),
      c.position.y + localX * Math.sin(angle) + localY * Math.cos(angle)
    ];
  }

  const ledColors: Record<string, {lit: number; unlit: number; halo: number}> = {
    red: {lit: 0xef4444, unlit: 0x6e2424, halo: 0xf87171},
    green: {lit: 0x22c55e, unlit: 0x1f4728, halo: 0x4ade80},
    blue: {lit: 0x3b82f6, unlit: 0x1e3a64, halo: 0x60a5fa},
    yellow: {lit: 0xfacc15, unlit: 0x5e5218, halo: 0xfde047}
  };

  function draw() {
    if(!current||host.clientWidth<1||host.clientHeight<1) return;
    const cached=new Set([...componentCache.values()].map(c=>c.box));
    // Pixi does not destroy an owned GraphicsContext when an options object
    // omits `context`. Release GPU geometry and per-label styles explicitly;
    // shared textures (including Texture.WHITE) must stay alive.
    for(const child of scene.removeChildren())if(!cached.has(child))child.destroy({children:true,context:true,style:true});
    const ids=new Set(current.components.map(c=>c.id));
    for(const [id,item]of componentCache)if(!ids.has(id)){item.box.destroy({children:true,context:true,style:true});componentCache.delete(id);}
    const scale = Math.min(host.clientWidth / 760, host.clientHeight / 490)*zoom;
    scene.scale.set(scale);
    scene.position.set(panX,panY);

    // 20px grid alignment dots
    const grid = new Graphics();
    const gridStep=20*Math.max(1,Math.ceil(1/scale));
    for(let x=Math.floor(-panX/scale/gridStep)*gridStep; showGrid&&x<(host.clientWidth-panX)/scale; x+=gridStep) {
      for(let y=Math.floor(-panY/scale/gridStep)*gridStep; y<(host.clientHeight-panY)/scale; y+=gridStep) {
        grid.circle(x, y, 1.2).fill(0xd0dbd7);
      }
    }
    scene.addChild(grid);

    // Cables are collected now and composited ABOVE the component artwork below.
    const cableLayer=new Container();cableLayer.label='wires';wirePaths=new Map();
    updateRoutes();
    const byId=new Map(current.components.map(c=>[c.id,c]));
    const stroke=(path:WirePoint[],color:number,width:number,alpha=1,offset=0)=>{const g=new Graphics().moveTo(path[0].x,path[0].y+offset);for(const p of path.slice(1))g.lineTo(p.x,p.y+offset);g.stroke({color,width,alpha,cap:'round',join:'round'});cableLayer.addChild(g);};
    for(const w of current.wires){
      const from=byId.get(w.from.componentId),to=byId.get(w.to.componentId);if(!from||!to)continue;
      const[x,y]=point(from,w.from.pinId),[tx,ty]=point(to,w.to.pinId),path=routedPaths.get(w.id)??wirePath({x,y},{x:tx,y:ty},w.points);wirePaths.set(w.id,path);
      const ground=w.from.pinId.startsWith('GND')||w.to.pinId.startsWith('GND'),power=['5V','3.3V','3V3','VIN','VCC','V+','+'].includes(w.from.pinId)||['5V','3.3V','3V3','VIN','VCC','V+','+'].includes(w.to.pinId);
      const color=w.color?Number.parseInt(w.color.slice(1),16):ground?0x334155:power?0xdc2626:0x0d9488,width=Math.max(3.2,2.6/scale);
      if(w.id===selectedWireId)stroke(path,0x38bdf8,width+5/scale,.65);
      stroke(path,0x142833,width+2,.24,1.8);stroke(path,0x142833,width+1);stroke(path,color,width);stroke(path,0xffffff,width*.26,.32,-.5);
      for(const p of [path[0],path.at(-1)!])cableLayer.addChild(new Graphics().circle(p.x,p.y,3.3).fill(0x142833).circle(p.x,p.y,2.2).fill(color).circle(p.x-.5,p.y-.7,.7).fill(0xffffff));
      if(w.id===selectedWireId)for(const p of w.points??[])cableLayer.addChild(new Graphics().circle(p.x,p.y,4/scale).fill(0xffffff).stroke({color:0x285b4b,width:1.5/scale}));
    }
    for(const [name,value]of Object.entries(probes)){
      const [id,pinId]=value.split(':'),c=byId.get(id);if(!c||!pinId)continue;
      const[x,y]=point(c,pinId),color=name==='red'?0xb52f35:0x24322e,offset=name==='red'?-24:24;
      cableLayer.addChild(new Graphics().circle(x,y,7/scale).fill(0xffffff).stroke({color,width:2.5/scale}).moveTo(x,y).lineTo(x+18/scale,y+offset/scale).stroke({color,width:2/scale}));
      const badge=label(name==='red'?'V+':'COM',x+20/scale,y+offset/scale-5/scale,11/scale,color);cableLayer.addChild(badge);
    }
    if(draftPin){
      const c=byId.get(draftPin.componentId);if(c){const[x,y]=point(c,draftPin.pinId),target=hoverPin??mouseWorld,path=wirePath({x,y},target,draftBends),color=Number.parseInt(draftColor.slice(1),16);
        stroke(path,0x142833,Math.max(4,3/scale),.45);stroke(path,color,Math.max(2.8,2/scale),.95);
        cableLayer.addChild(new Graphics().circle(x,y,9/scale).stroke({color:0x285b4b,width:2/scale}));
        for(const p of draftBends)cableLayer.addChild(new Graphics().circle(p.x,p.y,3/scale).fill(0xffffff).stroke({color:0x285b4b,width:1.5/scale}));
      }
    }
    if(hoverPin&&!locked){
      const c=byId.get(hoverPin.componentId);if(c?.type==='breadboard'){const row=hoverPin.pinId[0],column=hoverPin.pinId.slice(1),rows='abcde'.includes(row)?'abcde':'fghij';for(const row of rows){const[x,y]=point(c,row+column);cableLayer.addChild(new Graphics().circle(x,y,5).fill({color:0x22c55e,alpha:.25}));}}
      cableLayer.addChild(new Graphics().circle(hoverPin.x,hoverPin.y,10/scale).fill({color:0x22c55e,alpha:.2}).stroke({color:0x15803d,width:2/scale}));
    }

    // Components
    const boardLed=led;
    for(const c of current.components) {
      const led=['uno','nano','esp32'].includes(c.type)?boardLed:!!(actuatorValues[c.id]?.lit??actuatorValues[c.id]?.active);
      const pressed=!!(actuatorValues[c.id]?.pressed??(c.type==='switch'?c.properties.closed:c.type==='pir'?c.properties.motion:false));
      const key=JSON.stringify([c.type,c.properties,led,pressed,actuatorValues[c.id],selectedId===c.id]);
      const existing=componentCache.get(c.id);
      if(existing?.key===key){existing.box.position.set(c.position.x,c.position.y);existing.box.rotation=c.rotation*Math.PI/180;scene.addChild(existing.box);continue;}
      existing?.box.destroy({children:true,context:true,style:true});
      const box = new Container();
      componentCache.set(c.id,{key,box});
      box.position.set(c.position.x, c.position.y);
      box.rotation = c.rotation * Math.PI / 180;
      scene.addChild(box);

      const [w,h] = dimensions(c.type);
      if(c.id===selectedId)box.addChild(new Graphics().roundRect(-5,-5,w+10,h+10,10).fill({color:0x739e7c,alpha:.1}).stroke({color:0x285b4b,width:2}));

      // Background PCB / Body
      let pcbColor = c.type === 'breadboard' ? 0xfbfbfe : legacyParts.has(c.type)?0xffffff:0x193b45;
      if (c.type === "uno" || c.type === "mega") pcbColor = 0x0f4d54;
      else if (c.type === "nano") pcbColor = 0x0284c7;
      else if (c.type === "esp32") pcbColor = 0x18181b;
      else if (c.type === "ultrasonic") pcbColor = 0x0284c7;
      else if (c.type === "potentiometer") pcbColor = 0x1d4ed8;
      else if (c.type === "photoresistor") pcbColor = 0x0f766e;
      else if (c.type === "dht22") pcbColor = 0xf8fafc;
      else if (c.type === "pir") pcbColor = 0x134e4a;

      const body = new Graphics().roundRect(0,0,w,h,c.type==='breadboard'?8:c.type.startsWith("uno")||c.type==="esp32"||c.type==="nano"?8:10).fill(pcbColor).stroke({color:c.type==='breadboard'?0xd4d8e0:0xc6d4d0,width:1});
      box.addChild(body);
      body.eventMode = "static";
      body.cursor = tool==='pan'?'grab':locked ? "default" : "move";
      body.on("pointerdown", e => {
        selectPart?.(c.id);
      });

      if(!legacyParts.has(c.type)){
        drawPart(box,c,parts[c.type]?.board?{...actuatorValues[c.id],lit:boardLed}:actuatorValues[c.id]);
        if (c.type === 'slide-pot' && locked) {
          const v = Number(actuatorValues[c.id]?.value ?? c.properties.value ?? 512);
          const thumbOverlay = new Graphics().roundRect(49+v/1023*64,54,17,34,4).fill({color:0xffffff, alpha:0.01});
          thumbOverlay.eventMode = "static";
          thumbOverlay.cursor = "grab";
          box.sortableChildren = true;
          thumbOverlay.zIndex = 10;
          box.addChild(thumbOverlay);
          thumbOverlay.on("pointerdown", (e) => {
            e.stopPropagation();
            const id = c.id;
            const moveHandler = (moveEvent: PointerEvent) => {
              const r = app.canvas.getBoundingClientRect();
              const worldX = (moveEvent.clientX - r.left - panX) / scene.scale.x;
              const worldY = (moveEvent.clientY - r.top - panY) / scene.scale.y;
              const localX = worldX - c.position.x;
              const localY = worldY - c.position.y;
              const rad = -c.rotation * Math.PI / 180;
              const lx = localX * Math.cos(rad) - localY * Math.sin(rad);
              
              const clampedX = Math.max(57.5, Math.min(121.5, lx));
              const val = Math.max(0, Math.min(1023, Math.round(((clampedX - 57.5) / 64) * 1023)));
              adjustSensor?.(id, val);
            };
            const upHandler = () => {
              app.canvas.removeEventListener("pointermove", moveHandler);
              app.canvas.removeEventListener("pointerup", upHandler);
              app.canvas.removeEventListener("pointercancel", upHandler);
              try { app.canvas.releasePointerCapture(e.pointerId); } catch(err) {}
            };
            app.canvas.addEventListener("pointermove", moveHandler);
            app.canvas.addEventListener("pointerup", upHandler);
            app.canvas.addEventListener("pointercancel", upHandler);
            app.canvas.setPointerCapture(e.pointerId);
          });
        }
      }else if(c.type === "uno") {
        // USB port & DC jack
        box.addChild(new Graphics().roundRect(-4,24,30,34,3).fill(0xc8d1d3).rect(0,28,22,26).fill(0x334155));
        box.addChild(new Graphics().roundRect(-4,124,36,42,3).fill(0x18181b).circle(14,145,6).fill(0x0f172a));
        // Header strips
        box.addChild(new Graphics().roundRect(16,4,216,16,2).fill(0x18181b));
        box.addChild(new Graphics().roundRect(28,170,180,16,2).fill(0x18181b));
        // ATmega328P DIP chip
        box.addChild(new Graphics().roundRect(70,78,120,34,3).fill(0x1e293b).circle(74,95,3).fill(0x0f172a));
        box.addChild(label("ATMEGA328P-PU",88,88,10,0x94a3b8));
        // DIP pins
        for(let i=0; i<14; i++) {
          box.addChild(new Graphics().rect(74+i*8,73,3,5).rect(74+i*8,112,3,5).fill(0xc8d1d3));
        }
        // Crystal & Reset
        box.addChild(new Graphics().roundRect(46,86,14,24,4).fill(0xd1d5db));
        box.addChild(new Graphics().roundRect(22,66,14,14,2).fill(0x94a3b8).circle(29,73,4).fill(0xdc2626));
        // LEDs: L (D13) and ON
        box.addChild(new Graphics().rect(152,60,6,6).fill(led ? 0xfacc15 : 0x713f12));
        box.addChild(new Graphics().rect(152,72,6,6).fill(0x22c55e));
        if(led) box.addChild(new Graphics().circle(155,63,9).fill({color:0xfde047, alpha:0.4}));
        box.addChild(label("L",162,56,8,0xe2e8f0), label("ON",162,68,8,0x86efac));
        // Silk titles
        box.addChild(label("ARDUINO UNO",60,26,14,0xffffff), label("DIGITAL (PWM ~)",122,22,8,0x67e8f9));
        box.addChild(label("POWER",50,158,8,0x67e8f9), label("ANALOG IN",144,158,8,0x67e8f9));
      } else if(c.type === "nano") {
        // Mini USB port at top
        box.addChild(new Graphics().roundRect(32,-3,36,24,3).fill(0xd1d5db).rect(36,2,28,14).fill(0x334155));
        // Left and right black header strips
        box.addChild(new Graphics().roundRect(4,18,14,204,2).fill(0x18181b));
        box.addChild(new Graphics().roundRect(82,18,14,204,2).fill(0x18181b));
        // Center MCU QFP chip
        box.addChild(new Graphics().roundRect(36,95,28,28,2).fill(0x1e293b).circle(39,98,2).fill(0x0f172a));
        box.addChild(label("M328",38,103,8,0x94a3b8));
        // Reset button
        box.addChild(new Graphics().roundRect(42,44,16,16,2).fill(0x94a3b8).circle(50,52,4).fill(0xdc2626));
        // Resonator
        box.addChild(new Graphics().roundRect(43,138,14,10,2).fill(0xd1d5db));
        // LEDs
        box.addChild(new Graphics().rect(34,74,5,5).fill(led ? 0xfacc15 : 0x713f12));
        box.addChild(new Graphics().rect(61,74,5,5).fill(0x22c55e));
        if(led) box.addChild(new Graphics().circle(36,76,8).fill({color:0xfde047, alpha:0.4}));
        box.addChild(label("L",34,64,7,0xffffff), label("PWR",58,64,7,0x86efac));
        box.addChild(label("NANO",34,162,12,0xffffff));
      } else if(c.type === "esp32") {
        // Copper Antenna pattern at top
        const ant = new Graphics().rect(28,4,64,36).fill(0x0f172a);
        ant.moveTo(34,8).lineTo(86,8).lineTo(86,16).lineTo(40,16).lineTo(40,24).lineTo(86,24).lineTo(86,32).lineTo(34,32);
        ant.stroke({color:0xd97706, width:2});
        box.addChild(ant);
        // Metal RF shield
        box.addChild(new Graphics().roundRect(22,46,76,92,4).fill(0x94a3b8).stroke({color:0x64748b,width:1}));
        box.addChild(label("ESP-WROOM-32",26,76,9,0x1e293b), label("Wi-Fi + BLE",35,92,8,0x334155));
        // Header strips
        box.addChild(new Graphics().roundRect(4,18,16,214,2).fill(0x27272a));
        box.addChild(new Graphics().roundRect(100,18,16,214,2).fill(0x27272a));
        // Micro-USB at bottom
        box.addChild(new Graphics().roundRect(44,224,32,18,3).fill(0xcfd6dc).rect(48,228,24,10).fill(0x18181b));
        // EN & BOOT buttons
        box.addChild(new Graphics().roundRect(22,210,12,12,2).fill(0x475569).circle(28,216,3).fill(0x18181b));
        box.addChild(new Graphics().roundRect(86,210,12,12,2).fill(0x475569).circle(92,216,3).fill(0x18181b));
        box.addChild(label("EN",21,198,7,0xffffff), label("BOOT",84,198,7,0xffffff));
        // Blue LED (GPIO2) and Red PWR LED
        box.addChild(new Graphics().rect(34,146,5,5).fill(0xef4444));
        box.addChild(new Graphics().rect(81,146,5,5).fill(led ? 0x3b82f6 : 0x1e3a64));
        if(led) box.addChild(new Graphics().circle(83,148,8).fill({color:0x60a5fa, alpha:0.4}));
        box.addChild(label("ESP32 DEVKIT",24,166,10,0xffffff));
      } else if(c.type === "ultrasonic") {
        // Dual transducers
        box.addChild(new Graphics().circle(38,40,26).fill(0xe2e8f0).stroke({color:0x94a3b8,width:2}));
        box.addChild(new Graphics().circle(38,40,18).fill(0xcfd6dc).stroke({color:0x64748b,width:1}));
        box.addChild(label("T",34,31,14,0x334155));
        box.addChild(new Graphics().circle(102,40,26).fill(0xe2e8f0).stroke({color:0x94a3b8,width:2}));
        box.addChild(new Graphics().circle(102,40,18).fill(0xcfd6dc).stroke({color:0x64748b,width:1}));
        box.addChild(label("R",98,31,14,0x334155));
        // 4-pin header block
        box.addChild(new Graphics().roundRect(24,72,92,18,2).fill(0x18181b));
        box.addChild(label("HC-SR04",50,10,10,0xffffff));
        const dist = (c.properties as any)?.distanceCm ?? 50;
        box.addChild(label(`${dist} cm`,52,58,9,0xfef08a));
      } else if(c.type === "potentiometer") {
        const val = (actuatorValues[c.id]?.value ?? (c.properties as any)?.value ?? 512) as number;
        box.addChild(new Graphics().circle(55,44,30).fill(0x1e3a8a).stroke({color:0x3b82f6,width:2}));
        const knob = new Graphics().circle(55,44,22).fill(0x60a5fa).stroke({color:0xffffff,width:1.5});
        box.addChild(knob);
        // Rotary angle notch (-135deg to +135deg based on 0-1023)
        const rot = (-135 + (val / 1023) * 270) * Math.PI / 180;
        const nx = 55 + Math.cos(rot) * 18, ny = 44 + Math.sin(rot) * 18;
        box.addChild(new Graphics().moveTo(55,44).lineTo(nx,ny).stroke({color:0xffffff,width:3}));
        box.addChild(new Graphics().roundRect(20,84,70,18,2).fill(0x18181b));
        box.addChild(label(`POT: ${val}`,26,6,10,0xffffff));

        if (locked) {
          box.sortableChildren = true;
          knob.zIndex = 10;
          knob.eventMode = "static";
          knob.cursor = "grab";
          knob.on("pointerdown", (e) => {
            e.stopPropagation();
            const id = c.id;
            const moveHandler = (moveEvent: PointerEvent) => {
              const r = app.canvas.getBoundingClientRect();
              const worldX = (moveEvent.clientX - r.left - panX) / scene.scale.x;
              const worldY = (moveEvent.clientY - r.top - panY) / scene.scale.y;
              const localX = worldX - c.position.x;
              const localY = worldY - c.position.y;
              const rad = -c.rotation * Math.PI / 180;
              const lx = localX * Math.cos(rad) - localY * Math.sin(rad);
              const ly = localX * Math.sin(rad) + localY * Math.cos(rad);
              
              const dx = lx - 55;
              const dy = ly - 44;
              let angle = Math.atan2(dy, dx) * 180 / Math.PI;
              if (angle > 135 && angle <= 180) angle = 135;
              if (angle < -135 && angle >= -180) angle = -135;
              
              const v = Math.max(0, Math.min(1023, Math.round(((angle + 135) / 270) * 1023)));
              adjustSensor?.(id, v);
            };
            const upHandler = () => {
              app.canvas.removeEventListener("pointermove", moveHandler);
              app.canvas.removeEventListener("pointerup", upHandler);
              app.canvas.removeEventListener("pointercancel", upHandler);
              try { app.canvas.releasePointerCapture(e.pointerId); } catch(err) {}
            };
            app.canvas.addEventListener("pointermove", moveHandler);
            app.canvas.addEventListener("pointerup", upHandler);
            app.canvas.addEventListener("pointercancel", upHandler);
            app.canvas.setPointerCapture(e.pointerId);
          });
        }
      } else if(c.type === "photoresistor") {
        const lux = (actuatorValues[c.id]?.lux ?? (c.properties as any)?.lux ?? 500) as number;
        box.addChild(new Graphics().circle(55,44,24).fill(0xd97706).stroke({color:0x92400e,width:2}));
        if (lux > 100) box.addChild(new Graphics().circle(55,44,24 + Math.min(18, (lux/10000)*18)).fill({color:0xfef08a, alpha: 0.1 + (lux/10000)*0.35}));
        // Serpentine track
        const track = new Graphics();
        track.moveTo(38,36).lineTo(72,36).lineTo(72,42).lineTo(38,42).lineTo(38,48).lineTo(72,48).lineTo(72,54).lineTo(38,54);
        track.stroke({color:0xfef08a,width:2});
        box.addChild(track);
        box.addChild(new Graphics().roundRect(20,84,70,18,2).fill(0x18181b));
        box.addChild(label(`LDR: ${lux} lx`,22,6,10,0xffffff));
        if (locked === true) {
          const sensorCircle = new Graphics().circle(55,44,24).fill({color:0xffffff,alpha:0.01});
          sensorCircle.eventMode = 'static';
          sensorCircle.cursor = 'ns-resize';
          box.sortableChildren = true;
          sensorCircle.zIndex = 10;
          box.addChild(sensorCircle);
          sensorCircle.on("pointerdown", (e) => {
            e.stopPropagation();
            let startY = e.clientY;
            let currentLux = lux;
            const moveHandler = (moveEvent: PointerEvent) => {
              const dy = startY - moveEvent.clientY;
              startY = moveEvent.clientY;
              const newLux = Math.max(0, Math.min(10000, currentLux + dy * 50));
              currentLux = newLux;
              adjustSensor?.(c.id, newLux, 'lux');
            };
            const upHandler = () => {
              app.canvas.removeEventListener("pointermove", moveHandler);
              app.canvas.removeEventListener("pointerup", upHandler);
              app.canvas.removeEventListener("pointercancel", upHandler);
              try { app.canvas.releasePointerCapture(e.pointerId); } catch(err) {}
            };
            app.canvas.addEventListener("pointermove", moveHandler);
            app.canvas.addEventListener("pointerup", upHandler);
            app.canvas.addEventListener("pointercancel", upHandler);
            app.canvas.setPointerCapture(e.pointerId);
          });
        }
      } else if(c.type === "dht22") {
        const temp = (c.properties as any)?.temperatureC ?? 24;
        const hum = (c.properties as any)?.humidityPercent ?? 50;
        // White vented grid
        const shell = new Graphics().roundRect(16,16,78,66,6).fill(0xf8fafc).stroke({color:0xcfd6dc,width:2});
        for(let i=0; i<4; i++) {
          shell.roundRect(26, 26 + i * 11, 58, 5, 2).fill(0x94a3b8);
        }
        box.addChild(shell);
        box.addChild(new Graphics().roundRect(20,86,70,18,2).fill(0x18181b));
        box.addChild(label(`${temp}°C · ${hum}%`,18,4,9,0x334155));
      } else if(c.type === "led") {
        const colorKey = (c.properties as any)?.color ?? "red";
        const palette = ledColors[colorKey] ?? ledColors.red;
        const brightness=led?Math.max(0,Math.min(1,Number(actuatorValues[c.id]?.brightness??1))):0;
        const bodyColor=[16,8,0].reduce((color,shift)=>color|(Math.round(((palette.unlit>>shift)&255)*(1-brightness)+((palette.lit>>shift)&255)*brightness)<<shift),0);
        if(led) {
          box.addChild(new Graphics().circle(55,42,26).fill({color: palette.halo, alpha: 0.35*Math.max(0,Math.min(1,Number(actuatorValues[c.id]?.brightness??1)))}));
        }
        box.addChild(new Graphics().circle(55,42,21).fill(bodyColor).stroke({color: led ? 0xffffff : 0x9caaa5, width: 2}));
        box.addChild(label(led ? `LED · ON (${colorKey.toUpperCase()})` : `LED · OFF (${colorKey})`, 16, 75, 10));
      } else if(c.type === "resistor") {
        const g = new Graphics().roundRect(23,34,64,28,6).fill(0xe6cea0);
        (c.properties.resistanceOhms===220?[0x9b3b2c,0x9b3b2c,0x8a5d25,0xc99f2d]:[]).forEach((color,i)=>g.rect(33+i*12,34,5,28).fill(color));
        box.addChild(g, label(String(c.properties.resistanceOhms??220)+" Ω",26,75,11));
      } else if(c.type === "button") {
        box.addChild(
          new Graphics().roundRect(23,16,64,56,6).fill(0x27272a).stroke({color:0x3f3f46,width:1.5}),
          new Graphics().circle(55,44,20).fill(0x3f3f46),
          pressed ? new Graphics().circle(55,44,13).fill(0x10b981).stroke({color:0x34d399,width:2}) : new Graphics().circle(55,44,15).fill(0xdc2626).stroke({color:0xef4444,width:1}),
          label(pressed ? "PRESSED" : "BUTTON", pressed ? 28 : 31, 78, 10, pressed ? 0x10b981 : 0x415357)
        );
      } else if(c.type === "switch") {
        const isClosed = locked ? pressed : c.properties.closed === true;
        const swBase = new Graphics().roundRect(20,24,70,42,6).fill(0x27272a).stroke({color:0x52525b,width:1});
        const slot = new Graphics().roundRect(26,38,58,14,7).fill(0x18181b);
        const knobX = isClosed ? 60 : 30;
        const knob = new Graphics().roundRect(knobX,33,20,24,4).fill(isClosed ? 0x16877a : 0x71717a).stroke({color:0xffffff,width:1.5});
        box.addChild(swBase, slot, knob);
        box.addChild(new Graphics().circle(78,32,3).fill(isClosed ? 0x22c55e : 0x3f3f46));
        if(isClosed) box.addChild(new Graphics().circle(78,32,6).fill({color:0x4ade80,alpha:0.4}));
        box.addChild(label(isClosed ? "SWITCH: ON" : "SWITCH: OFF", 22, 75, 10));
        swBase.eventMode = "static";
        swBase.cursor = "pointer";
        swBase.on("pointerdown", e => {
          e.stopPropagation();
          toggleSwitch?.(c.id);
        });
      } else if(c.type === "buzzer") {
        const bzBase = new Graphics().circle(55,42,28).fill(0x18181b).stroke({color:0x3f3f46,width:2});
        const hole = new Graphics().circle(55,42,9).fill(0x09090b);
        box.addChild(bzBase, hole);
        if(led) {
          const wave1 = new Graphics().circle(55,42,16).stroke({color:0x38bdf8,width:2,alpha:0.8});
          const wave2 = new Graphics().circle(55,42,22).stroke({color:0x0284c7,width:2,alpha:0.5});
          box.addChild(wave1, wave2);
        }
        box.addChild(label("BUZZER", 32, 75, 11));
      } else if(c.type === "pir") {
        const motionActive = locked ? !!(actuatorValues[c.id]?.active??pressed) : c.properties.motion === true;
        const pirBase = new Graphics().roundRect(15,16,80,56,8).fill(0x134e4a).stroke({color:0x0d9488,width:1.5});
        const hole1 = new Graphics().circle(22,23,3).fill(0x0f172a).stroke({color:0x94a3b8,width:1});
        const hole2 = new Graphics().circle(88,23,3).fill(0x0f172a).stroke({color:0x94a3b8,width:1});
        const domeHalo = motionActive ? new Graphics().circle(55,42,26).fill({color: 0x4ade80, alpha: 0.35}) : null;
        const dome = new Graphics().circle(55,42,20).fill(motionActive ? 0xbbf7d0 : 0xf1f5f9).stroke({color: motionActive ? 0x22c55e : 0x94a3b8, width: 1.5});
        const ring1 = new Graphics().circle(55,42,13).stroke({color: motionActive ? 0x86efac : 0xcbd5e1, width: 1});
        const ring2 = new Graphics().circle(55,42,6).stroke({color: motionActive ? 0x4ade80 : 0xe2e8f0, width: 1});
        const ledInd = new Graphics().circle(82,34,3).fill(motionActive ? 0xef4444 : 0x334155);
        if(domeHalo) box.addChild(domeHalo);
        box.addChild(pirBase, hole1, hole2, dome, ring1, ring2, ledInd);
        box.addChild(label(motionActive ? "PIR: MOTION" : "PIR SENSOR", 18, 75, 10, motionActive ? 0x15803d : 0x415357));
        pirBase.eventMode = "static";
        pirBase.cursor = "pointer";
        pirBase.on("pointerdown", e => {
          e.stopPropagation();
          triggerPir?.(c.id);
        });
      }

      // Pin sockets & interactive wiring points
      const pins = getComponentPins(c.type);
      pins.forEach((p)=>{
        const [px, py] = getPinLocalOffset(c.type, p);
        const isBreadboard = c.type === 'breadboard';
        const dot = new Graphics();
        if(isBreadboard){
          dot.circle(px, py, 6).fill({color: 0x000000, alpha: 0.001});
        }else{
          dot.circle(px, py, 6).fill(0xffffff).stroke({color:0x208d7d, width:2.5});
        }
        dot.eventMode = "static";
        dot.cursor = "crosshair";
        dot.on("pointerdown", e => {
          e.stopPropagation();
          if(!locked&&tool!=='pan') pin(c.id, p);
        });
        box.addChild(dot);

        // Pin text label placement
        if(c.type === "mega"){
          if(py < 50){
            const pinLabel=label(p,px+3,py+10,7,0xffffff);
            pinLabel.rotation=Math.PI/2;box.addChild(pinLabel);
          } else if(py > 250){
            const pinLabel=label(p,px-3,py-10,7,0xffffff);
            pinLabel.rotation=-Math.PI/2;box.addChild(pinLabel);
          } else if(px < 50){
            box.addChild(label(p,px+8,py-5,7,0xffffff));
          } else {
            box.addChild(label(p,px>400?px-22:px+8,py-5,7,0xffffff));
          }
        } else if(!legacyParts.has(c.type)){
          if(c.type!=='breadboard')box.addChild(label(p,px<30?px+8:px-6-p.length*6,py-5,8,0xe2e8f0));
        }else if(c.type === "uno") {
          const isTop = py < 50;
          const pinLabel=label(p,px+(isTop?3:-3),isTop?py+10:py-10,7,0xffffff);
          pinLabel.rotation=isTop?Math.PI/2:-Math.PI/2;box.addChild(pinLabel);
        } else if(c.type === "nano") {
          const isLeft = px < 50;
          box.addChild(label(p, isLeft ? px + 8 : px - 22, py - 6, 7, 0xffffff));
        } else if(c.type === "esp32") {
          const isLeft = px < 50;
          box.addChild(label(p, isLeft ? px + 8 : px - 24, py - 6, 7, 0xffffff));
        } else if(c.type === "ultrasonic" || c.type === "potentiometer" || c.type === "photoresistor" || c.type === "dht22" || c.type === "pir") {
          box.addChild(label(p, px - (p.length > 3 ? 12 : 8), py - 16, 8, 0xffffff));
        } else {
          box.addChild(label(p, px === 15 || px === 20 ? 10 : w - 20, py - 7, 11, 0x415357));
        }
      });
    }
    scene.addChild(cableLayer);
    if(environment?.enabled){
      const layer=new Container();layer.label='test-environment';
      for(const sensor of current.components.filter(c=>c.type==='ultrasonic')){
        const pose=sensorPose(sensor),reading=measureScene(sensor,environment),range=400,spread=Math.tan(7.5*Math.PI/180)*range;
        const cone=new Graphics().moveTo(pose.x,pose.y).lineTo(pose.x+pose.dx*range-pose.dy*spread,pose.y+pose.dy*range+pose.dx*spread).lineTo(pose.x+pose.dx*range+pose.dy*spread,pose.y+pose.dy*range-pose.dx*spread).closePath().fill({color:0x0d9488,alpha:.07}).stroke({color:0x0d9488,width:1,alpha:.35});layer.addChild(cone);
        if(reading.distanceCm&&reading.point){layer.addChild(new Graphics().moveTo(pose.x,pose.y).lineTo(reading.point.x,reading.point.y).stroke({color:0x0d9488,width:2}));layer.addChild(label(reading.distanceCm+' cm',pose.x+8,pose.y-24,12,0x065f46));}
        else layer.addChild(label('No target in range',pose.x+8,pose.y-24,11,0x92400e));
      }
      for(const object of environment.objects){const active=object.id===selectedTarget;
        const kind=object.kind??'box',color=object.on===false?0x94a3b8:({box:0xfbbf24,lamp:0xfde047,heater:0xf97316,humidifier:0x38bdf8,gas:0xc084fc,person:0xfb7185}[kind]);
        if(!['box','person'].includes(kind)&&object.on!==false)layer.addChild(new Graphics().circle(object.x+object.width/2,object.y+object.height/2,100).fill({color,alpha:.06}));
        layer.addChild(new Graphics().roundRect(object.x,object.y,object.width,object.height,4).fill({color,alpha:.9}).stroke({color:active?0x0d9488:0x92400e,width:active?3:1.5}));
        if(kind==='person'){const cx=object.x+object.width/2;layer.addChild(new Graphics().circle(cx,object.y+object.height*.25,object.width*.13).fill(0x7f1d1d).moveTo(cx,object.y+object.height*.4).lineTo(cx,object.y+object.height*.67).moveTo(cx-object.width*.2,object.y+object.height*.5).lineTo(cx+object.width*.2,object.y+object.height*.5).moveTo(cx-object.width*.2,object.y+object.height*.9).lineTo(cx,object.y+object.height*.67).lineTo(cx+object.width*.2,object.y+object.height*.9).stroke({color:0x7f1d1d,width:2}));}
        else if(kind!=='box')layer.addChild(label({lamp:'LIGHT',heater:'HEAT',humidifier:'MIST',gas:'GAS'}[kind],object.x+3,object.y+object.height/2-5,9,0x1f2937));
        layer.addChild(label(object.name,object.x,object.y-17,11,0x78350f));
      }
      for(const sensor of current.components.filter(c=>c.type==='pir')){const p=sceneSensorCenter(sensor),a=sensor.rotation*Math.PI/180-Math.PI/2;layer.addChild(new Graphics().moveTo(p.x,p.y).arc(p.x,p.y,300,a-Math.PI/3,a+Math.PI/3).closePath().fill({color:0xfb7185,alpha:.035}).stroke({color:0x9f1239,width:1,alpha:.3}));layer.addChild(label('Motion zone',p.x-30,p.y-70,10,0x9f1239));}
      scene.addChild(layer);
    }
  }

  function world(clientX:number,clientY:number){const r=app.canvas.getBoundingClientRect();return{x:(clientX-r.left-panX)/scene.scale.x,y:(clientY-r.top-panY)/scene.scale.y};}
  function hitPart(x:number,y:number){return [...current.components].reverse().find(c=>{const a=-c.rotation*Math.PI/180,dx=x-c.position.x,dy=y-c.position.y,lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a),[w,h]=dimensions(c.type);return lx>=-7&&lx<=w+7&&ly>=-7&&ly<=h+7;});}
  function findPin(p:WirePoint,radiusPx=13):PinTarget|undefined{
    const candidates:PinTarget[]=[];
    for(let i=current.components.length-1;i>=0;i--){const c=current.components[i];for(const pinId of getComponentPins(c.type)){const[x,y]=point(c,pinId);if(Math.hypot(x-p.x,y-p.y)>radiusPx/scene.scale.x)continue;
      const covered=current.components.slice(i+1).some(top=>{const angle=-top.rotation*Math.PI/180,dx=x-top.position.x,dy=y-top.position.y,lx=dx*Math.cos(angle)-dy*Math.sin(angle),ly=dx*Math.sin(angle)+dy*Math.cos(angle),[w,h]=dimensions(top.type);return lx>0&&lx<w&&ly>0&&ly<h;});
      if(!covered)candidates.push({x,y,componentId:c.id,pinId});
    }}return nearestPin(candidates,p,radiusPx/scene.scale.x);
  }
  function updateHover(e:PointerEvent){
    mouseWorld=world(e.clientX,e.clientY);hoverPin=(!locked||probing?.())&&tool!=='pan'&&!panning&&!drag?findPin(mouseWorld,e.pointerType==='touch'?21:13):undefined;
    tooltip.hidden=!hoverPin;if(hoverPin){tooltip.textContent=hoverPin.componentId+' · '+hoverPin.pinId+(probing?.()?' — click to place probe':draftPin?' — click to connect':' — click or drag to wire');const r=host.getBoundingClientRect();tooltip.style.left=Math.max(6,Math.min(host.clientWidth-270,e.clientX-r.left+15))+'px';tooltip.style.top=Math.max(6,Math.min(host.clientHeight-45,e.clientY-r.top+18))+'px';}
    app.canvas.style.cursor=panning?'grabbing':tool==='pan'?'grab':hoverPin||draftPin||tool==='wire'?'crosshair':hitPart(mouseWorld.x,mouseWorld.y)&&!locked?'move':'default';
  }
  function cancelDrag(){releaseButton();if(targetDrag){const d=targetDrag;targetDrag=undefined;environmentActions?.move(d.id,d.x,d.y);}if(drag){const c=current.components.find(c=>c.id===drag!.id);if(c)c.position={x:drag.x,y:drag.y};drag=undefined;scheduleDraw();}pinGesture=undefined;panning=undefined;}
  const release=(e:PointerEvent)=>{
    releaseButton();
    targetDrag=undefined;
    const gesture=pinGesture;pinGesture=undefined;
    if(gesture&&Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>6&&document.elementFromPoint(e.clientX,e.clientY)===app.canvas){const target=findPin(world(e.clientX,e.clientY),e.pointerType==='touch'?21:13);if(target&&(target.componentId!==gesture.source.componentId||target.pinId!==gesture.source.pinId))pin(target.componentId,target.pinId);}
    const d=drag;drag=undefined;panning=undefined;if(d&&(d.x!==d.nextX||d.y!==d.nextY))move(d.id,d.nextX,d.nextY);updateHover(e);scheduleDraw();
  };
  new ResizeObserver(()=>{app.resize();scheduleDraw();}).observe(host);
  function zoomAt(factor:number,x=host.clientWidth/2,y=host.clientHeight/2){const before=zoom;zoom=Math.max(.001,Math.min(4,zoom*factor));const ratio=zoom/before;panX=x-(x-panX)*ratio;panY=y-(y-panY)*ratio;hoverPin=undefined;tooltip.hidden=true;draw();viewChanged?.(zoom);}
  app.canvas.addEventListener('wheel',e=>{e.preventDefault();const r=app.canvas.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top);},{passive:false});
  app.canvas.style.touchAction='none';
  app.canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.button!==1)return;e.preventDefault();app.canvas.focus({preventScroll:true});app.canvas.setPointerCapture(e.pointerId);
    if(tool==='pan'||e.button===1){panning={x:e.clientX,y:e.clientY,px:panX,py:panY};tooltip.hidden=true;return;}
    updateHover(e);const p=mouseWorld;
    if(environment?.enabled&&tool==='select'&&!probing?.()){
      const object=[...environment.objects].reverse().find(o=>p.x>=o.x&&p.x<=o.x+o.width&&p.y>=o.y&&p.y<=o.y+o.height);
      if(object){selectedTarget=object.id;environmentActions?.select(object.id);targetDrag={id:object.id,x:object.x,y:object.y,startX:e.clientX,startY:e.clientY,scale:scene.scale.x};scheduleDraw();return;}
    }
    if(hoverPin){if(!draftPin&&!probing?.())pinGesture={source:hoverPin,startX:e.clientX,startY:e.clientY};pin(hoverPin.componentId,hoverPin.pinId);scheduleDraw();return;}
    if(probing?.())return;
    if(draftPin&&!locked){wireActions?.bend({x:Math.max(-100000,Math.min(100000,snap?Math.round(p.x/10)*10:Math.round(p.x))),y:Math.max(-100000,Math.min(100000,snap?Math.round(p.y/10)*10:Math.round(p.y)))});return;}
    const wire=[...wirePaths].reverse().find(([,path])=>wireDistance(p,path)<=7/scene.scale.x);if(wire){selectWire?.(wire[0]);return;}
    const c=hitPart(p.x,p.y);if(c){if(!locked&&tool==='select')drag={id:c.id,startX:e.clientX,startY:e.clientY,x:c.position.x,y:c.position.y,nextX:c.position.x,nextY:c.position.y,scale:scene.scale.x};selectPart?.(c.id);selectWire?.(undefined);if(locked&&['button','button-mini'].includes(c.type)){heldButton=c.id;pressButton?.(c.id,true);}if(locked&&c.type==='switch')toggleSwitch?.(c.id);if(locked&&c.type==='pir'&&!environment?.enabled)triggerPir?.(c.id);return;}
    selectWire?.(undefined);
  });
  app.canvas.addEventListener('pointermove',e=>{
    updateHover(e);
    if(targetDrag){const d=targetDrag,x=Math.max(-100000,Math.min(100000,Math.round(d.x+(e.clientX-d.startX)/d.scale))),y=Math.max(-100000,Math.min(100000,Math.round(d.y+(e.clientY-d.startY)/d.scale)));environmentActions?.move(d.id,x,y);}
    else if(panning){panX=panning.px+e.clientX-panning.x;panY=panning.py+e.clientY-panning.y;}
    else if(drag){const d=drag,c=current.components.find(c=>c.id===d.id);if(!c)return;const snapTo=(n:number)=>Math.max(-100000,Math.min(100000,snap?Math.round(n/20)*20:Math.round(n)));d.nextX=snapTo(d.x+(e.clientX-d.startX)/d.scale);d.nextY=snapTo(d.y+(e.clientY-d.startY)/d.scale);c.position={x:d.nextX,y:d.nextY};}
    scheduleDraw();
  });
  app.canvas.addEventListener('pointerup',release);
  app.canvas.addEventListener('pointercancel',()=>{cancelDrag();wireActions?.cancel();tooltip.hidden=true;});
  app.canvas.addEventListener('lostpointercapture',()=>{releaseButton();if(drag||panning||targetDrag)cancelDrag();});
  app.canvas.addEventListener('keydown',e=>{if(!environment?.enabled||tool!=='select'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;const o=environment.objects.find(o=>o.id===selectedTarget);if(!o)return;e.preventDefault();e.stopPropagation();const step=e.shiftKey?20:5;environmentActions?.move(o.id,Math.max(-100000,Math.min(100000,o.x+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0))),Math.max(-100000,Math.min(100000,o.y+(e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0))));});
  app.canvas.addEventListener('pointerleave',()=>{hoverPin=undefined;tooltip.hidden=true;scheduleDraw();});
  app.canvas.addEventListener('contextmenu',e=>{if(draftPin){e.preventDefault();cancelDrag();wireActions?.cancel();}});
  window.addEventListener('blur',()=>{cancelDrag();hoverPin=undefined;tooltip.hidden=true;wireActions?.cancel();});window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag();});

  return {
    setEnvironment(value:RangeScene|undefined,selection:string){environment=value?structuredClone(value):undefined;selectedTarget=selection;scheduleDraw();},
    targetScreen(id:string){const o=environment?.objects.find(o=>o.id===id);if(!o)return;const r=app.canvas.getBoundingClientRect();return{x:r.left+panX+(o.x+o.width/2)*scene.scale.x,y:r.top+panY+(o.y+o.height/2)*scene.scale.y};},
    setProbes(value:{red:string;black:string}){if(value.red!==probes.red||value.black!==probes.black){probes=value;scheduleDraw();}},
    update(p: Project, on: boolean, down: boolean, disabled: boolean, wireSelection?: string,values:Record<string,Record<string,number|boolean|string>>={},selection?:string,drafting?:{componentId:string;pinId:string},bends:WirePoint[]=[],color='#0d9488') {
      current = structuredClone(p);
      if(drag){const c=current.components.find(c=>c.id===drag!.id);if(c)c.position={x:drag.nextX,y:drag.nextY};}
      selectedId=selection;
      draftPin=drafting;draftBends=bends;draftColor=color;
      led = on;
      pressed = down;
      locked = disabled;
      selectedWireId = wireSelection;
      actuatorValues=values;
      draw();
    },
    zoomBy:zoomAt,
    world,
    pinScreen(id:string,pin:string){const c=current.components.find(c=>c.id===id);if(!c)return;const[x,y]=point(c,pin),r=app.canvas.getBoundingClientRect();return{x:r.left+panX+x*scene.scale.x,y:r.top+panY+y*scene.scale.y};},
    wireScreen(id:string,t=.5){const path=wirePaths.get(id);if(!path)return;const p=path[Math.round((path.length-1)*t)],r=app.canvas.getBoundingClientRect();return{x:r.left+panX+p.x*scene.scale.x,y:r.top+panY+p.y*scene.scale.y};},
    screenPoint(id:string,localX=40,localY=40){const c=current.components.find(c=>c.id===id);if(!c)return;const a=c.rotation*Math.PI/180,r=app.canvas.getBoundingClientRect();return{x:r.left+panX+(c.position.x+localX*Math.cos(a)-localY*Math.sin(a))*scene.scale.x,y:r.top+panY+(c.position.y+localX*Math.sin(a)+localY*Math.cos(a))*scene.scale.y};},
    view(){return{zoom,panX,panY,tool,grid:showGrid,snap};},
    async exportPng(){return app.renderer.extract.base64({target:app.stage,frame:app.screen,format:'png',resolution:1});},
    async exportWiringPng(){
      const saved={zoom,panX,panY,showGrid,selectedWireId,selectedId,draftPin};
      try{showGrid=false;selectedWireId=undefined;selectedId=undefined;draftPin=undefined;this.fit();draw();return await app.renderer.extract.base64({target:app.stage,frame:app.screen,format:'png',clearColor:'#ffffff',resolution:Math.min(2,4096/Math.max(host.clientWidth,host.clientHeight))});}
      finally{({zoom,panX,panY,showGrid,selectedWireId,selectedId,draftPin}=saved);draw();viewChanged?.(zoom);}
    },
    setTool(value:'select'|'wire'|'pan'){tool=value;draw();},
    setGrid(value:boolean){showGrid=value;draw();},
    setSnap(value:boolean){snap=value;},
    fit(){
      if(!current?.components.length)return;
      const bounds=current.components.flatMap(c=>{const[w,h]=dimensions(c.type),a=c.rotation*Math.PI/180;return [[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>[c.position.x+x*Math.cos(a)-y*Math.sin(a),c.position.y+x*Math.sin(a)+y*Math.cos(a)]);});
      if(environment?.enabled)for(const o of environment.objects)bounds.push([o.x,o.y],[o.x+o.width,o.y+o.height]);
      updateRoutes();for(const path of routedPaths.values())for(const p of path)bounds.push([p.x,p.y]);for(const w of current.wires)for(const p of w.points??[])bounds.push([p.x,p.y]);
      const minX=Math.min(...bounds.map(p=>p[0]))-40,minY=Math.min(...bounds.map(p=>p[1]))-40,maxX=Math.max(...bounds.map(p=>p[0]))+40,maxY=Math.max(...bounds.map(p=>p[1]))+40;
      const scale=Math.min(host.clientWidth/(maxX-minX),host.clientHeight/(maxY-minY));zoom=Math.min(4,scale/Math.min(host.clientWidth/760,host.clientHeight/490));panX=-minX*scale;panY=-minY*scale;draw();viewChanged?.(zoom);
    },
    metrics() {
      const renderer=app.renderer as unknown as {graphicsContext?:{_managedContexts?:{items:Record<string,unknown>}}};
      return {
        graphicsContexts:Object.values(renderer.graphicsContext?._managedContexts?.items??{}).filter(Boolean).length,
        frontLayer:scene.children.at(-1)?.label,
        primitives: scene.children.reduce((n,c)=>n+1+(c as Container).children.length, 0),
        frameMs: frames.slice()
      };
    }
  };
}
