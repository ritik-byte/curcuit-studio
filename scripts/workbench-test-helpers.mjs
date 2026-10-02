export async function panel(page,name,open=true){const button=page.getByRole('button',{name,exact:true});if((await button.getAttribute('aria-pressed')==='true')!==open)await button.click();}
export async function prepareWorkbench(page){await panel(page,'Components',false);await panel(page,'Properties',true);}
export async function openExample(page,name){await panel(page,'Examples',true);await page.getByRole('button',{name,exact:true}).click();}
