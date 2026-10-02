import{readFile,writeFile}from'node:fs/promises';
import{catalog}from'../packages/project-schema/src/catalog.ts';
const schemaPath='packages/project-schema/project.schema.json',profilePath='packages/project-schema/uno-profile.json';
const schema=JSON.parse(await readFile(schemaPath,'utf8')),profile=JSON.parse(await readFile(profilePath,'utf8'));
const item=schema.properties.components.items;
for(const part of catalog.filter(p=>p.status!=='planned')){
 if(item.properties.type.enum.includes(part.type))continue;
 item.properties.type.enum.push(part.type);profile.pins[part.type]=part.pins;
 item.allOf.push({if:{properties:{type:{const:part.type}}},then:{properties:{properties:{type:'object',properties:part.type==='text'?{text:{type:'string',maxLength:200}}:{},additionalProperties:false}}}});
}
await writeFile(schemaPath,JSON.stringify(schema,null,2)+'\n');await writeFile(profilePath,JSON.stringify(profile,null,2)+'\n');
console.log(catalog.length+' catalog entries; '+item.properties.type.enum.length+' insertable component types.');
