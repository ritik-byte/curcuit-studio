import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
const inventory=[];
let notices='# Third-party notices for the private feasibility dependency set\n\nGenerated from installed, lockfile-pinned packages. Includes development tools.\nBundled notices are retained verbatim; this is not full release legal clearance.\n\n';
for(const [dir,entry] of Object.entries(lock.packages)){
 if(!dir||!existsSync(dir+'/package.json'))continue;
 const pkg=JSON.parse(readFileSync(dir+'/package.json','utf8'));const licenseFiles=[];
 for(const file of readdirSync(dir).filter(n=>/^(license|copying|copyright|notice)(\.|$)/i.test(n))){
  const raw=readFileSync(dir+'/'+file);licenseFiles.push({file:dir+'/'+file,sha256:createHash('sha256').update(raw).digest('hex')});
  notices+=`## ${pkg.name} ${pkg.version} — ${file}\n\n\`\`\`text\n${raw.toString('utf8')}\n\`\`\`\n\n`;
 }
 if(!licenseFiles.length){
  const inherited=pkg.name==='@esbuild/win32-x64'?'node_modules/esbuild/LICENSE.md':pkg.name==='@pixi/colord'?'docs/licenses/pixi-colord-LICENSE.md':undefined;
  if(!inherited)throw new Error('Missing license record: '+pkg.name);
  const raw=readFileSync(inherited);const source=pkg.name==='@pixi/colord'?'https://raw.githubusercontent.com/omgovich/colord/5344fbf77b736f81cd33c21050021bc09bc9dd1d/LICENSE.md':'matching esbuild 0.28.2 wrapper package';
  licenseFiles.push({file:inherited,sha256:createHash('sha256').update(raw).digest('hex'),source});
  notices+=`## ${pkg.name} ${pkg.version} — retained license\n\nSource: ${source}\n\n\`\`\`text\n${raw.toString('utf8')}\n\`\`\`\n\n`;
 }
 inventory.push({package:pkg.name,version:pkg.version,license:pkg.license,integrity:entry.integrity,resolved:entry.resolved,licenseFiles});
}
writeFileSync('docs/evidence/npm-license-inventory.json',JSON.stringify({recordedOn:new Date().toISOString().slice(0,10),inventory},null,2)+'\n');
writeFileSync('THIRD_PARTY_NOTICES.md',notices);
console.log(`Recorded ${inventory.length} installed npm package licenses`);
