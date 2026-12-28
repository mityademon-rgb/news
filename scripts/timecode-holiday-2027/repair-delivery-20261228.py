#!/usr/bin/env python3
"""Addressed live patch; run only on approved TIMECODE host."""
import pathlib,hashlib,sqlite3,os,datetime,shutil,tempfile,ast
from zoneinfo import ZoneInfo
root=pathlib.Path('/opt/timecode-bot/timecode-bot')
expected={
 'server.py':'d712d852cda9a1c8f9b55b11e09fb8ae0bb00fcc2cb48e3c71787c0cda444176',
 'creative_digest.py':'5a1f63a3c5a4fa13bb4edc103b5961b225240e3012ddc281c5b42ab1e7e3345c',
 'winter2027/winter_mode.py':'b765d015262ca5e27d25b45a90e66d978de87df520c1418f8209855a3ae2960e',
}
def edit(s,a,b):
 if s.count(a)!=1:raise RuntimeError('anchor mismatch')
 return s.replace(a,b)
sources={}
for name,sha in expected.items():
 p=root/name
 raw=p.read_bytes()
 if hashlib.sha256(raw).hexdigest()!=sha:raise RuntimeError('live drift: '+name)
 sources[name]=raw.decode()
s=sources['server.py']
s=edit(s,'def run_slot(key,fn):\n','def run_slot(key,fn):\n    if "2026-12-28" <= str(today()) <= "2027-01-10":return\n')
sources['server.py']=s
s=sources['creative_digest.py']
s=edit(s,'    def digest(period):\n','    def digest(period):\n        # Independent watchdog/catch-up must respect the same Moscow holiday dates.\n        if "2026-12-28" <= str(s["today"]()) <= "2027-01-10":return\n')
s=edit(s,'    def retry():\n','    def retry():\n        if "2026-12-28" <= str(s["today"]()) <= "2027-01-10":return\n')
s=edit(s,'    def reminders():\n','    def reminders():\n        if "2026-12-28" <= str(s["today"]()) <= "2027-01-10":return\n')
sources['creative_digest.py']=s
w=sources['winter2027/winter_mode.py']
# Patch the actual on-host module without overwriting local drift.
w=edit(w,"def _job(slot,now):\n day=core.day_of(now).isoformat()\n with S['conn']() as c:\n  if c.execute(\"SELECT 1 FROM winter_2027_jobs WHERE day=? AND slot=?\",(day,slot)).fetchone():return","def _announcement_copies(c,day,slot):\n # The same approved admin audience as other winter editions; no personal mood/game buttons.\n if slot not in ('morning','evening','photo_hunt'):return\n body=content.caption(day,slot)\n participants=set(_users(c))\n admins=[uid for uid in dict.fromkeys(S.get('ADMINS',[])) if uid not in participants]\n _enqueue(c,day,slot,admins,body)\n if slot=='morning' and S.get('GROUP'):\n  core.queue(c,day,slot+':group',S['GROUP'],body+'\\n\\nПерекличка — в личном чате с ботом.')\ndef _job(slot,now):\n day=core.day_of(now).isoformat()\n with S['conn']() as c:\n  if c.execute(\"SELECT 1 FROM winter_2027_jobs WHERE day=? AND slot=?\",(day,slot)).fetchone():\n   # Idempotently complete a missing announcement within the scheduled window.\n   _announcement_copies(c,day,slot)\n   return")
w=edit(w,"  if slot=='morning' and S.get('GROUP'):core.queue(c,day,slot+':group',S['GROUP'],body+'\\n\\nПерекличка — в личном чате с ботом.')",'  _announcement_copies(c,day,slot)')
sources['winter2027/winter_mode.py']=w
for name,body in sources.items():compile(body,name,'exec')
# Boundary test actual guard AST, no imports, no sends or production database work.
for name,fnames in [('server.py',('run_slot',)),('creative_digest.py',('digest','retry','reminders'))]:
 tree=ast.parse(sources[name])
 for fn in ast.walk(tree):
  if isinstance(fn,ast.FunctionDef) and fn.name in fnames:
   guard=compile(ast.Expression(fn.body[0].test if isinstance(fn.body[0],ast.If) else fn.body[1].test),name,'eval')
   for date,wanted in [('2026-12-27',False),('2026-12-28',True),('2027-01-10',True),('2027-01-11',False)]:
    assert eval(guard,{'str':str,'today':lambda:date,'s':{'today':lambda:date}})==wanted
# Unit-check actual queue helper on temporary in-memory DB using existing core queue semantics.
from types import SimpleNamespace
import json
def queue(c,day,key,chat,body,keyboard=None,kind='text',asset='',media_id=None,priority=10):
 c.execute('INSERT OR IGNORE INTO q VALUES(?,?,?,?,?)',(day,key,json.dumps(chat),body,json.dumps(keyboard)))
def enqueue(c,day,slot,targets,body):
 for uid in targets:
  queue(c,day,slot+':image',uid,'')
  queue(c,day,slot+':text',uid,body)
wtree=ast.parse(w)
helper=next(f for f in wtree.body if isinstance(f,ast.FunctionDef) and f.name=='_announcement_copies')
g={'S':{'ADMINS':[1,1,-2],'GROUP':''},'content':SimpleNamespace(caption=lambda day,slot:'holiday'),'core':SimpleNamespace(queue=queue),'_users':lambda c:[3], '_enqueue':enqueue}
exec(compile(ast.Module(body=[helper],type_ignores=[]),'test','exec'),g)
with sqlite3.connect(':memory:') as c:
 c.execute('CREATE TABLE q(day,key,chat,body,keyboard,PRIMARY KEY(day,key,chat))')
 for _ in range(2):g['_announcement_copies'](c,'2026-12-28','morning')
 assert c.execute('SELECT count(*) FROM q').fetchone()[0]==4
 assert c.execute('SELECT count(*) FROM q WHERE chat=?',('3',)).fetchone()[0]==0
 assert c.execute("SELECT count(*) FROM q WHERE keyboard!='null'").fetchone()[0]==0
print('guard date boundaries and missing-copy dedupe tests passed',flush=True)
backup=pathlib.Path('/opt/timecode-bot')/('winter-2027-fix-backup-'+datetime.datetime.now(ZoneInfo('Europe/Moscow')).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(mode=0o700)
for name in sources:
 dest=backup/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/name,dest)
 os.chmod(dest,0o600)
with sqlite3.connect('file:/var/lib/timecode-bot/timecode.db?mode=ro',uri=True) as db, sqlite3.connect(backup/'timecode.db') as target:
 db.backup(target)
os.chmod(backup/'timecode.db',0o600)
(backup/'manifest.txt').write_text('\n'.join(expected)+'\n')
print('backup created',flush=True)
for name,body in sources.items():
 p=root/name;st=p.stat();fd,tmp=tempfile.mkstemp(prefix='.winter-fix-',dir=p.parent)
 with os.fdopen(fd,'w') as f:f.write(body)
 os.chown(tmp,st.st_uid,st.st_gid);os.chmod(tmp,st.st_mode&0o777);os.replace(tmp,p)
print('targeted files installed; no manual message or DB edits',flush=True)
