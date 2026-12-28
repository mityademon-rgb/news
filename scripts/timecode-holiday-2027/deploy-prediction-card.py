import pathlib,datetime,shutil,os,tempfile
from zoneinfo import ZoneInfo
root=pathlib.Path('/opt/timecode-bot/timecode-bot/winter2027/winter_2027_game')
p=root/'index.html';old=p.read_text()
assert 'game.js?v=20261228-restore' in old, 'live original drift; stop'
source=pathlib.Path('/tmp/timecode-prediction-card-20261228.html')
body=source.read_text()
assert '/tc/api/winter2027/' in body and 'WebGL' not in body and './art/morning-1.jpg' in body
backup=root.parent.parent/('winter-2027-static-card-backup-'+datetime.datetime.now(ZoneInfo('Europe/Moscow')).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(mode=0o700)
shutil.copy2(p,backup/'index.html');os.chmod(backup/'index.html',0o600)
st=p.stat();fd,tmp=tempfile.mkstemp(prefix='.prediction-card-',dir=root)
with os.fdopen(fd,'w') as f:f.write(body)
os.chown(tmp,st.st_uid,st.st_gid);os.chmod(tmp,st.st_mode&0o777);os.replace(tmp,p)
print('Static card replaced original index. Original 3D retained in exact backup and existing assets. No restart, no messages, no DB writes.')
