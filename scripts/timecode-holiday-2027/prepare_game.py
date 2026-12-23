"""Preserve approved visual scene; adapt only identity and daily allocation to bot API."""
from pathlib import Path
import shutil,re
def prepare(source,dest,with_audio=False):
 source=Path(source);dest=Path(dest);dest.mkdir(parents=True,exist_ok=True)
 for name in ['index.html','game.js','fortune.js','predictions.js','vendor','assets']:
  a=source/name;b=dest/name
  if a.is_dir():shutil.copytree(a,b,dirs_exist_ok=True)
  else:shutil.copy2(a,b)
 for name in ['assets/pine/pine_sapling_small.bin','assets/pine/pine.gltf','assets/pine-lod.glb']:(dest/name).unlink(missing_ok=True)
 if not with_audio:
  for name in ('ambient.mp3','walk.mp3','reveal.mp3'):(dest/'assets'/name).unlink(missing_ok=True)
 p=dest/'game.js';s=p.read_text()
 # Scoped holiday bearer is passed in URL fragment; remove it from visible URL.
 marker="const $=id=>document.getElementById(id);"
 auth="""const auth=new URLSearchParams(location.hash.slice(1)).get('w')||sessionStorage.getItem('tc:winter2027:token')||'';
if(auth){sessionStorage.setItem('tc:winter2027:token',auth);history.replaceState(null,'',location.pathname)}
async function winterApi(endpoint){const response=await fetch('/tc/api/winter2027/'+endpoint,{method:'POST',headers:{Authorization:'Winter '+auth,'Content-Type':'application/json'},body:'{}',cache:'no-store'});const d=await response.json();if(!response.ok)throw Error(d.error||'Не удалось открыть игру');return d;}
"""
 if marker not in s:raise RuntimeError('approved game changed')
 s=s.replace(marker,marker+'\n'+auth)
 # Recordings stay behind the scoped participant authorization; never a public download.
 s=s.replace("const tracks={ambient:new Audio('assets/ambient.mp3'),walk:new Audio('assets/walk.mp3'),reveal:new Audio('assets/reveal.mp3')};", "async function protectedTrack(name){const r=await fetch('assets/'+name+'.mp3',{headers:{Authorization:'Winter '+auth},cache:'no-store'});if(!r.ok)throw Error('Музыка недоступна');return new Audio(URL.createObjectURL(await r.blob()))} const [ambientTrack,walkTrack,revealTrack]=await Promise.all(['ambient','walk','reveal'].map(protectedTrack));const tracks={ambient:ambientTrack,walk:walkTrack,reveal:revealTrack};")

 s=s.replace("let player=localStorage.getItem('tc:forest3d:active')||'',date=moscowDay()","let player='',date=moscowDay()")
 s=s.replace("function choose(){ $('name').value=player;$('welcome').hidden=false}","function choose(){ $('name').value=player;$('welcome').hidden=false}")
 # Hide editable name and keep authenticated name.
 s=s.replace("let p=$('name').value.trim().replace(/\\s+/g,' ');if(!p){$('name').focus();return}player=p;localStorage.setItem('tc:forest3d:active',player);","if(!player){hint('Открой игру из личного чата с ботом.');return}")
 s=s.replace("$('player').onclick=()=>{if(!revealActive)choose()};","$('player').onclick=()=>hint('Ты уже вошёл через бот ТАЙМКОД.');")
 a=s.index("$('collection').onclick=");b=s.index("let pos=",a)
 s=s[:a]+"""$('collection').onclick=async()=>{try{let result=await winterApi('collection'),list=document.createElement('div'),ul=document.createElement('ul');for(let item of result.collection){let li=document.createElement('li');li.textContent=item.day.slice(8)+'.'+item.day.slice(5,7)+' · '+item.prediction;ul.append(li)}if(!ul.children.length)list.append(textP('Пока нет предсказаний. Найди золотой шар!'));else{list.append(ul);let dl=document.createElement('button');dl.textContent='Сохранить на память';dl.onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ul.innerText],{type:'text/plain;charset=utf-8'}));a.download='Мои предсказания.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};list.append(dl)}popup('Моя коллекция',list)}catch(e){hint(e.message)}};
"""+s[b:]
 a=s.index("async function openFortune()");b=s.index("$('fortune').onclick=openFortune",a)
 s=s[:a]+"""async function openFortune(){if(!player)return choose();if(revealActive||orbit||entryWalk)return;updateDay();try{const prior=await winterApi('collection'),already=prior.collection.find(x=>x.day===date);if(already){showFortune(already.prediction);return}const result=await winterApi('prediction');revealText=result.prediction}catch(e){hint(e.message);return}revealActive=true;revealStart=performance.now()/1000;prevYaw=yaw;prevPitch=pitch;$('fortune').disabled=true;$('player').disabled=true;play('reveal');hint('Золотой шар готовит предсказание…')}
"""+s[b:]
 # prevent double race before first upstream result: server itself idempotent.
 s=s.replace("updateDay();updateCamera();$('loading').hidden=true;$('welcome').hidden=false;$('name').value=player;","try{const init=await winterApi('collection');player=init.name;$('name').value=player;$('name').readOnly=true;}catch(e){$('loadtext').textContent=e.message;throw e;}updateDay();updateCamera();$('loading').hidden=true;$('welcome').hidden=false;")
 # Explicitly disallow the QA query switch on real children's entrypoint.
 s=s.replace("const qa=new URLSearchParams(location.search).has('qa');","const qa=false;")
 # The production client requests just the participant's awarded text from the API.
 s=s.replace("import {predictions,KEY,read,moscowDay,persistedIssue} from './fortune.js';", "import {moscowDay} from './fortune.js';")
 (dest/'predictions.js').write_text('export const predictions = [];\n')
 p.write_text(s)
 print('Approved scene copied; authenticated server fortune and collection attached. Audio included:',with_audio)
if __name__=='__main__':prepare('../forest3d','winter_2027_game',with_audio=False)
