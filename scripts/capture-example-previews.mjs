import {chromium} from 'playwright-core';
import {labs} from '../apps/web/src/home-labs.ts';
import {launchHomeExample} from './home-test-helpers.mjs';
// Capture real example circuits, rather than substitute component illustrations.
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1080,height:760},deviceScaleFactor:1,reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
 const examples=labs;
 for(const example of examples){
  await launchHomeExample(page,example.name,example.category==='No code'?'DC circuits':'Arduino');
  for(const name of ['Components','Properties','Code','Serial','Examples','Instruments','Output']){const b=page.getByRole('button',{name,exact:true});if(await b.getAttribute('aria-pressed')==='true')await b.click();}
  await page.getByRole('button',{name:'Fit',exact:true}).click();await page.waitForTimeout(250);
  await page.locator('.workspace').screenshot({path:'apps/web/assets/lab-'+example.id+'.webp',type:'webp',quality:86});console.log('Captured '+example.id);
  await page.getByRole('button',{name:'ByteLab home',exact:true}).click();
 }
}finally{await browser.close();}
