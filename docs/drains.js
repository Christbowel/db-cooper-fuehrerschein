import * as T from './three.js'
import {streets,nearest} from './geo.js'
import {ground} from './terrain.js'
import {fixtures} from './models.js'
const spots={manhole:[],gully:[]}
for(const r of streets){
 if(r.len<14)continue
 if(!r.fast)for(let s=9;s<r.len-6;s+=23)for(const side of [-1,1]){
  const d=side*(r.w-.24),x=r.x+r.dx*s-r.dz*d,z=r.z+r.dz*s+r.dx*d
  if(nearest(x,z).r===r)spots.gully.push([x,z,r.a])
 }
 for(let s=14+(Math.abs(r.x*13+r.z*7)|0)%17;s<r.len-10;s+=47){
  const lane=r.one||r.w<3?0:((s|0)%2?1:-1)*r.w*.45
  const x=r.x+r.dx*s-r.dz*lane,z=r.z+r.dz*s+r.dx*lane
  if(nearest(x,z).r===r)spots.manhole.push([x,z,r.a+s])
 }
}
export const drainSpots=spots
export function drains(){
 const group=new T.Group(),parts=[],cap=260
 const m=new T.Matrix4,base=new T.Matrix4,q=new T.Quaternion,p=new T.Vector3,one=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0)
 let lx=Infinity,lz=0
 fixtures().then(map=>{
  for(const key of ['manhole','gully'])for(const [g,mt,local] of map[key]||[]){
   mt.polygonOffset=true;mt.polygonOffsetFactor=-2;mt.polygonOffsetUnits=-2
   const im=new T.InstancedMesh(g,mt,cap);im.count=0;im.frustumCulled=false;im.receiveShadow=true
   group.add(im);parts.push({key,im,local})
  }
  lx=Infinity
 })
 function update(c){
  if(!parts.length||Math.hypot(c.x-lx,c.z-lz)<15)return
  lx=c.x;lz=c.z
  for(const key of ['manhole','gully']){
   let n=0
   for(const [x,z,a] of spots[key]){
    if(n>=cap)break
    if(Math.abs(x-c.x)>150||Math.abs(z-c.z)>150)continue
    p.set(x,ground(x,z)+.012,z);q.setFromAxisAngle(up,-a+(key==='gully'?Math.PI/2:0));base.compose(p,q,one)
    for(const part of parts)if(part.key===key)part.im.setMatrixAt(n,m.multiplyMatrices(base,part.local))
    n++
   }
   for(const part of parts)if(part.key===key){part.im.count=n;part.im.instanceMatrix.needsUpdate=true}
  }
 }
 return {group,update}
}
