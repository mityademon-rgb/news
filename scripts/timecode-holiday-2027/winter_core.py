"""Calendar-only winter mode, isolated durable tables, no transport imports."""
from datetime import datetime,date,timedelta
from zoneinfo import ZoneInfo
from pathlib import Path
import sqlite3,json,secrets,hashlib,hmac,base64,time
try:
 from .content import START,END
except ImportError:
 from content import START,END
TZ=ZoneInfo('Europe/Moscow')
PREDICTIONS=tuple(json.loads((Path(__file__).parent/'predictions.json').read_text()))
SLOTS=(('morning','10:00','11:30'),('morning_digest','12:00','13:30'),('photo_hunt','14:00','16:00'),('story','17:00','18:30'),('evening','19:00','20:15'),('evening_digest','20:30','21:00'),('photo_digest','21:00','23:30'))
def day_of(now):return now.astimezone(TZ).date() if isinstance(now,datetime) else now
def active(now):return START<=day_of(now)<=END
def slots(now):
 d=day_of(now)
 if not active(d):return ()
 if d==date(2026,12,31):
    return (*SLOTS[:4],('greeting','18:30','20:00'),('evening','20:00','21:00'),('evening_digest','21:00','21:30'),('photo_digest','21:30','23:30'))
 if d==date(2027,1,1):
    return (('morning','11:30','12:45'),('morning_digest','13:00','14:00'),*SLOTS[2:])
 return SLOTS
def due(now):
 local=now.astimezone(TZ);clock=local.strftime('%H:%M')
 return [s for s,a,b in slots(local) if a<=clock<b]
def init(c):
 c.executescript("""
 CREATE TABLE IF NOT EXISTS winter_2027_predictions(uid TEXT NOT NULL, day TEXT NOT NULL, idx INTEGER NOT NULL,PRIMARY KEY(uid,day), UNIQUE(day,idx),UNIQUE(uid,idx));
 CREATE TABLE IF NOT EXISTS winter_2027_checkins(uid INTEGER NOT NULL,day TEXT NOT NULL,period TEXT NOT NULL,mood TEXT NOT NULL,PRIMARY KEY(uid,day,period));
 CREATE TABLE IF NOT EXISTS winter_2027_media(id INTEGER PRIMARY KEY,platform TEXT NOT NULL,external_id TEXT NOT NULL,uid INTEGER NOT NULL,day TEXT NOT NULL,kind TEXT NOT NULL,media_ref TEXT NOT NULL,url TEXT NOT NULL DEFAULT '',caption TEXT NOT NULL DEFAULT '',consent INTEGER NOT NULL DEFAULT 0,observation TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'received',created INTEGER NOT NULL,UNIQUE(platform,uid,external_id));
 CREATE TABLE IF NOT EXISTS winter_2027_jobs(day TEXT NOT NULL,slot TEXT NOT NULL,PRIMARY KEY(day,slot));
 CREATE TABLE IF NOT EXISTS winter_2027_outbox(day TEXT NOT NULL, key TEXT NOT NULL, chat TEXT NOT NULL,kind TEXT NOT NULL DEFAULT 'text',body TEXT NOT NULL DEFAULT '',keyboard TEXT NOT NULL DEFAULT 'null',asset TEXT NOT NULL DEFAULT '',media_id INTEGER,priority INTEGER NOT NULL DEFAULT 10,attempts INTEGER NOT NULL DEFAULT 0,next_at INTEGER NOT NULL DEFAULT 0,state TEXT NOT NULL DEFAULT 'pending',PRIMARY KEY(day,key,chat));
 """)
def open_prediction(c,uid,now):
 if not active(now):raise ValueError("holiday inactive")
 day=day_of(now).isoformat();uid=str(uid)
 # Existing conn context has no pending writes on this dedicated endpoint.
 c.execute('BEGIN IMMEDIATE')
 try:
  r=c.execute('SELECT idx FROM winter_2027_predictions WHERE uid=? AND day=?',(uid,day)).fetchone()
  if r is None:
   used={v[0] for v in c.execute('SELECT idx FROM winter_2027_predictions WHERE uid=? OR day=?',(uid,day))}
   options=[i for i in range(len(PREDICTIONS)) if i not in {v%len(PREDICTIONS) for v in used}]
   if not options:options=[i for i in range(len(PREDICTIONS)) if i not in used]
   if not options:raise ValueError('Все пожелания на сегодня заняты')
   i=secrets.choice(options);c.execute('INSERT INTO winter_2027_predictions VALUES(?,?,?)',(uid,day,i))
  else:i=r[0]
  c.commit();return {'day':day,'prediction':PREDICTIONS[i%len(PREDICTIONS)]}
 except Exception:c.rollback();raise
def collection(c,uid,now):
 if not active(now):return []
 return [{'day':r[0],'prediction':PREDICTIONS[r[1]%len(PREDICTIONS)]} for r in c.execute('SELECT day,idx FROM winter_2027_predictions WHERE uid=? ORDER BY day',(str(uid),))]
def cleanup(c,now):
 if day_of(now)<=END:return 0
 return c.execute('DELETE FROM winter_2027_predictions').rowcount
def link_token(uid,secret,now):
 if not active(now):raise ValueError('inactive')
 exp=int(datetime(2027,1,11,tzinfo=TZ).timestamp());payload=f'winter2027.{uid}.{exp}'
 sig=hmac.new(secret.encode(),payload.encode(),hashlib.sha256).hexdigest()
 return payload+'.'+sig
def token_uid(token,secret,now):
 try:
  scope,u,e,sig=token.split('.');p=f'{scope}.{u}.{e}'
  if scope!='winter2027' or not active(now) or int(e)<=now.timestamp():return None
  if not hmac.compare_digest(sig,hmac.new(secret.encode(),p.encode(),hashlib.sha256).hexdigest()):return None
  return int(u)
 except (AttributeError,TypeError,ValueError):return None
def checkin(c,uid,period,mood,now):
 if not active(now) or period not in ('am','pm'):raise ValueError('invalid')
 c.execute("INSERT INTO winter_2027_checkins VALUES (?,?,?,?) ON CONFLICT(uid,day,period) DO UPDATE SET mood=excluded.mood",(uid,day_of(now).isoformat(),period,mood))
def add_media(c,platform,external_id,uid,kind,ref,url,caption,now):
 if not active(now) or platform not in ('telegram','max') or kind not in ('photo','video') or not ref:raise ValueError('invalid media')
 return c.execute("INSERT OR IGNORE INTO winter_2027_media(platform,external_id,uid,day,kind,media_ref,url,caption,created) VALUES(?,?,?,?,?,?,?,?,?)",(platform,str(external_id),uid,day_of(now).isoformat(),kind,ref,url,caption[:400],int(now.timestamp()))).rowcount
def consent(c,media_id,uid,allowed):
 return c.execute('UPDATE winter_2027_media SET consent=? WHERE id=? AND uid=?',(int(allowed),media_id,uid)).rowcount
def queue(c,day,key,chat,body,keyboard=None,kind='text',asset='',media_id=None,priority=10):
 c.execute('INSERT OR IGNORE INTO winter_2027_outbox(day,key,chat,kind,body,keyboard,asset,media_id,priority) VALUES(?,?,?,?,?,?,?,?,?)',(day,key,json.dumps(chat),kind,body,json.dumps(keyboard,ensure_ascii=False),asset,media_id,priority))
def album(c):
 return [dict(r) for r in c.execute("SELECT id,day,kind,uid FROM winter_2027_media WHERE consent=1 AND kind='photo' AND status='selected' ORDER BY day,id")]

