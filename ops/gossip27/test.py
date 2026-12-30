import tempfile,types,contextlib,datetime as dt
from pathlib import Path
def check(source,bank):
 with tempfile.TemporaryDirectory() as tmp:
  g=types.ModuleType('g')
  exec(source.replace("Path('/var/lib/timecode-bot/gossip27')","Path("+repr(tmp)+")").replace("(DIR/'gossip27.txt').read_text()",repr(bank)),g.__dict__)
  assert len(g.BANK)>=37 and all(l[0] in '012' for l in g.BANK)
  tm=int(dt.datetime(2026,12,30,13,0,tzinfo=g.TZ).timestamp())
  g.clock=lambda:tm
  g.S={'ADMINS':{1}};g.init()
  a={1:(1,'teacher'),2:(2,'b'),-3:(3,'c'),-2:(2,'b')}
  g.audience=lambda:a;g.active=lambda:True;g.safe=lambda q,b:True
  def act(u,cmd,b=None):
   with g.connect() as c:return g.handle(c,a,u,cmd,b)
  def add(u,cmd,b):
   act(u,cmd);act(u,'text',b)
   with g.connect() as c:
    tag=g.one(c,'select action from drafts where uid=?',u)[0][1:]
   task=act(u,'ok:'+tag);assert task
   g.submit(a,u,task)
   assert not act(u,'ok:'+tag)
  def go():
   with g.connect() as c:g.step(c,a);return g.live(c)
  assert go()['origin']==1
  act(1,'answer:1')
  with g.connect() as c:assert not g.one(c,'select * from drafts')
  add(2,'answer:1','version1')
  add(-2,'answer:1','replacement')
  add(-3,'answer:1','version2')
  add(2,'genre:1','question')
  with g.connect() as c:
   assert len(g.versions(c,1))==2
   assert not g.one(c,"select 1 from jobs where target=1 and text like '%version%'")
  tm+=1801;assert go()['status']=='vote'
  act(2,'pick:1:1');assert go()['status']=='vote'
  act(1,'pick:1:1')
  assert go()['id']==2
  act(1,'pick:1:1');act(1,'rank')
  add(1,'answer:2','nice one')
  tm+=1801;assert go()['status']=='vote'
  tm+=901;g.judge(go());assert go() is None
  tm+=2697;assert g.date(tm).hour==15 and go() is None
  tm+=14400;assert go()['author']==0
  tm+=1801;assert go() is None
  tm=int(dt.datetime(2026,12,31,11,tzinfo=g.TZ).timestamp())
  for h in (11,15,19):
   assert go()['author']==0
   tm+=1801;assert go() is None
   tm+=12599
  print('G27 game tests PASS')
if __name__=='__main__':check(Path('gossip.py').read_text(),Path('prompts').read_text())
