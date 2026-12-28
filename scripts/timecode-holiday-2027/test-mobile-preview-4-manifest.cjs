const {webkit,chromium,devices}=require('playwright');
(async()=>{for(const kind of ['webkit','chromium']){
 const b=kind==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 try{const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});const p=await c.newPage();let errors=[];p.on('pageerror',e=>errors.push(String(e.message).slice(0,160)));await p.goto('https://timecode-lab.ru/tc/holiday/mobile-test-4.html?v=3',{waitUntil:'domcontentloaded',timeout:30000});try{
 await p.getByRole('button',{name:'Загрузить лес'}).tap({timeout:15000});
 await p.waitForFunction(()=>(window.__tcStageState==='ready'&&window.__forest?.ready)||window.__tcStageState==='bundle-error',null,{timeout:120000});
 if(await p.evaluate(()=>window.__tcStageState==='bundle-error'))throw Error(await p.locator('#loadtext').textContent());
 console.log(kind,'ready before animation',await p.evaluate(()=>({state:window.__tcStageState,hero:!!window.__forest.hero,viewport:[innerWidth,innerHeight],stats:window.__forest.renderStats()})));
 await p.getByRole('button',{name:'Войти в лес'}).tap({timeout:15000});
 await p.waitForFunction(()=>document.getElementById('welcome').hidden&&window.__forest.renderStats().calls>0,null,{timeout:45000,polling:1000});
 const result=await p.evaluate(()=>({welcome:document.getElementById('welcome').hidden,stats:window.__forest.renderStats(),hero:!!window.__forest.hero,forest:window.__forest.scene.children.filter(c=>c.isInstancedMesh).length}));
 console.log(kind,'rendered',JSON.stringify(result),'errors',JSON.stringify(errors));if(errors.length||!result.hero||!result.forest)throw Error('scene result invalid');
 }catch(e){console.log(kind,'failure',await p.evaluate(()=>({state:window.__tcStageState,loading:document.getElementById('loadtext')?.textContent,stats:window.__forest?.renderStats?.()})),errors);throw e;}finally{await c.close()}}finally{await b.close()}
 }} )().catch(e=>{console.error(e.message);process.exit(1)});
