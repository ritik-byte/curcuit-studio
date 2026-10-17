import {readFile,writeFile} from 'node:fs/promises';
import {analogModels} from '../packages/project-schema/src/analog-models.ts';
const path='packages/project-schema/project.schema.json',schema=JSON.parse(await readFile(path,'utf8'));
for(const [type,model]of Object.entries(analogModels)){
 // Existing resistor/LED properties retain their established project format.
 if(['resistor','led'].includes(type))continue;
 const rule=schema.properties.components.items.allOf.find(r=>r.if.properties.type.const===type);
 if(!rule)throw new Error('Run generate-catalog.mjs before generating analog schema');
 for(const [key,p]of Object.entries(model.parameters))rule.then.properties.properties.properties[key]={type:p.integer?'integer':'number',minimum:p.min,maximum:p.max};
}
await writeFile(path,JSON.stringify(schema,null,2)+'\n');
