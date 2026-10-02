import{readFile,writeFile,mkdir}from'node:fs/promises';
const candidates=JSON.parse(await readFile('.tools/photo-candidates.json','utf8'));
const selected={uno:2,nano:0,esp32:2,servo:0,stepper:2,a4988:1,relay:2,'dc-motor':0,'stepper-unipolar':0,ultrasonic:1,dht22:0,led:2,'rgb-led':0,potentiometer:1,photoresistor:1,resistor:0,button:0,switch:2,breadboard:1,buzzer:0};
const manifest={};await mkdir('apps/web/assets',{recursive:true});
for(const[type,index]of Object.entries(selected)){
 const photo=candidates[type]?.[index];if(!photo)throw Error('Missing '+type);
 if(!/^(CC BY|CC0|Public domain)/.test(photo.license))throw Error('Review license '+type);
 const url=new URL(photo.url);url.search='';
 let r=await fetch(url,{headers:{'User-Agent':'CircuitStudio local component library'},signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error(type+': '+r.status);
 const mime=r.headers.get('content-type');if(!['image/jpeg','image/png'].includes(mime))throw Error('Unexpected photo type '+mime);
 const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length>3000000)throw Error('Photo too large');
 const file='photo-'+type+(mime==='image/png'?'.png':'.jpg');await writeFile('apps/web/assets/'+file,bytes);
 manifest[type]={file:'/'+file,author:photo.author,source:photo.source,license:photo.license,licenseUrl:photo.licenseUrl??'https://creativecommons.org/publicdomain/mark/1.0/',title:photo.title,description:photo.description};
 console.log(type,bytes.length,photo.title);
}
await writeFile('apps/web/photos.json',JSON.stringify(manifest,null,2)+'\n');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const html='<!doctype html><meta charset="utf-8"><title>Component photo credits</title><link rel="stylesheet" href="/style.css"><main style="padding:30px;overflow:auto;height:100vh"><h1>Component photo credits</h1><p>Real hardware reference photos. Physical appearance and manufacturer variants may differ from the functional diagram. Wikimedia thumbnails are stored locally without additional image edits; each retains its original license. No external image requests occur while using the editor.</p>'+Object.entries(manifest).map(([type,p])=>'<article style="display:inline-block;vertical-align:top;width:300px;margin:12px"><img width="240" height="180" style="object-fit:contain" src="'+esc(p.file)+'"><h2>'+esc(type)+'</h2><p>'+esc(p.author)+'</p><a href="'+esc(p.source)+'">Original source</a> · <a href="'+esc(p.licenseUrl)+'">'+esc(p.license)+'</a></article>').join('')+'</main>';
await writeFile('apps/web/assets/photo-credits.html',html);
