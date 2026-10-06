import {build} from 'esbuild';
import {mkdir,copyFile,readdir} from 'node:fs/promises';
await mkdir('.tools/web',{recursive:true});
await build({entryPoints:{app:'apps/web/src/main.ts',simulation:'apps/web/src/simulation.worker.ts','editor.worker':'node_modules/monaco-editor/esm/vs/editor/editor.worker.js'},outdir:'.tools/web',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,loader:{'.ttf':'file'},conditions:['browser'],logLevel:'info'});
await Promise.all([
 copyFile('apps/web/index.html','.tools/web/index.html'),
 copyFile('apps/web/style.css','.tools/web/style.css'),
 copyFile('apps/web/studio.css','.tools/web/studio.css'),
 copyFile('apps/web/src/landing.css','.tools/web/landing.css'),
 copyFile('apps/web/src/brand-theme.css','.tools/web/brand-theme.css'),
 copyFile('apps/web/src/instruments.css','.tools/web/instruments.css'),
 copyFile('apps/web/src/sketch-libraries.css','.tools/web/sketch-libraries.css'),
 copyFile('apps/web/src/audiences.css','.tools/web/audiences.css'),
 copyFile('engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm','.tools/web/core.wasm')
]);
for(const file of await readdir('apps/web/assets'))await copyFile('apps/web/assets/'+file,'.tools/web/'+file);
