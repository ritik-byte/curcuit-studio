import {readFile,writeFile} from 'node:fs/promises';
import {Ajv2020} from 'ajv/dist/2020.js';
import standaloneCode from 'ajv/dist/standalone/index.js';
import {build} from 'esbuild';
const schema=JSON.parse(await readFile('packages/project-schema/project.schema.json','utf8'));
const ajv=new Ajv2020({strict:true,allErrors:false,code:{source:true}});
const validate=ajv.compile(schema);
await build({stdin:{contents:standaloneCode(ajv,validate),resolveDir:process.cwd(),sourcefile:'schema.cjs'},bundle:true,platform:'browser',format:'esm',outfile:'packages/project-schema/src/shape.generated.js'});
await writeFile('packages/project-schema/src/shape.generated.d.ts','declare const validate: { (value: unknown): boolean; errors?: {instancePath: string}[] | null }; export default validate;\n');
