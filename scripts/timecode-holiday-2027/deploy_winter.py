"""Dormant installation with rollback; run --check before --apply. Does not send or change schedule outside date window."""
import argparse,hashlib,json,os,shutil,sqlite3,subprocess,tempfile,time
from pathlib import Path
import patch_server
HERE=Path(__file__).parent
ART=HERE/'winter_2027_art';GAME=HERE/'winter_2027_game'
def verify_manifest(base,manifest):
 for name,v in json.loads(manifest.read_text()).items():
  p=(base/name).resolve()
  if base.resolve() not in p.parents or not p.is_file():raise RuntimeError('Missing asset: '+name)
  b=p.read_bytes()
  if len(b)!=v['bytes'] or hashlib.sha256(b).hexdigest()!=v['sha256']:raise RuntimeError('Asset mismatch: '+name)
def check(root):
 verify_manifest(ART,HERE/'art_manifest.json');verify_manifest(GAME,HERE/'game_manifest.json')
 for name in ('ambient.mp3','walk.mp3','reveal.mp3'):
  p=GAME/'assets'/name
  if not p.is_file() or p.stat().st_size<1000:raise RuntimeError('Private audio asset missing: '+name)
 for name in ('notification_delivery.py','shared_media.py','max_transport.py','creative_digest.py','playful_checkins.py','PROJECT_AI_HANDBOOK.md'):
  if not (root/name).is_file():raise RuntimeError('Live source required: '+name)
 handbook=(root/'PROJECT_AI_HANDBOOK.md').read_bytes()
 print('Runtime handbook SHA:',hashlib.sha256(handbook).hexdigest())
 server=root/'server.py';patched=patch_server.patch(server.read_text());compile(patched,str(server),'exec')
 print('Asset manifests and untouched live adapter validated.')
 return patched
def cmd(*args):return subprocess.run(args,check=True)
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--root',default='/opt/timecode-bot/timecode-bot');ap.add_argument('--db',default='/var/lib/timecode-bot/timecode.db');ap.add_argument('--check',action='store_true');ap.add_argument('--apply',action='store_true');args=ap.parse_args()
 if not (args.check or args.apply):raise SystemExit('Use --check first')
 root=Path(args.root);patched=check(root)
 if not args.apply:return
 if os.geteuid()!=0 or root.resolve()!=Path('/opt/timecode-bot/timecode-bot'):raise SystemExit('Expected authorized production root')
 package=root/'winter2027';drop=Path('/etc/systemd/system/timecode-bot.service.d/70-winter-2027.conf')
 if package.exists() or drop.exists():raise RuntimeError('Existing winter deployment; reconcile first')
 # backup before installing only affected code; never restore DB snapshot over fresh activity
 backup=Path(tempfile.mkdtemp(prefix='winter-2027-backup-',dir=root.parent));backup.chmod(0o700);shutil.copy2(root/'server.py',backup/'server.py')
 with sqlite3.connect('file:'+args.db+'?mode=ro',uri=True) as db,sqlite3.connect(backup/'timecode.db') as dest:db.backup(dest)
 (backup/'timecode.db').chmod(0o600)
 temp=root/'winter2027.new'
 if temp.exists():raise RuntimeError('Stale staging directory')
 temp.mkdir()
 for name in ('__init__.py','winter_mode.py','winter_core.py','content.py','predictions.json'):shutil.copy2(HERE/name,temp/name)
 shutil.copytree(ART,temp/'winter_2027_art');shutil.copytree(GAME,temp/'winter_2027_game')
 for p in temp.rglob('*'):
  if p.is_file():p.chmod(0o644)
 for p in temp.rglob('*'):
  if p.is_dir():p.chmod(0o755)
 temp.chmod(0o755)
 cmd('python3','-m','compileall','-q',str(temp))
 applied=False
 try:
  temp.rename(package)
  server_tmp=root/'server.winter.tmp';server_tmp.write_text(patched);shutil.copystat(root/'server.py',server_tmp);os.replace(server_tmp,root/'server.py')
  applied=True
  drop.parent.mkdir(exist_ok=True,parents=True);drop.write_text('[Service]\nEnvironment=TIMECODE_WINTER_2027=1\n');drop.chmod(0o644)
  cmd('systemctl','daemon-reload');cmd('systemctl','restart','timecode-bot.service')
  for i in range(10):
   r=subprocess.run(['curl','-fsS','--max-time','5','http://127.0.0.1:8097/health'],capture_output=True)
   if r.returncode==0:break
   time.sleep(2)
  else:raise RuntimeError('Health unavailable after install')
  cmd('systemctl','is-active','timecode-bot.service')
  print('Installed dormant date-gated mode. Backup:',backup)
 except Exception:
  if applied:shutil.copy2(backup/'server.py',root/'server.py')
  drop.unlink(missing_ok=True)
  if package.exists():shutil.rmtree(package)
  cmd('systemctl','daemon-reload');cmd('systemctl','restart','timecode-bot.service')
  print('Rollback to ordinary bot code. DB not restored.')
  raise
if __name__=='__main__':main()
