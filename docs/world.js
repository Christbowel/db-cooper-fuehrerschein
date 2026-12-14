import {streetlights} from './avenue.js'
import {deciduous} from './coachwork.js'
import * as T from './three.js'
import {R,L,C,TOTAL,height,local,road,lots,inBay,stops,parked,clamp,mod} from './sim.js'
import {tex,rand,pick,sign,textures} from './art.js'
const {cos,sin,PI}=Math, V=T.Vector3, white=0xffffff
const color=h=>new T.Color(h)
function mat(map,cut=false,both=false){return new T.MeshLambertMaterial({map,alphaTest:cut?.44:0,side:both?T.DoubleSide:T.FrontSide})}
function mesh(scene,g,m,shadow=true){const obj=new T.Mesh(g,m);obj.receiveShadow=true;obj.castShadow=shadow;scene.add(obj);return obj}
function raw(pos,uv,idx,col=null,norm=null){
 let g=new T.BufferGeometry()
 for(const [k,d,size] of [['position',pos,3],['uv',uv,2],['color',col,3],['normal',norm,3]])if(d)g.setAttribute(k,new T.Float32BufferAttribute(d,size))
 if(idx)g.setIndex(idx)
 if(!norm)g.computeVertexNormals()
 return g
}
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),post=new T.CylinderGeometry(.5,.53,1,9),palmStem=new T.CylinderGeometry(.34,.55,1,9,4),roof=new T.ConeGeometry(.71,1,4).rotateY(PI/4)
const basic=mat(null)
export class Batch{
 constructor(scene){this.scene=scene;this.groups=new Map;this.m=new T.Matrix4;this.n=new T.Matrix3;this.e=new T.Euler;this.v=new V;this.p=new V;this.s=new V;this.q=new T.Quaternion}
 add(g,x,y,z,w,h,b,col=white,mt=basic,ry=0,rx=0,rz=0){
  if(!this.groups.has(mt))this.groups.set(mt,{pos:[],norm:[],uv:[],col:[],idx:[]})
  let a=this.groups.get(mt),{position,normal,uv}=g.attributes,base=a.pos.length/3,clr=color(col)
  this.m.compose(this.p.set(x,y,z),this.q.setFromEuler(this.e.set(rx,ry,rz,'YXZ')),this.s.set(w,h,b));this.n.getNormalMatrix(this.m)
  for(let i=0;i<position.count;i++){
   let v=this.v.fromBufferAttribute(position,i).applyMatrix4(this.m)
   a.pos.push(v.x,v.y,v.z);v.fromBufferAttribute(normal,i).applyNormalMatrix(this.n)
   a.norm.push(v.x,v.y,v.z);a.uv.push(uv.getX(i),uv.getY(i));a.col.push(clr.r,clr.g,clr.b)
  }
  for(const i of g.index.array)a.idx.push(i+base)
 }
 flush(){
  for(const [m,a] of this.groups){
   m.vertexColors=true
   mesh(this.scene,raw(a.pos,a.uv,a.idx,a.col,a.norm),m,m.cast!==false)
  }this.groups.clear()
 }
}
function landscape(scene){
 // Terraced coastal ridge with successive atmospheric layers.
 const colors=[0x697550,0x405e56,0x536d76]
 for(let j=0;j<3;j++){
  const p=[],co=[],ix=[],N=360
  for(let k=0;k<16;k++)for(let i=0;i<=N;i++){
   const a=2*PI*i/N, t=k/15, h=.55+.19*sin(7*a+j*2)+.18*cos(15*a+2*j)+.13*sin(26*a-j)+.046*cos(a*71)+.03*rand()
   const seaSide=clamp(2+sin(a+.28)*2.65,.03,1)
   const r=310+j*144+147*t+9*sin(a*22)+rand()*8
   const y=(-11+seaSide*(112+j*48)*h*Math.sin(t*2.35)+rand()*9-4)
   p.push(50+r*sin(a),y,-200-r*cos(a))
   const m=color(colors[j]).lerp(color(0xad9b86),clamp(.65*t+.3*rand()-.27));co.push(m.r,m.g,m.b)
   let u=k*(N+1)+i
   if(k&&i)ix.push(u-N-2,u-N-1,u,u-N-2,u,u-1)
  }
  const g=raw(p,null,ix,co)
  mesh(scene,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),false)
 }
 const water=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`
 varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
 `,fragmentShader:`varying vec3 pos;uniform float time;
 float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(125.1,311.7)))*43758.54);}
 float noise(vec2 p){vec2 k=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(k),hash(k+vec2(1,0)),f.x),mix(hash(k+vec2(0,1)),hash(k+1.),f.x),f.y);}
 void main(){vec3 v=normalize(pos-cameraPosition);float d=distance(pos,cameraPosition);
 vec2 p=pos.xz;float a=noise(p*vec2(.65,4.1)+time*.35)*.6+noise(p*vec2(1.7,12.)-time*.45)*.4;
 vec3 c=mix(vec3(.026,.40,.45),vec3(.035,.22,.33),smoothstep(8.,85.,d));
 c+=vec3(.17,.28,.33)*smoothstep(.42,.82,a)+vec3(1.,.94,.72)*smoothstep(.79,.95,a)*2.;
 c=mix(c,vec3(.78,.85,.89),smoothstep(45.,500.,d));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 const sea=mesh(scene,new T.PlaneGeometry(3400,3400),water,false);sea.position.y=-1.85;sea.rotation.x=-PI/2
 return water
}
export function makeWorld(scene){
 const tx=textures(),m={}
 for(const name of ['wall','windowTex','shutter','trunk','paving','rail','crown','flowers','frond'])m[name]=mat(tx[name],['rail','crown','flowers','frond'].includes(name),true)
 m.ads=tx.ads.map(t=>mat(t));m.frond.shadowSide=T.DoubleSide
 const b=new Batch(scene),water=landscape(scene),loader=new T.TextureLoader()
 scene.background=loader.load('./azur.jpg',t=>{t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping})
 scene.backgroundRotation.y=1.38
 scene.fog=new T.FogExp2(0xc8dcec,.00445)
 const asphalt=loader.load('./bitume.jpg');asphalt.colorSpace=T.SRGBColorSpace;asphalt.anisotropy=8;asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping
 const bitume=mat(asphalt,false,true);bitume.color.set(0x868fa4);bitume.userData.street=true
 const paver=m.paving
 const solid=(hex)=>new T.MeshLambertMaterial({color:hex,side:T.DoubleSide})
 const ivory=solid(0xfff9df),concrete=solid(0xbeb9a8),line=solid(0xfffdf1),earth=solid(0x738040)
 // Sweep cross-sections around a continuous loop, including the grades.
 function strip(left,right,h1,h2,mt,from=0,to=TOTAL,repeat=4,step=2){
  let p=[],u=[],ix=[],n=Math.ceil((to-from)/step)
  for(let i=0;i<=n;i++){
   let s=from+(to-from)*i/n
   for(const [d,h] of [[left,h1],[right,h2]]){
    const v=road(s,d);p.push(v.x,height(v.z)+h,v.z);u.push(d/repeat,s/repeat)
   }
   let a=i*2;if(i)ix.push(a-2,a-1,a,a,a-1,a+1)
  }
  mesh(scene,raw(p,u,ix),mt,false)
 }
 strip(-4.3,4.3,0,0,bitume,0,TOTAL,5.5)
 strip(-9,-4.23,.155,.155,paver)
 strip(-9,-9,-10,.155,concrete)
 strip(-4.23,-4.05,.155,.155,ivory);strip(-4.05,-4.05,.155,0,concrete)
 strip(-3.78,-3.68,.012,.012,line)
 strip(6.6,13,.155,.155,paver);strip(13,53,.13,.13,earth)
 const intervals=[[0,lots[0][0]],[lots[0][1],lots[1][0]],[lots[1][1],TOTAL]]
 for(let [a,z] of intervals){
  strip(4.22,6.6,.155,.155,paver,a,z)
  strip(4.06,4.22,.155,.155,ivory,a,z);strip(4.06,4.06,0,.155,concrete,a,z)
  strip(3.69,3.8,.012,.012,line,a,z)
 }
 for(let [a,z] of lots){
  strip(4.26,6.6,0,0,bitume,a,z,5.5);strip(6.6,6.6,0,.155,concrete,a,z)
  for(let s=a;s<z;s+=6){strip(4.08,6.4,.02,.02,line,s,s+.09);strip(3.97,4.05,.015,.015,line,s,s+2)}
 }
 const at=(s,d,y,g,w,h,t,c,mt=basic,yaw=0,tilt=0,roll=0)=>{
  const o=road(s,d)
  b.add(g,o.x,height(o.z)+y,o.z,w,h,t,c,mt,-o.a+yaw,tilt,roll)
 }
 for(let s=0;s<TOTAL;s+=6){
  if(!stops.some(u=>Math.abs(s-u)<5))strip(-.068,.068,.017,.017,line,s,s+2.55,4,1)
  const o=road(s,-8.56)
  at(s,-8.56,.63,post,.092,1.05,.092,0x3e4c54)
  for(let y of [.42,.7,1.06])at(s,-8.56,y,cube,.06,.052,6.7,0x46555b,basic,0,Math.atan((height(o.z-2.8)-height(o.z+2.8))/5.6*cos(o.a)))
  if(s%42===0)b.flush()
 }
 const signs=Object.fromEntries(['30','P','STOP','50'].map(v=>[v,mat(sign(v),true,true)]))
 function postSign(s,d,id){
  at(s,d,1.32,post,.065,2.4,.065,0x919599)
  at(s,d,2.08,plane,.83,.83,1,white,signs[id],-.12)
 }
 for(let s of [72,372,855])postSign(s,4.57,'30')
 for(let s of [120,739])postSign(s,6.94,'P')
 for(let s of stops){
  postSign(s,4.59,'STOP')
  strip(.03,3.93,.023,.023,line,s,s+.46)
  for(let j=0;j<9;j++)strip(-3.67+j*.86,-3.22+j*.86,.019,.019,line,s+1.6,s+4.4)
 }
 for(let s of [95,310,805,1090]){
  for(let j=0;j<9;j++)strip(-3.67+j*.86,-3.23+j*.86,.018,.018,line,s,s+2.9)
 }
 for(let s=10;s<TOTAL;s+=26){
  let d=-5.15
  const pos=road(s+9,7.23)
  if(!inBay(s+9))streetlights().lamp(b,pos.x,height(pos.z)+.11,pos.z,-pos.a)
  at(s,d,3.5,post,.136,6.8,.136,0x3b4142);at(s,d,.55,post,.22,.9,.22,0x212a32)
  at(s,d+.87,7.15,cube,2.05,.09,.11,0x41494a,basic,0,0,.28)
  at(s,d+2.12,7.43,cube,1.04,.15,.35,0x2a363a)
  at(s,d+2.12,7.35,cube,.96,.04,.32,0xffffee)
 }
 b.flush()
 const leaves=[]
 for(let q=0;q<4;q++){
  const p=[],uv=[],ix=[]
  for(let j=0;j<=7;j++){
   let t=j/7
   for(let f of [-1,1]){p.push(t,Math.sin(t*2.48)*.35-t*t*(.14+q*.17),f*.16);uv.push(t,(f+1)*.5)}
   let k=j*2;if(j)ix.push(k-2,k-1,k,k,k-1,k+1)
  }
  leaves.push(raw(p,uv,ix))
 }
 function palm(s,d,size){
  const h=size*.76
  at(s,d,.13+h/2,palmStem,.47,h,.47,white,m.trunk)
  at(s,d,h-.13,palmStem,.72,1.2,.72,0x85612d,m.trunk)
  for(let j=0;j<25;j++){
   let r=(.32+rand()*.16)*size
   at(s,d,h+.16,leaves[j%4],r,r,r,pick([0xcedb9d,white,0xddddba]),m.frond,j*2.40+rand()*.17,(rand()-.5)*.8)
  }
 }
 const canopy=mat(loader.load('./flora.webp'),true,true)
 canopy.map.colorSpace=T.SRGBColorSpace
 const bark=mat(null,false,true)
 function tree(s,d,size){
  const pos=road(s,d)
  deciduous(b,pos.x,height(pos.z)+.135,pos.z,size,canopy,bark)
 }
 for(let s=3;s<TOTAL;s+=13.5){
  if(s<L+C*.28||s>TOTAL-60)palm(s,-6.22,7.25+rand()*3.45)
  else tree(s,-6.7,7+rand()*3)
  if(s<394||s>L+C&&s<2*L+C){
   if(s>110&&s<180||s>730&&s<792)tree(s,7.9,5.8)
   else if(rand()<.38)palm(s,6.25,8+rand()*3)
   else tree(s,6.25,5.3+rand()*2.9)
  }else tree(s,9,7+rand()*5)
  if(Math.floor(s/13.5)%4===0)b.flush()
 }
 b.flush()
 function house(s,d,w,floors){
  const base=3.65,H=base+floors*3.1,cream=0xfff0ce
  const tone=pick([0xf2bc82,0xffdb9f,0xee9672,0xf2cda5,0xf6e9cf,0xffe6bc,0xe68c66]),sh=pick([0x3e766e,0x6a8f9b,0x685141,0x548585,0x44708a])
  const part=(u,a,y,g,W,Y,Z,c,mt=basic,yaw=0,tilt=0,roll=0)=>at(s+u,d+a,y,g,W,Y,Z,c,mt,yaw,tilt,roll)
  part(0,6,H*.5-.41,cube,12,H+.82,w,tone,m.wall)
  part(0,6,H+1.23,roof,12.8,2.52,w+.85,0xb75534)
  part(0,5.92,H,cube,12.64,.32,w+.58,cream)
  part(0,4,H+1.34,cube,.9,2.2,1.08,0xffdab0)
  for(const z of [-1,1])part(z*(w/2-.2),-.09,H/2,cube,.23,H,.4,cream)
  for(const y of [base,H-.42])part(0,-.17,y,cube,.37,.22,w,cream)
  let n=Math.round(w/3.3),step=w/n
  const shopcol=pick([0xa1271c,0x215157,0x273b4d,0xaf5837])
  for(let i=0;i<n;i++){
   let z=(i+.5)*step-w/2
   part(z,-.04,1.47,plane,step-.38,2.96,1,0x797875,m.windowTex,-PI/2)
   for(let j=0;j<8;j++)part(z+(j-3.5)*step/8,-.81,2.94,cube,1.67,.08,step/8+.01,j%2?shopcol:cream,basic,0,0,.26)
   part(z,-1.62,2.61,cube,.11,.26,step,shopcol)
   for(let k=0;k<floors;k++){
    const y=base+k*3.1+1.55
    part(z,-.07,y,plane,1.15,2.21,1,white,m.windowTex,-PI/2)
    for(const dir of [-1,1])part(z+dir*.87,-.135,y,plane,.52,2.22,1,sh,m.shutter,-PI/2)
    if(k<3){
     part(z,-.48,y-1.11,cube,1.04,.18,2.39,cream)
     part(z,-.97,y-.61,plane,2.33,.95,1,white,m.rail,-PI/2)
     for(const side of [-1,1])part(z+side*1.14,-.5,y-.61,plane,.96,.93,1,white,m.rail)
     if(rand()>.36)part(z+.31,-1.04,y-.17,plane,1.25,.62,1,white,m.flowers,-PI/2)
    }
   }
  }
  part(0,-.32,3.54,plane,Math.min(w-2,7),.76,1,white,pick(m.ads),-PI/2)
 }
 for(let side=0;side<=1;side++){
  for(let i=0;i<24;i++){
   let s=8.5+17*i+side*(L+C)
   house(s,9.7+rand()*.65,16.75,2+Math.floor(rand()*3))
   if(i%3===2)b.flush()
  }
 }
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){
  const s=L+10+i*(C-20)/8+j*(L+C)
  house(s,15,12,2+Math.floor(rand()*2));if(i%3===2)b.flush()
 }
 for(let i=0;i<118;i++){
  let x=rand()*50+32,z=rand()*-420,h=11+rand()*19
  b.add(cube,x,height(z)+h/2,z,12,h,12,pick([0xe6b592,0xe5dfb2,0xc89671]))
 }
 b.flush()
 // Marina under the promenade
 const sail=raw([0,0,0,0,10,0,4,0,0],[0,0,0,1,1,0],[0,1,2])
 const sailcloth=mat(null,false,true)
 for(let i=0;i<50;i++){
  const x=-29-rand()*138,z=-490*rand(),a=rand()*3
  b.add(cube,x,-1.43,z,8,1,2.6,0xfffaeb,basic,a)
  b.add(post,x,4,z,.096,12,.096,0xa8a6a0)
  b.add(sail,x,0,z,1,1,1,0xffffee,sailcloth,a)
  b.add(sail,x,-.32,z,.86,.92,1,pick([0xf5ebd6,0xcd5942,0x508393]),sailcloth,a+PI)
 }
 b.flush()
 const marks=new T.Group();scene.add(marks)
 for(let s of [146,152]){
  for(let d of [4.23,6.17]){
   const y=height(-s)
   const cone=mesh(marks,new T.CylinderGeometry(.044,.19,.61,12),new T.MeshLambertMaterial({color:0xff5700}))
   cone.position.set(d,y+.31,-s)
   const band=mesh(marks,new T.CylinderGeometry(.092,.122,.113,12),new T.MeshLambertMaterial({color:white}))
   band.position.set(d,y+.34,-s)
  }
 }
 const zone=mesh(marks,new T.PlaneGeometry(2.3,5.95),new T.MeshBasicMaterial({color:0x42ffb6,transparent:true,opacity:.32}),false)
 zone.rotation.x=-PI/2;zone.position.set(5.2,.024,-149)
 return {water,marks}
}
export {mat, mesh, raw, plane, cube, post, roof, basic}
