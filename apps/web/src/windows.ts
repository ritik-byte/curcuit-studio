type Rect={x:number;y:number;width:number;height:number};
export type WindowSpec={id:string;selector:string;title:string;width:number;height:number;side?:'left'|'right'|'center'};
const KEY='circuit-studio.windows.v1';

/** Window geometry is UI state, deliberately separate from undoable circuit edits. */
export function createWindows(specs:WindowSpec[]){
  let saved:Record<string,Rect>={},z=50;
  try{const raw=JSON.parse(localStorage.getItem(KEY)??'{}');if(raw&&typeof raw==='object')for(const s of specs){const r=raw[s.id];if(r&&['x','y','width','height'].every(k=>Number.isFinite(r[k])))saved[s.id]=r;}}catch{}
  const windows=new Map<string,{el:HTMLElement;rect:Rect;spec:WindowSpec}>();
  const clamp=(r:Rect):Rect=>{
    const width=Math.max(Math.min(220,innerWidth-16),Math.min(r.width,innerWidth-16));
    const height=Math.max(Math.min(160,innerHeight-110),Math.min(r.height,innerHeight-110));
    return{
      width,
      height,
      x:Math.max(8,Math.min(r.x,innerWidth-width-8)),
      y:Math.max(60,Math.min(r.y,innerHeight-height-50))
    };
  };
  const defaults=(s:WindowSpec):Rect=>clamp({
    x:s.side==='left'?14:s.side==='center'?Math.max(14,(innerWidth-s.width)/2):Math.max(14,innerWidth-s.width-16),
    y:s.id==='parts'?162:s.id==='serial'||s.id==='output'?Math.max(162,innerHeight-s.height-54):162,
    width:Math.min(s.width,innerWidth-28),
    height:Math.min(s.height,innerHeight-120)
  });
  const apply=(item:{el:HTMLElement;rect:Rect})=>{item.rect=clamp(item.rect);for(const[key,value]of Object.entries({left:item.rect.x,top:item.rect.y,width:item.rect.width,height:item.rect.height}))item.el.style.setProperty(key,value+'px','important');};
  const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries([...windows].map(([id,w])=>[id,w.rect]))));}catch{}};
  function raise(el:HTMLElement){el.style.setProperty('z-index',String(++z),'important');}
  for(const spec of specs){
    const el=document.querySelector<HTMLElement>(spec.selector);if(!el)continue;
    el.classList.add('floating-window');el.dataset.window=spec.id;el.setAttribute('role','region');el.setAttribute('aria-label',spec.title);
    const item={el,spec,rect:clamp(saved[spec.id]??defaults(spec))};windows.set(spec.id,item);apply(item);
    let header=el.querySelector<HTMLElement>('.panel-head');if(!header){header=document.createElement('div');header.className='panel-head';header.textContent=spec.title;el.prepend(header);}
    header.classList.add('window-handle');header.tabIndex=0;header.setAttribute('aria-label','Move '+spec.title);header.title='Drag to move. Arrow keys move; Shift + arrows move faster. Double-click to restore size.';
    el.addEventListener('pointerdown',()=>raise(el),true);
    const start=(e:PointerEvent,edge='')=>{
      if(e.button!==0||(!edge&&(e.target as HTMLElement).closest('button,input,select,a,summary')))return;
      e.preventDefault();const target=e.currentTarget as HTMLElement,origin={...item.rect},x=e.clientX,y=e.clientY;target.setPointerCapture(e.pointerId);el.classList.add('window-moving');
      const move=(ev:PointerEvent)=>{const dx=ev.clientX-x,dy=ev.clientY-y;item.rect={...origin};if(!edge){item.rect.x+=dx;item.rect.y+=dy;}else{if(edge.includes('e'))item.rect.width+=dx;if(edge.includes('s'))item.rect.height+=dy;if(edge.includes('w')){item.rect.x+=dx;item.rect.width-=dx;}if(edge.includes('n')){item.rect.y+=dy;item.rect.height-=dy;}}apply(item);};
      const end=(ev:PointerEvent)=>{if(ev.type==='pointercancel'){item.rect=origin;apply(item);}el.classList.remove('window-moving');target.removeEventListener('pointermove',move);target.removeEventListener('pointerup',end);target.removeEventListener('pointercancel',end);persist();};
      target.addEventListener('pointermove',move);target.addEventListener('pointerup',end);target.addEventListener('pointercancel',end);
    };
    header.addEventListener('pointerdown',e=>start(e));header.addEventListener('dblclick',e=>{if((e.target as HTMLElement).closest('button'))return;item.rect=defaults(spec);apply(item);persist();});
    header.addEventListener('keydown',e=>{if(e.target!==header||!e.key.startsWith('Arrow'))return;e.preventDefault();const n=e.shiftKey?20:5;item.rect.x+=e.key==='ArrowRight'?n:e.key==='ArrowLeft'?-n:0;item.rect.y+=e.key==='ArrowDown'?n:e.key==='ArrowUp'?-n:0;apply(item);persist();});
    for(const edge of ['n','e','s','w','ne','nw','se','sw']){const handle=document.createElement('div');handle.className='window-resize resize-'+edge;handle.dataset.edge=edge;if(edge==='se'){handle.tabIndex=0;handle.setAttribute('role','button');handle.setAttribute('aria-label','Resize '+spec.title);handle.title='Drag to resize; arrow keys adjust size';handle.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();const n=e.shiftKey?20:5;item.rect.width+=e.key==='ArrowRight'?n:e.key==='ArrowLeft'?-n:0;item.rect.height+=e.key==='ArrowDown'?n:e.key==='ArrowUp'?-n:0;apply(item);persist();});}handle.addEventListener('pointerdown',e=>start(e,edge));el.append(handle);}
  }
  const recover=()=>{for(const item of windows.values())apply(item);};window.addEventListener('resize',recover);
  return{reset(){for(const item of windows.values()){item.rect=defaults(item.spec);apply(item);}persist();},focus(id:string){const w=windows.get(id);if(w){apply(w);raise(w.el);}},geometry(){return Object.fromEntries([...windows].map(([id,w])=>[id,{...w.rect}]));}};
}
