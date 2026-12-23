#!/usr/bin/env python3
"""Patch the finite set of owl visits without changing the existing hare/cabin geometry."""
from pathlib import Path
import sys

BEGIN = "let owlAge=0,owlPrev=null,owlPath=null"
END = "const smoke=[];"
NEW = r"""// Three visits, spaced by about half a minute of active play. owlDone opens the hare's window between them.
const owlLines=['Блин, как я устала летать!','Блин, кажется, я заблудилась!','Чё-то я по кругу летаю, что ли?'];
let owlAge=0,owlPrev=null,owlPath=null,owlSpoken=false,owlDone=false,owlVoice=null,owlPhase='sky',owlVisit=0,owlWait=0,owlSwooped=false;
const owlSkySeconds=5.8,owlApproachSeconds=1.05,owlRestSeconds=3.0,owlDepartureSeconds=2.2;
const owlGaps=[19,20.5]; // about 31–33 seconds from one approach to the next
function stopOwlVoice(){if(owlVoice){try{speechSynthesis.cancel()}catch{}owlVoice=null}}
function speakOwl(line){if(!sound||typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined')return;try{const choices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ru'));if(!choices.length&&speechSynthesis.getVoices().length)return;const u=new SpeechSynthesisUtterance(line);u.lang='ru-RU';u.pitch=1.22;u.rate=.90;u.volume=.85;if(choices.length)u.voice=choices.find(v=>/female|irina|milena|алёна|ирина|милена/i.test(v.name))||choices[0];owlVoice=u;u.onend=u.onerror=()=>{if(owlVoice===u)owlVoice=null};speechSynthesis.speak(u)}catch{}}
function owlWhoosh(){if(!sound)return;try{const ac=audioStart();if(!ac)return;const len=Math.floor(ac.sampleRate*.29),buffer=ac.createBuffer(1,len,ac.sampleRate),data=buffer.getChannelData(0);let prev=0;for(let i=0;i<len;i++){prev=.72*prev+.28*(Math.random()*2-1);data[i]=prev*Math.pow(Math.sin(Math.PI*i/len),1.8)}const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),volume=ac.createGain();src.buffer=buffer;filter.type='lowpass';filter.frequency.setValueAtTime(330,ac.currentTime);filter.frequency.exponentialRampToValueAtTime(2200,ac.currentTime+.17);volume.gain.value=.18;src.connect(filter);filter.connect(volume);volume.connect(ac.destination);src.start()}catch{}}
function initOwlPath(){
 const radial=pos.clone().setY(0).normalize(),side=V(radial.z,0,-radial.x),sign=owlVisit%2===0?1:-1,p=(u,z,y)=>side.clone().multiplyScalar(sign*u).addScaledVector(radial,z).setY(y);
 // The background flight finishes at the exact same point where the abrupt swoop begins.
 const edge=p(-3.15,-1.7,4.05),near=p(-.95,2.1,2.55);
 owlPath={sky:new T.CatmullRomCurve3([p(-12,-7,6.1),p(-8.1,-5.7,5.25),p(-5.4,-3.3,4.55),edge]),arrival:new T.CatmullRomCurve3([edge,p(-2.0,.62,3.15),near]),leave:new T.CatmullRomCurve3([near,p(.15,2.8,3.05),p(2.9,1.3,4.7),p(8,-4,6.9),p(14,-8,8.0)])};
 owlAge=0;owlSpoken=false;owlSwooped=false;owlPhase='sky';owlDone=false;
}
function owlScene(t){
 const elapsed=owlPrev===null?0:Math.min(.2,Math.max(0,t-owlPrev));owlPrev=t;
 // Pause without stealing the camera, blocking the tree or disturbing a prediction's music.
 const active=started&&!revealActive&&$('modal').hidden&&$('welcome').hidden;
 if(!active){owlCaption.hidden=true;stopOwlVoice();bird.visible=false;return;}
 if(owlDone){
   bird.visible=false;owlCaption.hidden=true;
   if(owlVisit>=owlLines.length)return;
   owlWait+=elapsed;
   // The existing hare is allowed to start only while owlDone is true.
   // If it has already appeared, leave the entire stage and all speech to it until finished.
   if(owlWait<owlGaps[owlVisit-1]||(hareStarted&&!hareDone))return;
   owlWait=0;initOwlPath();
 }else if(!owlPath){initOwlPath();}
 bird.visible=true;owlAge+=elapsed;
 const a=owlAge-owlSkySeconds,approach=owlApproachSeconds,rest=owlRestSeconds,departure=owlDepartureSeconds;
 owlHead.rotation.set(0,0,0);
 if(a<0){
   owlPhase='sky';const u=Math.max(0,Math.min(1,owlAge/owlSkySeconds)),curve=owlPath.sky,v=curve.getTangent(u);
   bird.position.copy(curve.getPoint(u));bird.rotation.set(.16,Math.atan2(v.x,v.z),.07*Math.sin(t*5));bird.scale.setScalar(.60);
   wings[0].rotation.z=.73*Math.sin(t*7);wings[1].rotation.z=-wings[0].rotation.z;owlCaption.hidden=true;
 }else if(a<approach){
   owlPhase='approach';const u=Math.max(0,Math.min(1,a/approach)),f=1-Math.pow(1-u,2.4),curve=owlPath.arrival,v=curve.getTangent(f);
   if(!owlSwooped){owlSwooped=true;owlWhoosh()}
   bird.position.copy(curve.getPoint(f));bird.rotation.set(-.18,Math.atan2(v.x,v.z),.14*Math.sin(u*7));bird.scale.setScalar(.60+.28*f);
   wings[0].rotation.z=.91*Math.sin(t*13);wings[1].rotation.z=-wings[0].rotation.z;owlCaption.hidden=true;
 }else if(a<approach+rest){
   owlPhase='speech';const u=a-approach;
   bird.position.copy(owlPath.arrival.getPoint(1));bird.position.y+=.035*Math.sin(u*8);bird.rotation.set(-.06,Math.atan2(pos.x-bird.position.x,pos.z-bird.position.z),.10*Math.sin(u*4));bird.scale.setScalar(.88);
   owlHead.rotation.z=.12*Math.sin(u*3.7);wings[0].rotation.z=.72+.30*Math.sin(t*12);wings[1].rotation.z=-wings[0].rotation.z;
   if(!owlSpoken){owlSpoken=true;owlCaption.textContent=owlLines[owlVisit];speakOwl(owlLines[owlVisit])}
   camera.updateMatrixWorld();const screen=bird.position.clone().add(V(0,.52,0)).project(camera);
   owlCaption.style.left=Math.max(16,Math.min(84,50+screen.x*50))+'%';owlCaption.style.top=Math.max(25,Math.min(72,50-screen.y*50))+'%';owlCaption.hidden=false;
 }else if(a<approach+rest+departure){
   owlPhase='departure';owlCaption.hidden=true;stopOwlVoice();const u=(a-approach-rest)/departure,curve=owlPath.leave,v=curve.getTangent(u);
   bird.position.copy(curve.getPoint(u));bird.rotation.set(-.22,Math.atan2(v.x,v.z),-.15*Math.sin(u*4));bird.scale.setScalar(.88-.28*u);
   wings[0].rotation.z=.88*Math.sin(t*14);wings[1].rotation.z=-wings[0].rotation.z;
 }else{
   owlVisit++;owlDone=true;owlWait=0;owlPath=null;owlPhase=owlVisit===owlLines.length?'done':'interval';bird.visible=false;owlCaption.hidden=true;stopOwlVoice();
 }
}
"""

def patch(source: str) -> str:
    if 'const owlLines=[' in source:
        if source.count('const owlLines=[') != 1:
            raise RuntimeError('Unexpected repeated owl definitions')
        return source
    if BEGIN not in source or END not in source:
        raise RuntimeError('Owl source markers not found')
    a, b = source.index(BEGIN), source.index(END)
    if a >= b or 'function owlScene(t)' not in source[a:b]:
        raise RuntimeError('Unexpected owl block')
    if 'let hareElapsed=0,hareDelay=0' not in source or 'hareStarted=false' not in source:
        raise RuntimeError('Hare state is not present; refusing to alter coordination')
    return source[:a]+NEW+source[b:]

if __name__ == '__main__':
    p = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'forest-site'/'dist'/'game.js'
    before=p.read_text()
    after=patch(before)
    p.write_text(after)
    print(f'{p}: {"owl visits already installed" if before==after else "three owl visits installed"}')
