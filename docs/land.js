import * as T from './three.js'
import {soil,aerial,orthos} from './terrain.js'
import {mesh,raw} from './world.js'
// The orthophotos use ETRS89 / UTM 32N. Invert the local projection iteratively.
export function landscape(group,bitmap){
 for(let f=0;f<3;f++){
  const m=new T.MeshLambertMaterial({map:bitmap(orthos[f]),side:T.DoubleSide,color:0xdfdfdb})
  m.userData.terrain=true
  const N=154,M=200,p=[],uv=[],ix=[]
  for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
   const e=(f+j/N)*2000,n=i/M*2600
   let x=1342-n,z=e-4150
   for(let it=0;it<2;it++){const [u,v]=aerial(x,z);z+=e-u;x+=v-n}
   const k=p.length/3
   p.push(x,soil(x,z)-.47,z)
   uv.push(j/N,1-i/M)
   if(i&&j)ix.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
  }
  mesh(group,raw(p,uv,ix),m,false)
 }
}
export function paintCrosswalk(t,band){
 const [x,z,a,w,zebra]=t,dx=Math.sin(a),dz=-Math.cos(a)
 const p=(s,d)=>[x+dx*s-dz*d,z+dz*s+dx*d]
 function mark(l,r,u,v){band([p(l,u),p(l,v),p(r,u),p(r,v)])}
 if(zebra){for(let d=-w+.3;d<w-.48;d+=.98)mark(-1.72,1.72,d,d+.48)}
 else for(let j of [-1,1])for(let d=-w+.18;d<w-.2;d+=.92)mark(j*1.52-.095,j*1.52+.095,d,Math.min(w-.12,d+.51))
}

