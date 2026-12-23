#!/usr/bin/env python3
"""Surgically replace the cabin only; preserve scene position, chimney smoke, RNG, and lights."""
from pathlib import Path
import sys

BEGIN = "const cabin=new T.Group();cabin.position.set(8,terrain(8,-13),-13);cabin.rotation.y=-.22;scene.add(cabin);"
END = "const smokec=document.createElement('canvas');"

NEW = r'''const cabin=new T.Group();cabin.position.set(7.5,terrain(7.5,-11.3),-11.3);cabin.rotation.y=-.22;scene.add(cabin);
// A real winter izba: locally painted timber, masonry and window glass; no shared random state.
{
 const noise=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 function paintedTexture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
 const grain=paintedTexture(192,512,(g,w,h)=>{
  const grd=g.createLinearGradient(0,0,w,0);['#745039','#af8960','#8c633e','#b1916e','#5e3a25'].forEach((v,i)=>grd.addColorStop(i/4,v));g.fillStyle=grd;g.fillRect(0,0,w,h);
  for(let i=0;i<420;i++){const x=noise(i,1)*w,curve=noise(i,2)*10-5;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+curve,150,x-curve*.8,330,x+curve*.2,h);g.lineWidth=.25+noise(i,5)*1.1;g.strokeStyle=noise(i,7)>.55?'rgba(246,215,166,.14)':'rgba(31,13,7,.17)';g.stroke()}
  for(let i=0;i<12;i++){const x=noise(i,8)*w,y=noise(i,9)*h;g.save();g.translate(x,y);g.scale(.48,1);for(let r=3;r<12;r+=1.8){g.beginPath();g.ellipse(0,0,r,r*2.7,.1,0,Math.PI*2);g.strokeStyle=`rgba(58,29,17,${.33-r*.014})`;g.lineWidth=.8;g.stroke()}g.restore()}
 });
 const shingles=paintedTexture(512,512,(g,w,h)=>{
  g.fillStyle='#484347';g.fillRect(0,0,w,h);
  for(let row=0;row<12;row++)for(let col=-1;col<10;col++){const x=col*57+(row%2)*28,y=row*43,v=42+Math.floor(noise(row,col)*18);g.fillStyle=`rgb(${v+6},${v+3},${v})`;g.fillRect(x+1,y+1,56,40);g.fillStyle='#25262a';g.fillRect(x,y+40,57,3);g.fillStyle='rgba(190,172,148,.14)';g.fillRect(x+2,y+2,53,2);for(let i=0;i<7;i++){g.fillStyle='rgba(10,9,10,.12)';g.fillRect(x+noise(i+row,col)*55,y+4,1,33)}}
 });
 const stoneTex=paintedTexture(256,256,(g,w,h)=>{
  g.fillStyle='#5e5a56';g.fillRect(0,0,w,h);
  for(let row=0;row<8;row++)for(let col=-1;col<6;col++){const x=col*50+(row%2)*24,y=row*32,v=70+Math.floor(noise(row,col)*28);g.fillStyle=`rgb(${v+14},${v+5},${v})`;g.fillRect(x+2,y+2,46,28);g.fillStyle='rgba(220,210,195,.23)';g.fillRect(x+2,y+2,46,2);g.fillStyle='rgba(30,26,23,.32)';g.fillRect(x+2,y+28,46,2);for(let i=0;i<20;i++){g.fillStyle='rgba(20,18,16,.22)';g.fillRect(x+5+noise(i,col+row)*38,y+3+noise(i+25,row)*24,1,1)}}
 });
 const timber=mat(0xc8af92,.92,0,{map:grain,bumpMap:grain,bumpScale:.018});
 const timberAlt=mat(0x9d7c58,.92,0,{map:grain,bumpMap:grain,bumpScale:.02});
 const frameWood=mat(0xb7a088,.84,0,{map:grain,bumpMap:grain,bumpScale:.013});
 const deepWood=mat(0x392d24,.94,0,{map:grain});
 const slate=mat(0xa6a6a6,.96,0,{map:shingles,bumpMap:shingles,bumpScale:.04});
 const masonry=mat(0xbeb9b0,.96,0,{map:stoneTex,bumpMap:stoneTex,bumpScale:.05});
 const roofSnow=snowProp.clone();roofSnow.roughness=.97;roofSnow.normalScale.set(.27,.27);
 const cabinGold=mat(0x9f7332,.39,.7);
 const cabinGlass=paintedTexture(192,256,(g,w,h)=>{
  const grd=g.createRadialGradient(w*.49,h*.70,4,w*.49,h*.64,h*.83);grd.addColorStop(0,'#ffecb7');grd.addColorStop(.55,'#e5a04d');grd.addColorStop(1,'#9b582d');g.fillStyle=grd;g.fillRect(0,0,w,h);
  // curtains part in the middle; a dark lower sill and vague homely objects behind the glass
  for(let sign of [-1,1]){g.save();if(sign===1){g.translate(w,0);g.scale(-1,1)}g.beginPath();g.moveTo(0,0);g.lineTo(w*.44,0);g.bezierCurveTo(w*.4,h*.3,w*.23,h*.6,w*.34,h);g.lineTo(0,h);g.closePath();g.fillStyle='rgba(131,60,28,.39)';g.fill();for(let i=0;i<7;i++){g.beginPath();g.moveTo(i*7,0);g.quadraticCurveTo(i*4+10,h*.5,i*6+5,h);g.strokeStyle='rgba(255,235,174,.22)';g.lineWidth=2;g.stroke()}g.restore()}
  g.fillStyle='rgba(88,45,20,.43)';g.fillRect(0,h*.87,w,h*.13);g.beginPath();g.moveTo(w*.53,h*.89);g.lineTo(w*.50,h*.71);g.lineTo(w*.70,h*.71);g.lineTo(w*.66,h*.91);g.fillStyle='rgba(79,45,22,.58)';g.fill();
  g.fillStyle='rgba(255,248,219,.1)';g.beginPath();g.moveTo(w*.12,0);g.lineTo(w*.33,0);g.lineTo(w*.78,h);g.lineTo(w*.66,h);g.closePath();g.fill();
 });
 const cozyPane=mat(0xffe6be,.32,0,{map:cabinGlass,emissive:0xffbb60,emissiveMap:cabinGlass,emissiveIntensity:1.55});
 const stoneFoot=box(4.65,.25,3.55,masonry,cabin,0,.115,0);stoneFoot.receiveShadow=true;
 // A solid body behind the individually rounded interlocking logs.
 box(4.27,2.13,3.02,deepWood,cabin,0,1.30,0);
 const cutEnd=paintedTexture(128,128,(g,w,h)=>{g.fillStyle='#a67c4e';g.fillRect(0,0,w,h);for(let r=6;r<65;r+=4.3){g.beginPath();g.ellipse(w*.5,h*.5,r,r*(.9+.08*noise(r,2)),noise(r,3)*.1,0,Math.PI*2);g.strokeStyle='rgba(68,39,20,.36)';g.lineWidth=.9;g.stroke()}g.strokeStyle='rgba(61,33,16,.52)';g.beginPath();g.moveTo(w*.5,h*.5);g.lineTo(w*.92,h*.21);g.stroke()});
 const endWood=mat(0xc9ac8a,.93,0,{map:cutEnd,bumpMap:cutEnd,bumpScale:.011});
 const longLog=new T.CylinderGeometry(.132,.137,4.70,16),sideLog=new T.CylinderGeometry(.132,.137,3.58,16);
 for(let i=0;i<10;i++){let y=.33+i*.219;
  for(let s of [-1,1]){const m=mesh(longLog,[i%3===0?timberAlt:timber,endWood,endWood],cabin,0,y,s*1.56);m.rotation.z=Math.PI/2;m.receiveShadow=true}
  for(let s of [-1,1]){const m=mesh(sideLog,[i%3===1?timberAlt:timber,endWood,endWood],cabin,s*2.15,y+.035,0);m.rotation.x=Math.PI/2;m.receiveShadow=true}
 }
 // Layered casements, shutters, mullions and snow-covered ledges on every face.
 function windowAt(x,y,z,angle,w=.75,h=.98,shutter=true){
  const a=new T.Group();a.position.set(x,y,z);a.rotation.y=angle;cabin.add(a);
  box(w+.18,h+.18,.135,deepWood,a,0,0,0);box(w,h,.05,cozyPane,a,0,0,.082);
  for(let s of [-1,1]){box(.084,h+.13,.085,frameWood,a,s*(w*.5+.035),0,.117);box(w+.15,.082,.085,frameWood,a,0,s*(h*.5+.025),.117)}
  for(let s of [-1,1])box(.04,h,.06,deepWood,a,s*w*.166,0,.13);
  box(w,.046,.062,deepWood,a,0,.035,.13);
  box(w+.23,.08,.20,frameWood,a,0,-h*.5-.09,.13);box(w+.27,.04,.22,roofSnow,a,0,-h*.5-.032,.14);
  // Carved header and thin drift, giving the windows depth instead of yellow rectangles.
  box(w+.22,.10,.15,frameWood,a,0,h*.5+.11,.12);box(w+.24,.045,.18,roofSnow,a,0,h*.5+.18,.12);
  if(shutter)for(let s of [-1,1]){let lx=s*(w*.5+.20);box(.26,h+.05,.07,timberAlt,a,lx,0,.12);for(let n=-1;n<=1;n++)box(.022,h-.04,.035,deepWood,a,lx+n*.075,0,.17);for(let yy of [-h*.31,h*.31])box(.29,.048,.045,frameWood,a,lx,yy,.17)}
  glow(a,V(0,0,.18),Math.max(w,h)*1.45,0xffbb68).material.opacity=.25;
 }
 windowAt(-1.32,1.42,1.73,0,.79,1.0);windowAt(1.37,1.42,1.73,0,.79,1.0);
 for(let s of [-1,1]){windowAt(s*2.31,1.43,-.65,s*Math.PI/2,.83,.98);windowAt(s*2.31,1.43,.68,s*Math.PI/2,.78,.98);windowAt(s*1.22,1.40,-1.73,Math.PI,.75,.93)}
 // Tall recessed wooden door with its own little porch roof and timber joinery.
 box(.93,1.70,.11,deepWood,cabin,0,1.09,1.75);
 for(let i=0;i<6;i++)box(.114,1.49,.07,timberAlt,cabin,-.319+i*.128,1.085,1.83);
 for(let s of [-1,1]){box(.08,1.72,.13,frameWood,cabin,s*.45,1.09,1.83);box(.97,.09,.13,frameWood,cabin,0,1.09+s*.84,1.83)}
 box(.61,.55,.033,deepWood,cabin,0,1.40,1.88);box(.51,.46,.025,cozyPane,cabin,0,1.40,1.91);box(.035,.48,.035,frameWood,cabin,0,1.40,1.94);box(.53,.04,.04,frameWood,cabin,0,1.40,1.94);
 for(let y of [.48,.87])box(.75,.075,.05,frameWood,cabin,0,y,1.89);
 mesh(new T.SphereGeometry(.033,12,10),cabinGold,cabin,.31,.89,1.96);
 box(1.60,.17,.81,masonry,cabin,0,.085,2.33);box(1.42,.15,.61,frameWood,cabin,0,.229,2.12);box(1.58,.034,.78,roofSnow,cabin,0,.196,2.36);
 // The main roof slopes down over generous overhanging eaves, with a coherent snowy ridge.
 const pitch=.565,roofHalf=2.62,roofWidth=roofHalf/Math.cos(pitch);
 for(let s of [-1,1]){const panel=box(roofWidth,.20,4.19,slate,cabin,s*roofHalf*.5,3.17,0);panel.rotation.z=-s*pitch;panel.castShadow=true;
  const cover=box(roofWidth+.105,.18,4.30,roofSnow,cabin,s*roofHalf*.5+s*.045,3.35,0);cover.rotation.z=-s*pitch;cover.receiveShadow=true;
  // Rounded uneven soft snow fringe follows the edge, with several subtle hanging drifts.
  const eave=box(.13,.14,4.32,deepWood,cabin,s*2.65,2.44,0);eave.castShadow=true;
  for(let n=0;n<11;n++){const q=mesh(new T.SphereGeometry(1,10,7),roofSnow,cabin,s*(2.63+noise(n,s)*.05),2.63-noise(n,s+2)*.07,-1.97+n*.39);q.scale.set(.12+noise(n,s+3)*.07,.08+noise(n,s+4)*.06,.27)}
 }
 const ridge=cylinder(.12,.12,4.41,roofSnow,cabin,0,4.065,0,12);ridge.rotation.x=Math.PI/2;
 // Front/rear gables with vertical boards, attic casements and ornamental timbers.
 const gable=new T.Shape();gable.moveTo(-2.21,2.42);gable.lineTo(0,3.83);gable.lineTo(2.21,2.42);gable.closePath();
 const gableMat=timber.clone();gableMat.side=T.DoubleSide;
 for(let s of [-1,1]){const gz=s*1.64;mesh(new T.ShapeGeometry(gable),gableMat,cabin,0,0,gz);
  for(let i=-9;i<=9;i++){let x=i*.223,top=3.82-Math.abs(x)*.637;box(.018,Math.max(.02,top-2.44),.035,deepWood,cabin,x,(top+2.44)*.5,gz+s*.022)}
  for(let k of [-1,1]){const edge=box(2.90,.115,.14,frameWood,cabin,k*1.24,3.10,gz+s*.09);edge.rotation.z=-k*pitch}
  box(4.50,.095,.15,frameWood,cabin,0,2.45,gz+s*.09);box(.10,1.26,.11,frameWood,cabin,0,3.09,gz+s*.10);
  windowAt(0,3.03,gz+s*.15,s===1?0:Math.PI,.54,.56,false);
 }
 // Small timber entrance canopy: a second roofline, supported by posts and diagonal braces.
 for(let s of [-1,1]){box(.105,1.91,.105,frameWood,cabin,s*.74,1.21,2.51);const brace=box(.075,.48,.075,frameWood,cabin,s*.57,1.99,2.51);brace.rotation.z=-s*.69;box(1.06,.105,.105,deepWood,cabin,0,2.15,2.51)}
 for(let s of [-1,1]){let b=box(1.15,.115,1.22,slate,cabin,s*.48,2.38,2.04);b.rotation.z=-s*.46;let a=box(1.19,.13,1.30,roofSnow,cabin,s*.48,2.50,2.04);a.rotation.z=-s*.46}
 const porchRidge=cylinder(.084,.084,1.30,roofSnow,cabin,0,2.78,2.04,10);porchRidge.rotation.x=Math.PI/2;
 // Masonry chimney. Its top is deliberately left at the original 4.35 smoke origin.
 box(.54,1.22,.55,masonry,cabin,-1.15,3.59,-.35);box(.68,.105,.68,masonry,cabin,-1.15,4.21,-.35);box(.59,.045,.59,roofSnow,cabin,-1.15,4.286,-.35);
 box(.31,.022,.31,deepWood,cabin,-1.15,4.314,-.35);
 // The cottage's warm welcome: a porch lantern, a stack of firewood under the eave and snow on top.
 box(.14,.28,.13,deepWood,cabin,.61,1.88,1.96);box(.105,.18,.135,cozyPane,cabin,.61,1.88,2.02);glow(cabin,V(.61,1.89,2.10),.57,0xffca74).material.opacity=.55;
 for(let i=0;i<4;i++){for(let j=0;j<3;j++){const l=cylinder(.075,.082,.48,[timberAlt,endWood,endWood],cabin,1.93+(j-1)*.14,.20+i*.135,2.05,10);l.rotation.x=Math.PI/2}}
 box(.66,.09,.62,roofSnow,cabin,1.93,.77,2.05);
}
const cabinLight=new T.PointLight(0xffb05c,23,7,2);cabinLight.position.set(0,1.5,2.2);cabin.add(cabinLight);localLights.push(cabinLight);
// A second forest surprise: a hare peeks into a warmly lit window, never moves the house.
const hare=new T.Group();cabin.add(hare);hare.position.set(-1.32,.90,1.955);hare.visible=false;
const hareSill=new T.Plane(V(0,1,0),-(cabin.position.y+1.025));renderer.localClippingEnabled=true;
const hareFur=mat(0xe4ddca,.95,0,{emissive:0x9b8064,emissiveIntensity:.13,clippingPlanes:[hareSill]});
const hareFurLight=mat(0xfaf0df,.95,0,{emissive:0xba9e80,emissiveIntensity:.14,clippingPlanes:[hareSill]});
const harePink=mat(0x9e665c,.85,0,{clippingPlanes:[hareSill]});
const hareDark=mat(0x251d1a,.30,0,{clippingPlanes:[hareSill]});
const hareOval=new T.SphereGeometry(1,16,12);
function harePart(parent,m,x,y,z,sx,sy,sz){const a=mesh(hareOval,m,parent,x,y,z);a.scale.set(sx,sy,sz);return a}
const hareHead=new T.Group();hare.add(hareHead);
const hareBody=harePart(hare,hareFur,0,.065,-.025,.17,.22,.07);
harePart(hareHead,hareFur,0,.30,0,.19,.205,.085);
harePart(hareHead,hareFurLight,-.066,.24,.055,.098,.08,.048);harePart(hareHead,hareFurLight,.066,.24,.055,.098,.08,.048);
harePart(hareHead,hareDark,0,.279,.105,.032,.022,.017);
const hareEars=[];
for(let s of [-1,1]){
 const e=new T.Group();e.position.set(s*.109,.44,-.017);e.rotation.z=-s*.12;hareHead.add(e);hareEars.push(e);
 harePart(e,hareFur,0,.192,0,.067,.235,.047);harePart(e,harePink,0,.202,.036,.035,.177,.019);
 harePart(hareHead,hareDark,s*.084,.358,.078,.043,.046,.026);harePart(hareHead,hareFurLight,s*.084-.011,.372,.101,.012,.014,.006);
 harePart(hare,hareFurLight,s*.109,.10,.079,.065,.044,.048);
}
const hareCaption=document.createElement('div');hareCaption.id='hare-caption';hareCaption.setAttribute('role','status');hareCaption.textContent='О! А вы что тут делаете?';hareCaption.hidden=true;
Object.assign(hareCaption.style,{position:'fixed',zIndex:'5',pointerEvents:'none',maxWidth:'min(85vw,300px)',width:'max-content',padding:'8px 13px',border:'1px solid #d5b47499',borderRadius:'13px',background:'#132536ed',boxShadow:'0 4px 20px #0008',transform:'translate(-50%,-115%)',color:'#fff4d6',font:'600 15px system-ui,sans-serif',textAlign:'center'});document.body.append(hareCaption);
let hareElapsed=0,hareDelay=0,harePrev=null,hareStarted=false,hareSpoken=false,hareDone=false,hareVoice=null;
function stopHareVoice(){if(hareVoice){try{speechSynthesis.cancel()}catch{}hareVoice=null}}
function speakHare(){if(!sound||typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined')return;try{const choices=speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ru'));if(!choices.length&&speechSynthesis.getVoices().length)return;const u=new SpeechSynthesisUtterance('О! А вы что тут делаете?');u.lang='ru-RU';u.pitch=1.12;u.rate=.99;u.volume=.85;if(choices.length)u.voice=choices.find(v=>/male|pavel|павел|dmitry|дмитрий/i.test(v.name))||choices[0];hareVoice=u;u.onend=u.onerror=()=>{if(hareVoice===u)hareVoice=null};speechSynthesis.speak(u)}catch{}}
function hareScene(t){
 const dt=harePrev===null?0:Math.min(.2,Math.max(0,t-harePrev));harePrev=t;
 if(!sound)stopHareVoice();
 const active=started&&!revealActive&&$('modal').hidden&&$('welcome').hidden;
 if(!active||!owlDone||hareDone){hare.visible=false;hareCaption.hidden=true;stopHareVoice();return}
 hareDelay+=dt;
 // Wait until the warmly lit front window actually enters the player's view.
 camera.updateMatrixWorld();cabin.updateMatrixWorld();const anchor=cabin.localToWorld(V(-1.32,1.95,2.06)),screen=anchor.clone().project(camera),front=cabin.localToWorld(V(-1.32,1.95,4.0)).sub(anchor).normalize(),viewer=camera.position.clone().sub(anchor).normalize();
 const onScreen=screen.z>-1&&screen.z<1&&Math.abs(screen.x)<.88&&Math.abs(screen.y)<.80&&front.dot(viewer)>.18;
 if(!hareStarted){if(hareDelay<4.2||!onScreen)return;hareStarted=true}
 hareElapsed+=dt;const a=hareElapsed,inTime=.64,hold=3.0,outTime=.58;
 if(a>=inTime+hold+outTime){hareDone=true;hare.visible=false;hareCaption.hidden=true;stopHareVoice();return}
 let u=a<inTime?a/inTime:a>inTime+hold?(inTime+hold+outTime-a)/outTime:1;u=T.MathUtils.clamp(u,0,1);u=u*u*(3-2*u);
 hare.visible=true;hare.position.y=.23+.75*u;hareHead.rotation.z=.055*Math.sin(t*5);hareEars[0].rotation.z=.12+.05*Math.sin(t*6);hareEars[1].rotation.z=-.12-.04*Math.sin(t*6+.4);
 const saying=a>=inTime&&a<inTime+hold;
 if(saying&&!hareSpoken){hareSpoken=true;speakHare()}
 hareCaption.hidden=!(saying&&onScreen);hareCaption.style.left=Math.max(16,Math.min(84,50+screen.x*50))+'%';hareCaption.style.top=Math.max(22,Math.min(72,50-screen.y*50))+'%';
 if(!saying&&hareSpoken)stopHareVoice();
}
'''

def upgrade(source: str) -> str:
    if 'A real winter izba' in source:
        return source
    if source.count(BEGIN) != 1 or source.count(END) != 1:
        raise ValueError('Cabin markers must each occur once')
    start = source.index(BEGIN)
    finish = source.index(END, start)
    if 'A real winter izba' in source[start:finish]:
        return source
    assert 'box(4.5,.23,3.3,darkwood,cabin,0,.08,0);' in source[start:finish]
    result = source[:start] + NEW + source[finish:]
    frame_marker = ' owlScene(t);'
    assert result.count(frame_marker)==1, 'Expected one owl frame call'
    result=result.replace(frame_marker,frame_marker+'hareScene(t);')
    result=result.replace('updateCamera();owlScene(t)},quality}', 'updateCamera();owlScene(t);hareScene(t)},quality}')
    result=result.replace('ready:true,draw:', 'hareState:()=>({visible:hare.visible,elapsed:hareElapsed,done:hareDone,caption:!hareCaption.hidden}),ready:true,draw:')
    result=result.replace('if(!sound)stopOwlVoice();', 'if(!sound){stopOwlVoice();stopHareVoice();}')
    return result

if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        raise SystemExit('usage: upgrade_cabin.py GAME_JS [OUTPUT_JS]')
    src = Path(sys.argv[1])
    dst = Path(sys.argv[2]) if len(sys.argv)>2 else src
    dst.write_text(upgrade(src.read_text(encoding='utf-8')), encoding='utf-8')
    print(f'Cabin upgraded: {dst}')
