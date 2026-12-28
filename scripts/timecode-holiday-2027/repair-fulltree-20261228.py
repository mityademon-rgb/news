#!/usr/bin/env python3
"""Preserve detailed approved foreground tree; static asset-only hotfix."""
import pathlib,datetime,os,tempfile,shutil,subprocess
from zoneinfo import ZoneInfo
root=pathlib.Path('/opt/timecode-bot/timecode-bot/winter2027/winter_2027_game')
gp=root/'game.js';hp=root/'index.html';g=gp.read_text();h=hp.read_text()
def edit(s,a,b):
 assert s.count(a)==1,'anchor mismatch: '+a[:45]
 return s.replace(a,b)
g=edit(g," if(mobileForest){pine=(await loader.loadAsync('assets/pine/lod.gltf')).scene;lod=pine.children.filter(n=>n.children.length||n.isMesh)}\n else{const [heroModel,lodModel]=await Promise.all([loader.loadAsync('assets/pine/hero.gltf'),loader.loadAsync('assets/pine/lod.gltf')]);pine=heroModel.scene;lod=lodModel.scene.children.filter(n=>n.children.length||n.isMesh)}"," const [heroModel,lodModel]=await Promise.all([loader.loadAsync('assets/pine/hero.gltf'),loader.loadAsync('assets/pine/lod.gltf')]);pine=heroModel.scene;lod=lodModel.scene.children.filter(n=>n.children.length||n.isMesh)")
g=edit(g,"const v=model(i+1);v.pivot.rotation.y=pivot.rotation.y+1.84;v.pivot.scale.copy(pivot.scale).multiplyScalar(.91);v.pivot.position.copy(pivot.position);scene.add(v.pivot);forest.push(v.pivot)}","if(!mobileForest){const v=model(i+1);v.pivot.rotation.y=pivot.rotation.y+1.84;v.pivot.scale.copy(pivot.scale).multiplyScalar(.91);v.pivot.position.copy(pivot.position);scene.add(v.pivot);forest.push(v.pivot)}}")
g=edit(g,"forest[i].visible=low?i%2===0:mid?(i%2===0||Math.floor(i/2)%3===0):true;","forest[i].visible=mobileForest?true:low?i%2===0:mid?(i%2===0||Math.floor(i/2)%3===0):true;")
g=edit(g,"function play(which){currentTrack=which;for(let [n,a] of Object.entries(tracks))if(n!==which||!sound)a.pause();if(!sound)return;loadTrack(which).then(a=>{if(a&&sound&&currentTrack===which&&a.paused){if(which!=='ambient')a.currentTime=0;a.play().catch(()=>{})}})}","function play(which){currentTrack=which;for(let [n,a] of Object.entries(tracks))if(n!==which||!sound)a.pause();if(!sound)return;const start=a=>{if(a&&sound&&currentTrack===which&&a.paused){if(which!=='ambient')a.currentTime=0;a.play().catch(()=>{})}};if(tracks[which])start(tracks[which]);else loadTrack(which).then(start)}")
g=edit(g,"if(!qa)requestAnimationFrame(frame);\nwindow.__forest=","if(!qa)requestAnimationFrame(frame);\n// Warm music after visual startup, never as a prerequisite.\nsetTimeout(()=>{if(mobileForest)loadTrack('ambient');else ['ambient','walk','reveal'].forEach(loadTrack)},500);\nwindow.__forest=")
h=edit(h,'game.js?v=20261228-mobile3','game.js?v=20261228-fulltree')
with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w') as f:
 f.write(g);f.flush();subprocess.run(['node','--check',f.name],check=True)
assert "Promise.all([loader.loadAsync('assets/pine/hero.gltf'),loader.loadAsync('assets/pine/lod.gltf')])" in g
assert "let {pivot:hero,s:heroSize}=model(0,true)" in g
b=root.parent.parent/('winter-2027-fulltree-backup-'+datetime.datetime.now(ZoneInfo('Europe/Moscow')).strftime('%Y%m%d-%H%M%S'));b.mkdir(mode=0o700)
for p,body in ((gp,g),(hp,h)):
 shutil.copy2(p,b/p.name);os.chmod(b/p.name,0o600)
 st=p.stat();fd,tmp=tempfile.mkstemp(prefix='.fulltree-',dir=p.parent)
 with os.fdopen(fd,'w') as f:f.write(body)
 os.chown(tmp,st.st_uid,st.st_gid);os.chmod(tmp,st.st_mode&0o777);os.replace(tmp,p)
print('Full-detail hero model on all devices; reduced only duplicate distant clones; audio never blocks startup. No bot restart.',flush=True)
