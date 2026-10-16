import type {Project} from '../../../packages/project-schema/src/storage.ts';
import {parts} from '../../../packages/project-schema/src/catalog.ts';
import {boardFor} from '../../../packages/project-schema/src/boards.ts';
import {rangeSceneFor} from '../../../packages/project-schema/src/range-scene.ts';
import {specificationFor} from '../../../packages/project-schema/src/specifications.ts';

export function wiringExplanation(project:Project):string{
 const board=boardFor(project),scene=rangeSceneFor(project),components=new Map(project.components.map(c=>[c.id,c]));
 const endpoint=(end:Project['wires'][number]['from'])=>`${parts[components.get(end.componentId)?.type??'']?.name??'Missing component'} [${end.componentId}] pin ${end.pinId}`;
 const lines=['BYTELAB — WIRING DIAGRAM & CONNECTION GUIDE',project.title,'='.repeat(60),'',`Board / mode: ${board.name}`,`Components: ${project.components.length} | Wires: ${project.wires.length}`,'','ABOUT THESE FILES','wiring-diagram.png: the complete circuit, fitted to the image with its wire routes.','wiring-explanation.txt: connections and saved component configuration for this project.','The image may show live readings; the settings below are the saved project settings.','Crossing wires do not join. Only the listed endpoint connections create wires.','A connection list describes the circuit as drawn; it is not a successful-build report.','','1. COMPONENTS & CONFIGURATION'];
 for(const c of project.components){lines.push('',`${parts[c.type]?.name??c.type} [${c.id}]`,`  Position: (${c.position.x}, ${c.position.y}); rotation: ${c.rotation} degrees`);const settings=Object.entries(c.properties).filter(([,v])=>v!==undefined);lines.push(...(settings.length?settings.map(([k,v])=>`  ${k}: ${String(v)}`):['  Default component settings.']));if(parts[c.type])lines.push('  Usage: '+specificationFor(c.type).usage);}
 if(!project.components.length)lines.push('No components have been added.');
 lines.push('','2. WIRE-BY-WIRE CONNECTIONS');
 project.wires.forEach((w,i)=>{const ground=w.from.pinId.startsWith('GND')||w.to.pinId.startsWith('GND'),power=[w.from.pinId,w.to.pinId].some(p=>['5V','3.3V','3V3','VIN','VCC','V+','+'].includes(p)),role=ground?'Ground connection':power?'Supply connection':'Signal / circuit connection';lines.push('',`${i+1}. ${w.id}`,`  From: ${endpoint(w.from)}`,`  To:   ${endpoint(w.to)}`,`  Type: ${role}`,`  Colour: ${w.color??(ground?'#334155 (ground)':power?'#dc2626 (supply)':'#0d9488 (signal)')}`,`  Route: ${w.points?.length?`${w.points.length} custom bend point(s), joined with right-angle turns`:'Automatic right-angle routing around components'}`);if(!components.has(w.from.componentId)||!components.has(w.to.componentId))lines.push('  CHECK: a referenced component is missing.');});
 if(!project.wires.length)lines.push('No wires have been connected yet.');
 const unused=project.components.filter(c=>!project.wires.some(w=>w.from.componentId===c.id||w.to.componentId===c.id));if(unused.length)lines.push('','Components without any wires: '+unused.map(c=>c.id).join(', '));
 lines.push('','3. HOW TO RECREATE THE WIRING','1. Add the components listed above and arrange them as shown in the diagram.','2. Select Wire (W). Click the first pin, then the destination pin for each numbered connection.','3. For custom routes, click empty canvas to place bends. Backspace removes the last bend; Escape cancels.','4. Match the listed pin names and wire colours. Do not treat a wire crossing as a connection.','5. Open Properties to apply the saved component settings.');
 lines.push('','4. RUN & TEST',...(!board.runnable?['This board supports layout only; firmware execution is unavailable.']:board.engine==='dc'?['Press Run; a complete source/load circuit is required.','Toggle wired switches or hold a wired button, then inspect Instruments.']:['Use the project sketch with the pin assignments listed above.','Select Build sketch, resolve any errors in Output, then press Run.','Open Serial for Serial.print output. A wired display only shows what the sketch writes.']));
 if(scene?.enabled){lines.push('','5. MOVABLE TEST OBJECTS','Test objects need no electrical wires. Select (V) and drag them while running.');for(const o of scene.objects)lines.push(`- ${o.name} [${o.id}]: ${o.kind??'box'}, position (${o.x}, ${o.y}) cm, size ${o.width} x ${o.height} cm, ${o.on===false?'off':'on'}, strength ${o.intensity??100}%.`);if(scene.ambient)lines.push('Ambient conditions: '+JSON.stringify(scene.ambient));}
 lines.push('','Save or export the project JSON separately to preserve the editable circuit and sketch.','');return lines.join('\r\n');
}

const encoder=new TextEncoder();
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function crc32(bytes:Uint8Array){let crc=0xffffffff;for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);return(crc^0xffffffff)>>>0;}
/** Stored ZIP entries avoid extra dependencies and browser multiple-download prompts. */
export function wiringZip(files:{name:string;data:Uint8Array}[]):Uint8Array{
 const chunks:Uint8Array[]=[],directory:Uint8Array[]=[];let offset=0,centralSize=0;
 for(const file of files){const name=encoder.encode(file.name),crc=crc32(file.data),header=new Uint8Array(30+name.length),view=new DataView(header.buffer);view.setUint32(0,0x04034b50,true);view.setUint16(4,20,true);view.setUint16(6,0x800,true);view.setUint16(12,33,true);view.setUint32(14,crc,true);view.setUint32(18,file.data.length,true);view.setUint32(22,file.data.length,true);view.setUint16(26,name.length,true);header.set(name,30);chunks.push(header,file.data);
  const central=new Uint8Array(46+name.length),cv=new DataView(central.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,file.data.length,true);cv.setUint32(24,file.data.length,true);cv.setUint16(28,name.length,true);cv.setUint32(42,offset,true);central.set(name,46);directory.push(central);centralSize+=central.length;offset+=header.length+file.data.length;
 }
 const end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
 const result=new Uint8Array(offset+centralSize+end.length);let cursor=0;for(const chunk of [...chunks,...directory,end]){result.set(chunk,cursor);cursor+=chunk.length;}return result;
}
