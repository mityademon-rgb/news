const {webkit,chromium,devices}=require('playwright');
const fs=require('fs');const local=process.env.CARD_HTML;
function silentWav(){const b=Buffer.alloc(44+16000);b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(16000,40);return b;}
(async()=>{for(const kind of (process.env.BROWSERS||'webkit,chromium').split(',')){
 const b=kind==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-sandbox']});
 try{
 const c=await b.newContext({...devices['iPhone 13'],defaultBrowserType:undefined});const p=await c.newPage();let calls=0,error=[],audioRequests=0;
 await p.addInitScript(()=>{window.__musicStarts=0;const AC=window.AudioContext||window.webkitAudioContext;if(AC){const old=AC.prototype.createBufferSource;AC.prototype.createBufferSource=function(){const src=old.call(this);const start=src.start;src.start=function(...args){window.__musicStarts++;return start.apply(this,args);};return src;};}});
 if(local)await p.route('https://timecode-lab.ru/tc/holiday/',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(local)}));
 await p.route('**/assets/reveal.mp3',r=>{if(r.request().headers().authorization!=='Winter qa-fixture')throw Error('wrong audio auth');audioRequests++;return r.fulfill({status:200,contentType:'audio/wav',body:silentWav()});});
 p.on('pageerror',e=>error.push(e.message));
 await p.route('**/tc/api/winter2027/**',async route=>{
  if(route.request().headers().authorization!=='Winter qa-fixture')throw Error('wrong fixture authorization');
  if(route.request().url().endsWith('/prediction')){calls++;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({prediction:'Тестовое пожелание',day:'2026-12-28'})})}
  return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({collection:[{prediction:'Тестовое пожелание',day:'2026-12-28'}]})});
 });
 await p.goto('https://timecode-lab.ru/tc/holiday/#w=qa-fixture',{waitUntil:'domcontentloaded',timeout:15000});
 const visible=await p.getByRole('button',{name:'✦ Открыть предсказание'}).isVisible();
 await p.getByRole('button',{name:'✦ Открыть предсказание'}).tap();await p.locator('#result').waitFor({state:'visible'});
 await p.waitForFunction(()=>window.__musicStarts>0,{timeout:10000});const one=await p.locator('#result').textContent();await p.locator('#open').tap();await p.waitForFunction(()=>!document.getElementById('open').disabled);const two=await p.locator('#result').textContent();
 await p.getByRole('button',{name:'Мои предсказания'}).tap();await p.locator('#history').waitFor({state:'visible'});
 const result=await p.evaluate(()=>({imageLoaded:document.querySelector('.hero img').complete&&document.querySelector('.hero img').naturalWidth>0,canvases:document.querySelectorAll('canvas').length,overflow:document.documentElement.scrollWidth>innerWidth}));
 console.log(kind,JSON.stringify({visible,same:one===two,calls,audioRequests,result,musicStarts:await p.evaluate(()=>window.__musicStarts),errors:error}));if(!visible||one!==two||calls!==2||audioRequests!==1||result.canvases||!result.imageLoaded||result.overflow||error.length)throw Error('card QA failed');
 await c.close();
 }finally{await b.close()}
 }} )().catch(e=>{console.error(e.message);process.exit(1)});
