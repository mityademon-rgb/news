import pathlib, re, ast, hashlib, json, sqlite3, datetime, shutil, tempfile, os
from types import SimpleNamespace
from zoneinfo import ZoneInfo
BASE=pathlib.Path(__file__).parent
LIVE=pathlib.Path('/opt/timecode-bot/timecode-bot/winter2027')
EXPECTED='f3fbf65f446674a4513aca47ba0c37b3fc11051ea1fcdf889e002fa15288ffdb'
EXPECTED_CONTENT='dc747501d7f0fe0ca158aa5ff6aefc52af577bdaefa3776a57c40ef13066ccba'
def replace(s,a,b):
 assert s.count(a)==1, 'anchor drift: '+a[:60]
 return s.replace(a,b)
def build(w,c):
 w=replace(w,"'🎄 Лес предсказаний'","'✨ Предсказание дня'")
 w=replace(w,'или Лес предсказаний.', 'или предсказание дня.')
 a=w.index('def _morning_launch('); b=w.index('def _announcement_copies(',a)
 w=w[:a]+'''def _photo_button():
 return [[{'text':'📸 Как участвовать','callback_data':'w27:photo'}]]
def _morning_launch(c,day,now):
 i=content.index(day)
 photo='📸 <b>ФОТООХОТА «НАША ЗИМА»</b>\\n\\n'+content.AM_PHOTO[i]+'\\n\\n'+content.PHOTO_NOTICE
 tree='✨ <b>ПРЕДСКАЗАНИЕ ДНЯ</b>\\n\\n'+content.TREE_REMINDERS[i]+'\\n\\nНажми кнопку, открой сегодняшнее предсказание и сохрани его в своей коллекции. Одно новое каждый день!'
 group=S.get('GROUP')
 targets=list(dict.fromkeys(_users(c)+list(S.get('ADMINS',[]))))
 for uid in targets:
  core.queue(c,day,'morning:photo-launch',uid,photo,_photo_button(),kind='art',asset=_art(day,'photo_hunt'),priority=12)
  core.queue(c,day,'morning:tree-launch',uid,tree,_game_button(uid,now),kind='art',asset=f'morning-{(i+1)%6}.jpg',priority=13)
 if group and group not in targets:
  core.queue(c,day,'morning:photo-launch-group',group,photo,kind='art',asset=_art(day,'photo_hunt'),priority=12)
  core.queue(c,day,'morning:tree-launch-group',group,tree+' Открывай личный чат с ботом ТАЙМКОД.',kind='art',asset=f'morning-{(i+1)%6}.jpg',priority=13)
'''+w[b:]
 w=replace(w,"  core.queue(c,day,slot+':image',chat,'',kind='art',asset=image,priority=10)\n  kb=button_func(chat) if button_func else None\n  core.queue(c,day,slot+':text',chat,body,kb,priority=11)","  kb=button_func(chat) if button_func else None\n  if slot in ('photo_hunt','evening'):\n   core.queue(c,day,slot+':text',chat,body,kb,kind='art',asset=image,priority=11)\n  else:\n   core.queue(c,day,slot+':image',chat,'',kind='art',asset=image,priority=10)\n   core.queue(c,day,slot+':text',chat,body,kb,priority=11)")
 w=w.replace("(lambda uid:_game_button(uid,now)) if slot=='photo_hunt'", "(lambda uid:_photo_button()+_game_button(uid,now)) if slot=='photo_hunt'")
 w=replace(w,"buttons=(lambda uid:_game_button(uid,now)) if slot in ('photo_hunt','evening') else None","buttons=(lambda uid:_photo_button()+_game_button(uid,now)) if slot=='photo_hunt' else (lambda uid:_game_button(uid,now)) if slot=='evening' else None")
 w=replace(w,"def _art_send(chat,asset):","def _art_send(chat,asset,caption='',keyboard=None):")
 w=replace(w,"  return S['max_transport'].send_image(-chat,token,'',S['MAX_TOKEN'])\n if row['tg_file_id']:return S['send_attachment'](chat,{'photo':[{'file_id':row['tg_file_id']}]},'')\n data,headers=shared_media.multipart({'chat_id':chat},'photo',raw)","  if not caption and not keyboard:return S['max_transport'].send_image(-chat,token,'',S['MAX_TOKEN'])\n  attachments=[{'type':'image','payload':{'token':token}}]\n  converted=S['max_transport'].keyboard_from_telegram(keyboard)\n  if converted:attachments.append({'type':'inline_keyboard','payload':{'buttons':converted}})\n  result=S['max_transport'].api('POST','/messages?user_id='+str(-chat),S['MAX_TOKEN'],{'text':caption,'format':'html','attachments':attachments})\n  return {'ok':bool(result and result.get('message')),'result':(result or {}).get('message')}\n fields={'chat_id':chat,'caption':caption,'parse_mode':'HTML'}\n if keyboard:fields['reply_markup']={'inline_keyboard':keyboard}\n if row['tg_file_id']:return S['api']('sendPhoto',dict(fields,photo=row['tg_file_id']))\n if keyboard:fields['reply_markup']=json.dumps(fields['reply_markup'],ensure_ascii=False)\n data,headers=shared_media.multipart(fields,'photo',raw)")
 w=replace(w,"elif r['kind']=='art':result=_art_send(chat,r['asset'])","elif r['kind']=='art':result=_art_send(chat,r['asset'],r['body'],json.loads(r['keyboard']))")
 w=replace(w,"  if not uid or not S['allowed'](uid):return\n  try:_,period,val,last=data.split(':')","  if not uid or not S['allowed'](uid):return\n  if data=='w27:photo':\n   if not active(S['now']()):return S['send'](uid,'Праздничная фотоохота завершилась.')\n   return S['send'](uid,'📸 Просто прикрепи фотографию или короткое видео в этом личном чате с ботом. Можно присылать несколько кадров в течение дня!')\n  try:_,period,val,last=data.split(':')")
 reminders=['Зимние каникулы начались! Сегодня тебя ждёт первое пожелание.','Любопытно, какую подсказку приготовил для тебя новый день?','В твоей коллекции ждёт ещё одно доброе пожелание.','Последнее предсказание уходящего года уже готово!','Первое предсказание в 2027 году — открой его сегодня.','Новая годовая подсказка уже ждёт тебя.','Как там твоя коллекция? Сегодня можно добавить ещё одно предсказание.','Открой сегодняшнее пожелание — вдруг оно подарит отличную идею!','Ещё одно маленькое чудо в твоей коллекции.','В сочельник особенно приятно получить доброе пожелание.','С Рождеством! Сегодня для тебя новое праздничное предсказание.','Каникулы продолжаются, и сегодня есть новое послание.','Предпоследнее праздничное предсказание уже готово.','Последнее предсказание каникул — сохрани коллекцию на память!']
 start=c.index('TREE_REMINDERS=(');end=c.index('\n)',start)+2
 c=c[:start]+'TREE_REMINDERS=(\n'+''.join(' '+repr('✨ '+t)+',\n' for t in reminders)+')'+c[end:]
 for name,src in [('winter_mode.py',w),('content.py',c)]:compile(src,name,'exec')
 return w,c

def test(w,c):
 import datetime as dt
 g={};exec(compile(c,'content.py','exec'),g);content=SimpleNamespace(**g)
 ns={'S':{'ADMINS':[1],'GROUP':-999,'SECRET':'test'},'BASE':'https://example.test/','core':SimpleNamespace(queue=lambda db,day,key,chat,body,keyboard=None,kind='text',asset='',priority=10:db.execute('INSERT OR IGNORE INTO q VALUES(?,?,?,?,?,?,?)',(day,key,chat,body,json.dumps(keyboard),kind,asset)),link_token=lambda uid,secret,now:'test-'+str(uid)), 'content':content,'_users':lambda db:[2,-3], '_art':lambda day,slot:'photo-0.jpg'}
 tree=ast.parse(w)
 for name in ('_game_button','_photo_button','_morning_launch','_holiday_caption','_enqueue'):
  fn=next(f for f in tree.body if isinstance(f,ast.FunctionDef) and f.name==name);exec(compile(ast.Module(body=[fn],type_ignores=[]),'test','exec'),ns)
 with sqlite3.connect(':memory:') as db:
  db.execute('CREATE TABLE q(day,key,chat,body,kb,kind,asset,PRIMARY KEY(day,key,chat))')
  for i in range(14):
   day=(dt.date(2026,12,28)+dt.timedelta(days=i)).isoformat()
   for _ in range(2):ns['_morning_launch'](db,day,None)
   rows=db.execute('SELECT key,chat,body,kb,kind,asset FROM q WHERE day=?',(day,)).fetchall();assert len(rows)==8
   assert sum(x[3]!='null' for x in rows)==6
   for key,uid,body,kb,kind,asset in rows:
    assert kind=='art' and asset and body and len(body)<=1024
    if 'tree-launch' in key:assert 'ПРЕДСКАЗАНИЕ ДНЯ' in body and not re.search(r'лес|шарик|ёлоч',body,re.I)
    if uid==-999:assert kb=='null'
   for slot in ('photo_hunt','evening'):
    body=ns['_holiday_caption'](day,slot);assert len(body)<=1024
    for _ in range(2):ns['_enqueue'](db,day,slot,[2,-3],body,ns['_game_button'] if False else None)
    assert db.execute('SELECT count(*) FROM q WHERE day=? AND key=?',(day,slot+':text')).fetchone()[0]==2
    assert db.execute('SELECT count(*) FROM q WHERE day=? AND key=?',(day,slot+':image')).fetchone()[0]==0
 # Exercise actual art sender's four paths with mocks, never actual API.
 import tempfile
 with tempfile.TemporaryDirectory() as tmp:
  art=pathlib.Path(tmp);(art/'photo-0.jpg').write_bytes(b'\xff\xd8mock')
  requests=[];cache={'max_token':'cached','tg_file_id':'existing'}
  class Conn:
   def __enter__(self):return self
   def __exit__(self,*args):pass
   def execute(self,*args):return self
   def fetchone(self):return cache
  def max_api(method,path,token,body=None):
   requests.append(('max',path,body));return {'message':{'body':{'mid':'mock'}}} if path.startswith('/messages') else {'url':'https://example.test/upload'}
  def multipart(fields,key,raw):requests.append(('multipart',fields));return b'body',{}
  def request(url,data,headers,telegram=False):return json.dumps({'ok':True,'result':{'photo':[{'file_id':'fresh'}]}} if telegram else {'token':'fresh'}).encode()
  ns={'re':re,'ART':art,'json':json,'_is_max':lambda chat:chat<0,'shared_media':SimpleNamespace(remember=lambda *a:None,multipart=multipart,request=request),'S':{'MAX_TOKEN':'fixture','TOKEN':'fixture','conn':Conn,'max_transport':SimpleNamespace(api=max_api,keyboard_from_telegram=lambda kb:[['converted']] if kb else [],send_image=lambda *a:{'ok':True}),'api':lambda method,fields:requests.append(('telegram',method,fields)) or {'ok':True}}}
  fn=next(f for f in tree.body if isinstance(f,ast.FunctionDef) and f.name=='_art_send');exec(compile(ast.Module(body=[fn],type_ignores=[]),'test','exec'),ns)
  keyboard=[[{'text':'Открыть','url':'https://example.test/'}]]
  for cached in (True,False):
   cache.update(max_token='cached' if cached else '',tg_file_id='existing' if cached else '')
   requests.clear();assert ns['_art_send'](-3,'photo-0.jpg','<b>Тест</b>',keyboard)['ok']
   final=requests[-1];assert final[0]=='max' and [a['type'] for a in final[2]['attachments']]==['image','inline_keyboard'] and final[2]['text']=='<b>Тест</b>'
   requests.clear();assert ns['_art_send'](2,'photo-0.jpg','<b>Тест</b>',keyboard)['ok']
   fields=requests[-1][-1];assert fields['caption']=='<b>Тест</b>' and fields['parse_mode']=='HTML'
   assert (json.loads(fields['reply_markup']) if isinstance(fields['reply_markup'],str) else fields['reply_markup'])['inline_keyboard']==keyboard
 print('14 dates, 2 combined cards per recipient, callback/link and group privacy, no duplicate keys, caption limits, TG/MAX cached and fresh combined transport PASS')
if __name__=='__main__':
 import sys
 mode=sys.argv[1] if len(sys.argv)>1 else 'test'
 root=LIVE if mode=='deploy' else BASE
 wp=root/'winter_mode.py';cp=root/'content.py'
 assert hashlib.sha256(wp.read_bytes()).hexdigest()==EXPECTED,'live winter drift'
 assert hashlib.sha256(cp.read_bytes()).hexdigest()==EXPECTED_CONTENT,'live content drift'
 w,c=build(wp.read_text(),cp.read_text());test(w,c)
 if mode=='deploy':
  now=datetime.datetime.now(ZoneInfo('Europe/Moscow'));assert now.date()==datetime.date(2026,12,29) and now.hour<10,'not before morning send'
  dbpath='file:/var/lib/timecode-bot/timecode.db?mode=ro';backup=LIVE.parent.parent/('winter-2027-posts-backup-'+now.strftime('%Y%m%d-%H%M%S'));backup.mkdir(mode=0o700)
  with sqlite3.connect(dbpath,uri=True) as db,sqlite3.connect(backup/'timecode.db') as target:
   assert db.execute('SELECT count(*) FROM winter_2027_outbox WHERE day=?',(now.date().isoformat(),)).fetchone()[0]==0,'today already queued'
   db.backup(target)
  os.chmod(backup/'timecode.db',0o600)
  for p,s in [(wp,w),(cp,c)]:
   shutil.copy2(p,backup/p.name);os.chmod(backup/p.name,0o600)
   stat=p.stat();fd,tmp=tempfile.mkstemp(prefix='.winter-post-',dir=p.parent)
   with os.fdopen(fd,'w') as f:f.write(s)
   os.chown(tmp,stat.st_uid,stat.st_gid);os.chmod(tmp,stat.st_mode&0o777);os.replace(tmp,p)
  print('Backup complete; code installed; no sends or DB changes')
