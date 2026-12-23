from pathlib import Path
import sys,json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
font=TTFont('/usr/share/fonts/truetype/artifacts/montserrat/Montserrat_700Bold.ttf')
gs=font.getGlyphSet(); cmap=font.getBestCmap(); units=font['head'].unitsPerEm
class Pen(BasePen):
 def __init__(self):super().__init__(gs);self.ops=[]
 def _moveTo(self,p):self.ops.append(['m',*p])
 def _lineTo(self,p):self.ops.append(['l',*p])
 def _qCurveToOne(self,p,q):self.ops.append(['q',*p,*q])
 def _curveToOne(self,p,q,r):self.ops.append(['c',*p,*q,*r])
 def _closePath(self):self.ops.append(['z'])
 def _endPath(self):self.ops.append(['z'])
glyphs=[]
for ch in 'ТАЙМКОД':
 n=cmap[ord(ch)];p=Pen();gs[n].draw(p);glyphs.append({'letter':ch,'w':gs[n].width,'ops':p.ops})
SIGN=r'''// True extruded Cyrillic, Montserrat Bold (SIL OFL; glyph outlines, no remote font requests).
const timecodeSign=new T.Group();scene.add(timecodeSign);timecodeSign.position.set(0,terrain(0,1.39)+.02,1.39);
const signLetters=GLYPHS, signScale=.00067, signTotal=signLetters.reduce((a,g)=>a+g.w,0)*signScale;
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
'''.replace('GLYPHS',json.dumps(glyphs,separators=(',',':'),ensure_ascii=False))
STARS=r'''// Fixed, sparse stars in deep sky, separate from the snow and magic particles.
const skyStarsCanvas=document.createElement('canvas');skyStarsCanvas.width=32;skyStarsCanvas.height=32;const skc=skyStarsCanvas.getContext('2d'),skg=skc.createRadialGradient(16,16,0,16,16,16);skg.addColorStop(0,'#fff');skg.addColorStop(.18,'#dbe9ffbb');skg.addColorStop(.55,'#c9ddff33');skg.addColorStop(1,'#c9ddff00');skc.fillStyle=skg;skc.fillRect(0,0,32,32);const skyStarsTex=new T.CanvasTexture(skyStarsCanvas);const skyStarCoords=[];for(let i=0;i<104;i++){const az=i*2.39996323,y=.16+.79*((i*41%103)/103),r=Math.sqrt(1-y*y);skyStarCoords.push(68*r*Math.cos(az),68*y,68*r*Math.sin(az))}const skyStarGeom=new T.BufferGeometry();skyStarGeom.setAttribute('position',new T.Float32BufferAttribute(skyStarCoords,3));scene.add(new T.Points(skyStarGeom,new T.PointsMaterial({color:0xe9efff,map:skyStarsTex,size:.21,transparent:true,opacity:.83,depthWrite:false,fog:false,blending:T.AdditiveBlending})));
'''
def upgrade(s):
 if 'const timecodeSign=' in s:return s
 assert "new T.Color('#10233f')" in s and "new T.Color('#8494a5')" in s
 s=s.replace("new T.Color('#10233f')","new T.Color('#030b1a')").replace("new T.Color('#8494a5')","new T.Color('#21334c')").replace('T.FogExp2(0x4b617c,.045)','T.FogExp2(0x344961,.045)')
 marker='scene.add(sky);';assert s.count(marker)==1;s=s.replace(marker,marker+'\n'+STARS)
 marker='// Gold, ruby and rose glass ornaments';assert s.count(marker)==1;s=s.replace(marker,SIGN+'\n'+marker)
 # start where the user liked the foreground tree; a tap leads down the existing path.
 marker='let pos=V(0,1.66,6.6),yaw=0,pitch=.105,orbit=null,moving=false,stepAt=0,last=0;';assert s.count(marker)==1;s=s.replace(marker,'let pos=V(0,1.66,10.72),yaw=0,pitch=.105,orbit=null,moving=false,stepAt=0,last=0,entryWalk=null,entryOpen=false;')
 marker="function goOrbit(){if(orbit||revealActive)return;";assert s.count(marker)==1;s=s.replace(marker,marker+"entryWalk=null;entryOpen=true;")
 marker="function hold(id,k){let e=$(id);e.addEventListener('pointerdown',x=>{x.preventDefault();e.setPointerCapture(x.pointerId);keys.add(k)})";assert s.count(marker)==1;s=s.replace(marker,"function hold(id,k){let e=$(id);e.addEventListener('pointerdown',x=>{x.preventDefault();e.setPointerCapture(x.pointerId);if(id==='ahead'&&!entryOpen&&started&&!revealActive){entryOpen=true;entryWalk={from:pos.clone(),start:null};hint('Тише… впереди огни праздничной поляны.');return}if(entryWalk)return;keys.add(k)})")
 marker=' if(orbit){let f=Math.min(1,(t-orbit.time)/16)';assert s.count(marker)==1;s=s.replace(marker," if(entryWalk){entryWalk.start??=t;let u=Math.min(1,(t-entryWalk.start)/2.8),f=u*u*(3-2*u);pos.x=T.MathUtils.lerp(entryWalk.from.x,0,f);pos.z=T.MathUtils.lerp(entryWalk.from.z,6.6,f);lookAtTree();if(u>=1){entryWalk=null;hint('Вот и волшебная ёлка!')}}else if(orbit){let f=Math.min(1,(t-orbit.time)/16)")
 s=s.replace('if(f||side){const dir=', 'if(f||side){entryOpen=true;const dir=')
 s=s.replace("hint('Добро пожаловать! Осмотрись и найди золотой шар.')","hint('Впереди огни. Нажми «Вперёд», чтобы выйти на поляну.')")
 # stop intro on prediction, rather than continue camera movement after it opens.
 s=s.replace('if(revealActive||orbit)return;updateDay();','if(revealActive||orbit||entryWalk)return;updateDay();')
 return s
if __name__=='__main__':
 p=Path(sys.argv[1]);out=Path(sys.argv[2]) if len(sys.argv)>2 else p;out.write_text(upgrade(p.read_text()))
