import{mkdir,writeFile}from'node:fs/promises';import{roboticsSketches}from'../packages/project-schema/src/robotics-examples.ts';
await mkdir('services/build-worker/testdata/robotics',{recursive:true});
for(const[name,source]of Object.entries(roboticsSketches))await writeFile('services/build-worker/testdata/robotics/'+name+'.ino',source);
