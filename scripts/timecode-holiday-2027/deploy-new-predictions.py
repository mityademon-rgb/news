import pathlib,hashlib,datetime,shutil,os,tempfile,sqlite3,json,subprocess,time
from zoneinfo import ZoneInfo
root=pathlib.Path('/opt/timecode-bot/timecode-bot')
winter=root/'winter2027'; game=winter/'winter_2027_game'
stage=pathlib.Path('/tmp/timecode-prediction-20261229')
files={'winter_core.py':winter/'winter_core.py','predictions.json':winter/'predictions.json','index.html':game/'index.html'}
expected={'winter_core.py':'56aa83efd926fd41a67785d7171300f5ff5452cb31698cde5d136ea8e3cda37c','predictions.json':'c682e350d5b943c6c9a4715585aacc4f48bde59398cb31655fa2d0a33c247475','index.html':'0a78b253aaad6b861bebc971d5dd13f8d5c652e71bdbe1452272bfa2c39b7f79'}
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
for k,p in files.items(): assert sha(p)==expected[k], 'live drift: '+k
handbook=root/'PROJECT_AI_HANDBOOK.md'
assert handbook.is_file() and len(handbook.read_text())>0
print('Runtime handbook read, SHA',sha(handbook))
assert (game/'assets/reveal.mp3').stat().st_size==102111
assert datetime.datetime.now(ZoneInfo('Europe/Moscow')).date()==datetime.date(2026,12,29), 'date changed, reassess'
bank=json.loads((stage/'predictions.json').read_text())
assert len(bank)==len(set(bank))==50 and all(isinstance(s,str) and s.strip() for s in bank)
old=files['winter_core.py'].read_text()
a='options=[i for i in range(len(PREDICTIONS)) if i not in used]'
b='options=[i for i in range(len(PREDICTIONS)) if i not in {v%len(PREDICTIONS) for v in used}]\n   if not options:options=[i for i in range(len(PREDICTIONS)) if i not in used]'
assert old.count(a)==1 and old.count('PREDICTIONS[i]}')==1 and old.count('PREDICTIONS[r[1]]')==1
new=old.replace(a,b).replace('PREDICTIONS[i]}','PREDICTIONS[i%len(PREDICTIONS)]}').replace('PREDICTIONS[r[1]]','PREDICTIONS[r[1]%len(PREDICTIONS)]')
assert new.strip()==(stage/'winter_core.py').read_text().strip(),'live core differs from tested source'
compile(new,str(files['winter_core.py']),'exec')
html=(stage/'index.html').read_text()
assert 'reveal.mp3' in html and 'playMusic();' in html and '<canvas' not in html and '/tc/api/winter2027/' in html
db=pathlib.Path('/var/lib/timecode-bot/timecode.db')
def counts():
 with sqlite3.connect('file:'+str(db)+'?mode=ro',uri=True) as c:
  return list(c.execute("SELECT day,key,kind,state,count(*) FROM winter_2027_outbox WHERE day='2026-12-29' GROUP BY day,key,kind,state"))
before=counts()
backup=pathlib.Path(tempfile.mkdtemp(prefix='winter-predictions-20261229-',dir=root.parent));backup.chmod(0o700)
for k,p in files.items():shutil.copy2(p,backup/k);(backup/k).chmod(0o600)
with sqlite3.connect('file:'+str(db)+'?mode=ro',uri=True) as c,sqlite3.connect(backup/'timecode.db') as d:c.backup(d)
(backup/'timecode.db').chmod(0o600)
def atomic(p,data):
 st=p.stat();fd,tmp=tempfile.mkstemp(prefix='.new-pred-',dir=p.parent)
 try:
  with os.fdopen(fd,'wb') as f:f.write(data)
  os.chown(tmp,st.st_uid,st.st_gid);os.chmod(tmp,st.st_mode&0o777);os.replace(tmp,p)
 finally:
  if os.path.exists(tmp):os.unlink(tmp)
def health():
 for _ in range(12):
  if subprocess.run(['curl','-fsS','--max-time','4','http://127.0.0.1:8097/health'],capture_output=True).returncode==0:return
  time.sleep(2)
 raise RuntimeError('health not ready')
try:
 for k,p in files.items():atomic(p,new.encode() if k=='winter_core.py' else (stage/k).read_bytes())
 # only this explicitly approved bot restart
 subprocess.run(['systemctl','restart','timecode-bot.service'],check=True)
 health()
 subprocess.run(['systemctl','is-active','timecode-bot.service'],check=True)
 assert sha(files['predictions.json'])==sha(stage/'predictions.json')
 assert sha(files['index.html'])==sha(stage/'index.html')
 assert len(json.loads(files['predictions.json'].read_text()))==50
 assert files['winter_core.py'].read_text()==new
 print('Backup',backup,'new_bank_count',len(bank),'live_bank_sha',sha(files['predictions.json']),'live_card_sha',sha(files['index.html']))
 print('outbox_before',before,'outbox_after',counts())
 with sqlite3.connect('file:'+str(db)+'?mode=ro',uri=True) as c:
  print('existing_claims',list(c.execute('SELECT day,count(*) FROM winter_2027_predictions GROUP BY day')))
 print('Only prediction bank/core and static card changed; no explicit DB writes or sends.')
except Exception:
 for k,p in files.items():atomic(p,(backup/k).read_bytes())
 subprocess.run(['systemctl','restart','timecode-bot.service'],check=True)
 health()
 print('Targeted rollback complete, DB not restored.')
 raise
