const {webkit,chromium,devices}=require('playwright');
(async()=>{for(const kind of ['webkit','chromium']){
 const b=kind==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox']});
 try{
 const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});const p=await c.newPage();let calls=0,error=[];
 p.on('pageerror',e=>error.push(e.message));
 await p.route('**/tc/api/winter2027/**',async route=>{
  if(route.request().headers().authorization!=='Winter qa-fixture')throw Error('wrong fixture authorization');
  if(route.request().url().endsWith('/prediction')){calls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({prediction:'Тестовое пожелание',day:'2026-12-28'})})}
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({collection:[{prediction:'Тестовое пожелание',day:'2026-12-28'}]})});
 });
 await p.goto('https://timecode-lab.ru/tc/holiday/#w=qa-fixture',{waitUntil:'domcontentloaded',timeout:15000});
 const visible=await p.getByRole('button',{name:'✦ Открыть предсказание'}).isVisible();
 await p.getByRole('button',{name:'✦ Открыть предсказание'}).tap();await p.locator('#result').waitFor({state:'visible'});
 const one=await p.locator('#result').textContent();await p.locator('#open').tap();await p.waitForFunction(()=>!document.getElementById('open').disabled);const two=await p.locator('#result').textContent();
 await p.getByRole('button',{name:'Мои предсказания'}).tap();await p.locator('#history').waitFor({state:'visible'});
 const result=await p.evaluate(()=>({imageLoaded:document.querySelector('.hero img').complete&&document.querySelector('.hero img').naturalWidth>0,canvases:document.querySelectorAll('canvas').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 console.log(kind,JSON.stringify({visible,same:one===two,calls,result,errors:error}));if(!visible||one!==two||calls!==2||result.canvases||!result.imageLoaded||result.overflow||error.length)throw Error('card QA failed');
 await c.close();
 }finally{await b.close()}
 }} )().catch(e=>{console.error(e.message);process.exit(1)});
