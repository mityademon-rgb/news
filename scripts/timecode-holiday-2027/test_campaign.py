import os,sys,types,unittest,sqlite3,tempfile,datetime as dt
from contextlib import contextmanager
from pathlib import Path
sys.modules.setdefault('shared_media',types.SimpleNamespace(remember=lambda *a:None,send_photo=lambda *a: {'ok':True}))
import winter_core as c,content,winter_mode as m,patch_server
TZ=c.TZ
def now(d='2026-12-28',h='10:00'):return dt.datetime.fromisoformat(d+'T'+h).replace(tzinfo=TZ)
class Core(unittest.TestCase):
 def setUp(self):
  self.db=sqlite3.connect(':memory:');self.db.row_factory=sqlite3.Row;c.init(self.db)
 def test_14_dates(self):
  for i in range(14):
   day=dt.date(2026,12,28)+dt.timedelta(days=i);self.assertEqual(len(content.mood_options(day,'am')),4);self.assertTrue(content.story(day)['source'].startswith('https://'));self.assertTrue(c.active(day))
  self.assertFalse(c.active(now('2026-12-27','23:59')));self.assertTrue(c.active(now('2026-12-28','00:00')));self.assertTrue(c.active(now('2027-01-10','23:59')));self.assertFalse(c.active(now('2027-01-11','00:00')))
 def test_dates_and_restart(self):
  self.assertEqual(c.due(now('2026-12-28','10:09')),['morning']);self.assertEqual(c.due(now('2026-12-28','12:07')),['morning_digest']);self.assertEqual(c.due(now('2026-12-28','17:10')),['story']);self.assertEqual(c.due(now('2027-01-01','10:00')),[]);self.assertEqual(c.due(now('2027-01-01','11:30')),['morning']);self.assertIn('greeting',c.due(now('2026-12-31','18:45')))
 def test_predictions(self):
  all_seen={}
  for day in [now('2026-12-28'),now('2026-12-29'),now('2027-01-10')]:
   seen={}
   for uid in range(14):
    v=c.open_prediction(self.db,uid,day);self.assertEqual(v,c.open_prediction(self.db,uid,day));seen[uid]=v['prediction'];self.assertNotIn(v['prediction'],all_seen.get(uid,[]));all_seen.setdefault(uid,[]).append(v['prediction'])
   self.assertEqual(len(set(seen.values())),14)
  self.assertEqual(len(c.collection(self.db,0,now('2027-01-10'))),3);self.assertEqual(c.cleanup(self.db,now('2027-01-11')),42);self.assertEqual(c.collection(self.db,0,now('2027-01-11')),[])
 def test_token_scoping(self):
  k='s'*40;t=c.link_token(-122,k,now());self.assertEqual(c.token_uid(t,k,now()),-122);self.assertIsNone(c.token_uid(t,k,now('2027-01-11')));self.assertIsNone(c.token_uid(t.replace('-122','1'),k,now()))
 def test_many_media_consent(self):
  for i in range(25):self.assertTrue(c.add_media(self.db,'telegram',i,1,'photo',f'a{i}','','',now()))
  self.assertFalse(c.add_media(self.db,'telegram',0,1,'photo','a0','','',now()));self.assertTrue(c.add_media(self.db,'max',0,-2,'video','v','','',now()))
  self.assertTrue(c.add_media(self.db,'telegram',0,2,'photo','b0','','',now()));self.assertEqual(self.db.execute('SELECT count(*) FROM winter_2027_media').fetchone()[0],27)
  self.assertEqual(c.consent(self.db,1,99,1),0);self.assertEqual(c.consent(self.db,1,1,1),1)
  self.assertEqual(c.album(self.db),[]);self.db.execute("UPDATE winter_2027_media SET status='selected' WHERE id=1");self.assertEqual(len(c.album(self.db)),1);c.consent(self.db,1,1,0);self.assertEqual(c.album(self.db),[])
 def test_queue_idempotence(self):
  c.queue(self.db,'2026-12-28','morning',1,'hi');c.queue(self.db,'2026-12-28','morning',1,'hi again')
  self.assertEqual(self.db.execute('SELECT count(*) FROM winter_2027_outbox').fetchone()[0],1)
class Adapter(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.path=Path(self.tmp.name)/'test.sqlite';self.clock=now();self.sent=[];self.old=[]
  @contextmanager
  def conn():
   db=sqlite3.connect(self.path);db.row_factory=sqlite3.Row
   try:
    with db:yield db
   finally:db.close()
  self.conn=conn
  with conn() as db:
   db.execute('CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,enabled INTEGER,role TEXT)')
   db.executemany('INSERT INTO users VALUES (?,?,?,?)',[(1,'Саша',1,'member'),(-2,'Матвей',1,'member'),(3,'Митя',1,'admin'),(4,'Выключен',0,'member')])
  self.scope={'conn':conn,'init':lambda:None,'now':lambda:self.clock,'SECRET':'s'*40,'ADMINS':[3],'GROUP':'-10099','MAX_TOKEN':'mock-token','allowed':lambda x:x in (1,-2,3),'bot_message':lambda x:self.old.append(x),'callback':lambda x:self.old.append(x),'max_update':lambda x:self.old.append(x),'api':lambda *a,**k:{'ok':True},'send':lambda *a:self.sent.append(a) or {'ok':True},'max_transport':types.SimpleNamespace(internal_id=lambda c,p,x:x if x==2 else None,image_info=lambda a:{'token':a[0]['payload']['token'],'url':''})}
  os.environ['TIMECODE_WINTER_2027']='1';m.install(self.scope);self.scope['init']()
 def tearDown(self):
  self.tmp.cleanup();os.environ.pop('TIMECODE_WINTER_2027',None)
 def test_job_and_daily_boundaries(self):
  m._job('morning',self.clock);m._job('morning',self.clock)
  with self.conn() as db:
   rec=db.execute("SELECT kind,chat,keyboard FROM winter_2027_outbox ORDER BY chat,kind").fetchall()
   self.assertEqual(len(rec),5);self.assertTrue(any('Лес предсказаний' in r['keyboard'] for r in rec))
   self.assertFalse(any(r['chat']=='4' for r in rec))
  self.assertFalse(m.active(now('2027-01-11')))
 def test_am_mood_and_old_callback(self):
  self.scope['callback']({'id':'max','from':{'id':1},'data':'w27:am:0:2026-12-28'})
  with self.conn() as db:self.assertEqual(db.execute('SELECT count(*) FROM winter_2027_checkins').fetchone()[0],1)
  self.scope['callback']({'id':'max','from':{'id':1},'data':'pc:am:0:2026-12-28'});self.assertFalse(self.old)
  self.clock=now('2027-01-11');self.scope['callback']({'id':'max','from':{'id':1},'data':'pc:am:0:2027-01-11'});self.assertEqual(len(self.old),1)
 def test_media_all_day(self):
  self.clock=now(h='15:00')
  for i in range(5):self.scope['bot_message']({'chat':{'type':'private'},'from':{'id':1},'message_id':i,'photo':[{'file_id':'pic'+str(i)}]})
  self.scope['max_update']({'update_type':'message_created','message':{'sender':{'user_id':2},'recipient':{'chat_type':'dialog'},'body':{'mid':'M','attachments':[{'type':'video','payload':{'token':'v'}},{'type':'image','payload':{'token':'p'}}]}}})
  with self.conn() as db:self.assertEqual(db.execute('SELECT count(*) FROM winter_2027_media').fetchone()[0],7)
 def test_patch(self):
  fixture=Path('fixtures/server.canonical.py').read_text();patched=patch_server.patch(fixture)
  self.assertIn('winter_mode.scheduler_gate(t)',patched)
  print('Canonical AST adapter validated, live audit still required')
if __name__=='__main__':unittest.main()
