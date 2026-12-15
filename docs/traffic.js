import {lightSpill} from './optics.js'
import * as T from './three.js'
import {Batch,cube,plane,raw,mesh} from './world.js'
import {bitmap} from './actual.js'
import {tex} from './art.js'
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
 const glass=new T.MeshPhongMaterial({vertexColors:true,envMap:scene.background,reflectivity:.43,specular:0xf0fbff,shininess:88,combine:T.MixOperation,side:T.DoubleSide})
 const black=0x141619,chrome=0xc9cdd2
 const rubber=new T.CylinderGeometry(.325,.325,.203,26),rim=new T.CylinderGeometry(.231,.231,.217,24)
 const shadow=tex(64,128,c=>{
  c.filter='blur(4px)';c.fillStyle='#080916ca';c.fillRect(6,7,52,115)
 },false)
 const sh=mesh(core,new T.PlaneGeometry(width*1.35,len*1.19),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),false)
 sh.position.y=.047;sh.rotation.x=-Math.PI*.5
 const rows=[[-1,.84,.48,.41],[-.89,.958,.54,.48],[-.52,.98,.609,.55],[-.48,.99,.625,.55],[-base,.977,.972,.58],[.09,.962,1,.6],[roofEnd-.15,.97,.984,.608],[roofEnd,.96,.93,.612],[rear,.959,.66,.636],[.981,.92,.598,.55],[1,.87,.51,.48]]
 const verts=rows.map(([t,f,r,b])=>{
  const z=t*l,X=w*f,u=b*h,v=r*h,m=(r-b>.18?.759:.90)*X
  let half=[[0,v,z],[m*.65,v-.009,z],[m,v-.044,z],[m*1.04,v-.10,z],[X*.966,u,z],[X,u-.064,z],[X,.38,z],[X*.96,.215,z],[X*.84,.175,z]]
  return [...half.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...half]
 })
 for(let material of [coat,glass]){
  const p=[],co=[],ix=[]
  for(let n=0;n<rows.length-1;n++)for(let i=0;i<16;i++){
   const j=Math.min(i,15-i)
   if(((n===3||n===7)&&j>=3||n>=4&&n<=6&&j===4)!==(material===glass))continue
   const color=new T.Color(material===glass?0x142331:j===0?black:col)
   const start=p.length/3
   for(let v of [verts[n][i],verts[n][i+1],verts[n+1][i],verts[n+1][i+1]]){
    p.push(...v);co.push(color.r,color.g,color.b)
   }
   ix.push(start,start+2,start+1,start+2,start+3,start+1)
  }
  mesh(core,raw(p,null,ix,co),material)
 }
 if(!sheet)sheet=bitmap('carsA.webp')
 const skin=new T.MeshLambertMaterial({map:sheet,alphaTest:.47,side:T.DoubleSide})
 for(let f of [-1,1]){
  const u0=f<0?.555:.108,u1=f<0?.894:.432,y1=1-(id*.25+.002),y0=1-((id+1)*.25-.002)
  const p=[],uv=[],ix=[]
  // Project the front and rear photographs over the bumper and sloping glass.
  for(let [y,depth] of [[0,.81],[.22,.99],[.4,1.015],[.53,1.012],[.64,f<0?.58:rear+.035],[.96,f<0?base+.06:roofEnd],[1.015,f<0?base:roofEnd-.07]]){
   for(let j=0;j<=8;j++){
    const a=j/4-1,i=p.length/3
    if(i>8&&j>0)ix.push(i-10,i-9,i-1,i-1,i-9,i)
    p.push(a*w*1.082*f,h*y,f*(l*depth-.081*a**4+.014))
    uv.push(u0+(u1-u0)*j/8,y0+(y1-y0)*y/1.015)
   }
  }
  mesh(core,raw(p,uv,ix),skin)
  batch.add(cube,w*f*.895,h*.762,.085,.044,h*.334,.094,black,coat,0,0,f*.35)
  batch.add(cube,w*f*.94,h*.599,.034,.045,.016,l*1.14,chrome,coat)
  for(let z of [-l*.642,l*.643]){
   batch.add(rubber,f*(w-.094),.329,z,1,1,1,black,coat,0,0,Math.PI*.5)
   batch.add(rim,f*(w-.086),.329,z,1,1,1,0x393e44,coat,0,0,Math.PI*.5)
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5
    batch.add(cube,f*(w+.026),.329+sin(a)*.11,z+cos(a)*.11,.013,.024,.208,chrome,coat,0,-a)
   }
  }
  for(const z of [-.26,.79])batch.add(cube,f*w*.976,h*.517,z,.021,.027,.169,chrome,coat)
 }
 batch.flush()
 return core
}
const {sin,cos}=Math
export function npc(scene,n){
 const id=n%4,car=new T.Group()
 if(!templates[id])templates[id]=construct(scene,id)
 car.add(templates[id].clone())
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
 const plateM=new T.MeshBasicMaterial({map:plate})
 for(let f of [-1,1]){
  const face=mesh(car,plane,plateM,false)
  face.position.set(0,h*(f===1?[.292,.47,.42,.3][id]:.277),f*(l*.51+.025))
  face.rotation.y=f<0?Math.PI:0;face.scale.set(.516,.128,1)
 }
 scene.add(car)
 return car
}
