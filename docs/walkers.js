import * as T from './three.js'
import {read} from './coachwork.js'
import {Batch} from './world.js'
import {streets,nearest} from './geo.js'
import {ground} from './terrain.js'
const coat=[0xac8c66,0x517692,0x364459,0x9b3632,0xb7b5af,0x292f43,0x6b7a3c,0xd9d3c4]
const pants=[0x21344d,0x657d8a,0x242634,0xbfae8a,0x4c5972,0x383440,0x2c2b30,0x5a4a3a]
const skin=[0xc68a67,0xd2976b,0x874c32,0xddac8f,0xb8784b,0xc29573,0xe0b493,0x9a6040]
const hair=[0x422a1f,0xe2bc7b,0x241d19,0x7d4827,0x42322b,0xb9b5b4,0x1c1612,0x8a5a2b]
const walkable=streets.filter(r=>!r.fast&&r.len>14&&r.limit<=50)
export function walkers(scene,count=36){
 const group=new T.Group();scene.add(group)
 const looks=[]
 for(let k=0;k<8;k++){
  const poses=[]
  for(const step of [0,1]){
   const tmp=new T.Group(),b=new Batch(tmp),m=new T.MeshLambertMaterial({side:T.DoubleSide})
   for(const [key,c] of Object.entries({coat:coat[k],jeans:pants[k],shoe:0x272329,face:skin[k],neck:skin[k],hand:skin[k],hair:hair[k],eyes:0x392827}))b.add(read(key+step),0,0,0,1,1,1,c,m)
   if(k%2)b.add(read('bag1'),0,0,0,1,1,1,0x202431,m)
   b.flush()
   poses.push([tmp.children[0].geometry,tmp.children[0].material])
  }
  looks.push(poses)
 }
 const crowd=[]
 for(let i=0;i<count;i++){
  const k=i%8,o=new T.Group()
  const stand=new T.Mesh(...looks[k][0]),left=new T.Mesh(...looks[k][1]),right=new T.Mesh(...looks[k][1])
  right.scale.x=-1
  for(const m of [stand,left,right]){m.castShadow=true;o.add(m)}
  o.scale.setScalar(.93+.12*((i*37)%10)/10)
  o.visible=false;group.add(o)
  crowd.push({o,meshes:[left,stand,right],poses:[left,stand,right,stand],r:null,s:0,dir:1,side:1,v:1.1+.5*((i*53)%10)/10,phase:i*.37})
 }
 function place(p,c,far){
  for(let tries=0;tries<30;tries++){
   if(!near.length)return false
   const r=near[Math.floor(Math.random()*near.length)]
   p.s=Math.random()*r.len
   const mx=r.x+r.dx*p.s,mz=r.z+r.dz*p.s,d=Math.hypot(mx-c.x,mz-c.z)
   if(d>120||d<(far?55:8))continue
   if(tries<20&&((mx-c.x)*Math.sin(c.a)-(mz-c.z)*Math.cos(c.a))/d<.35)continue
   p.r=r;p.dir=Math.random()<.5?1:-1;p.side=Math.random()<.5?1:-1
   const {x,z}=spot(p)
   if(nearest(x,z).inside)continue
   return true
  }
  p.r=null;return false
 }
 function spot(p){
  const r=p.r,off=p.side*(r.w+2.25)
  return {x:r.x+r.dx*p.s-r.dz*off,z:r.z+r.dz*p.s+r.dx*off}
 }
 let started=false,near=[],lx=Infinity,lz=0
 function update(c,dt,time){
  if(Math.hypot(c.x-lx,c.z-lz)>25){lx=c.x;lz=c.z;near=walkable.filter(r=>Math.hypot(r.x+r.dx*r.len/2-c.x,r.z+r.dz*r.len/2-c.z)<140)}
  const lost=crowd.filter(p=>!p.r||Math.hypot(p.o.position.x-c.x,p.o.position.z-c.z)>150).length
  if(lost>count/2)started=false
  for(const p of crowd){
   if(!p.r||Math.hypot(p.o.position.x-c.x,p.o.position.z-c.z)>150){
    if(!place(p,c,started)){p.o.visible=false;continue}
   }
   p.s+=p.dir*p.v*dt
   if(p.s<0||p.s>p.r.len){p.dir*=-1;p.s=Math.max(0,Math.min(p.r.len,p.s))}
   const {x,z}=spot(p)
   if(nearest(x,z).inside){p.dir*=-1;p.s+=p.dir*p.v*dt*2}
   const a=p.r.a+(p.dir<0?Math.PI:0),cycle=Math.floor((time*p.v*2.9+p.phase)%4)
   p.o.position.set(x,ground(x,z)+.035+(cycle%2?0:.012),z)
   p.o.rotation.y=Math.PI-a
   for(const m of p.meshes)m.visible=m===p.poses[cycle]
   p.o.visible=true
  }
  started=true
 }
 return {group,update}
}
