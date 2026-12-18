import {lightSpill} from './optics.js'
import * as T from './three.js'
import {Batch,cube,plane,raw,mesh} from './world.js'
import {bitmap} from './actual.js'
import {tex} from './art.js'
import {modelsOn,carModel,carBatches,traffic} from './models.js'
// Width, height, length and curvature of pillars and hatch for each traffic vehicle.
const forms=[
 [1.81,1.46,4.27,.14,.79,.92,0xb7bdc2],
 [1.85,1.43,4.74,.19,.72,.88,0x972332],
 [1.87,1.44,4.72,.23,.46,.77,0x2d3135],
 [1.86,1.63,4.31,.17,.76,.93,0xe2e4e6]
]
let sheet
const templates=[]
function construct(scene,id){
 const [width,h,len,base,roofEnd,rear,col]=forms[id],w=width/2,l=len/2
 const core=new T.Group(),batch=new Batch(core)
 const coat=new T.MeshPhongMaterial({vertexColors:true,specular:0xeeeeee,shininess:85,envMap:scene.background,reflectivity:.29,combine:T.MixOperation,side:T.DoubleSide})
 const glass=new T.MeshPhongMaterial({vertexColors:true,envMap:scene.background,reflectivity:.26,specular:0xf0fbff,shininess:88,combine:T.MixOperation,side:T.DoubleSide})
 const black=0x141619,chrome=0xc9cdd2
 const rubber=new T.CylinderGeometry(.325,.325,.203,26),rim=new T.CylinderGeometry(.231,.231,.217,24)
 const shadow=tex(64,128,c=>{
  c.filter='blur(4px)';c.fillStyle='#080916ca';c.fillRect(6,7,52,115)
 },false)
 const sh=mesh(core,new T.PlaneGeometry(width*1.35,len*1.19),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),false)
 sh.position.y=.047;sh.rotation.x=-Math.PI*.5
 const rows=[[-1,.84,.48,.41],[-.89,.958,.54,.48],[-.52,.98,.609,.55],[-.48,.99,.625,.55],[-base,.977,.972,.58],[.09,.962,1,.6],[roofEnd-.15,.97,.984,.608],[roofEnd,.96,.93,.612],[rear,.959,.66,.636],[.981,.92,.598,.55],[1,.87,.51,.48]]
 const dense=[]
 for(let n=0;n<rows.length-1;n++)for(let k=0;k<3;k++){
  const q=k/3,P=rows[Math.max(0,n-1)],A=rows[n],B=rows[n+1],N=rows[Math.min(rows.length-1,n+2)]
  dense.push(A.map((v,i)=>i===0?v+(B[0]-v)*q:v+.5*q*(B[i]-P[i]+q*(2*P[i]-5*v+4*B[i]-N[i]+q*(3*(v-B[i])+N[i]-P[i])))))
 }
 dense.push(rows[rows.length-1])
 const shell=dense.map(([t,f,r,b])=>{
  const z=t*l,X=w*f,u=b*h,v=r*h,m=(r-b>.18?.759:.90)*X
  const half=[[0,v],[m*.65,v-.009],[m,v-.044],[m*1.04,v-.10],[X*.966,u],[X*.997,u-.05],[X*1.012,(u+.38)/2],[X,.38],[X*.978,.27],[X*.93,.215],[X*.84,.175]]
  return [...half.slice(1).reverse().map(([x,y])=>[-x,y,z]),...half.map(([x,y])=>[x,y,z])]
 })
 const H=10,cols=2*H,screen=[rows[3][0],rows[4][0]],side=[rows[4][0],rows[7][0]],back=[rows[7][0],rows[8][0]]
 const inside=(t,[a,b])=>t>a&&t<b
 for(let material of [coat,glass]){
  const p=[],co=[],ix=[],seen=new Map
  const at=(n,i,color)=>{
   const k=n*64+i+'/'+color.getHex()
   if(!seen.has(k)){seen.set(k,p.length/3);p.push(...shell[n][i]);co.push(color.r,color.g,color.b)}
   return seen.get(k)
  }
  for(let n=0;n<shell.length-1;n++)for(let i=0;i<cols;i++){
   const k=i<H?H-1-i:i-H,t=(dense[n][0]+dense[n+1][0])/2
   const pane=(inside(t,screen)||inside(t,back))&&k<=3||inside(t,side)&&k===3&&Math.abs(t+.02)>.045
   const pillar=k===3&&inside(t,side)&&!pane
   if(pane!==(material===glass))continue
   const color=new T.Color(pane?0x10161d:pillar||k===9?black:col)
   const a=at(n,i,color),b=at(n,i+1,color),c=at(n+1,i,color),d=at(n+1,i+1,color)
   ix.push(a,c,b,c,d,b)
  }
  mesh(core,raw(p,null,ix,co),material)
 }
 if(!sheet)sheet=bitmap('carsA.webp')
 const skin=new T.MeshLambertMaterial({map:sheet,alphaTest:.47,side:T.DoubleSide})
 for(let f of [-1,1]){
  const u0=f<0?.555:.108,u1=f<0?.894:.432,y1=1-(id*.25+.002),y0=1-((id+1)*.25-.002)
  const p=[],uv=[],ix=[]
  // Project the front and rear photographs over the bumper and sloping glass.
  for(let [y,depth] of [[.1,.95],[.22,.99],[.4,1.015],[.53,1.012],[.64,f<0?.58:rear+.035],[.96,f<0?base+.06:roofEnd],[1.015,f<0?base:roofEnd-.07]]){
   for(let j=0;j<=8;j++){
    const a=j/4-1,i=p.length/3
    if(i>8&&j>0)ix.push(i-10,i-9,i-1,i-1,i-9,i)
    p.push(a*w*(y<.3?1.02:1.082)*f,h*y,f*(l*depth-.081*a**4+.014))
    uv.push(u0+(u1-u0)*j/8,y0+(y1-y0)*y/1.015)
   }
  }
  mesh(core,raw(p,uv,ix),skin)
  batch.add(cube,w*f*.895,h*.762,.085,.044,h*.334,.094,black,coat,0,0,f*.35)
  batch.add(cube,w*f*.94,h*.599,.034,.045,.016,l*1.14,chrome,coat)
  const seam=new T.Color(col).multiplyScalar(.42).getHex(),arch=new T.TorusGeometry(.37,.045,5,14,Math.PI)
  for(let z of [-l*.642,l*.643]){
   batch.add(arch,f*(w*.975),.329,z,1,1,1.6,0x18191b,coat,Math.PI*.5,0,0)
   batch.add(cube,f*(w-.27),.4,z,.05,.55,.8,0x0c0d0f,coat)
  }
  for(const z of [-l*.31,l*.08,l*.43])batch.add(cube,f*w*.993,h*.37,z,.012,h*.34,.014,seam,coat)
  for(const z of [-l*.2,l*.2])batch.add(cube,f*w*.998,h*.5,z,.02,.03,.15,chrome,coat)
  batch.add(cube,f*w*.965,.24,0,.06,.09,l*.62,0x1b1c1f,coat)
  for(const z of [-.26,.79])batch.add(cube,f*w*.976,h*.517,z,.021,.027,.169,chrome,coat)
 }
 batch.flush()
 core.wheelSpec=[w,l]
 return core
}
const wheels=[]
function wheel(f){
 if(wheels[f+1])return wheels[f+1]
 const g=new T.Group(),b=new Batch(g)
 const coat=new T.MeshPhongMaterial({vertexColors:true,specular:0x777777,shininess:40})
 b.add(new T.CylinderGeometry(.325,.325,.203,26),0,0,0,1,1,1,0x141619,coat,0,0,Math.PI*.5)
 b.add(new T.CylinderGeometry(.231,.231,.217,24),f*.008,0,0,1,1,1,0x393e44,coat,0,0,Math.PI*.5)
 b.add(new T.CylinderGeometry(.06,.06,.23,10),f*.01,0,0,1,1,1,0x9aa0a6,coat,0,0,Math.PI*.5)
 for(let j=0;j<10;j++){const a=j*Math.PI/5;b.add(cube,f*.12,sin(a)*.11,cos(a)*.11,.013,.024,.208,0xc9cdd2,coat,0,-a)}
 b.flush()
 return wheels[f+1]=g
}
export function wheelSet(id){
 const [w,l]=templates[id].wheelSpec,list=[]
 for(const f of [-1,1])for(const z of [-l*.642,l*.643])list.push({g:wheel(f),x:f*(w-.094),y:.329,z,front:z<0})
 return list
}
const {sin,cos}=Math
export function npc(scene,n){
 const id=n%4,car=new T.Group()
 if(!templates[id])templates[id]=construct(scene,id)
 const body=templates[id].clone();car.add(body);car.body=body
 car.wheels=wheelSet(id).map(({g,x,y,z,front})=>{const hub=new T.Group(),o=g.clone();hub.add(o);hub.position.set(x,y,z);car.add(hub);return {hub,o,front}})
 let last=null,pitch=0
 car.roll=(s,a,braking,dt)=>{
  if(!Number.isFinite(s))return
  if(last&&Math.abs(s-last.s)<6){
   const ds=s-last.s,turn=Math.atan2(Math.sin(a-last.a),Math.cos(a-last.a))
   for(const k of car.wheels){k.o.rotation.x-=ds/.325;if(k.front&&Math.abs(ds)>.01)k.hub.rotation.y=Math.max(-.5,Math.min(.5,-turn/ds*2.7))}
  }
  last={s,a}
  pitch+=((braking?.022:0)-pitch)*Math.min(1,dt*5)
  car.body.rotation.x=-pitch
 }
 const [w,h,l]=forms[id]
 const stop=new T.MeshBasicMaterial({color:0xff280b})
 const light=new T.Group()
 for(let f of [-1,1]){
  const lens=mesh(light,new T.BoxGeometry(w*.145,.047,.019),stop,false)
  lens.position.set(f*w*.354,[.858,.85,.82,1.016][id],l*.51+.026)
 }
 const top=mesh(light,new T.BoxGeometry(.4,.026,.018),stop,false)
 top.position.set(0,h*.957,l*forms[id][4]*.51+.073)
 car.add(light);light.visible=false;car.brakeLights=light
 const beams=new T.Group()
 const bulb=new T.MeshBasicMaterial({color:0xfff6d5})
 for(const f of [-1,1]){
  const lamp=mesh(beams,new T.BoxGeometry(w*.13,.041,.016),bulb,false)
  lamp.position.set(f*w*.352,h*.43,-l*.511-.032)
 }
 lightSpill(beams,0xfff5dd,1.12,[-1,1].map(f=>[f*w*.352,h*.43,-l*.511-.048]))
 beams.visible=false;car.add(beams)
 car.lighting=(weather,brake)=>{
  beams.visible=weather>=2
  light.visible=brake||weather===3
  top.visible=brake;stop.color.setHex(brake?0xff280b:0xc31b09)
 }
 const plate=tex(190,46,c=>{
  c.fillStyle='#fefefe';c.fillRect(0,0,190,46);c.fillStyle='#0c43a0';c.fillRect(0,0,16,46)
  c.fillStyle='#191e23';c.font='bold 34px Arial';c.fillText('DA '+['RF','AX','TL','KB'][id]+' '+(124+n*23),22,35,162)
 })
 const plateM=new T.MeshBasicMaterial({map:plate}),plates=[]
 for(let f of [-1,1]){
  const face=mesh(car,plane,plateM,false)
  face.position.set(0,h*(f===1?[.292,.47,.42,.3][id]:.277),f*(l*.51+.04))
  face.rotation.y=f<0?Math.PI:0;face.scale.set(.56,.142,1)
  plates.push(face)
 }
 if(modelsOn())carModel(scene,traffic[id]).then(({root,wheels,shape})=>{
  car.remove(car.body);for(const k of car.wheels)car.remove(k.hub);for(const f of plates)f.visible=false
  root.scale.set(w/shape.W,h/shape.H,l/shape.L)
  car.add(root);car.body=root;car.wheels=wheels
 })
 scene.add(car)
 return car
}
export function parkedFleet(scene,nearby,ground,gradient){
 const group=new T.Group(),parts=[],cap=420,near=8
 const m=new T.Matrix4,base=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,p=new T.Vector3,one=new T.Vector3(1,1,1)
 for(let id=0;id<4;id++){
  if(!templates[id])templates[id]=construct(scene,id)
  const core=templates[id]
  core.updateMatrixWorld(true)
  const list=[]
  core.traverse(o=>{if(o.isMesh)list.push([o.geometry,o.material,o.matrixWorld.clone()])})
  for(const k of wheelSet(id)){k.g.updateMatrixWorld(true);k.g.traverse(o=>{if(o.isMesh)list.push([o.geometry,o.material,new T.Matrix4().makeTranslation(k.x,k.y,k.z).multiply(o.matrixWorld)])})}
  const [w,h,l]=forms[id]
  const plate=tex(190,46,c=>{c.fillStyle='#fefefe';c.fillRect(0,0,190,46);c.fillStyle='#0c43a0';c.fillRect(0,0,16,46);c.fillStyle='#191e23';c.font='bold 34px Arial';c.fillText('DA '+['MP','HE','SL','WT'][id]+' '+(311+id*157),22,35,162)})
  const pm=new T.MeshBasicMaterial({map:plate})
  for(const f of [-1,1]){
   const k=new T.Matrix4().compose(new T.Vector3(0,h*(f===1?[.292,.47,.42,.3][id]:.277),f*(l*.51+.025)),new T.Quaternion().setFromEuler(new T.Euler(0,f<0?Math.PI:0,0)),new T.Vector3(.516,.128,1))
   list.push([plane,pm,k])
  }
  for(const [g,mt,local] of list){
   const im=new T.InstancedMesh(g,mt,cap);im.count=0;im.frustumCulled=false
   group.add(im);parts.push({id,im,local,far:true})
  }
 }
 if(modelsOn())Promise.all(forms.flatMap(([w,h,l],id)=>[false,true].map(far=>carBatches(scene,traffic[id],far,[w,h,l]).then(list=>list.map(([g,mt,local])=>({id,far,g,mt,local})))))).then(all=>{
  for(const part of parts)group.remove(part.im)
  parts.length=0
  for(const {id,far,g,mt,local} of all.flat()){
   const im=new T.InstancedMesh(g,mt,far?cap:near);im.count=0;im.frustumCulled=false
   im.castShadow=!far;im.receiveShadow=false
   group.add(im);parts.push({id,im,local,far})
  }
  lx=Infinity
 })
 let lx=Infinity,lz=Infinity
 function update(c){
  if(Math.hypot(c.x-lx,c.z-lz)<8)return
  lx=c.x;lz=c.z
  const list=nearby(c.x,c.z,190).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))
  const counts=[0,0,0,0,0,0,0,0],lod=parts.some(p=>!p.far)
  for(const o of list){
   const close=lod&&Math.hypot(o.x-c.x,o.z-c.z)<28&&counts[o.id+4]<near
   const k=o.id+(close?4:0)
   if(counts[k]>=cap)continue
   const j=counts[k]++
   p.set(o.x,ground(o.x,o.z)+.045,o.z)
   q.setFromEuler(e.set(Math.atan(gradient(o.x,o.z,o.a,1.42)),-o.a,Math.atan(gradient(o.x,o.z,o.a+Math.PI/2,.83)),'YXZ'))
   base.compose(p,q,one)
   for(const part of parts)if(part.id===o.id&&part.far!==close)part.im.setMatrixAt(j,m.multiplyMatrices(base,part.local))
  }
  for(const part of parts){part.im.count=counts[part.id+(part.far?0:4)];part.im.instanceMatrix.needsUpdate=true}
 }
 return {group,update}
}
