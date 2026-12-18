import {pavementLoader} from './pavement.js'
import {streetlights} from './avenue.js'
import {furniture,figure,deciduous,prop,bike,read} from './coachwork.js'
import * as T from './three.js'
import {Batch,mat,mesh,raw,plane,cube,post,roof,basic} from './world.js'
import {rand,pick,tex,textures,sign} from './art.js'
import {axis,cols,rows,lanes,controls,phase,end,walk,skipRow,skipCol,backs} from './stadt.js'
const {cos,sin,PI}=Math
function building(i){
 const t=new T.TextureLoader().load('./wallsA.webp')
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=6
 t.offset.set(i%3/3+.002,1-(Math.floor(i/3)+1)/3+.002);t.repeat.set(.329,.329)
 return t
}
export function board(label,blue=true){
 return tex(512,192,c=>{
  c.fillStyle=blue?'#134595':'#ede7d7';c.fillRect(0,0,512,192)
  c.strokeStyle=blue?'white':'#252728';c.fillStyle=c.strokeStyle;c.lineWidth=6;c.strokeRect(6,6,500,180)
  let [u,v]=label.split('|')
  c.textAlign='center';c.font='bold 59px Arial';c.fillText(u,256,v?81:117,465)
  if(v){c.font='bold 52px Arial';c.fillText(v,256,151,459)}
 })
}
export function city3(scene){
 const group=new T.Group();scene.add(group)
 const b=new Batch(group),tx=textures()
 const shops=Array.from({length:8},(_,i)=>{
  const t=new T.TextureLoader().load('./shops.webp')
  t.offset.set((i%2)*.5+.003,1-(Math.floor(i/2)+1)*.25+.003);t.repeat.set(.494,.244)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=6
  const m=mat(t,false,true);m.emissiveMap=t;m.emissive.setHex(0xffcb96);return m
 })
 const matA=mat(new T.TextureLoader().load('./bitume.jpg'),false,true)
 matA.userData.street=true;matA.map.colorSpace=T.SRGBColorSpace;matA.map.wrapS=matA.map.wrapT=T.RepeatWrapping;matA.map.anisotropy=6;pavementLoader(matA,'t')(group)
 const pavement=mat(tx.paving,false,true)
 const windows=Array.from({length:9},(_,i)=>mat(building(i),false,true))
 const crown=mat(new T.TextureLoader().load('./flora.webp'),true,true),trunk=mat(null,false,true),solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const signs=new Map,lights=[]
 const lampM=['#fe2410','#ffb013','#0ef36a','#191d22'].map(color=>new T.MeshBasicMaterial({color}))
 const bulb=new T.CircleGeometry(.114,12)
 const white=0xfff9eb,metal=0xa9b1b1
 const ground=mesh(group,new T.PlaneGeometry(5500,5500),new T.MeshLambertMaterial({color:0x70834a,polygonOffset:true,polygonOffsetFactor:4,polygonOffsetUnits:16}),false);ground.rotation.x=-PI/2;ground.position.y=-.09
 function pole(x,z,H=6){
  b.add(post,x,H/2,z,.135,H,.135,0x596068)
  b.add(cube,x,H,z,.43,.16,.68,0x394147)
  b.add(cube,x,H-.1,z,.35,.08,.56,white)
 }
 function tree(x,z,H){
  crown.map.colorSpace=T.SRGBColorSpace
  deciduous(b,x,0,z,H,crown,trunk)
 }
 function signAt(x,z,a,text,blue=true,w=3.8,h=3.5){
  if(!signs.has(text))signs.set(text,mat(/^[0-9]+$|STOP/.test(text)?sign(text):board(text,blue),true,true))
  b.add(post,x,h*.49,z,.084,h,.084,0x656e72)
  b.add(plane,x+sin(-a)*.12,h,z+cos(a)*.12,w,w<1.6?w:w*.375,1,0xffffff,signs.get(text),-a)
 }
 function facade(x,z,w,h,ang,m){
  b.add(cube,x,h*.5,z,w,h,13,0xc0afa1,basic,-ang)
  for(let f of [-1,1])b.add(plane,x-6.53*sin(ang)*f,h*.5,z+6.53*cos(ang)*f,w,h,1,white,m,-ang+(f===1?0:PI))
  for(let f of [-1,1])b.add(plane,x+cos(ang)*(w/2+.02)*f,h*.5,z+sin(ang)*(w/2+.02)*f,13,h,1,white,m,-ang+f*PI/2)
  b.add(cube,x,h,z,w+.36,.34,13.47,0xe3dbce,basic,-ang)
  b.add(roof,x,h+1.06,z,w+.6,2.4,13.7,pick([0x6a4840,0x4c4946,0x913f2b]),basic,-ang)
  b.add(cube,x+3,h+1.71,z,1.3,1.7,1.3,0x986652)
 }
 // Build road surfaces as strips, with coincident ends and actual lane widths.
 const strips=new Map()
 function strip(a,delta,b0,b1,b2,b3,Y,col,mt=solid,cross=false){
  if(!strips.has(mt))strips.set(mt,{p:[],uv:[],i:[],co:[]})
  let {p,uv,i,co}=strips.get(mt),n=p.length/3,colour=new T.Color(col)
  for(const [s,d] of [[a,b0],[a,b1],[a+delta,b2],[a+delta,b3]]){
   const {x,z}=cross?{x:s,z:d}:axis(s,d)
   p.push(x,Y,z);uv.push(x/5.5,z/5.5);co.push(colour.r,colour.g,colour.b)
  }
  i.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 function flush(){
  for(const [mt,{p,uv,i,co}] of strips){
   mt.vertexColors=true
   mesh(group,raw(p,uv,i,co),mt,false)
  }strips.clear();b.flush()
 }
 function paint(x,z,w,d,col=white){b.add(cube,x,.032,z,w,.012,d,col)}
 for(let i=0;i<4;i++){
  const z=-rows[i]
  strip(-204,688,z-walk,z+walk,z-walk,z+walk,-.045,white,pavement,true)
  for(let x=-197;x<480;x+=6)if(!cols.some(k=>Math.abs(k-x)<11)){
   for(const f of [-1,1]){
    if(x%18===-17)tree(x,z+f*6.2,6+rand()*2.2)
    if(x%36===1)pole(x,z+f*5.2)
   }
  }
  flush()
 }
 for(let x of [-200,240]){
  strip(x-walk,2*walk,-514,104,-514,104,-.041,white,pavement,true)
 }
 for(let [i,x] of cols.entries()){
  for(let d of [-1,1]){
   for(let s=-78;s<533;s+=19.3){
    if(skipCol(x,d,s))continue
    facade(x+17*d,-s,19.1,13+Math.floor(rand()*3)*3,PI/2,pick(windows))
    if(s<465)tree(x+d*7,-s,6.4+rand()*3.6)
    const style=Math.abs(Math.floor(s*.82+x+d*11))
    if(style%5!==3){
     const px=x+d*10.4
     for(const side of [-1,1]){
      const zz=-s+side*4.68
      b.add(plane,px,1.97,zz,9.23,3.86,1,0xffffff,shops[(style+side+1)%8],-d*PI/2)
      b.add(cube,px-d*.68,3.51,zz,1.47,.098,9.23,[0x872b1e,0x254338,0xd5a66c,0x314454][style%4],basic,0,0,d*.21)
     }
     b.add(cube,px,4.11,-s,.4,.21,19.1,0xeacdac)
     for(const a of [-9.36,0,9.36])b.add(cube,px,1.99,-s+a,.4,4,.34,0xb4a394)
    }
    if(style%3===0)figure(b,x+8.1*d,-s+2,style%6,-.38)
    if(style%4===0)furniture(b,0,x+6.23*d,-s-3,d*PI/2)
   }
   for(let s=-71;s<520;s+=36)if(!rows.some(y=>Math.abs(s-y)<13))streetlights().lamp(b,x+5.73*d,.1,-s)
  }
  flush()
 }
 for(let j=0;j<4;j++)for(let d of [-1,1]){
  const z=-rows[j]+17*d
  for(let x=-174;x<470;x+=20){
   if(skipRow(j,d,x))continue
   facade(x,z,19.93,12+rand()*7,0,pick(windows))
  }
  flush()
 }
 for(const junction of controls){
  const {x,z,light}=junction
  for(const dir of [-1,1])for(let vert of [true,false]){
   let a=(vert?0:PI/2)+(dir<0?PI:0)
   if(vert&&z===100&&dir===1||!vert&&x===480&&dir===-1||!vert&&x===-200&&dir===1)continue
   const fx=sin(a),fz=-cos(a),px=x-6.8*fx+5.32*cos(a),pz=z-6.8*fz+5.32*sin(a)
   if(!light&&(vert||x!==0&&x!==240))continue
   paint(x-fx*7.6+cos(a)*2.12,z-fz*7.6+sin(a)*2.12,vert?4.18:.35,vert?.35:4.18)
   if(!light){signAt(px,pz,a,'STOP',false,.8,2.37);continue}
   b.add(post,px,1.7,pz,.106,3.4,.106,0x3f4549)
   b.add(cube,px,3.1,pz,.44,1.02,.37,0x1b2020,basic,-a)
   for(let k=0;k<3;k++){
    const u=mesh(group,bulb,lampM[3],false)
    u.position.set(px-fx*.19,3.42-k*.32,pz-fz*.19);u.rotation.y=-a
    lights.push({u,k,vert,junction})
   }
  }
 }
 for(const [x,z,ang] of backs)facade(x,z,ang?19.1:19.93,10+Math.floor(rand()*3)*3,ang,pick(windows))
 strip(-34,68,walk+100,166,walk+100,166,-.047,white,pavement,true)
 for(let k=0;k<6;k++){const a=k*PI/3+PI/6;furniture(b,0,4+9.5*sin(a),134-9.5*cos(a),a+PI)}
 for(const [x,z] of [[-28,118],[36,118],[-28,154],[36,154]])tree(x,z,7+rand()*2)
 flush()
 const items=mat(new T.TextureLoader().load('./urban.webp'),true,true)
 items.map.colorSpace=T.SRGBColorSpace
 const glass=new T.MeshLambertMaterial({transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false})
 glass.cast=false
 function shelter(x,z,yaw){
  for(const [key,col,m] of [['shelterSteel',0x4b555b],['shelterRoof',0x38424a],['shelterBench',0x8c6a48],['shelterGlass',0xd5e6ec,glass]])b.add(read(key),x,.02,z,1,1,1,col,m,-yaw)
  const ax=sin(yaw),az=-cos(yaw),rx=cos(yaw),rz=sin(yaw)
  prop(b,x+ax*2.6+rx*2.7,z+az*2.6+rz*2.7,4,yaw,items)
  prop(b,x-rx*2.5,z-rz*2.5,1,yaw,items)
 }
 for(const [x,z,yaw] of [[9.2,-201.85,-PI/2],[-9.2,-163.25,PI/2],[9.2,-415,-PI/2],[249.2,-356.25,-PI/2],[120,-100.8,0],[100,-119.2,PI],[-100,-300.8,0]])shelter(x,z,yaw)
 for(const [x,z] of [[8.6,-128],[-8.6,-292],[231.4,-128],[130,-301.4],[-60,108.6],[8.6,60]])prop(b,x,z,2,0,items)
 for(const [x,z,yaw] of [[-8.9,-140,0],[-8.9,-142.2,0],[8.9,52,0],[8.9,54.2,0],[250,-150,0]]){b.add(read('stand'),x,0,z,1,1,1,0x8b9396,undefined,-yaw);bike(b,x,z,yaw+PI/2)}
 for(const {x,z,light} of controls)if(light)for(const sx of [-1,1])for(const sz of [-1,1])for(let i=0;i<3;i++){
  for(const [u,v] of [[x+sx*5.9,z+sz*(12.5+i*1.7)],[x+sx*(12.5+i*1.7),z+sz*5.9]]){b.add(read('bollard'),u,0,v,1,1,1,0x383f44);b.add(read('bollardBand'),u,0,v,1,1,1,0xf2f2ee)}
 }
 flush()
 // The station, column and five-crested tower are landmark silhouettes.
 facade(21,-437,68,12,PI/2,windows[4])
 b.add(cube,13,8,-437,4,16,23,0xa25841)
 for(let i=-1;i<=1;i++)b.add(cube,10.96,5.4,-437+i*6,1,10.5,4.7,0x2a424c)
 signAt(9.93,-437,PI/2,'Darmstadt Hbf',false,15,12)
 signAt(8,-402,0,'Hauptbahnhof',false,4.6,3.5)
 b.add(post,4,17,134,3.5,34,3.5,0xbda891);b.add(cube,4,35,134,5.7,2,5.7,0xe2d2b7);b.add(post,4,38,134,1.73,6,1.73,0x473e2b)
 b.add(cube,388,20,164,18,40,13,0xb46643)
 for(let n=0;n<5;n++){const h=12-2*Math.abs(n-2);b.add(cube,381+3.5*n,40+h/2,164,3.44,h,13,0x6f7964)}
 signAt(-6,-47,0,'Darmstadt',false,3.63,2.75)
 signAt(6.76,-19,0,'A 5   Frankfurt|↑   geradeaus',true,4.25,3.6)
 for(let s of [388,537,765,954,1462,2680,end-1080,end-766,end-587]){
  const l=lanes(s),t=axis(s,l.width+l.extra+2.7)
  const title=s===388?'A 5   Frankfurt|↑    A 672':s===537?'Autobahn|↑    Frankfurt':s===765||s===954?'A 5   Frankfurt|↖  Einfädeln':s===1462?'A 5   Frankfurt|Darmstadt Nord':s>end-800?'Darmstadt|Zentrum':s>end-1100?'Ausfahrt   ↗|Darmstadt':'A 5   Darmstadt|Zentrum'
  signAt(t.x,t.z,t.a,title,s<end-800,5.4,4.15)
 }
 for(let s of [-7,589,833,1154,end-1080,end-786,end-547]){
  const l=lanes(s),t=axis(s,l.width+l.extra+.9);signAt(t.x,t.z,t.a,String(l.limit),false,1.04,2.6)
 }
 flush()
 for(let s=-103;s<end+104;s+=3){
  let l=lanes(s),n=lanes(s+3),d=l.width+l.extra,e=n.width+n.extra
  const side=Math.min(s,end-s),u=l.u
  function section(left,right,left2,right2,y,col,mt){strip(s,3,left,right,left2,right2,y,col,mt)}
  if(side<575)section(-walk,walk,-walk,walk,-.051,white,pavement)
  if(side>=570){
   section(-u*.76,u*.76,-n.u*.76,n.u*.76,.024,0x788343)
   if(u>.3){
    const p=axis(s+1.5),angle=-p.a+Math.atan((n.shift-l.shift)/3)
    b.add(cube,p.x,.53,p.z,.12,.32,3.09,metal,basic,angle)
    b.add(post,p.x,.32,p.z,.08,.62,.08,0x535b5c)
   }
   for(let f of [-1,1]){
    let sideD=f===1?d:-l.width,p=axis(s+1.5,sideD+f*.42),q=axis(s+3,f>0?e:-n.width),r=axis(s,sideD)
    b.add(cube,p.x,.56,p.z,.109,.32,3.13,metal,basic,-Math.atan2(q.x-r.x,r.z-q.z))
    if(s%6===2)b.add(post,p.x,.36,p.z,.09,.69,.09,0x606666)
    if(s%12===2){
     const t=axis(s,sideD+f*(6+rand()*7));tree(t.x,t.z,8+rand()*9)
     const t2=axis(s,sideD+f*(27+rand()*11));tree(t2.x,t2.z,13+rand()*12)
    }
   }
  }
  if(s%120===2)flush()
 }
 flush()
 for(let s of [706,1375,3025]){
  let t=axis(s)
  b.add(cube,t.x,6.45,t.z,66,1.04,9,0x9e9c92,basic,-t.a)
  for(const f of [-1,1]){
   const p=axis(s,f*18)
   b.add(cube,p.x,3,p.z,1.25,6,6.54,0x938e82)
  }
  b.add(cube,t.x,7.36,t.z,66,.85,.25,0x505751,basic,-t.a)
 }
 flush()
 return {group,update(c){for(const m of shops)m.emissiveIntensity=c.weather===1?.55:.1;for(const {u,k,junction,vert} of lights){
  u.visible=Math.hypot(u.position.x-c.x,u.position.z-c.z)<150
  u.material=lampM[['red','amber','green'][k]===phase(junction,vert,c.time)?k:3]
 }}}
}
