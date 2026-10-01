import {Application,Container,Graphics,Text} from "pixi.js";
import "pixi.js/unsafe-eval";
import type {Project} from "../../../packages/project-schema/src/storage.ts";
import profile from "../../../packages/project-schema/uno-profile.json" with {type:"json"};
export async function createCanvas(host:HTMLElement,move:(id:string,x:number,y:number)=>void,pin:(id:string,pin:string)=>void) {
  const app=new Application();
  await app.init({resizeTo:host,background:0xf2f5f4,antialias:true,resolution:Math.min(devicePixelRatio,2),autoDensity:true,preference:"webgl"});
  host.append(app.canvas); app.canvas.setAttribute("aria-label","Circuit workspace. Use the wiring controls below for keyboard access.");
  const scene=new Container();app.stage.addChild(scene);
  let current:Project,led=false,pressed=false,locked=false;
  let drag:{id:string;startX:number;startY:number;x:number;y:number}|undefined;
  const frames:number[]=[]; let last=performance.now();
  app.ticker.add(()=>{const now=performance.now();frames.push(now-last);if(frames.length>300)frames.shift();last=now;});
  const label=(text:string,x:number,y:number,size=12,color=0x415357)=>{const t=new Text({text,style:{fontFamily:"Segoe UI, sans-serif",fontSize:size,fill:color}});t.position.set(x,y);return t;};
  const dimensions=(type:string)=>type==="uno"?[185,210]:[110,100];
  function point(c:Project["components"][number],p:string):[number,number] {
    const pins=profile.pins[c.type as keyof typeof profile.pins];const i=pins.indexOf(p);
    const [w,h]=dimensions(c.type);const x=c.type==="uno"?w: i===0?0:w; const y=c.type==="uno"?55+i*55:h/2;
    const angle=c.rotation*Math.PI/180;return [c.position.x+x*Math.cos(angle)-y*Math.sin(angle),c.position.y+x*Math.sin(angle)+y*Math.cos(angle)];
  }
  function draw() {
    if(!current)return;
    for(const child of scene.removeChildren())child.destroy({children:true});
    const scale=Math.min(host.clientWidth/740,host.clientHeight/480);scene.scale.set(scale);scene.position.set(12,12);
    const grid=new Graphics();for(let x=0;x<740;x+=20)for(let y=0;y<480;y+=20)grid.circle(x,y,1).fill(0xd9e2df);scene.addChild(grid);
    for(const w of current.wires) {
      const from=current.components.find(c=>c.id===w.from.componentId)!,to=current.components.find(c=>c.id===w.to.componentId)!;
      const [x,y]=point(from,w.from.pinId),[tx,ty]=point(to,w.to.pinId);
      const ground=w.from.pinId==='GND'||w.to.pinId==='GND';
      const g=new Graphics().moveTo(x,y);
      if(ground){const route=from.type==='button'||to.type==='button'?440:410;g.lineTo(x+24,y).lineTo(x+24,route).lineTo(tx+24,route).lineTo(tx+24,ty).lineTo(tx,ty);}
      else g.lineTo((x+tx)/2,y).lineTo((x+tx)/2,ty).lineTo(tx,ty);
      g.stroke({color:ground?0x6d7c80:0x16877a,width:3});scene.addChild(g);
    }
    for(const c of current.components) {
      const box=new Container();box.position.set(c.position.x,c.position.y);box.rotation=c.rotation*Math.PI/180;scene.addChild(box);
      const [w,h]=dimensions(c.type);const body=new Graphics().roundRect(0,0,w,h,12).fill(c.type==="uno"?0x175961:0xffffff).stroke({color:0xc6d4d0,width:1});box.addChild(body);
      body.eventMode="static";body.cursor=locked?"default":"move";
      body.on("pointerdown",e=>{if(!locked){drag={id:c.id,startX:e.global.x,startY:e.global.y,x:c.position.x,y:c.position.y};}});
      if(c.type==="uno") {
        box.addChild(label("UNO",18,20,28,0xffffff),label("ATmega328P · 16 MHz",18,175,11,0xb9d9d8));
        box.addChild(new Graphics().roundRect(28,72,85,68,3).fill(0x183c42));box.addChild(label("DIGITAL\nPOC v1",42,86,12,0xabc9c6));
        for(let i=0;i<14;i++)box.addChild(new Graphics().rect(24+i*7,66,3,6).rect(24+i*7,140,3,6).fill(0xcad5d2));
      } else if(c.type==="led") {
        box.addChild(new Graphics().circle(55,42,21).fill(led?0xffad3e:0xccd5d1).stroke({color:led?0xeb851d:0x9caaa5,width:3}));
        box.addChild(label(led?"LED · ON":"LED · OFF",23,75,11));
      } else if(c.type==="resistor") {
        const g=new Graphics().roundRect(23,34,64,28,6).fill(0xe6cea0);
        [0x9b3b2c,0x9b3b2c,0x8a5d25,0xc99f2d].forEach((color,i)=>g.rect(33+i*12,34,5,28).fill(color));box.addChild(g,label("220 Ω",37,75,11));
      } else {box.addChild(new Graphics().roundRect(27,20,56,48,7).fill(0x37494e).circle(55,44,16).fill(pressed?0x41bda0:0x9cb1aa),label("BUTTON",29,78,11));}
      const pins=profile.pins[c.type as keyof typeof profile.pins];
      pins.forEach((p,i)=>{
        const x=c.type==="uno"?w:i===0?0:w,y=c.type==="uno"?55+i*55:h/2;
        const dot=new Graphics().circle(x,y,7).fill(0xffffff).stroke({color:0x208d7d,width:3});dot.eventMode="static";dot.cursor="crosshair";
        dot.on("pointerdown",e=>{e.stopPropagation();if(!locked)pin(c.id,p);});box.addChild(dot,label(p,c.type==="uno"?w-35:i===0?10:w-20,y-7,11,c.type==="uno"?0xffffff:0x415357));
      });
    }
  }
  app.stage.eventMode="static";app.stage.hitArea=app.screen;
  app.stage.on("globalpointermove",e=>{if(drag){const c=current.components.find(c=>c.id===drag!.id)!;c.position.x=Math.max(0,Math.min(600,drag.x+(e.global.x-drag.startX)/scene.scale.x));c.position.y=Math.max(0,Math.min(370,drag.y+(e.global.y-drag.startY)/scene.scale.y));draw();}});
  const release=()=>{if(drag){const c=current.components.find(c=>c.id===drag!.id)!;const id=drag.id;drag=undefined;move(id,Math.round(c.position.x),Math.round(c.position.y));}};
  app.stage.on("pointerup",release);app.stage.on("pointerupoutside",release);
  new ResizeObserver(draw).observe(host);
  return {update(p:Project,on:boolean,down:boolean,disabled:boolean){current=structuredClone(p);led=on;pressed=down;locked=disabled;draw();},metrics(){return {primitives:scene.children.reduce((n,c)=>n+1+c.children.length,0),frameMs:frames.slice()};}};
}
