import * as T from './three.js'
import {bays} from './quartier-data.js'
import {tex} from './art.js'
import {Batch,cube,plane} from './world.js'
import {ground,gradient} from './terrain.js'
import {nearest} from './geo.js'

const {sin,cos,abs,min,max,floor,round,atan2,hypot}=Math
const loaded=new Map()
export function part(key){
 if(loaded.has(key))return loaded.get(key)
 const [count,bytes]=bays[key],data=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))
 const src=new Int16Array(data.buffer),g=new T.BufferGeometry(),pts=[],norm=[],uv=[]
 // The window is opaque and mounted against the wall. Skip hidden
 // back faces when expanding the Blender kit across hundreds of bays.
 const bytesIx=new Uint16Array(data.buffer,12*count)
 const mask=['pane','stone','metal','sill','balcony','rail','slots'].includes(key)
 const ids=mask?new Map():null,kept=[]
 if(mask){
  for(let i=0;i<bytesIx.length;i+=3){
   const nz=src[bytesIx[i]*6+5]
   if(key==='pane'?nz<30000:nz< -30000)continue
   for(let j=0;j<3;j++){
    const ix=bytesIx[i+j]
    if(!ids.has(ix))ids.set(ix,ids.size)
    kept.push(ids.get(ix))
   }
  }
 }
 for(const v of (ids?ids.keys():Array.from({length:count},(_,i)=>i))){
  const i=v*6
  const x=src[i]*.0001,y=src[i+1]*.0001
  pts.push(x,y,src[i+2]*.0001);norm.push(src[i+3]/32767,src[i+4]/32767,src[i+5]/32767)
  uv.push(.5+x*.66,.5+y*.488)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(new T.BufferAttribute(ids?new Uint16Array(kept):bytesIx,1))
 g.userData.shared=true;loaded.set(key,g)
 return g
}
export function streetscape(){
 const {DoubleSide:side}=T
 const stone=new T.MeshLambertMaterial({side,vertexColors:true})
 const alloy=new T.MeshPhongMaterial({side,specular:0x9ca6af,shininess:62,vertexColors:true})
 const screen=tex(128,192,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,45,192)
  ;['#6d6963','#fbf9ed','#c9cbc9','#5c5b61'].forEach((col,i)=>g.addColorStop([0,.27,.68,1][i],col))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#50423965';c.fillRect(9,9,92,9);c.fillRect(31,130,74,57);c.fillRect(91,58,33,134)
  c.fillStyle='#faf9e99c';c.fillRect(4,0,33,h);c.fillRect(95,0,26,h)
  for(let i=3;i<126;i+=5){c.fillStyle='#27211c35';c.fillRect(i,0,2,h)}
  c.fillStyle='#251f195b';c.fillRect(0,0,w,7);c.fillRect(0,0,6,h)
 },false)
 const warm=new T.MeshBasicMaterial({side,map:screen,vertexColors:true}),dark=new T.MeshPhongMaterial({side,map:screen,vertexColors:true,specular:0x708cb5,shininess:53})
 const strip=new T.MeshBasicMaterial({side,vertexColors:true})
 const pool=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side,depthWrite:false,blending:T.AdditiveBlending,map:tex(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,63)
  ;['#fff1c6d9','#ffce849a','#ff9e522f','#ff883300'].forEach((v,i)=>g.addColorStop([0,.22,.59,1][i],v))
  c.fillStyle=g;c.fillRect(0,0,128,128)
 },false)})
 for(const m of [strip,pool,warm,dark])m.cast=false
 const tones=[0xe9dbc7,0xa98a72,0xe6e1d7,0xbfb9ad,0xbc8068,0x948a7c,0xdec99d]
 function set(k){
  warm.color.setHex([0x657785,0xffcb93,0xcca27e,0xffcf90][k])
  strip.color.setHex([0x83796b,0xffd5a5,0xffe6c6,0xffe6ae][k])
  pool.visible=k!==0;pool.opacity=[0,.17,.21,.56][k]
 }
 function front(o,{A,B,lo,hi,len,p}){
  if(lo>.2||hi<7||len<6.9||len>95||o.k>=9)return
  const mx=(A[0]+B[0])*.5,mz=(A[1]+B[1])*.5,{r,d}=nearest(mx,mz)
  if(!r||r.fast||abs(d)<r.w+.8||abs(d)>r.w+16)return
  const dx=(B[0]-A[0])/len,dz=(B[1]-A[1])/len
  if(abs(dx*r.dx+dz*r.dz)<.84)return
  const sign=Math.sign(d*(dx*r.dx+dz*r.dz)),ox=dz*sign,oz=-dx*sign
  const roof=min(...p.filter(q=>q[2]>.5*hi).map(q=>q[2]))
  if(roof<6.99)return
  const seed=abs(round(o.x*8.34+o.z*19.317))
  return {x:mx,z:mz,dx,dz,ox,oz,y:o.y,roof,len,seed,angle:atan2(ox,oz),kind:o.k}
 }
 // Spatial detail is a separate layer so expensive stone profiles never
 // accumulate across the town. Batch by material, not by window.
 function build(group,faces,roads){
  const b=new Batch(group)
  for(const {x,z,dx,dz,ox,oz,y,roof,len,seed,angle,kind} of faces){
   const n=max(2,round(len/(seed%2?3.46:3.03))),rows=max(1,round((roof-4.1)/3.18))
   const stride=(roof-4.05)/rows,bay=len/n
   const color=tones[seed%tones.length],frame=seed%3===0?0x9e8d75:0x343b40
   const put=(g,u,h,v,l,s,d,k,m=stone)=>b.add(g,x+dx*u+ox*v,y+h,z+dz*u+oz*v,l,s,d,k,m,angle)
   // Upper walls have a continuous plinth and projecting cornices. The
   // original storefront, entrances, gables and historic roofs remain.
   put(cube,0,(roof+4.02)/2,.057,len-.015,roof-4.02,.105,color)
   put(cube,0,roof-.23,.16,len+.11,.18,.38,0xcac1b2)
   for(let j=0;j<rows;j++){
    const yc=4.04+stride*(j+.49)
    put(cube,0,4.05+j*stride,.13,len,.105,.27,0xd3c6b6)
    for(let i=0;i<n;i++){
     const hash=abs((seed+i*173+j*71+i*j*47)*4513%193),u=(i+.5)*bay-len*.5
     const sx=min(1.37,bay*.32)*(seed%3===1?1.13:.97),sy=min(1.13,stride*.316)
     const lit=(hash%7<3),clr=lit?[0xfffaff,0xffc48a,0xffefda,0xc6deec][hash%4]:[0x384554,0x657382,0x344653][hash%3]
     put(plane,u,yc,.142,1.88*sx,2.26*sy,1,0x554e46)
     put(part('stone'),u,yc,.15,sx,sy,1,0xd8cdbc)
     put(part('metal'),u,yc,.15,sx,sy,1,frame,alloy)
     put(part('pane'),u,yc,.15,sx,sy,1,clr,lit?warm:dark)
     if(j===0)put(part('sill'),u,yc,.15,sx,sy,1,0xe3d7c3)
     else put(cube,u,yc-sy*1.04,.245,sx*1.91,.094,.27,0xd5c8b9)
     if(j===0&&hash%4===0){
      put(part('balcony'),u,yc,.15,sx,sy,1,0x252c32,alloy)
      put(part('rail'),u,yc,.15,sx,sy,1,0x936b45,alloy)
     }
     if(j===0&&(kind===1||kind===5||seed%3===0)){
      put(part('awning'),u,3.54,.06,bay*.339,1,1,seed%2?0x1d343b:0x582e26)
      put(part('ribbon'),u,3.54,.06,bay*.339,1,1,0xffffff,strip)
     }
    }
   }
   for(let f of [-1,1])put(cube,f*(len*.5-.17),roof*.5,.135,.18,roof,.18,0xa79d89)
  }
  for(const {x,z,a,dx,dz,len,fast,w} of roads){
   if(fast||len<22||w<2.8)continue
   const xx=x+len*.49*dx-dz*1.24,zz=z+len*.49*dz+dx*1.24
   for(const [name,col] of [['collar',0x535960],['groove',0x24292d],['cover',0x454749],['slots',0x191c20]]){
    b.add(part(name),xx,ground(xx,zz)+.04,zz,1,1,1,col,alloy,-a,Math.atan(gradient(xx,zz,a,.65)),Math.atan(gradient(xx,zz,a+Math.PI/2,.65)))
   }
  }
  b.flush()
 }
 function glow(b,x,z,a){
  // The light footprint sits just above the paving, following its grade.
  b.add(plane,x,.08,z,10.4,11.3,1,0xfff9df,pool,-a,-Math.PI/2+Math.atan(gradient(x,z,a,4)),0)
 }
 return {front,build,set,glow}
}
