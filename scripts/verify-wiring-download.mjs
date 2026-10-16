import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile} from 'node:fs/promises';
await mkdir('docs/evidence',{recursive:true});
for(const [name,executablePath]of [['Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'],['Edge','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']]){
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1500,height:1000},acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
  await page.getByRole('button',{name:'Open Light and shadow testing',exact:true}).click();
  await page.mouse.move(750,650);await page.mouse.wheel(0,500);await page.waitForTimeout(100);
  const dimensions=await page.locator('.workspace canvas').evaluate(c=>[c.width*2,c.height*2]);
  const before=await page.evaluate(()=>({view:window.studio.view,project:window.studio.project}));
  const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Download wiring',exact:true}).click();const download=await downloadEvent;
  assert.equal(download.suggestedFilename(),'Light and shadow testing-wiring.zip');
  const path=`docs/evidence/wiring-download-${name.toLowerCase()}.zip`;await download.saveAs(path);
  await page.waitForFunction(()=>!document.querySelector('.topbar .actions button[disabled]')?.textContent?.includes('Download wiring'));
  assert.deepEqual(await page.evaluate(()=>({view:window.studio.view,project:window.studio.project})),before);
  execFileSync('python',['-c',`import zipfile,sys,struct
with zipfile.ZipFile(sys.argv[1]) as z:
 assert z.testzip() is None
 assert set(z.namelist())=={'wiring-diagram.png','wiring-explanation.txt'}
 text=z.read('wiring-explanation.txt').decode('utf-8')
 assert 'Light and shadow testing' in text and 'WIRE-BY-WIRE CONNECTIONS' in text
 assert 'pin A0' in text and 'pin SIG' in text and 'Lamp' in text and 'Shadow box' in text
 assert '15. ' in text and '16. ' not in text
 png=z.read('wiring-diagram.png')
 assert png[:8]==b'\\x89PNG\\r\\n\\x1a\\n'
 assert struct.unpack('>II',png[16:24])==tuple(map(int,sys.argv[3:5]))
 open(sys.argv[2],'wb').write(png)
`,path,`docs/evidence/wiring-download-${name.toLowerCase()}.png`,...dimensions.map(String)]);
  const png=await readFile(`docs/evidence/wiring-download-${name.toLowerCase()}.png`);const corner=await page.evaluate(async data=>{const image=new Image();image.src=data;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);return Array.from(ctx.getImageData(0,0,1,1).data);},'data:image/png;base64,'+png.toString('base64'));assert.deepEqual(corner,[255,255,255,255]);
  assert.deepEqual(errors,[]);console.log(name+' wiring ZIP, PNG, TXT, CRC and preserved view passed');
 }finally{await browser.close();}
}
