export async function launchHomeExample(page,title,workflow='Arduino'){
 await page.getByRole('tab',{name:workflow,exact:true}).click();
 await page.getByLabel('Search example circuits',{exact:true}).fill(title);
 await page.getByRole('button',{name:'Open example: '+title,exact:true}).click();
}
export async function startHomeUno(page){
 await page.getByRole('tab',{name:'Arduino',exact:true}).click();
 await page.getByLabel('Arduino board',{exact:true}).selectOption('uno');
 await page.getByRole('button',{name:'Create Arduino circuit',exact:true}).click();
}
