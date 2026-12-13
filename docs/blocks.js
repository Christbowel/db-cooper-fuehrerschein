import {lod} from './lod-data.js'
import {ground} from './terrain.js'
const {min,max,sqrt,hypot,floor,abs,round}=Math
function decode(){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(lod)
 const src=atob(lod),buf=new Uint8Array(src.length)
 for(let i=0;i<buf.length;i++)buf[i]=src.charCodeAt(i)
 return buf
}
const memory=new DataView(decode().buffer)
const i=k=>memory.getInt16(k,true),u=k=>memory.getUint16(k,true)
export const buildings=[],cells=new Map()
let at=0
while(at<memory.byteLength){
 const x=i(at)/10,z=i(at+2)/5,k=memory.getUint8(at+6)
 const base=i(at+4)/20-40,level=ground(x,z)
 const n=u(at+10),r=u(at+12),key=floor(x/100)*1000+floor(z/100)
 const record={x,z,k,base,level,y:level+max(-1.6,min(.55,base-level)),n,r,offset:at+14,pitch:memory.getUint8(at+7),h:u(at+8)/20}
 at+=14
 for(let j=0;j<n+r;j++)at+=2+6*u(at)
 buildings.push(record)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key).push(record)
}
export function geometry(o){
 if(o.ready)return o
 let j=o.offset
 const walls=[],roofs=[]
 for(let a=0;a<o.n+o.r;a++){
  const count=u(j);j+=2
  const p=[]
  for(let b=0;b<count;b++,j+=6)p.push([o.x+i(j)*.1,o.z+i(j+2)*.1,i(j+4)*.05])
  if(a>=o.n){if(count>=3)roofs.push(p);continue}
  let l=p[0],r=p[0],len=0,lo=Infinity,hi=-Infinity
  for(let t of p){
   lo=min(lo,t[2]);hi=max(hi,t[2])
   for(let v of p){
    const d=(v[0]-t[0])**2+(v[1]-t[1])**2
    if(d>len){len=d;l=t;r=v}
   }
  }
  if(len<.056||hi-lo<.15)continue
  const A=l.slice(0,2),B=r.slice(0,2)
  // Use the full wall profile, including raised gables and stepped eaves.
  const contour=p.map(([x,z,y])=>[x,z,y,((x-A[0])*(B[0]-A[0])+(z-A[1])*(B[1]-A[1]))/len])
  walls.push({A,B,lo,hi,p:contour,len:sqrt(len)})
 }
 Object.assign(o,{walls,roofs,ready:true})
 return o
}
export function nearby(x,z,reach,f){
 for(let a=floor((x-reach)/100);a<=floor((x+reach)/100);a++){
  for(let b=floor((z-reach)/100);b<=floor((z+reach)/100);b++){
   let list=cells.get(a*1000+b)
   if(list)for(let t of list)if(abs(t.x-x)<reach&&abs(t.z-z)<reach)f(t)
  }
 }
}
export function roofColor(o){
 if(o.k===10||o.k===11)return 0x4f5356
 if(!o.pitch)return [0x949087,0x73787b,0x7d8282][abs(round(o.x))%3]
 return [0x9b5039,0x834f43,0x5c5758,0x733727,0x8c4c33][abs(round(o.z))%5]
}
export function sales(o,A,B){
 return o.k<9&&o.k!==1&&o.k!==5&&o.h>6.5&&o.z<795&&o.z> -2150&&o.x<535
}
export function tile(k){
 const a=k>8?2:3,n=k>8?k-9:k,s=1/a,x=(n%a)*s+.003,y=floor(n/a)*s+.003
 return [x,1-y-s+.006,s-.006]
}
