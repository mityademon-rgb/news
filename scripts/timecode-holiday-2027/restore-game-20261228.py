#!/usr/bin/env python3
"""Rollback game assets only to last known desktop working deployment."""
import pathlib,datetime,os,tempfile,shutil,subprocess
from zoneinfo import ZoneInfo
base=pathlib.Path('/opt/timecode-bot');root=base/'timecode-bot/winter2027/winter_2027_game'
candidates=sorted(base.glob('winter-2027-mobile-backup-20261228-1034*'),reverse=True)
assert len(candidates)==1,'Expected precise backup'
b=candidates[0];g=(b/'game.js').read_text();h=(b/'index.html').read_text()
assert "await Promise.all(['ambient','walk','reveal'].map(protectedTrack))" in g,'unexpected original game'
assert "mobileForest" not in g,'not original game'
assert h.count('<script type="module" src="./game.js"></script>')==1,'unexpected original index'
h=h.replace('./game.js"></script>','./game.js?v=20261228-restore"></script>')
assert '20261228-fulltree' in (root/'index.html').read_text(),'live drift, stop'
with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w') as f:
 f.write(g);f.flush();subprocess.run(['node','--check',f.name],check=True)
backup=base/('winter-2027-original-restore-backup-'+datetime.datetime.now(ZoneInfo('Europe/Moscow')).strftime('%Y%m%d-%H%M%S'));backup.mkdir(mode=0o700)
for name,body in [('game.js',g),('index.html',h)]:
 p=root/name;shutil.copy2(p,backup/name);os.chmod(backup/name,0o600);st=p.stat();fd,tmp=tempfile.mkstemp(prefix='.restore-',dir=root)
 with os.fdopen(fd,'w') as f:f.write(body)
 os.chown(tmp,st.st_uid,st.st_gid);os.chmod(tmp,st.st_mode&0o777);os.replace(tmp,p)
print('Restored original game JS and HTML from precise backup; fresh module URL. Bot untouched.',flush=True)
