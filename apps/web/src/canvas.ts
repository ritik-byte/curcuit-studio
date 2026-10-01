import {Application,Container,Graphics,Text} from "pixi.js";
import "pixi.js/unsafe-eval";
import type {Project} from "../../../packages/project-schema/src/storage.ts";
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};

export function dimensions(type: string): [number, number] {
  if (type === "uno") return [240, 190];
  if (type === "nano") return [100, 230];
  if (type === "esp32") return [120, 240];
  if (type === "ultrasonic") return [140, 95];
  if (type === "potentiometer" || type === "photoresistor" || type === "dht22") return [110, 110];
  if (type === "pir") return [110, 100];
  return [110, 100];
}

export function getPinLocalOffset(type: string, pin: string): [number, number] {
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
    if (pin === "OUT") return [35, 86];
    if (pin === "GND") return [75, 86];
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
  triggerPir?: () => void
) {
  const app = new Application();
  await app.init({resizeTo:host, background:0xf2f5f4, antialias:true, resolution:Math.min(devicePixelRatio,2), autoDensity:true, preference:"webgl"});
  host.append(app.canvas);
  app.canvas.setAttribute("aria-label","Circuit workspace. Use the wiring controls below for keyboard access.");
  const scene = new Container();
  app.stage.addChild(scene);

  let current: Project, led = false, pressed = false, locked = false, selectedWireId: string | undefined;
  let drag: {id:string; startX:number; startY:number; x:number; y:number} | undefined;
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
    if(!current) return;
    for(const child of scene.removeChildren()) child.destroy({children:true});
    const scale = Math.min(host.clientWidth / 760, host.clientHeight / 490);
    scene.scale.set(scale);
    scene.position.set(10,10);

    // 20px grid alignment dots
    const grid = new Graphics();
    for(let x=0; x<760; x+=20) {
      for(let y=0; y<490; y+=20) {
        grid.circle(x, y, 1.2).fill(0xd0dbd7);
      }
    }
    scene.addChild(grid);

    // Wires
    for(const w of current.wires) {
      const from = current.components.find(c=>c.id===w.from.componentId);
      const to = current.components.find(c=>c.id===w.to.componentId);
      if(!from || !to) continue;
      const [x,y] = point(from, w.from.pinId);
      const [tx,ty] = point(to, w.to.pinId);
      const isGround = w.from.pinId.startsWith('GND') || w.to.pinId.startsWith('GND');
      const isPower = ['5V','3.3V','3V3','VIN','VCC'].includes(w.from.pinId) || ['5V','3.3V','3V3','VIN','VCC'].includes(w.to.pinId);
      const isSelected = w.id === selectedWireId;

      // Selection halo
      if(isSelected) {
        const halo = new Graphics().moveTo(x,y);
        if(isGround) {
          const route = 440;
          halo.lineTo(x+20,y).lineTo(x+20,route).lineTo(tx+20,route).lineTo(tx+20,ty).lineTo(tx,ty);
        } else {
          halo.lineTo((x+tx)/2,y).lineTo((x+tx)/2,ty).lineTo(tx,ty);
        }
        halo.stroke({color: 0x06b6d4, width: 8, alpha: 0.65});
        scene.addChild(halo);
      }

      const g = new Graphics().moveTo(x,y);
      if(isGround) {
        const route = 440;
        g.lineTo(x+20,y).lineTo(x+20,route).lineTo(tx+20,route).lineTo(tx+20,ty).lineTo(tx,ty);
      } else {
        g.lineTo((x+tx)/2,y).lineTo((x+tx)/2,ty).lineTo(tx,ty);
      }
      const wireColor = isSelected ? 0x0284c7 : (isGround ? 0x475569 : isPower ? 0xdc2626 : 0x0d9488);
      g.stroke({color: wireColor, width: isSelected ? 4 : 3});

      g.eventMode = "static";
      g.cursor = "pointer";
      g.on("pointerdown", e => {
        e.stopPropagation();
        selectWire?.(w.id);
      });
      scene.addChild(g);
    }

    // Components
    for(const c of current.components) {
      const box = new Container();
      box.position.set(c.position.x, c.position.y);
      box.rotation = c.rotation * Math.PI / 180;
      scene.addChild(box);

      const [w,h] = dimensions(c.type);

      // Background PCB / Body
      let pcbColor = 0xffffff;
      if (c.type === "uno") pcbColor = 0x0f4d54;
      else if (c.type === "nano") pcbColor = 0x0284c7;
      else if (c.type === "esp32") pcbColor = 0x18181b;
      else if (c.type === "ultrasonic") pcbColor = 0x0284c7;
      else if (c.type === "potentiometer") pcbColor = 0x1d4ed8;
      else if (c.type === "photoresistor") pcbColor = 0x0f766e;
      else if (c.type === "dht22") pcbColor = 0xf8fafc;
      else if (c.type === "pir") pcbColor = 0x134e4a;

      const body = new Graphics().roundRect(0,0,w,h,c.type.startsWith("uno")||c.type==="esp32"||c.type==="nano"?8:10).fill(pcbColor).stroke({color:0xc6d4d0,width:1});
      box.addChild(body);
      body.eventMode = "static";
      body.cursor = locked ? "default" : "move";
      body.on("pointerdown", e => {
        if(!locked) {
          drag = {id: c.id, startX: e.global.x, startY: e.global.y, x: c.position.x, y: c.position.y};
        }
      });

      if(c.type === "uno") {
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
        const val = (c.properties as any)?.value ?? 512;
        box.addChild(new Graphics().circle(55,44,30).fill(0x1e3a8a).stroke({color:0x3b82f6,width:2}));
        box.addChild(new Graphics().circle(55,44,22).fill(0x60a5fa).stroke({color:0xffffff,width:1.5}));
        // Rotary angle notch (-135deg to +135deg based on 0-1023)
        const rot = (-135 + (val / 1023) * 270) * Math.PI / 180;
        const nx = 55 + Math.cos(rot) * 18, ny = 44 + Math.sin(rot) * 18;
        box.addChild(new Graphics().moveTo(55,44).lineTo(nx,ny).stroke({color:0xffffff,width:3}));
        box.addChild(new Graphics().roundRect(20,84,70,18,2).fill(0x18181b));
        box.addChild(label(`POT: ${val}`,26,6,10,0xffffff));
      } else if(c.type === "photoresistor") {
        const lux = (c.properties as any)?.lux ?? 500;
        box.addChild(new Graphics().circle(55,44,24).fill(0xd97706).stroke({color:0x92400e,width:2}));
        // Serpentine track
        const track = new Graphics();
        track.moveTo(38,36).lineTo(72,36).lineTo(72,42).lineTo(38,42).lineTo(38,48).lineTo(72,48).lineTo(72,54).lineTo(38,54);
        track.stroke({color:0xfef08a,width:2});
        box.addChild(track);
        box.addChild(new Graphics().roundRect(20,84,70,18,2).fill(0x18181b));
        box.addChild(label(`LDR: ${lux} lx`,22,6,10,0xffffff));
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
        if(led) {
          box.addChild(new Graphics().circle(55,42,26).fill({color: palette.halo, alpha: 0.35}));
        }
        box.addChild(new Graphics().circle(55,42,21).fill(led ? palette.lit : palette.unlit).stroke({color: led ? 0xffffff : 0x9caaa5, width: 2}));
        box.addChild(label(led ? `LED · ON (${colorKey.toUpperCase()})` : `LED · OFF (${colorKey})`, 16, 75, 10));
      } else if(c.type === "resistor") {
        const g = new Graphics().roundRect(23,34,64,28,6).fill(0xe6cea0);
        [0x9b3b2c,0x9b3b2c,0x8a5d25,0xc99f2d].forEach((color,i)=>g.rect(33+i*12,34,5,28).fill(color));
        box.addChild(g, label("220 Ω",37,75,11));
      } else if(c.type === "button") {
        box.addChild(
          new Graphics().roundRect(27,20,56,48,7).fill(0x37494e).circle(55,44,16).fill(pressed ? 0x41bda0 : 0x9cb1aa),
          label("BUTTON", 29, 78, 11)
        );
      } else if(c.type === "switch") {
        const isClosed = (c.properties as any)?.closed === true;
        const swBase = new Graphics().roundRect(20,24,70,42,6).fill(0x27272a).stroke({color:0x52525b,width:1});
        const slot = new Graphics().roundRect(26,38,58,14,7).fill(0x18181b);
        const knobX = isClosed ? 60 : 30;
        const knob = new Graphics().roundRect(knobX,33,20,24,4).fill(isClosed ? 0x16877a : 0x71717a).stroke({color:0xffffff,width:1.5});
        box.addChild(swBase, slot, knob);
        box.addChild(label(isClosed ? "SWITCH: ON" : "SWITCH: OFF", 22, 75, 10));
        swBase.eventMode = "static";
        swBase.cursor = "pointer";
        swBase.on("pointerdown", e => {
          e.stopPropagation();
          if(!locked) toggleSwitch?.(c.id);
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
        const motionActive = pressed || (c.properties as any)?.motion === true;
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
          triggerPir?.();
        });
      }

      // Pin sockets & interactive wiring points
      const pins = profile.pins[c.type as keyof typeof profile.pins] ?? ["1","2"];
      pins.forEach((p)=>{
        const [px, py] = getPinLocalOffset(c.type, p);
        const dot = new Graphics().circle(px, py, 6).fill(0xffffff).stroke({color:0x208d7d, width:2.5});
        dot.eventMode = "static";
        dot.cursor = "crosshair";
        dot.on("pointerdown", e => {
          e.stopPropagation();
          if(!locked) pin(c.id, p);
        });
        box.addChild(dot);

        // Pin text label placement
        if(c.type === "uno") {
          const isTop = py < 50;
          box.addChild(label(p, px - (p.length > 2 ? 8 : 5), isTop ? py + 7 : py - 15, 8, 0xffffff));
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
  }

  app.stage.eventMode = "static";
  app.stage.hitArea = app.screen;
  app.stage.on("pointerdown", () => {
    selectWire?.(undefined);
  });

  app.stage.on("globalpointermove", e => {
    if(drag) {
      const c = current.components.find(c=>c.id===drag!.id)!;
      const rawX = drag.x + (e.global.x - drag.startX) / scene.scale.x;
      const rawY = drag.y + (e.global.y - drag.startY) / scene.scale.y;
      // Grid snapping to 20px
      c.position.x = Math.max(0, Math.min(600, Math.round(rawX / 20) * 20));
      c.position.y = Math.max(0, Math.min(370, Math.round(rawY / 20) * 20));
      draw();
    }
  });

  const release = () => {
    if(drag) {
      const c = current.components.find(c=>c.id===drag!.id)!;
      const id = drag.id;
      drag = undefined;
      const snappedX = Math.round(c.position.x / 20) * 20;
      const snappedY = Math.round(c.position.y / 20) * 20;
      move(id, snappedX, snappedY);
    }
  };
  app.stage.on("pointerup", release);
  app.stage.on("pointerupoutside", release);

  new ResizeObserver(draw).observe(host);

  return {
    update(p: Project, on: boolean, down: boolean, disabled: boolean, wireSelection?: string) {
      current = structuredClone(p);
      led = on;
      pressed = down;
      locked = disabled;
      selectedWireId = wireSelection;
      draw();
    },
    metrics() {
      return {
        primitives: scene.children.reduce((n,c)=>n+1+(c as Container).children.length, 0),
        frameMs: frames.slice()
      };
    }
  };
}

