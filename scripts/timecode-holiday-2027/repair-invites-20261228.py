#!/usr/bin/env python3
"""Approved same-day holiday activity invitations; no direct sends."""
import pathlib,hashlib,sqlite3,os,datetime,shutil,tempfile,ast,json
from zoneinfo import ZoneInfo
from types import SimpleNamespace
root=pathlib.Path('/opt/timecode-bot/timecode-bot')
p=root/'winter2027/winter_mode.py'
raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='a3d5ee0374c803037a512ef3e40d8e3235b1a9f14789ffe72086b211d62fd065','live drift'
s=raw.decode()
def edit(s,a,b):
 assert s.count(a)==1,'anchor mismatch'
 return s.replace(a,b)
s=edit(s,"def _announcement_copies(c,day,slot):\n # The same approved admin audience as other winter editions; no personal mood/game buttons.\n if slot not in ('morning','evening','photo_hunt'):return\n body=content.caption(day,slot)\n participants=set(_users(c))\n admins=[uid for uid in dict.fromkeys(S.get('ADMINS',[])) if uid not in participants]\n _enqueue(c,day,slot,admins,body)\n if slot=='morning' and S.get('GROUP'):\n  core.queue(c,day,slot+':group',S['GROUP'],body+'\\n\\nПерекличка — в личном чате с ботом.')\n","def _holiday_caption(day,slot):\n body=content.caption(day,slot)\n if slot=='morning':\n  # Separate the introduction from the two actual activities.\n  return body.split('\\n\\n'+content.AM_PHOTO[content.index(day)],1)[0]\n if slot in ('photo_hunt','evening'):\n  return body+'\\n\\n'+content.TREE_REMINDERS[content.index(day)]\n return body\ndef _morning_launch(c,day,now):\n # Dedicated, durable invitations: an already sent opening message is never repeated.\n i=content.index(day)\n photo='📸 <b>ФОТООХОТА «НАША ЗИМА»</b>\\n\\n'+content.AM_PHOTO[i]+'\\n\\n'+content.PHOTO_NOTICE\n tree='🎄 <b>ЛЕС ПРЕДСКАЗАНИЙ</b>\\n\\n'+content.TREE_REMINDERS[i]+'\\n\\n'+'Заходи в волшебный лес, найди ёлочку и открой шарик. Одна новая подсказка каждый день — собирай свою коллекцию. Нажми кнопку ниже!'\n group=S.get('GROUP')\n targets=list(dict.fromkeys(_users(c)+list(S.get('ADMINS',[]))))\n for uid in targets:\n  core.queue(c,day,'morning:photo-launch',uid,photo,priority=12)\n  core.queue(c,day,'morning:tree-launch',uid,tree,_game_button(uid,now),priority=13)\n if group and group not in targets:\n  core.queue(c,day,'morning:photo-launch-group',group,photo,priority=12)\n  core.queue(c,day,'morning:tree-launch-group',group,tree.replace('Нажми кнопку ниже!','Открывай личный чат с ботом ТАЙМКОД.'),priority=13)\ndef _announcement_copies(c,day,slot,now):\n if slot not in ('morning','evening','photo_hunt'):return\n body=_holiday_caption(day,slot)\n participants=set(_users(c))\n admins=[uid for uid in dict.fromkeys(S.get('ADMINS',[])) if uid not in participants]\n buttons=(lambda uid:_game_button(uid,now)) if slot in ('photo_hunt','evening') else None\n _enqueue(c,day,slot,admins,body,buttons)\n if slot=='morning':\n  if S.get('GROUP'):\n   core.queue(c,day,slot+':group',S['GROUP'],body+'\\n\\nПерекличка — в личном чате с ботом.')\n  _morning_launch(c,day,now)\n")
s=edit(s,"   _announcement_copies(c,day,slot)\n","   _announcement_copies(c,day,slot,now)\n")
s=edit(s," else:body=content.caption(day,slot)\n"," else:body=_holiday_caption(day,slot)\n")
s=edit(s,"  buttons=(lambda uid:_buttons('am',day)+_game_button(uid,now)) if slot=='morning' else (lambda uid:_buttons('pm',day)) if slot=='evening' else None\n","  buttons=(lambda uid:_buttons('am',day)) if slot=='morning' else (lambda uid:_buttons('pm',day)+_game_button(uid,now)) if slot=='evening' else (lambda uid:_game_button(uid,now)) if slot=='photo_hunt' else None\n")
s=edit(s,"  _announcement_copies(c,day,slot)\n","  _announcement_copies(c,day,slot,now)\n")
compile(s,p.name,'exec')
# Mock queue: prove two invitations to each approved private address, private link only, no duplicate.
def queue(c,day,key,chat,body,keyboard=None,priority=10):
 c.execute('INSERT OR IGNORE INTO q VALUES(?,?,?,?,?)',(day,key,json.dumps(chat),body,json.dumps(keyboard)))
def game(uid,now):return [[{'text':'Лес предсказаний','url':'preview:'+str(uid)}]]
g={'S':{'ADMINS':[1],'GROUP':-999},'content':SimpleNamespace(index=lambda d:0,AM_PHOTO=['photo'],PHOTO_NOTICE='all day',TREE_REMINDERS=['tree'],caption=lambda d,slot:'intro\n\nphoto\nmore'), 'core':SimpleNamespace(queue=queue),'_users':lambda c:[2,-3], '_game_button':game}
tree=ast.parse(s)
for name in ('_holiday_caption','_morning_launch'):
 fn=next(f for f in tree.body if isinstance(f,ast.FunctionDef) and f.name==name)
 exec(compile(ast.Module(body=[fn],type_ignores=[]),'test','exec'),g)
with sqlite3.connect(':memory:') as c:
 c.execute('CREATE TABLE q(day,key,chat,body,keyboard,PRIMARY KEY(day,key,chat))')
 for _ in range(2):g['_morning_launch'](c,'2026-12-28',None)
 assert c.execute('SELECT count(*) FROM q').fetchone()[0]==8
 assert c.execute("SELECT count(*) FROM q WHERE keyboard!='null'").fetchone()[0]==3
 assert c.execute("SELECT count(*) FROM q WHERE chat='-999' AND keyboard!='null'").fetchone()[0]==0
 assert g['_holiday_caption']('2026-12-28','morning')=='intro'
 assert g['_holiday_caption']('2026-12-28','evening').endswith('tree')
print('activity split, admin and group privacy, unique queue, repeated reminders tests passed',flush=True)
backup=pathlib.Path('/opt/timecode-bot')/('winter-2027-invites-backup-'+datetime.datetime.now(ZoneInfo('Europe/Moscow')).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(mode=0o700)
shutil.copy2(p,backup/p.name);os.chmod(backup/p.name,0o600)
with sqlite3.connect('file:/var/lib/timecode-bot/timecode.db?mode=ro',uri=True) as db, sqlite3.connect(backup/'timecode.db') as target:db.backup(target)
os.chmod(backup/'timecode.db',0o600)
st=p.stat();fd,tmp=tempfile.mkstemp(prefix='.winter-invites-',dir=p.parent)
with os.fdopen(fd,'w') as f:f.write(s)
os.chown(tmp,st.st_uid,st.st_gid);os.chmod(tmp,st.st_mode&0o777);os.replace(tmp,p)
print('targeted winter module updated; queue will create two new invitations without repeating start',flush=True)
