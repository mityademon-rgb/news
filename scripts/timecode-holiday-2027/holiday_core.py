"""Isolated TIMECODE holiday mode. No transport calls; staging adapter only."""
from datetime import date, datetime
from zoneinfo import ZoneInfo
import sqlite3, hashlib, json
TZ = ZoneInfo("Europe/Moscow")
START, END = date(2026,12,28), date(2027,1,10)
CAMPAIGN = "winter2027"
SLOTS = {"morning":"10:00","morning_digest":"12:00","story":"17:00","evening":"19:00","evening_digest":"20:30","photo_digest":"21:00"}
PREDICTIONS = (
    "В 2027 году твой случайный кадр может стать самым любимым.",
    "В новом году ты придумаешь шутку, которую друзья будут вспоминать ещё долго.",
    "Смелая идея найдёт своих соавторов — не прячь её в черновиках.",
    "Тебя ждёт открытие там, где ты совсем не ожидал его найти.",
    "Одна маленькая привычка подарит тебе большое творческое приключение.",
    "В твоём новом фильме найдётся место настоящему чуду.",
    "Важный сюжет начнётся с обычной прогулки.",
    "Однажды ты услышишь: «Как ты это придумал?»",
    "Сумасшедший план окажется не таким уж сумасшедшим.",
    "Твоя суперсила — замечать детали, которые другие пропускают.",
    "В новом году у тебя будет повод гордиться собой.",
    "Смешной дубль однажды спасёт целую съёмку.",
    "Тепло и поддержка найдут тебя в самый нужный момент.",
    "На твоём пути появится новое увлечение — оставь для него место.",
    "Тебя ждёт история, достойная собственного трейлера.",
    "Самая удачная идея может появиться за кружкой какао.",
    "В следующий сезон ты возьмёшь с собой смелость и любопытство.",
    "Даже самый обычный день может стать началом приключения."
)
def local_day(now=None):
    if now is None:return datetime.now(TZ).date()
    if isinstance(now, datetime):
        if now.tzinfo is None:raise ValueError("timezone required")
        return now.astimezone(TZ).date()
    return now
def active(now=None):return START <= local_day(now) <= END
def schedule(now=None):
    if not active(now):return ()
    d=local_day(now)
    s=dict(SLOTS)
    if d == date(2026,12,31):
        s.pop("evening");s.pop("evening_digest");s.pop("photo_digest")
        s["greeting"]="18:00"
    if d == date(2027,1,1):
        s["morning"]="11:30";s["morning_digest"]="13:00"
    return tuple(sorted(s.items(),key=lambda x:x[1]))
def initialize(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS holiday_predictions(uid TEXT NOT NULL, day TEXT NOT NULL, idx INTEGER NOT NULL, PRIMARY KEY(uid,day), UNIQUE(uid,idx));
    CREATE TABLE IF NOT EXISTS holiday_checkins(uid TEXT, day TEXT, period TEXT, mood TEXT, PRIMARY KEY(uid,day,period));
    CREATE TABLE IF NOT EXISTS holiday_media(platform TEXT, message_id TEXT, uid TEXT, day TEXT, kind TEXT, media_ref TEXT, public_ok INTEGER DEFAULT 0, PRIMARY KEY(platform,message_id));
    CREATE TABLE IF NOT EXISTS holiday_slots(day TEXT, slot TEXT, PRIMARY KEY(day,slot));
    """)
def open_prediction(db, uid, now=None):
    d=local_day(now)
    if not active(d):raise ValueError("holiday inactive")
    key=d.isoformat(); uid=str(uid)
    db.execute("BEGIN IMMEDIATE")
    try:
        row=db.execute("SELECT idx FROM holiday_predictions WHERE uid=? AND day=?",(uid,key)).fetchone()
        if row is None:
            seen={r[0] for r in db.execute("SELECT idx FROM holiday_predictions WHERE uid=?",(uid,))}
            choices=[i for i in range(len(PREDICTIONS)) if i not in seen]
            idx=choices[int.from_bytes(hashlib.sha256((uid+"|"+key).encode()).digest()[:8],"big")%len(choices)]
            db.execute("INSERT INTO holiday_predictions VALUES(?,?,?)",(uid,key,idx))
        else:idx=row[0]
        db.commit()
        return {"day":key,"prediction":PREDICTIONS[idx]}
    except:db.rollback();raise
def collection(db,uid,now=None):
    if not active(now):return []
    return [{"day":x[0],"prediction":PREDICTIONS[x[1]]} for x in db.execute("SELECT day,idx FROM holiday_predictions WHERE uid=? ORDER BY day",(str(uid),))]
def expire_predictions(db,now=None):
    if local_day(now)<=END:return 0
    with db:return db.execute("DELETE FROM holiday_predictions").rowcount
def checkin(db,uid,period,mood,now=None):
    if not active(now) or period not in ("am","pm"):raise ValueError("invalid check-in")
    mood=str(mood).strip()[:250]
    if not mood:raise ValueError("empty mood")
    with db:db.execute("INSERT INTO holiday_checkins VALUES(?,?,?,?) ON CONFLICT(uid,day,period) DO UPDATE SET mood=excluded.mood",(str(uid),local_day(now).isoformat(),period,mood))
def add_media(db,platform,message_id,uid,kind,ref,now=None,public_ok=False):
    if not active(now) or platform not in ("telegram","max") or kind not in ("photo","video"):raise ValueError("invalid holiday media")
    if not ref:raise ValueError("missing media reference")
    with db:return bool(db.execute("INSERT OR IGNORE INTO holiday_media VALUES(?,?,?,?,?,?,?)",(platform,str(message_id),str(uid),local_day(now).isoformat(),kind,str(ref),int(bool(public_ok)))).rowcount)
def album_candidates(db):
    return db.execute("SELECT day,kind,media_ref FROM holiday_media WHERE public_ok=1 ORDER BY day,message_id").fetchall()
def claim_slot(db,slot,now=None):
    if slot not in dict(schedule(now)):return False
    with db:return bool(db.execute("INSERT OR IGNORE INTO holiday_slots VALUES(?,?)",(local_day(now).isoformat(),slot)).rowcount)
