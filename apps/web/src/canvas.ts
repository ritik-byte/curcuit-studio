import {Application,Container,Graphics,Text} from "pixi.js";
import "pixi.js/unsafe-eval";
import type {Project} from "../../../packages/project-schema/src/storage.ts";
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};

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

  const label = (text:string, x:number, y:number, size=12, color=0x415357) => {
    const t = new Text({text, style:{fontFamily:"Segoe UI, sans-serif", fontSize:size, fill:color}});
    t.position.set(x,y);
    return t;
  };
  const dimensions = (type:string) => type === "uno" ? [185,210] : [110,100];

  function point(c: Project["components"][number], p: string): [number, number] {
    const pins = profile.pins[c.type as keyof typeof profile.pins] ?? ["1","2"];
    const i = pins.indexOf(p);
    const [w,h] = dimensions(c.type);
    const x = c.type === "uno" ? w : i === 0 ? 0 : w;
    const y = c.type === "uno" ? 55 + i * 55 : h / 2;
    const angle = c.rotation * Math.PI / 180;
    return [
      c.position.x + x * Math.cos(angle) - y * Math.sin(angle),
      c.position.y + x * Math.sin(angle) + y * Math.cos(angle)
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
    const scale = Math.min(host.clientWidth / 740, host.clientHeight / 480);
    scene.scale.set(scale);
    scene.position.set(12,12);

    // 20px grid alignment dots
    const grid = new Graphics();
    for(let x=0; x<740; x+=20) {
      for(let y=0; y<480; y+=20) {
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
      const ground = w.from.pinId === 'GND' || w.to.pinId === 'GND';
      const isSelected = w.id === selectedWireId;

      // Selection halo
      if(isSelected) {
        const halo = new Graphics().moveTo(x,y);
        if(ground) {
          const route = from.type==='button'||to.type==='button'||from.type==='switch'?440:410;
          halo.lineTo(x+24,y).lineTo(x+24,route).lineTo(tx+24,route).lineTo(tx+24,ty).lineTo(tx,ty);
        } else {
          halo.lineTo((x+tx)/2,y).lineTo((x+tx)/2,ty).lineTo(tx,ty);
        }
        halo.stroke({color: 0x06b6d4, width: 8, alpha: 0.65});
        scene.addChild(halo);
      }

      const g = new Graphics().moveTo(x,y);
      if(ground) {
        const route = from.type==='button'||to.type==='button'||from.type==='switch'?440:410;
        g.lineTo(x+24,y).lineTo(x+24,route).lineTo(tx+24,route).lineTo(tx+24,ty).lineTo(tx,ty);
      } else {
        g.lineTo((x+tx)/2,y).lineTo((x+tx)/2,ty).lineTo(tx,ty);
      }
      const wireColor = isSelected ? 0x0284c7 : (ground ? 0x6d7c80 : 0x16877a);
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
      const body = new Graphics().roundRect(0,0,w,h,12).fill(c.type==="uno"?0x175961:0xffffff).stroke({color:0xc6d4d0,width:1});
      box.addChild(body);
      body.eventMode = "static";
      body.cursor = locked ? "default" : "move";
      body.on("pointerdown", e => {
        if(!locked) {
          drag = {id: c.id, startX: e.global.x, startY: e.global.y, x: c.position.x, y: c.position.y};
        }
      });

      if(c.type === "uno") {
        box.addChild(label("UNO",18,20,28,0xffffff), label("ATmega328P · 16 MHz",18,175,11,0xb9d9d8));
        box.addChild(new Graphics().roundRect(28,72,85,68,3).fill(0x183c42));
        box.addChild(label("DIGITAL\nPOC v1",42,86,12,0xabc9c6));
        for(let i=0; i<14; i++) {
          box.addChild(new Graphics().rect(24+i*7,66,3,6).rect(24+i*7,140,3,6).fill(0xcad5d2));
        }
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

      const pins = profile.pins[c.type as keyof typeof profile.pins] ?? ["1","2"];
      pins.forEach((p,i)=>{
        const x = c.type==="uno"?w:i===0?0:w;
        const y = c.type==="uno"?55+i*55:h/2;
        const dot = new Graphics().circle(x,y,7).fill(0xffffff).stroke({color:0x208d7d,width:3});
        dot.eventMode = "static";
        dot.cursor = "crosshair";
        dot.on("pointerdown", e => {
          e.stopPropagation();
          if(!locked) pin(c.id,p);
        });
        box.addChild(dot, label(p, c.type==="uno"?w-35:i===0?10:w-20, y-7, 11, c.type==="uno"?0xffffff:0x415357));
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

