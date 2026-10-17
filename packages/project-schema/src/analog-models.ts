import definitions from '../../../services/build-worker/analog/models.json' with {type:'json'};
export type AnalogParameter={label:string;default:number;min:number;max:number;integer?:boolean};
export type AnalogModel={name:string;pins:string[];parameters:Record<string,AnalogParameter>};
export const analogModels=definitions as Record<string,AnalogModel>;
export const newAnalogTypes=Object.keys(analogModels).filter(t=>!['resistor','led','dc-motor','lm35','tmp36','ntc'].includes(t));
export const requiresAnalogAnalysis=(components:{type:string;properties:Record<string,unknown>}[])=>components.some(c=>newAnalogTypes.includes(c.type)||['lm35','tmp36','ntc'].includes(c.type)||c.type==='dc-motor'&&Object.keys(analogModels['dc-motor'].parameters).some(key=>key!=='loadTorqueMNm'&&c.properties[key]!==undefined));
