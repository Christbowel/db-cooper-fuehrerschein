import {features,town,rowsOfTrees} from './darmstadt-data.js'
import {nearest,sample} from './geo.js'
const {abs,round,max,min,hypot,floor,sin,cos}=Math
// UV rectangles of the six cutouts followed by their dimensions in metres.
export const objects=[
 [9,104,465,470,1.88,1.55],
 [506,50,253,531,.52,1.10],
 [895,0,320,601,1.32,2.79],
 [3,656,458,580,.82,1.19],
 [530,606,204,648,.74,3.8],
 [763,622,485,627,1.37,1.48]
]
export const props=[]
for(let [x,z,id] of features){
 const {r,d}=nearest(x,z)
 if(!r||abs(d)>r.w+12.5)continue
 const add=max(0,r.w+(id===0?1.38:.79)-abs(d))
 const u=x-r.dz*add*Math.sign(d),v=z+r.dx*add*Math.sign(d)
 if(nearest(u,v).inside)continue
 props.push([u,v,id,r.a+(d<0?1:-1)*.84])
}
// Retail fronts are generated only on long edges facing a street.
const shopCache=new WeakMap
export function windows(A,B,h,kind){
 if(shopCache.has(A))return shopCache.get(A)
 let [x,z]=A,[u,v]=B,len=hypot(u-x,v-z)
 let data=null
 if(len>6.8&&h>8&&z> -2300){
  const px=(x+u)/2,pz=(z+v)/2
  const {d,r}=nearest(px,pz)
  if(r&&abs(d)<r.w+17&&!r.fast&&abs((u-x)*r.dx+(v-z)*r.dz)/len>.74){
   let count=max(1,round(len/9.6))
   const reverse=((v-z)*(-d*r.dz)-(u-x)*(d*r.dx))<0
   const seed=abs(floor(x*7+z*2.7))
   const tiles=Array.from({length:count},(_,i)=>kind===5||z< -1690||kind===1&&i%2===0?4:(seed+3*i+(i%3)*2)%8)
   data={count,tiles,reverse,ox:r.dz*Math.sign(d),oz:-r.dx*Math.sign(d)}
  }
 }
 shopCache.set(A,data)
 return data
}

// Pavement figures at stops, shopfronts and the three central departure points.
export const people=[
 [53,24,263,579,.80,1.81],[410,30,422,567,1.33,1.78],[945,13,220,597,.68,1.85],
 [56,644,302,601,.88,1.74],[392,647,471,596,1.46,1.83],[924,645,308,603,.88,1.73]
]
export const locals=[]
function place(x,z,i,yaw){
 const {r,d,inside}=nearest(x,z)
 if(inside||!r||r.fast||abs(d)>r.w+6||locals.some(([a,b])=>hypot(a-x,b-z)<2.4))return
 locals.push([x,z,i,yaw])
}
for(const [path,s,f,i] of [[0,94,-1,1],[0,104,1,0],[0,121,-1,3],[0,805,1,4],[0,824,-1,5],[0,842,1,2],[2,46,-1,0],[2,57,1,1],[2,79,1,2]]){
 const {r}=sample(path,s),{x,z}=sample(path,s,f*(r.w+1.6))
 place(x,z,i,r.a+.37*f)
}
for(const [x,z,id] of props){
 const k=abs(floor(x*11+z*2.7))
 if(id===4||id===2||id===3||id===0&&k%3===0){
  const {r}=nearest(x,z)
  if(!r)continue
  place(x+r.dx*1.72,z+r.dz*1.72,k%6,r.a+(k%2?.34:-.24))
 }
}

// Offsets include the trunk radius and clear the whole simulated lane.
export function verge([x,z,h]){
 const {inside,r,d}=nearest(x,z)
 if(!inside)return [x,z,h]
 const offset=(d<0?-1:1)*(r.w+1.24)-d
 x-=r.dz*offset;z+=r.dx*offset
 if(!nearest(x,z).inside)return [x,z,h]
}
export const streetTrees=town.trees.map(verge).filter(Boolean)
export const avenues=rowsOfTrees.map(verge).filter(Boolean)
export const motorwayTrees=[]
for(let j=2350;j<4090;j+=8)for(let d of [-1,1]){
 const p=sample(0,j,d*(19+8*sin(j*.64)))
 const t=verge([p.x,p.z,10+4*cos(.87*j)])
 if(t&&(j<3410||d<0))motorwayTrees.push(t)
}
