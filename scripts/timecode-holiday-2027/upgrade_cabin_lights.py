#!/usr/bin/env python3
"""Add reference-inspired warm-white holiday decorations without changing the existing cabin."""
from pathlib import Path
import sys

MARKER = "// A second forest surprise: a hare peeks into a warmly lit window, never moves the house."
NEW = r'''// FESTIVE COTTAGE LIGHTS: warm-white roofline, casements, door wreath and snowy evergreen shrubs.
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
'''

def upgrade(source: str) -> str:
    if 'FESTIVE COTTAGE LIGHTS:' in source:
        return source
    if source.count(MARKER) != 1:
        raise ValueError('Expected upgraded cottage/hare marker exactly once')
    return source.replace(MARKER, NEW + MARKER, 1)

if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        raise SystemExit('usage: upgrade_cabin_lights.py GAME_JS [OUTPUT_JS]')
    src=Path(sys.argv[1]);dst=Path(sys.argv[2]) if len(sys.argv)>2 else src
    dst.write_text(upgrade(src.read_text(encoding='utf-8')),encoding='utf-8')
    print(f'Festive lighting added: {dst}')
