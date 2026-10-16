import {chromium} from 'playwright-core';
// Capture real example circuits, rather than substitute component illustrations.
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1080,height:760},deviceScaleFactor:1,reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8787/');await page.waitForFunction(()=>window.studio?.ready);
 await page.getByRole('button',{name:'Show all 16 examples',exact:true}).click();
 const examples=await page.locator('.bl-lab-card').evaluateAll(cards=>cards.map(card=>({id:card.dataset.example,name:card.querySelector('h3').textContent})));
 for(const example of examples){
  const more=page.getByRole('button',{name:'Show all 16 examples',exact:true});if(await more.count())await more.click();
  await page.getByRole('button',{name:'Open '+example.name,exact:true}).click();
  for(const name of ['Components','Properties','Code','Serial','Examples','Instruments','Output']){const b=page.getByRole('button',{name,exact:true});if(await b.getAttribute('aria-pressed')==='true')await b.click();}
  await page.getByRole('button',{name:'Fit',exact:true}).click();await page.waitForTimeout(250);
  await page.locator('.workspace').screenshot({path:'apps/web/assets/lab-'+example.id+'.webp',type:'webp',quality:86});console.log('Captured '+example.id);
  await page.getByRole('button',{name:'ByteLab home',exact:true}).click();
 }
}finally{await browser.close();}
