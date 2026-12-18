import {streets,nearest} from './geo.js'
import {streetTrees,avenues,props,locals} from './district.js'
import {posts,plates} from './signs.js'
const {sin,hypot,floor,abs}=Math
const grid=new Map
const cellOf=(x,z)=>floor(x/24)*10000+floor(z/24)
function put(map,x,z,v){const k=cellOf(x,z);if(!map.has(k))map.set(k,[]);map.get(k).push(v)}
function around(map,x,z,f){const k=cellOf(x,z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const v of map.get(k+i*10000+j)||[])if(f(v))return true;return false}
const blocked=new Map
for(const [x,z] of [...streetTrees,...avenues,...props,...locals,...posts,...plates].map(p=>Array.isArray(p)?p:[p.x,p.z]))put(blocked,x,z,[x,z])
for(const r of streets){
 if(r.fast||r.len<9||r.z<=-1500)continue
 const {x,z,dx,dz,w,len}=r
 for(let s=Math.min(11,len*.51);s<len-2;s+=25){
  const side=sin(x*21+s)>.44?-1:1
  put(blocked,x+s*dx-dz*side*(w+1.24),z+s*dz+dx*side*(w+1.24),[x+s*dx-dz*side*(w+1.24),z+s*dz+dx*side*(w+1.24)])
 }
}
const lanes=new Map
for(const r of streets){const n=Math.ceil(r.len/12);for(let i=0;i<=n;i++)put(lanes,r.x+r.dx*r.len*i/n,r.z+r.dz*r.len*i/n,r)}
function clear(x,z,margin,skip=null){
 return !around(lanes,x,z,q=>{
  if(skip&&q.name===skip)return false
  const u=x-q.x,v=z-q.z,t=Math.max(0,Math.min(q.len,u*q.dx+v*q.dz))
  return hypot(u-q.dx*t,v-q.dz*t)<q.w+margin
 })
}
export const slots=[]
for(const r of streets){
 if(r.fast||r.limit>30||r.w>4.3||r.len<14||r.name==='Olbrichweg')continue
 const {x,z,dx,dz,w,len,a}=r
 const lane=r.n>1?w*(r.n-1)/r.n:r.one?0:w*.3
 if(w-lane<1.65)continue
 for(const side of [1,-1]){
  for(let s=4.5;s<len-4.5;s+=6.1){
   const seed=abs(floor(x*13+z*7+s*3+side*5))
   if(seed%10<3)continue
   const off=side*(w+.7),cx=x+s*dx-dz*off,cz=z+s*dz+dx*off
   let free=true
   for(const t of [-7.3,-2.3,0,2.3,7.3]){
    const px=cx+t*dx-dz*side*-.5,pz=cz+t*dz+dx*side*-.5
    if(nearest(px,pz).inside&&nearest(px,pz).r!==r&&nearest(px,pz).r.name!==r.name){free=false;break}
   }
   if(!free||!clear(cx,cz,.25))continue
   if([-2.3,0,2.3].some(t=>!clear(cx+t*dx,cz+t*dz,5,r.name)))continue
   if([-2.2,2.2].some(t=>!clear(cx+t*dx+dz*side*.92,cz+t*dz-dx*side*.92,-.25)))continue
   if(around(blocked,cx,cz,([u,v])=>abs((u-cx)*dx+(v-cz)*dz)<3.1&&abs((u-cx)*-dz+(v-cz)*dx)<1.6))continue
   if(around(grid,cx,cz,o=>hypot(o.x-cx,o.z-cz)<5.9))continue
   const o={x:cx,z:cz,a:side>0||r.one?a:a+Math.PI,id:seed%4}
   slots.push(o);put(grid,cx,cz,o)
  }
 }
}
export function parked(x,z,a,length=4.3){
 const fx=sin(a),fz=-Math.cos(a)
 for(const t of [-length*.32,length*.32]){
  const px=x+fx*t,pz=z+fz*t
  if(around(grid,px,pz,o=>{
   const ux=sin(o.a),uz=-Math.cos(o.a),u=(px-o.x)*ux+(pz-o.z)*uz,v=(px-o.x)*-uz+(pz-o.z)*ux
   return abs(u)<2.25+.85&&abs(v)<.92+.85
  }))return true
 }
 return false
}
export function nearby(x,z,reach){
 const out=[],n=Math.ceil(reach/24),k=cellOf(x,z)
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const o of grid.get(k+i*10000+j)||[])if(hypot(o.x-x,o.z-z)<reach)out.push(o)
 return out
}
