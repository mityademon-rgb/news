const { chromium, devices } = require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 try{
  for(const [name,opts] of [['phone',{...devices['iPhone 13'],defaultBrowserType:undefined}],['desktop',{viewport:{width:1280,height:800}}]]){
   const context=await browser.newContext(opts);const page=await context.newPage();let errors=[];
   page.on('pageerror',e=>errors.push(String(e.message).slice(0,160)));
   await page.goto('https://timecode-lab.ru/tc/holiday/mobile-test.html',{waitUntil:'domcontentloaded',timeout:30000});
   try{
    await page.waitForFunction(()=>window.__tcStageState==='ready'&&window.__forest?.ready,null,{timeout:60000});
    const result=await page.evaluate(()=>({state:window.__tcStageState,canvases:document.querySelectorAll('canvas').length,hero:!!window.__forest.hero,viewport:[innerWidth,innerHeight],quality:document.getElementById('quality').value,visible:!document.getElementById('welcome').hidden}));
    await page.getByRole('button',{name:'Войти в лес'}).click();await page.waitForFunction(()=>document.getElementById('welcome').hidden);
    console.log(name,JSON.stringify(result),'errors',JSON.stringify(errors));
    if(!result.hero||!result.visible)throw Error('missing scene');
   }catch(e){console.log(name,'failure',await page.evaluate(()=>({state:window.__tcStageState,loading:document.getElementById('loadtext')?.textContent})),errors);throw e}
   finally{await context.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});
