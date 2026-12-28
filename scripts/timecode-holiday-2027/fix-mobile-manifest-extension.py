import pathlib,shutil,json,os,tempfile,subprocess
root=pathlib.Path('/opt/timecode-bot/timecode-bot/winter2027/winter_2027_game')
assert 'game.js?v=20261228-restore' in (root/'index.html').read_text()
manifest=root/'assets/mobile4/manifest.json'
m=json.loads(manifest.read_text())
assert len(m['files'])==11 and sum(len(f['chunks']) for f in m['files'])==60
newmanifest=manifest.with_suffix('.bin')
assert not newmanifest.exists()
shutil.copy2(manifest,newmanifest);os.chmod(newmanifest,0o644)
old=root/'game-mobile-chunks-test-2.js'
new=root/'game-mobile-chunks-test-3.js'
assert not new.exists()
js=old.read_text();assert js.count('assets/mobile4/manifest.json')==1
js=js.replace('assets/mobile4/manifest.json','assets/mobile4/manifest.bin')
new.write_text(js);os.chmod(new,0o644);subprocess.run(['node','--check',str(new)],check=True)
p=root/'mobile-test-4.html';html=p.read_text()
assert html.count('game-mobile-chunks-test-2.js?v=20261228e')==1
html=html.replace('game-mobile-chunks-test-2.js?v=20261228e','game-mobile-chunks-test-3.js?v=20261228f')
fd,tmp=tempfile.mkstemp(prefix='.preview4-',dir=root)
with os.fdopen(fd,'w') as f:f.write(html)
os.chmod(tmp,0o644);os.replace(tmp,p)
print('Test manifest accessible as an existing allowed binary extension; no production files changed.')
