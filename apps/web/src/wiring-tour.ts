import h from 'solid-js/h';
export const wiringSteps=[
 ['Add your parts','Open Components or + Add Part. Place a board and the sensor or other part you want to connect. Leave space around the pins for wires.','Add parts from the library'],
 ['Start at a pin','Choose Wire (W). Click the centre of the first pin, such as Arduino 5V. The selected pin starts a wire. You can also drag from one pin to another.','Click the first pin on the canvas'],
 ['Give the wire a turn','For a custom route, click empty canvas to place a bend. Keep each section horizontal or vertical. Click again for another turn. Backspace removes the last bend; Escape cancels.','Click empty canvas to add a bend'],
 ['Connect the destination','Click the centre of the destination pin, such as sensor VCC. The connection is saved. With no manual bends, ByteLab routes the wire around the parts automatically.','Click the second pin to finish'],
 ['Check your circuit','Click a wire to select it and choose its colour or delete it. Red means supply, dark means ground, and teal means signal by default. Crossing wires are not connected. Check every pin, then Build sketch and Run.','Repeat for ground and signal pins'],
] as const;
export function WiringTour(props:{step:()=>number;next:()=>void;back:()=>void;close:()=>void}){
 return h('aside.wiring-tour',{'aria-label':'Wiring tour'},h('.wiring-tour-heading',h('strong','Connect your first wire'),h('button',{'aria-label':'Close wiring tour',onClick:props.close},'×')),h('p.tour-count',()=>`STEP ${props.step()+1} OF ${wiringSteps.length}`),h('div.tour-route',{'aria-hidden':'true'},h('span','PIN A'),h('i'),h('span','PIN B')),h('h3',()=>wiringSteps[props.step()][0]),h('p',()=>wiringSteps[props.step()][1]),h('p.tour-task',{'aria-live':'polite'},()=>wiringSteps[props.step()][2]),h('.tour-actions',h('button',{onClick:props.back,disabled:()=>props.step()===0},'Previous step'),h('button.primary',{onClick:props.next},()=>props.step()===wiringSteps.length-1?'Finish tour':'Next step')));
}
