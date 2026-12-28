import {gunzipSync} from 'fflate';
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {moscowDay} from './fortune.js';
;(async function(){
const $=id=>document.getElementById(id);
window.__tcStageState='modules-ready';await new Promise(r=>setTimeout(r,0));
const mobileForest=matchMedia('(pointer:coarse)').matches||innerWidth<700;
const auth=''; // This isolated preview never reads or uses a production token.
async function winterApi(endpoint){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{const response=await fetch('/tc/api/winter2027/'+endpoint,{method:'POST',headers:{Authorization:'Winter '+auth,'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:controller.signal});const d=await response.json();if(!response.ok)throw Error(d.error||'Не удалось открыть игру');return d;}finally{clearTimeout(timer)}}

const rng=(()=>{let s=82737;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)})();
const rnd=(a,b)=>a+(b-a)*rng(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=Math.PI*2;
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('loadtext').textContent='Для игры нужен браузер с поддержкой WebGL 2.';throw e}
document.body.prepend(renderer.domElement);
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,mobileForest?.8:1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.08,100);
scene.fog=new T.FogExp2(0x344961,.045);
const sky=new T.Mesh(new T.SphereGeometry(78,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#030b1a')},bottom:{value:new T.Color('#21334c')}},vertexShader:'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p; uniform vec3 top,bottom; void main(){float h=pow(max(normalize(p).y,0.),.65);gl_FragColor=vec4(mix(bottom,top,h),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
// Fixed, sparse stars in deep sky, separate from the snow and magic particles.
const skyStarsCanvas=document.createElement('canvas');skyStarsCanvas.width=32;skyStarsCanvas.height=32;const skc=skyStarsCanvas.getContext('2d'),skg=skc.createRadialGradient(16,16,0,16,16,16);skg.addColorStop(0,'#fff');skg.addColorStop(.18,'#dbe9ffbb');skg.addColorStop(.55,'#c9ddff33');skg.addColorStop(1,'#c9ddff00');skc.fillStyle=skg;skc.fillRect(0,0,32,32);const skyStarsTex=new T.CanvasTexture(skyStarsCanvas);const skyStarCoords=[];for(let i=0;i<104;i++){const az=i*2.39996323,y=.16+.79*((i*41%103)/103),r=Math.sqrt(1-y*y);skyStarCoords.push(68*r*Math.cos(az),68*y,68*r*Math.sin(az))}const skyStarGeom=new T.BufferGeometry();skyStarGeom.setAttribute('position',new T.Float32BufferAttribute(skyStarCoords,3));scene.add(new T.Points(skyStarGeom,new T.PointsMaterial({color:0xe9efff,map:skyStarsTex,size:.21,transparent:true,opacity:.83,depthWrite:false,fog:false,blending:T.AdditiveBlending})));

const hemi=new T.HemisphereLight(0x97baff,0x1d2f29,1.45);scene.add(hemi);
const moon=new T.DirectionalLight(0xc2dcff,1.7);moon.position.set(-7,12,8);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.5,far:35});moon.shadow.normalBias=.035;moon.shadow.bias=-.00015;scene.add(moon);
function texture(path,repeat=1,srgb=false){const t=new T.TextureLoader().load(path);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const mat=(color,roughness=.7,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
const snowMat=mat(0xe4efff,.95,0,{map:texture('assets/snow_diff.jpg',22,true),normalMap:texture('assets/snow_nor_gl.jpg',22),roughnessMap:texture('assets/snow_rough.jpg',22),normalScale:new T.Vector2(.34,.34)});
const snowProp=mat(0xe5eff8,.95,0,{normalMap:texture('assets/snow_nor_gl.jpg',2),normalScale:new T.Vector2(.2,.2)});
const groundGeom=new T.PlaneGeometry(125,125,155,155);groundGeom.rotateX(-Math.PI/2);const gp=groundGeom.attributes.position;const terrain=(x,z)=>{let r=Math.hypot(x,z);return .14*Math.sin(x*.45)*Math.cos(z*.32)+.085*Math.sin(x*1.1+z*.55)*Math.cos(z*.75)+Math.min(.5,Math.max(0,(r-10)*.025))*Math.sin(x*.22+z*.23)};
for(let i=0;i<gp.count;i++)gp.setY(i,terrain(gp.getX(i),gp.getZ(i)));groundGeom.computeVertexNormals();const ground=new T.Mesh(groundGeom,snowMat);ground.receiveShadow=true;scene.add(ground);
function mesh(geom,material,parent=scene,x=0,y=0,z=0){const m=new T.Mesh(geom,material);m.position.set(x,y,z);parent.add(m);return m}
function box(w,h,d,m,parent,x=0,y=0,z=0){return mesh(new T.BoxGeometry(w,h,d),m,parent,x,y,z)}
function cylinder(r1,r2,h,m,parent,x=0,y=0,z=0,n=12){return mesh(new T.CylinderGeometry(r1,r2,h,n),m,parent,x,y,z)}
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;const gc=glowCanvas.getContext('2d');const gg=gc.createRadialGradient(64,64,0,64,64,64);gg.addColorStop(0,'rgba(255,244,198,1)');gg.addColorStop(.14,'rgba(255,211,113,.69)');gg.addColorStop(.4,'rgba(244,160,50,.18)');gg.addColorStop(1,'rgba(255,172,40,0)');gc.fillStyle=gg;gc.fillRect(0,0,128,128);const glowTex=new T.CanvasTexture(glowCanvas);glowTex.colorSpace=T.SRGBColorSpace;
function glow(parent,pos,size=.35,color=0xffd690){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));s.position.copy(pos);s.scale.setScalar(size);parent.add(s);return s}
const warm=0xffb05c,wood=mat(0x614033,.91),darkwood=mat(0x302724,.9),metal=mat(0x352c28,.42,.8),glass=new T.MeshPhysicalMaterial({color:0xffe6ae,roughness:.08,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}),windowMat=mat(0xffcf88,.55,0,{emissive:0xffa52f,emissiveIntensity:2});
const flameMat=new T.MeshBasicMaterial({color:0xffec9c});const lanterns=[],localLights=[];
function lantern(x,z,size=.8){let group=new T.Group();scene.add(group);group.position.set(x,terrain(x,z),z);group.scale.setScalar(size);
 box(.4,.055,.4,metal,group,0,.03,0);box(.33,.04,.33,metal,group,0,.58,0);for(let dx of [-.16,.16])for(let dz of [-.16,.16])box(.028,.55,.028,metal,group,dx,.31,dz);
 for(let a=0;a<4;a++){const pane=box(.32,.44,.012,glass,group,Math.sin(a*Math.PI/2)*.162,.31,Math.cos(a*Math.PI/2)*.162);pane.rotation.y=a*Math.PI/2}
 const roof=cylinder(.12,.27,.15,metal,group,0,.66,0,4);roof.rotation.y=Math.PI/4;const handle=mesh(new T.TorusGeometry(.09,.014,8,24),metal,group,0,.78,0);
 cylinder(.079,.081,.19,mat(0xf6d8a2,.81),group,0,.15,0);const flame=mesh(new T.SphereGeometry(.055,16,12),flameMat,group,0,.28,0);flame.scale.set(.55,1.45,.55);const halo=glow(group,V(0,.27,0),.78);
 const l=new T.PointLight(0xffab48,12*size,3.8,2);l.position.set(0,.32,0);group.add(l);localLights.push(l);lanterns.push({flame,halo,l,phase:rng()*10})}
for(let [x,z,s] of [[-2.9,3.2,1.05],[3.1,3.1,.8],[-4.7,-2.8,.82],[4.4,-3.3,.9],[.1,-5.1,.8]])lantern(x,z,s);
wood.map=texture('assets/pine/textures/pine_sapling_small_bark_diff_1k.jpg',2,true);wood.normalMap=texture('assets/pine/textures/pine_sapling_small_bark_nor_gl_1k.jpg',2);wood.normalScale.set(.26,.26);wood.color.set(0xa38871);
const cabin=new T.Group();cabin.position.set(7.5,terrain(7.5,-11.3),-11.3);cabin.rotation.y=-.22;scene.add(cabin);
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
// FESTIVE COTTAGE LIGHTS: warm-white roofline, casements, door wreath and snowy evergreen shrubs.
{
 const decor=new T.Group();decor.name='Festive cottage decorations';cabin.add(decor);
 const bulbs=[],wire=[];
 const noise=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 function strand(coords,spacing=.117){
  for(let i=1;i<coords.length;i++){
   const a=V(...coords[i-1]),b=V(...coords[i]);wire.push(...a.toArray(),...b.toArray());const n=Math.max(1,Math.round(a.distanceTo(b)/spacing));
   for(let j=0;j<n;j++){let p=a.clone().lerp(b,j/n);bulbs.push(p)}
  }
  bulbs.push(V(...coords.at(-1)));
 }
 // Follow every static snow-covered eave. Smaller strand on the entrance's little gable.
 for(let s of [-1,1]){
  const z=s*2.205;
  strand([[-2.65,2.52,z],[0,4.07,z],[2.65,2.52,z]],.114);
  strand([[s*2.686,2.53,-2.16],[s*2.686,2.53,2.16]],.118);
 }
 strand([[-.98,2.28,2.745],[0,2.77,2.745],[.98,2.28,2.745]],.098);
 for(let s of [-1,1])strand([[s*.75,.35,2.60],[s*.75,2.11,2.60]],.126);
 // The glass stays clear: only the outer frame gets individual micro-lights.
 function rim(x,y,z,angle,w,h){const sin=Math.sin(angle),cos=Math.cos(angle),xx=w/2+.102,yy=h/2+.12;
  const p=(u,v)=>[x+cos*u+sin*.22,y+v,z-sin*u+cos*.22];
  strand([p(-xx,-yy),p(-xx,yy),p(xx,yy),p(xx,-yy),p(-xx,-yy)],.105);
 }
 rim(-1.32,1.42,1.73,0,.79,1.0);rim(1.37,1.42,1.73,0,.79,1.0);
 for(let s of [-1,1]){
  rim(s*2.31,1.43,-.65,s*Math.PI/2,.83,.98);rim(s*2.31,1.43,.68,s*Math.PI/2,.78,.98);rim(s*1.22,1.40,-1.73,Math.PI,.75,.93);
  rim(0,3.03,s*1.79,s===1?0:Math.PI,.54,.56);
 }
 // Subtle entry light chain, along the frame, never across the door/wreath itself.
 strand([[-.52,.23,1.97],[-.52,1.98,1.97],[.52,1.98,1.97],[.52,.23,1.97]],.11);
 const greens=[mat(0x1b3828,.97),mat(0x2d5034,.93),mat(0x3e5b3e,.96)];
 const berry=mat(0x9b2829,.55,0,{emissive:0x5c1211,emissiveIntensity:.07});
 const snowFest=mat(0xe4e9e9,.98);
 const wreath=new T.Group();wreath.position.set(0,1.42,2.025);decor.add(wreath);
 const base=mesh(new T.TorusGeometry(.23,.044,8,36),greens[0],wreath);
 // Dozens of small needle clusters make an irregular hand-tied wreath instead of a smooth green donut.
 const leaf=new T.SphereGeometry(1,7,5),twigs=new T.InstancedMesh(leaf,greens[1],54),berries=new T.InstancedMesh(leaf,berry,16),temp=new T.Object3D();
 wreath.add(twigs,berries);
 for(let i=0;i<54;i++){const a=i*tau/54,r=.23+(noise(i,5)-.5)*.032;temp.position.set(Math.cos(a)*r,Math.sin(a)*r,.019+(noise(i,7)-.5)*.025);temp.rotation.set(0,0,a+.3);temp.scale.set(.073,.033,.036);temp.updateMatrix();twigs.setMatrixAt(i,temp.matrix);twigs.setColorAt(i,new T.Color().setRGB(.83+.16*noise(i,9),.80+.20*noise(i,2),.76+.18*noise(i,3)))}
 for(let i=0;i<16;i++){const a=i*tau/16+.04,r=.23+(noise(i,12)-.5)*.03;temp.position.set(Math.cos(a)*r,Math.sin(a)*r,.058);temp.rotation.set(0,0,a);temp.scale.set(.018,.020,.020);temp.updateMatrix();berries.setMatrixAt(i,temp.matrix)}
 const ribbon=mat(0xb72d2c,.52,0,{emissive:0x50100f,emissiveIntensity:.11});
 for(let s of [-1,1]){const loop=mesh(leaf,ribbon,wreath,s*.078,-.233,.074);loop.scale.set(.102,.050,.037);loop.rotation.z=s*.37;const tail=box(.049,.129,.027,ribbon,wreath,s*.032,-.316,.064);tail.rotation.z=s*.19}
 const knot=mesh(leaf,ribbon,wreath,0,-.238,.09);knot.scale.set(.039,.041,.032);
 // Tiny warm wreath bulbs, with some off-axis placement for depth.
 for(let i=0;i<15;i++){let a=i*tau/15+.13;bulbs.push(V(Math.cos(a)*.247,1.42+Math.sin(a)*.247,2.11))}
 // Evergreen shrubs around the entrance: dense layered natural sprigs, light snow, winding strands.
 const sprigGeom=new T.ConeGeometry(.068,.27,5),snowGeomDecor=new T.SphereGeometry(1,10,7);
 const shrubSprigs=new T.InstancedMesh(sprigGeom,greens[1],152),shrubSnow=new T.InstancedMesh(snowGeomDecor,snowFest,22);decor.add(shrubSprigs,shrubSnow);
 let twigIndex=0,snowIndex=0;
 cabin.updateMatrixWorld();
 for(let s of [-1,1]){
  const center=V(s*2.62,0,2.66),world=cabin.localToWorld(center.clone());center.y=terrain(world.x,world.z)-cabin.position.y;
  for(let i=0;i<76;i++){
   const a=i*2.399963+noise(i,s)*.20,h=.08+(.84*noise(i,s+11)),r=.13+.33*Math.sqrt(1-h)*noise(i+9,s+4);
   temp.position.set(center.x+Math.cos(a)*r,center.y+h,center.z+Math.sin(a)*r);
   temp.quaternion.setFromUnitVectors(V(0,1,0),V(Math.cos(a)*.5,.70,Math.sin(a)*.5).normalize());
   const n=.80+noise(i,s+9)*.55;temp.scale.set(n,n*(.8+.35*noise(i+4,s+6)),n);temp.updateMatrix();shrubSprigs.setMatrixAt(twigIndex,temp.matrix);
   shrubSprigs.setColorAt(twigIndex++,new T.Color().setRGB(.74+.25*noise(i,2),.83+.24*noise(i,3),.75+.20*noise(i,4)));
  }
  for(let i=0;i<11;i++){
   const a=i*2.399963,r=.06+noise(i,s)*.20;temp.position.set(center.x+Math.cos(a)*r,center.y+.57+noise(i,s+7)*.30,center.z+Math.sin(a)*r);temp.rotation.set(.13,0,.11);temp.scale.set(.12+noise(i,s+2)*.08,.04+noise(i,s+4)*.03,.12+noise(i,s+1)*.07);temp.updateMatrix();shrubSnow.setMatrixAt(snowIndex++,temp.matrix);
  }
  const coords=[];
  for(let i=0;i<=36;i++){const f=i/36,angle=f*tau*2.28,r=.45*(1-.64*f);coords.push([center.x+Math.cos(angle)*r,center.y+.16+f*.79,center.z+Math.sin(angle)*r])}
  strand(coords,.082);
 }
 // Hundreds of miniature lights rendered in two batches, not hundreds of actual point lights.
 const wireGeom=new T.BufferGeometry();wireGeom.setAttribute('position',new T.Float32BufferAttribute(wire,3));
 const cable=new T.LineSegments(wireGeom,new T.LineBasicMaterial({color:0x41392b,transparent:true,opacity:.35}));decor.add(cable);
 const ledMat=new T.MeshBasicMaterial({color:0xfff0ce});const led=new T.InstancedMesh(new T.SphereGeometry(1,8,6),ledMat,bulbs.length);decor.add(led);
 const haloPositions=[],haloColors=[];
 for(let i=0;i<bulbs.length;i++){temp.position.copy(bulbs[i]);temp.rotation.set(0,0,0);temp.scale.setScalar(.026+noise(i,3)*.008);temp.updateMatrix();led.setMatrixAt(i,temp.matrix);const c=new T.Color(i%5===0?0xffd49a:0xfff4db);led.setColorAt(i,c);haloPositions.push(...bulbs[i].toArray());haloColors.push(c.r,c.g,c.b)}
 const haloGeom=new T.BufferGeometry();haloGeom.setAttribute('position',new T.Float32BufferAttribute(haloPositions,3));haloGeom.setAttribute('color',new T.Float32BufferAttribute(haloColors,3));
 const softGlow=new T.Points(haloGeom,new T.PointsMaterial({map:glowTex,color:0xffe6c6,vertexColors:true,size:.245,sizeAttenuation:true,transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending}));decor.add(softGlow);
 // One modest extra source pools warm light on the snowy porch/shrubs, existing house lamp remains.
 const snowWash=new T.PointLight(0xffcf8d,11.5,4.5,2);snowWash.position.set(0,1.45,3.2);decor.add(snowWash);localLights.push(snowWash);
}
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
const smokec=document.createElement('canvas');smokec.width=smokec.height=64;const smctx=smokec.getContext('2d'),sg=smctx.createRadialGradient(32,32,1,32,32,31);sg.addColorStop(0,'rgba(212,224,235,.65)');sg.addColorStop(.45,'rgba(180,198,218,.36)');sg.addColorStop(1,'rgba(150,169,196,0)');smctx.fillStyle=sg;smctx.fillRect(0,0,64,64);const smokeTex=new T.CanvasTexture(smokec);// A little forest owl: individually modelled feathers, amber eyes and a tiny beak.
const bird=new T.Group();scene.add(bird);
const owlBrown=mat(0x756052,.92),owlWing=mat(0x4c3b32,.91),owlFeather=mat(0xa18569,.95),owlFace=mat(0xddcfb0,.91),owlDark=mat(0x35291f,.8),owlGold=mat(0xd8a54e,.55),owlPupil=mat(0x100f10,.28),owlGlint=new T.MeshBasicMaterial({color:0xfff8df});
const owlOval=new T.SphereGeometry(1,20,14);
function owlPart(parent,material,x,y,z,sx,sy,sz){const m=mesh(owlOval,material,parent,x,y,z);m.scale.set(sx,sy,sz);return m}
owlPart(bird,owlBrown,0,-.08,-.015,.25,.32,.235);
owlPart(bird,owlFeather,0,-.13,.14,.19,.25,.13);
const owlHead=new T.Group();owlHead.position.set(0,.22,.025);bird.add(owlHead);owlPart(owlHead,owlBrown,0,0,0,.285,.255,.235);
for(let s of [-1,1]){
 const ear=mesh(new T.ConeGeometry(.083,.175,7),owlWing,owlHead,s*.205,.205,-.015);ear.rotation.z=-s*.23;
 owlPart(owlHead,owlFace,s*.122,-.012,.166,.151,.164,.073);
 owlPart(owlHead,owlDark,s*.125,-.006,.222,.114,.122,.043);
 owlPart(owlHead,owlGold,s*.125,-.006,.251,.100,.105,.035);
 owlPart(owlHead,owlPupil,s*.125,-.006,.279,.068,.074,.025);
 owlPart(owlHead,owlGlint,s*.125-.022,.022,.302,.017,.017,.009);
 const brow=owlPart(owlHead,owlFeather,s*.12,.127,.20,.14,.029,.045);brow.rotation.z=s*.13;
}
const beak=mesh(new T.ConeGeometry(.048,.116,10),owlGold,owlHead,0,-.088,.246);beak.rotation.x=Math.PI*.70;
for(let i=-1;i<=1;i++){const f=owlPart(bird,i===0?owlWing:owlBrown,i*.070,-.21,-.19,.065,.09,.21);f.rotation.x=-.17}
const wings=[];
for(let side of [-1,1]){
 const root=new T.Group();root.position.set(side*.20,-.065,-.035);bird.add(root);
 const upper=owlPart(root,owlBrown,side*.17,.015,-.005,.24,.078,.19);upper.rotation.y=side*.16;
 for(let j=0;j<7;j++){const f=owlPart(root,j%2?owlWing:owlBrown,side*(.20+j*.065),-.025,-.11-j*.009,.091,.045,.22-j*.012);f.rotation.y=-side*(.17+j*.025)}
 const tip=owlPart(root,owlWing,side*.64,-.025,-.13,.19,.042,.098);tip.rotation.y=-side*.34;
 wings.push(root);
}
const owlCaption=document.createElement('div');owlCaption.id='owl-caption';owlCaption.setAttribute('role','status');owlCaption.hidden=true;owlCaption.textContent='Блин, как я устала летать!';
Object.assign(owlCaption.style,{position:'fixed',zIndex:'5',pointerEvents:'none',maxWidth:'min(85vw,300px)',width:'max-content',padding:'8px 13px',border:'1px solid #d5b47499',borderRadius:'13px',background:'#132536ed',boxShadow:'0 4px 20px #0008',transform:'translate(-50%,-115%)',color:'#fff4d6',font:'600 15px system-ui,sans-serif',textAlign:'center'});
document.body.append(owlCaption);
// Three visits, spaced by about half a minute of active play. owlDone opens the hare's window between them.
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
const smoke=[];for(let i=0;i<24;i++){let p=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:.45,depthWrite:false}));cabin.add(p);smoke.push(p)}
// Use a photographic PBR conifer with individually modeled trunk, branches and needles.
// Lossless network delivery: the same approved models in independently retried small chunks.
async function getWithRetry(url,label){
 let last;
 for(let n=0;n<3;n++){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{const response=await fetch(url,{signal:controller.signal,cache:n?'reload':'default'});if(!response.ok)throw Error('HTTP '+response.status);return new Uint8Array(await response.arrayBuffer())}
  catch(e){last=e;if(n<2)await new Promise(r=>setTimeout(r,250*(n+1)))}finally{clearTimeout(timer)}
 }
 throw Error('Не загружен '+label+': '+String(last?.message||last))
}
async function loadMobileAssets(){
 window.__tcStageState='model-manifest';$('loadtext').textContent='Получаем список частей настоящих ёлок…';
 const man=JSON.parse(new TextDecoder().decode(await getWithRetry('assets/mobile4/manifest.json','список моделей')));
 const expected=["assets/pine/hero.gltf","assets/pine/lod.bin","assets/pine/hero.bin","assets/pine/lod.gltf","assets/pine/textures/pine_sapling_small_bark_arm_1k.jpg","assets/pine/textures/pine_sapling_small_twig_arm_1k.jpg","assets/pine/textures/pine_sapling_small_bark_diff_1k.jpg","assets/pine/textures/pine_sapling_small_twig_nor_gl_1k.jpg","assets/pine/textures/pine_sapling_small_twig_diff_1k.jpg","assets/pine/textures/pine_sapling_small_bark_nor_gl_1k.jpg","assets/pine/textures/pine_sapling_small_twig_diff_1k_lod.webp"];if(!Array.isArray(man.files)||man.files.length!==expected.length||!expected.every(path=>man.files.some(f=>f.path===path)))throw Error('Неверный список моделей');
 const total=man.files.reduce((n,f)=>n+f.bytes,0);let done=0;const blobs=new Map();
 window.__tcStageState='model-chunks';
 for(const f of man.files){
  const out=new Uint8Array(f.bytes);let next=0;
  async function worker(){
   while(next<f.chunks.length){
    const c=f.chunks[next++],name=f.path.split('/').at(-1);
    const raw=gunzipSync(await getWithRetry('assets/mobile4/'+c.file,name+' (часть '+c.index+' из '+f.chunks.length+')'));
    if(raw.length!==c.bytes)throw Error('Повреждён фрагмент '+name);
    out.set(raw,c.offset);done+=raw.length;
    $('loadtext').textContent='Загружено '+Math.round(done/total*100)+'% · '+name+' · '+(done/1048576).toFixed(1)+' МБ из '+(total/1048576).toFixed(1);
   }
  }
  await Promise.all(Array.from({length:Math.min(3,f.chunks.length)},worker));
  if(globalThis.crypto?.subtle){const digest=await crypto.subtle.digest('SHA-256',out);const sha=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');if(sha!==f.sha256)throw Error('Контрольная сумма '+f.path)}
  blobs.set(new URL(f.path,location.href).pathname,URL.createObjectURL(new Blob([out],{type:f.mime})));
 }
 return blobs;
}
const manager=new T.LoadingManager();let mobileBlobs;
const loader=new GLTFLoader(manager);let pine,lod;
window.__tcStageState='models';$('loadtext').textContent='Загружаем настоящие заснеженные ёлки…';
try{
 if(mobileForest){
  mobileBlobs=await loadMobileAssets();
  manager.setURLModifier(url=>mobileBlobs.get(new URL(url,location.href).pathname)||url);
  window.__tcStageState='model-decode';$('loadtext').textContent='Все файлы получены. Собираем полную 3D-ёлку…';
 }
 const [heroModel,lodModel]=await Promise.all([loader.loadAsync('assets/pine/hero.gltf'),loader.loadAsync('assets/pine/lod.gltf')]);pine=heroModel.scene;lod=lodModel.scene.children.filter(n=>n.children.length||n.isMesh)
}catch(e){$('loadtext').textContent='Не загрузилась модель ели: '+e.message;throw e}
finally{if(mobileBlobs)for(const url of mobileBlobs.values())URL.revokeObjectURL(url)}
let variants=pine.children.filter(n=>n.children.length||n.isMesh);if(!variants.length||!lod.length)throw Error('Missing pine model');
window.__tcStageState='scene';$('loadtext').textContent='Зажигаем огни на ёлке…';
const deformation={time:{value:0},impulse:{value:0},center:{value:V(0,.6,.3)}};
function snowCoat(m,hero=false){const c=m.clone();c.side=T.DoubleSide;c.roughness=.85;c.onBeforeCompile=shader=>{shader.uniforms.treeTime=deformation.time;shader.uniforms.treeImpulse=hero?deformation.impulse:{value:0};shader.uniforms.treeCenter=deformation.center;
shader.vertexShader='varying float snowUp; uniform float treeTime; uniform float treeImpulse; uniform vec3 treeCenter;\n'+shader.vertexShader;
shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nsnowUp=normalize(objectNormal).y;');
shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat tip=length(position.xz); float region=exp(-dot(position-treeCenter,position-treeCenter)*9.0); transformed.x += sin(treeTime*1.4+position.y*4.)*0.006*position.y + treeImpulse*region*tip*.23; transformed.y += treeImpulse*region*tip*.14;');
shader.fragmentShader='varying float snowUp;\n'+shader.fragmentShader;
shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat frost=smoothstep(.42,.93,snowUp); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.67,.87,.70),vec3(.79,.88,.96),frost*.35);');
};c.customProgramCacheKey=()=>hero?'hero-pine-snow':'forest-pine-snow';return c}
function model(index,isHero=false,useLod=false){const bank=isHero&&!useLod?variants:lod;let v=bank[index%bank.length].clone(true);v.position.set(0,0,0);v.updateMatrixWorld(true);let bb=new T.Box3().setFromObject(v),s=bb.getSize(V()),center=bb.getCenter(V());v.position.set(-center.x,-bb.min.y,-center.z);const pivot=new T.Group();pivot.add(v);v.traverse(n=>{if(n.isMesh){n.material=snowCoat(n.material,isHero);n.castShadow=isHero;n.receiveShadow=isHero;}});return{pivot,s}}
let {pivot:hero,s:heroSize}=model(0,true);const heroScale=4.75/heroSize.y;hero.scale.set(heroScale*1.25,heroScale,heroScale*1.25);scene.add(hero);hero.position.y=terrain(0,0);hero.updateMatrixWorld(true);
// Individual branch clusters are taken from the detailed licensed tree, with offset and rotation.
// No cones, billboard trees or flat backdrop. Overlapping the living needles makes the fir lush.
for(let k=1;k<=6;k++){const {pivot}=model(k,true,k>=2);pivot.rotation.y=k*tau/7+.22;const h=.95+.045*Math.sin(k*2.7);pivot.scale.set(heroScale*1.25*(.92+.08*Math.sin(k*1.7)),heroScale*h,heroScale*1.25*(.91+.08*Math.cos(k*2.3)));pivot.position.set(.10*Math.sin(k*2.4),hero.position.y+.04*Math.cos(k),.10*Math.cos(k*2.4));scene.add(pivot);pivot.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=false}})}

const forest=[],mobileInstances=new Map();
function addMobileForest(pivot){
 pivot.updateMatrixWorld(true);
 pivot.traverse(n=>{
  if(!n.isMesh)return;
  const m=n.material,key=[n.geometry.uuid,m.name,m.map?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.color?.getHex()].join(':');
  let group=mobileInstances.get(key);if(!group){group={geometry:n.geometry,material:m,matrices:[]};mobileInstances.set(key,group)}
  group.matrices.push(n.matrixWorld.clone());
 });
}
for(let i=0;i<34;i++){
 const a=i*tau/34+rnd(-.07,.07),r=rnd(8.0,23),x=Math.sin(a)*r,z=Math.cos(a)*r;if(x>4&&x<13&&z<-8&&z>-17)continue;
 const {pivot,s}=model(i);let height=rnd(7.5,13.2),k=height/s.y; pivot.scale.set(k*rnd(.72,1.05),k,k*rnd(.72,1.05));pivot.rotation.y=rnd(0,tau);pivot.position.set(x,terrain(x,z),z);
 if(mobileForest)addMobileForest(pivot);else{scene.add(pivot);forest.push(pivot);const v=model(i+1);v.pivot.rotation.y=pivot.rotation.y+1.84;v.pivot.scale.copy(pivot.scale).multiplyScalar(.91);v.pivot.position.copy(pivot.position);scene.add(v.pivot);forest.push(v.pivot)}
}
if(mobileForest){for(const group of mobileInstances.values()){const mesh=new T.InstancedMesh(group.geometry,group.material,group.matrices.length);for(let n=0;n<group.matrices.length;n++)mesh.setMatrixAt(n,group.matrices[n]);mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);forest.push(mesh)}}
// True extruded Cyrillic, Montserrat Bold (SIL OFL; glyph outlines, no remote font requests).
const timecodeSign=new T.Group();scene.add(timecodeSign);timecodeSign.position.set(0,terrain(0,1.39)+.02,1.39);
const signLetters=[{"letter":"Т","w":637,"ops":[["m",238,0],["l",238,605],["l",275,568],["l",15,568],["l",15,700],["l",622,700],["l",622,568],["l",362,568],["l",398,605],["l",398,0],["z"]]},{"letter":"А","w":799,"ops":[["m",8,0],["l",320,700],["l",480,700],["l",793,0],["l",623,0],["l",367,618],["l",431,618],["l",174,0],["z"],["m",164,150],["l",207,273],["l",567,273],["l",611,150],["z"]]},{"letter":"Й","w":821,"ops":[["m",87,0],["l",87,700],["l",248,700],["l",248,244],["l",582,700],["l",734,700],["l",734,0],["l",574,0],["l",574,455],["l",240,0],["z"],["m",410,745],["q",310,745,263.5,785.0],["q",217,825,216,898],["l",327,898],["q",328,862,348.5,843.5],["q",369,825,410,825],["q",450,825,471.0,843.5],["q",492,862,493,898],["l",604,898],["q",603,825,556.0,785.0],["q",509,745,410,745],["z"]]},{"letter":"М","w":963,"ops":[["m",87,0],["l",87,700],["l",221,700],["l",519,206],["l",448,206],["l",741,700],["l",875,700],["l",876,0],["l",724,0],["l",723,467],["l",752,467],["l",517,74],["l",445,74],["l",205,467],["l",239,467],["l",239,0],["z"]]},{"letter":"К","w":735,"ops":[["m",540,0],["l",322,337],["l",453,416],["l",724,0],["z"],["m",85,0],["l",85,700],["l",246,700],["l",246,0],["z"],["m",199,282],["l",199,417],["l",443,417],["l",443,282],["z"],["m",468,332],["l",319,350],["l",546,700],["l",717,700],["z"]]},{"letter":"О","w":842,"ops":[["m",422,-12],["q",339,-12,268.5,15.0],["q",198,42,146.5,91.0],["q",95,140,66.5,206.0],["q",38,272,38,350],["q",38,428,66.5,494.0],["q",95,560,147.0,609.0],["q",199,658,269.0,685.0],["q",339,712,421,712],["q",504,712,573.5,685.0],["q",643,658,694.5,609.0],["q",746,560,775.0,494.5],["q",804,429,804,350],["q",804,272,775.0,205.5],["q",746,139,694.5,90.5],["q",643,42,573.5,15.0],["q",504,-12,422,-12],["z"],["m",421,126],["q",468,126,507.5,142.0],["q",547,158,577.0,188.0],["q",607,218,623.5,259.0],["q",640,300,640,350],["q",640,400,623.5,441.0],["q",607,482,577.5,512.0],["q",548,542,508.0,558.0],["q",468,574,421,574],["q",374,574,334.5,558.0],["q",295,542,265.0,512.0],["q",235,482,218.5,441.0],["q",202,400,202,350],["q",202,301,218.5,259.5],["q",235,218,264.5,188.0],["q",294,158,334.0,142.0],["q",374,126,421,126],["z"]]},{"letter":"Д","w":831,"ops":[["m",211,110],["l",38,132],["q",74,131,97.5,157.0],["q",121,183,135.0,230.5],["q",149,278,155.5,342.0],["q",162,406,165,481],["l",173,700],["l",711,700],["l",711,72],["l",551,72],["l",551,568],["l",311,568],["l",308,466],["q",305,401,299.5,343.0],["q",294,285,283.0,237.5],["q",272,190,254.5,157.0],["q",237,124,211,110],["z"],["m",15,-145],["l",16,132],["l",809,132],["l",809,-145],["l",659,-145],["l",659,0],["l",165,0],["l",165,-145],["z"]]}], signScale=.00067, signTotal=signLetters.reduce((a,g)=>a+g.w,0)*signScale;
const signMat=new T.MeshStandardMaterial({color:0xc38e46,metalness:.28,roughness:.48,emissive:0x68411a,emissiveIntensity:.13});
const signEdge=new T.MeshStandardMaterial({color:0x6a462b,metalness:.26,roughness:.64});
const signSnow=new T.MeshStandardMaterial({color:0xe9f3ff,roughness:.90,normalMap:snowProp.normalMap,normalScale:new T.Vector2(.17,.17)}),snowMoundGeo=new T.SphereGeometry(1,14,9);
let signX=-signTotal/2;
for(const glyph of signLetters){const path=new T.ShapePath();for(const op of glyph.ops){const n=op.slice(1).map(v=>v*signScale);switch(op[0]){case 'm':path.moveTo(...n);break;case 'l':path.lineTo(...n);break;case 'q':path.quadraticCurveTo(...n);break;case 'c':path.bezierCurveTo(...n);break;case 'z':path.currentPath.closePath();break}}
 const shapes=path.toShapes(false);const ge=new T.ExtrudeGeometry(shapes,{depth:.125,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:8,steps:1});const letter=mesh(ge,[signMat,signEdge],timecodeSign,signX,.027,0);letter.castShadow=true;letter.receiveShadow=true;
 // A soft snow cap follows the actual upper outline of each glyph, not a generic white box.
 for(const shape of shapes){const outline=shape.getPoints(12);const minX=Math.min(...outline.map(p=>p.x)),maxX=Math.max(...outline.map(p=>p.x));for(let x=minX+.013;x<maxX-.009;x+=.050){let ys=[];for(let i=0;i<outline.length-1;i++){let a=outline[i],b=outline[i+1];if((a.x<=x&&x<=b.x)||(b.x<=x&&x<=a.x)){if(Math.abs(b.x-a.x)>.0001)ys.push(a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x));}}if(!ys.length)continue;const y=Math.max(...ys);if(y<.31)continue;let cap=mesh(snowMoundGeo,signSnow,timecodeSign,signX+x,y+.047,.058);cap.scale.set(.044,.026,.076);cap.castShadow=true;}}
 signX+=glyph.w*signScale;
}
// Natural bank behind the letters masks the overlapping root-model bases without changing the approved fir.
for(let i=0;i<7;i++){const a=i*6.283/7,m=mesh(snowMoundGeo,signSnow,scene,Math.sin(a)*.56,terrain(Math.sin(a)*.56,Math.cos(a)*.56)+.07,Math.cos(a)*.56);m.scale.set(.52+.08*Math.sin(i*2),.20+.035*Math.cos(i),.48+.08*Math.cos(i*3));m.receiveShadow=true;}

// Gold, ruby and rose glass ornaments are true 3D geometry with environmental reflections.
const envC=document.createElement('canvas');envC.width=1024;envC.height=512;const ec=envC.getContext('2d'),eg=ec.createLinearGradient(0,0,0,512);eg.addColorStop(0,'#1b385d');eg.addColorStop(.55,'#7896ad');eg.addColorStop(1,'#e2eef9');ec.fillStyle=eg;ec.fillRect(0,0,1024,512);for(let i=0;i<28;i++){const x=rnd(0,1024),y=rnd(155,350),r=rnd(9,65),g=ec.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff0c1');g.addColorStop(1,'#fff0c100');ec.fillStyle=g;ec.fillRect(x-r,y-r,r*2,r*2)}
const env=new T.CanvasTexture(envC);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;
const gold=new T.MeshPhysicalMaterial({color:0xeac079,metalness:.91,roughness:.18,clearcoat:1}),red=new T.MeshPhysicalMaterial({color:0xa90d33,metalness:.65,roughness:.15,clearcoat:1}),rose=new T.MeshPhysicalMaterial({color:0xbf2a70,metalness:.75,roughness:.17,clearcoat:1}),ivory=new T.MeshPhysicalMaterial({color:0xf8e2c6,metalness:.35,roughness:.17,clearcoat:1});
let ornaments=[],balls=[],bulbs=[],strands=[],treeLights=[];
const sphere=new T.SphereGeometry(1,28,20),smallSphere=new T.SphereGeometry(1,12,8);
const radiusAt=y=>Math.max(.15,1.73*(1-y/5.15)*(.92+.08*Math.sin(y*7)));
for(let i=0;i<55;i++){let y=rnd(.95,4.37),angle=i*2.399963+rnd(-.16,.16),r=radiusAt(y)*rnd(.79,1.09),pivot=new T.Group();pivot.position.set(Math.sin(angle)*r,y,Math.cos(angle)*r);scene.add(pivot);const size=rnd(.065,.13),b=mesh(sphere,[red,gold,rose,ivory][i%4],pivot,0,-.045,0);b.scale.setScalar(size);b.castShadow=true;balls.push(b);cylinder(size*.30,size*.3,.05,gold,pivot,0,size-.033,0,14);const hook=mesh(new T.TorusGeometry(.025,.006,7,14),gold,pivot,0,size+.004,0);ornaments.push({pivot,angle,y,phase:rng()*10})}
const lightsMat=new T.MeshBasicMaterial({color:0xffd47c});let lightsOn=true;
for(let line=0;line<9;line++){let points=[];for(let j=0;j<=96;j++){let a=j/96*tau,y=.72+line*.41+.14*Math.sin(a*2+line)+.046*Math.sin(a*9),r=radiusAt(y)*1.03;points.push(V(Math.sin(a)*r,y,Math.cos(a)*r));if(j%6===0&&j<96){const p=points.at(-1),b=mesh(smallSphere,lightsMat,scene,p.x,p.y,p.z);b.scale.set(.025,.036,.025);bulbs.push({b,g:glow(scene,p,.22),phase:rng()*7});}}
 const cable=new T.CatmullRomCurve3(points,true);strands.push(mesh(new T.TubeGeometry(cable,96,.005,5,true),mat(0x353c26,.95),scene));}
for(let i=0;i<5;i++){let a=i*tau/5,y=1.8+i%2*.9,r=radiusAt(y)*1.1,p=new T.PointLight(0xffb85c,3.4,3.8,2);p.position.set(Math.sin(a)*r,y,Math.cos(a)*r);scene.add(p);treeLights.push(p)}
const star=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?.13:.31,x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y)}star.closePath();const starMesh=mesh(new T.ExtrudeGeometry(star,{depth:.045,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,steps:1}),gold,scene,0,4.92,0);const starGlow=glow(scene,V(0,4.92,0),1.0);starMesh.rotation.y=.35;
const magic=new T.Group();magic.position.set(.66,2.18,1.02);scene.add(magic);const magicBall=mesh(sphere,new T.MeshPhysicalMaterial({color:0xf7cd75,metalness:.85,roughness:.12,emissive:0xe4a04a,emissiveIntensity:.3,clearcoat:1}),magic);magicBall.scale.setScalar(.23);cylinder(.075,.075,.08,gold,magic,0,.25,0);const magicGlow=glow(magic,V(),.66);const magicLight=new T.PointLight(0xffc364,7,3,2);magic.add(magicLight);
const bellG=new T.Group();bellG.position.set(-.6,1.95,1.03);scene.add(bellG);const bellCurve=[new T.Vector2(.0,.13),new T.Vector2(.052,.13),new T.Vector2(.064,.07),new T.Vector2(.082,-.04),new T.Vector2(.12,-.1),new T.Vector2(.126,-.13),new T.Vector2(0,-.13)];for(let dx of [-.12,.12]){let b=mesh(new T.LatheGeometry(bellCurve,32),gold,bellG,dx,0,0);b.rotation.z=dx>0?-.2:.2}
const flashlight=new T.SpotLight(0xffefcd,18,16,Math.PI/7,.62,1.7);flashlight.visible=false;scene.add(flashlight,flashlight.target);
const flakeCanvas=document.createElement('canvas');flakeCanvas.width=flakeCanvas.height=32;const fc=flakeCanvas.getContext('2d'),fg=fc.createRadialGradient(16,16,0,16,16,15);fg.addColorStop(0,'#fff');fg.addColorStop(.32,'#ffffffe0');fg.addColorStop(1,'#fff0');fc.fillStyle=fg;fc.fillRect(0,0,32,32);const flakeTex=new T.CanvasTexture(flakeCanvas);
const snowCount=1800,snowPositions=new Float32Array(snowCount*3),snowSpeeds=new Float32Array(snowCount);for(let i=0;i<snowCount;i++){snowPositions.set([rnd(-19,19),rnd(.1,14),rnd(-19,19)],i*3);snowSpeeds[i]=rnd(.22,.72)}const snowGeom=new T.BufferGeometry();snowGeom.setAttribute('position',new T.BufferAttribute(snowPositions,3));const snowfall=new T.Points(snowGeom,new T.PointsMaterial({color:0xf0f6ff,size:.068,map:flakeTex,transparent:true,opacity:.72,depthWrite:false}));scene.add(snowfall);
const fallN=220,fallPos=new Float32Array(fallN*3),fallVel=new Float32Array(fallN*3);let fallTimer=0,shakeTime=0,bellTime=0,heavy=0;const fallingGeom=new T.BufferGeometry();fallingGeom.setAttribute('position',new T.BufferAttribute(fallPos,3));const falling=new T.Points(fallingGeom,new T.PointsMaterial({color:0xffffff,size:.09,map:flakeTex,transparent:true,depthWrite:false}));falling.visible=false;scene.add(falling);
function shake(){if(revealActive)return;shakeTime=performance.now()/1000;let dir=camera.position.clone().setY(0).normalize(),y=2.25;deformation.center.value.set(dir.x*.26,y/heroScale,dir.z*.26);for(let i=0;i<fallN;i++){fallPos.set([dir.x*.95+rnd(-.6,.6),y+rnd(-.35,.65),dir.z*.95+rnd(-.6,.6)],i*3);fallVel.set([rnd(-.3,.3),rnd(-.2,.2),rnd(-.3,.3)],i*3)}fallTimer=2.4;falling.visible=true;crunch(.08);hint('С ветки осыпался снег.')}
function ring(){bellTime=performance.now()/1000;chime();hint('Слышишь? Колокольчики!')}
const tracks={},trackRequests={},volume={ambient:.27,walk:.42,reveal:.54};let sound=!!auth,currentTrack='ambient',ctx=null,windGain=null;
async function protectedTrack(name){const c=new AbortController(),timer=setTimeout(()=>c.abort(),25000);try{const r=await fetch('assets/'+name+'.mp3',{headers:{Authorization:'Winter '+auth},cache:'no-store',signal:c.signal});if(!r.ok)throw Error('Музыка недоступна');const a=new Audio(URL.createObjectURL(await r.blob()));a.loop=name!=='reveal';a.volume=volume[name];return a}finally{clearTimeout(timer)}}
function loadTrack(name){if(!auth)return Promise.resolve(null);if(tracks[name])return Promise.resolve(tracks[name]);if(!trackRequests[name])trackRequests[name]=protectedTrack(name).then(a=>{tracks[name]=a;return a}).catch(()=>null).finally(()=>{delete trackRequests[name]});return trackRequests[name]}
function play(which){currentTrack=which;for(let [n,a] of Object.entries(tracks))if(n!==which||!sound)a.pause();if(!sound)return;const start=a=>{if(a&&sound&&currentTrack===which&&a.paused){if(which!=='ambient')a.currentTime=0;a.play().catch(()=>{})}};if(tracks[which])start(tracks[which]);else loadTrack(which).then(start)}
function audioStart(){if(!sound)return null;try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();if(!windGain){let b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=b.getChannelData(0),last=0;for(let i=0;i<d.length;i++){last=.985*last+.015*(Math.random()*2-1);d[i]=last*5;}let src=ctx.createBufferSource(),f=ctx.createBiquadFilter();src.buffer=b;src.loop=true;f.type='lowpass';f.frequency.value=350;windGain=ctx.createGain();windGain.gain.value=.028;src.connect(f);f.connect(windGain);windGain.connect(ctx.destination);src.start()}return ctx}catch{return null}}
function crunch(level=.07){let a=audioStart();if(!a)return;let b=a.createBuffer(1,Math.floor(a.sampleRate*.23),a.sampleRate),d=b.getChannelData(0),last=0;for(let i=0;i<d.length;i++){let p=i/d.length,x=Math.random()*2-1;last=last*.62+x*.38;d[i]=(last*.65+x*.28+(Math.random()<.018?Math.sign(x)*1.6:0))*Math.pow(Math.sin(Math.PI*p),1.5)}let s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='highpass';f.frequency.value=430;g.gain.value=level;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}
function chime(){let a=audioStart();if(!a)return;for(let i=0;i<3;i++)for(let [hz,v] of [[725,.04],[1130,.026],[1792,.014],[2530,.007]]){let o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.24;o.frequency.value=hz*(1+i*.014);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.4);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+1.5)}}
$('sound').onclick=()=>{sound=!sound;if(!sound){stopOwlVoice();stopHareVoice();}if(windGain)windGain.gain.value=sound?.028:0;$('sound').textContent=sound?'♫ Музыка':'🔇 Звук';play(currentTrack)};
let player='',date=moscowDay(),revealActive=false,opened=false,started=false;
function hint(s){$('hint').textContent=s}
function updateDay(){date=moscowDay();$('day').textContent=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long'}).format(new Date(date+'T12:00:00Z'));$('player').textContent=player||'Участник';}
function choose(){ $('name').value=player;$('welcome').hidden=false}
$('player').onclick=()=>hint('Ты уже вошёл через бот ТАЙМКОД.');
$('enter').onclick=()=>{if(!player){hint('Открой игру из личного чата с ботом.');return}$('welcome').hidden=true;started=true;startAnimation();audioStart();play('ambient');updateDay();hint('Впереди огни. Нажми «Вперёд», чтобы выйти на поляну.')}
$('name').addEventListener('keydown',e=>{if(e.key==='Enter')$('enter').click()});
function popup(title,body){$('modal-title').textContent=title;$('modal-content').replaceChildren(body);$('modal').hidden=false}
$('close').onclick=()=>$('modal').hidden=true;
function textP(s){const p=document.createElement('p');p.textContent=s;return p}
function showFortune(s){const d=document.createElement('div');d.append(textP(s));const small=document.createElement('small');small.textContent='✦ Сказочное пожелание, а не обещание будущего.';d.append(small);popup('Твоё предсказание',d)}
$('collection').onclick=async()=>{if(!auth){hint('Тестовый просмотр: личная коллекция доступна только из бота.');return}try{let result=await winterApi('collection'),list=document.createElement('div'),ul=document.createElement('ul');for(let item of result.collection){let li=document.createElement('li');li.textContent=item.day.slice(8)+'.'+item.day.slice(5,7)+' · '+item.prediction;ul.append(li)}if(!ul.children.length)list.append(textP('Пока нет предсказаний. Найди золотой шар!'));else{list.append(ul);let dl=document.createElement('button');dl.textContent='Сохранить на память';dl.onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ul.innerText],{type:'text/plain;charset=utf-8'}));a.download='Мои предсказания.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};list.append(dl)}popup('Моя коллекция',list)}catch(e){hint(e.message)}};
let pos=V(0,1.66,10.72),yaw=0,pitch=.105,orbit=null,moving=false,stepAt=0,last=0,entryWalk=null,entryOpen=false;
function lookAtTree(){yaw=Math.atan2(pos.x,pos.z);pitch=Math.atan2(2.35-pos.y,Math.hypot(pos.x,pos.z))}
lookAtTree();function updateCamera(){camera.position.copy(pos);camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;camera.rotation.z=0;flashlight.position.copy(camera.position);flashlight.target.position.copy(camera.position).add(camera.getWorldDirection(V()).multiplyScalar(5))}
function goOrbit(){if(orbit||revealActive)return;entryWalk=null;entryOpen=true;let r=Math.max(3.2,Math.min(7.5,Math.hypot(pos.x,pos.z))),a=Math.atan2(pos.x,pos.z);orbit={time:performance.now()/1000,r,a};hint('Обходим ёлку по кругу…');lookAtTree();play('walk');$('orbit').disabled=true}
$('orbit').onclick=goOrbit;
const keys=new Set();window.addEventListener('keydown',e=>{if(['INPUT','SELECT'].includes(document.activeElement.tagName))return;let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k)}if(k==='f')$('torch').click();if(k==='e')$('fortune').click()});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
function hold(id,k){let e=$(id);e.addEventListener('pointerdown',x=>{x.preventDefault();e.setPointerCapture(x.pointerId);if(id==='ahead'&&!entryOpen&&started&&!revealActive){entryOpen=true;entryWalk={from:pos.clone(),start:null};hint('Тише… впереди огни праздничной поляны.');return}if(entryWalk)return;keys.add(k)});for(let n of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>keys.delete(k))}
hold('ahead','w');hold('back','s');hold('left','a');hold('right','d');
let drag=null;const ray=new T.Raycaster(),pointer=new T.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{if(orbit||revealActive)return;drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!drag||orbit)return;yaw-=.0045*(e.clientX-drag.x);pitch=T.MathUtils.clamp(pitch-.0035*(e.clientY-drag.y),-.70,.78);drag.x=e.clientX;drag.y=e.clientY});
renderer.domElement.addEventListener('pointerup',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6){pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,camera);if(ray.intersectObject(magicBall,true).length)openFortune();else if(ray.intersectObject(bellG,true).length)ring();else if(ray.intersectObject(hero,true).length)shake()}drag=null});
renderer.domElement.addEventListener('pointercancel',()=>drag=null);
function walk(dt,t){if(!started||revealActive){moving=false;return}const old=pos.clone();
 if(entryWalk){entryWalk.start??=t;let u=Math.min(1,(t-entryWalk.start)/2.8),f=u*u*(3-2*u);pos.x=T.MathUtils.lerp(entryWalk.from.x,0,f);pos.z=T.MathUtils.lerp(entryWalk.from.z,6.6,f);lookAtTree();if(u>=1){entryWalk=null;hint('Вот и волшебная ёлка!')}}else if(orbit){let f=Math.min(1,(t-orbit.time)/16),a=orbit.a+tau*f;pos.x=Math.sin(a)*orbit.r;pos.z=Math.cos(a)*orbit.r;lookAtTree();if(f>=1){orbit=null;$('orbit').disabled=false;hint('Круг завершён. Выбери, что посмотреть.')}}else{if(keys.has('arrowleft'))yaw+=dt*1.35;if(keys.has('arrowright'))yaw-=dt*1.35;let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),side=(keys.has('d')?1:0)-(keys.has('a')?1:0);if(f||side){entryOpen=true;const dir=V(-Math.sin(yaw)*f+Math.cos(yaw)*side,0,-Math.cos(yaw)*f-Math.sin(yaw)*side).normalize();pos.addScaledVector(dir,dt*1.75);let r=Math.hypot(pos.x,pos.z);if(r<2.05||r>10.9){pos.setX(pos.x*T.MathUtils.clamp(r,2.05,10.9)/r);pos.setZ(pos.z*T.MathUtils.clamp(r,2.05,10.9)/r)}}}
 let was=moving;moving=old.distanceTo(pos)>.001;if(moving&&!was)play('walk');if(!moving&&was)play('ambient');if(moving&&t-stepAt>.57){crunch(.095);stepAt=t}pos.y=1.66+terrain(pos.x,pos.z)+(moving?Math.sin(t*10.1)*.025:0);
}
$('lights').onclick=()=>{lightsOn=!lightsOn;$('lights').setAttribute('aria-pressed',String(lightsOn));hint(lightsOn?'Гирлянда зажглась.':'Гирлянда погасла.')};
$('shake').onclick=shake;$('bell').onclick=ring;$('torch').onclick=()=>{flashlight.visible=!flashlight.visible;$('torch').setAttribute('aria-pressed',String(flashlight.visible));hint(flashlight.visible?'Фонарик освещает ветки.':'Фонарик выключен.')};$('snow').onclick=()=>{heavy=12;hint('Пошёл волшебный снег!')};
let revealStart=0,revealText='',prevYaw=0,prevPitch=0;
let starBurst=0;const starParticles=[];for(let i=0;i<50;i++){let s=glow(scene,V(),.14);s.visible=false;starParticles.push(s)}
async function openFortune(){if(!auth){hint('Это проверка 3D-сцены; настоящее предсказание доступно из личного чата с ботом.');return}if(!player)return choose();if(revealActive||orbit||entryWalk)return;updateDay();try{const prior=await winterApi('collection'),already=prior.collection.find(x=>x.day===date);if(already){showFortune(already.prediction);return}const result=await winterApi('prediction');revealText=result.prediction}catch(e){hint(e.message);return}revealActive=true;revealStart=performance.now()/1000;prevYaw=yaw;prevPitch=pitch;$('fortune').disabled=true;$('player').disabled=true;play('reveal');hint('Золотой шар готовит предсказание…')}
$('fortune').onclick=openFortune;$('stars').onclick=()=>{starBurst=4.5;hint('Звёздочки рассыпались вокруг ёлки!')};$('cut').onclick=()=>hint('Ай-яй-яй, негодник! Разве можно рубить новогоднюю ёлку?');
function reveal(t){if(!revealActive)return;let f=Math.min(1,(t-revealStart)/10.15),dir=magic.position.clone().sub(pos);let want=Math.atan2(-dir.x,-dir.z),diff=Math.atan2(Math.sin(want-prevYaw),Math.cos(want-prevYaw)),ease=Math.min(1,f*3);ease=ease*ease*(3-2*ease);yaw=prevYaw+diff*ease;pitch=T.MathUtils.lerp(prevPitch,Math.atan2(dir.y,Math.hypot(dir.x,dir.z)),ease);
 const power=.6+4*f;magicBall.material.emissiveIntensity=power;magicGlow.scale.setScalar(.66+f*1.7);magicLight.intensity=8+f*45;for(let i=0;i<starParticles.length;i++){let p=starParticles[i],a=i*2.399+t*.8,r=.22+f*.9,ph=Math.sin(t*2+i);p.visible=true;p.position.copy(magic.position).add(V(Math.cos(a)*r,ph*r*.7,Math.sin(a)*r));p.material.opacity=.3+.65*Math.sin(i+f*4)**2}
 if(f>=1){revealActive=false;for(let p of starParticles)p.visible=false;$('fortune').disabled=false;$('player').disabled=false;magicBall.material.emissiveIntensity=.3;magicGlow.scale.setScalar(.66);magicLight.intensity=7;play('ambient');showFortune(revealText);hint('Твоё послание сохранено.');}
}
function quality(q){let low=q==='low',mid=q==='medium';renderer.setPixelRatio(Math.min(devicePixelRatio,low?.8:mid?1:1.55));renderer.shadowMap.enabled=!low;moon.shadow.mapSize.set(mid?1024:2048,mid?1024:2048);if(moon.shadow.map){moon.shadow.map.dispose();moon.shadow.map=null}for(let i=0;i<forest.length;i++)forest[i].visible=mobileForest?true:low?i%2===0:mid?(i%2===0||Math.floor(i/2)%3===0):true;snowGeom.setDrawRange(0,low?550:mid?1050:snowCount);for(let i=0;i<treeLights.length;i++)treeLights[i].visible=!low||i<2;for(let i=0;i<localLights.length;i++)localLights[i].visible=!low||i<4}
$('quality').onchange=()=>quality($('quality').value);$('quality').value=innerWidth<700?'low':'medium';quality($('quality').value);
const qa=false;
let animationStarted=false,lastDrawMs=0;
function startAnimation(){if(!animationStarted){animationStarted=true;requestAnimationFrame(frame)}}
function frame(ms){if(!qa)requestAnimationFrame(frame);if(mobileForest&&ms-lastDrawMs<42)return;lastDrawMs=ms;let t=ms/1000,dt=Math.min(.05,Math.max(.001,t-last));last=t;walk(dt,t);reveal(t);updateCamera();deformation.time.value=t;let age=t-shakeTime;deformation.impulse.value=shakeTime&&age<2.1?Math.sin(age*15)*Math.exp(-age*1.8):0;
 for(let o of ornaments){let wobble=deformation.impulse.value*.13*Math.cos(o.angle-yaw);o.pivot.rotation.x=Math.sin(t*1.2+o.phase)*.012+wobble;o.pivot.rotation.z=Math.sin(t*.9+o.phase)*.01+wobble}
 let bt=bellTime?t-bellTime:20;bellG.rotation.z=bt<2.5?Math.sin(bt*13)*.46*Math.exp(-bt*1.05):.008*Math.sin(t);
 for(let b of bulbs){let pulse=.55+.45*Math.sin(t*2.6+b.phase)**2;b.b.visible=lightsOn;b.g.visible=lightsOn;b.g.material.opacity=lightsOn?pulse*.62:0;b.g.scale.setScalar(.13+pulse*.09)}for(let i=0;i<treeLights.length;i++)treeLights[i].intensity=lightsOn?3.4*(.82+.18*Math.sin(t*2+i)**2):0;starGlow.visible=lightsOn;
 for(let l of lanterns){let f=.95+.15*Math.sin(t*13+l.phase)+.06*Math.sin(t*29+l.phase);l.flame.scale.set(.55,1.45*f,.55);l.flame.rotation.z=.10*Math.sin(t*8+l.phase);l.halo.material.opacity=.7*f;l.l.intensity=12*f}
 owlScene(t);hareScene(t);
 for(let i=0;i<smoke.length;i++){let u=(t*.15+i/smoke.length)%1,p=smoke[i];p.position.set(-1.15+u*1.8+Math.sin(u*6+t)*u*.2,4.35+u*3.1,-.35+u*.36);p.scale.setScalar(.30+u*1.05);p.material.opacity=.6*(1-u)}
 if(!revealActive&&starBurst>0){starBurst=Math.max(0,starBurst-dt);for(let i=0;i<starParticles.length;i++){let p=starParticles[i],a=i*2.399+t*.8,r=.4+radiusAt(1.7)*(1+.2*Math.sin(i));p.visible=starBurst>0;p.position.set(Math.sin(a)*r,.8+(i%17)*.22,Math.cos(a)*r);p.material.opacity=Math.min(1,starBurst)*(.45+.5*Math.sin(i+t*4)**2)}}
 heavy=Math.max(0,heavy-dt);let speed=heavy>0?1.9:1;for(let i=0;i<snowCount;i++){let j=i*3;snowPositions[j]+=.13*dt*Math.sin(t*.5+i);snowPositions[j+1]-=snowSpeeds[i]*dt*speed;snowPositions[j+2]+=.04*dt;if(snowPositions[j+1]<-.1){snowPositions[j+1]=14;snowPositions[j]=rnd(-19,19);snowPositions[j+2]=rnd(-19,19)}}snowGeom.attributes.position.needsUpdate=true;
 if(fallTimer>0){fallTimer-=dt;for(let i=0;i<fallN;i++){let j=i*3;fallVel[j+1]-=dt*3.5;for(let k=0;k<3;k++)fallPos[j+k]+=fallVel[j+k]*dt;if(fallPos[j+1]<0)fallPos[j+1]=-2}fallingGeom.attributes.position.needsUpdate=true;}else falling.visible=false;
 renderer.render(scene,camera);
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
window.__tcStageState='auth';$('loadtext').textContent='Открываем поляну…';if(auth){try{const init=await winterApi('collection');player=init.name;}catch(e){player='Тестовый просмотр';}}else player='Тестовый просмотр';$('name').value=player;$('name').readOnly=true;updateDay();updateCamera();$('loading').hidden=true;$('welcome').hidden=false;window.__tcStageState='ready';if(!qa&&!mobileForest)startAnimation();
// Warm music after visual startup, never as a prerequisite.
setTimeout(()=>{if(auth){if(mobileForest)loadTrack('ambient');else ['ambient','walk','reveal'].forEach(loadTrack)}},500);
window.__forest={scene,camera,renderer,hero,variants,lightsOn:()=>lightsOn,position:()=>pos.toArray(),currentPlayer:()=>player,owlState:()=>({phase:owlPhase,age:owlAge,position:bird.position.toArray(),visible:bird.visible,caption:!owlCaption.hidden}),hareState:()=>({visible:hare.visible,elapsed:hareElapsed,done:hareDone,caption:!hareCaption.hidden}),ready:true,renderStats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),draw:(t=performance.now())=>frame(t),simulate:(t)=>{walk(.016,t);reveal(t);updateCamera();owlScene(t);hareScene(t)},quality};if(qa){quality('low')}

})().catch(function(e){window.__tcStageState='bundle-error';document.getElementById('loadtext').textContent='Ошибка запуска: '+String(e.message||e).slice(0,120);});
