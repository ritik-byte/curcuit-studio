import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('.tools/web',{recursive:true});
await build({entryPoints:{app:'apps/web/src/main.ts',simulation:'apps/web/src/simulation.worker.ts','editor.worker':'node_modules/monaco-editor/esm/vs/editor/editor.worker.js'},outdir:'.tools/web',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,loader:{'.ttf':'file'},conditions:['browser'],logLevel:'info'});
await Promise.all([
 copyFile('apps/web/index.html','.tools/web/index.html'),
 copyFile('apps/web/style.css','.tools/web/style.css'),
 copyFile('engines/simulation-rust/target/wasm32-unknown-unknown/release/circuit_sim_core.wasm','.tools/web/core.wasm')
]);
