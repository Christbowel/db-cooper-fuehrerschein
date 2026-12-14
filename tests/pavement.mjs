import assert from 'node:assert/strict'
import * as T from '../docs/three.js'
import {pavementLoader,districtTiles} from '../docs/pavement.js'
import {streets} from '../docs/geo.js'
import {ground} from '../docs/terrain.js'
import {road,height,TOTAL} from '../docs/sim.js'
import {axis,end} from '../docs/stadt.js'

let count=0,total=0
for(const area of ['d','r','t']){
 const asphalt=new T.MeshLambertMaterial({map:new T.Texture()})
 const load=pavementLoader(asphalt,area)
 const index=new Map()
 const cell=(x,z)=>Math.floor(x/9)*10000+Math.floor(z/9)
 const group=new T.Group()
 if(area==='d')for(const id of districtTiles)load(group,id)
 else load(group)
 for(const obj of group.children){
  const g=obj.geometry,{position,uv,color,normal}=g.attributes
  assert.ok([position,uv||color,normal].every(a=>a.array.every(Number.isFinite)))
  assert.equal(g.index.count*2,position.count*3)
  count+=position.count/4
  if(obj.material!==asphalt)continue
  for(let j=0;j<position.count;j+=4){
   const pts=Array.from({length:4},(_,i)=>new T.Vector3().fromBufferAttribute(position,j+i))
   const mid=pts.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(.25)
   const k=cell(mid.x,mid.z)
   if(!index.has(k))index.set(k,[])
   index.get(k).push(new T.Triangle(pts[0],pts[1],pts[2]),new T.Triangle(pts[1],pts[2],pts[3]))
  }
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3()
 let tested=0,bad=0,peak=0
 function check({x,z},y){
  const k=cell(x,z)
  tested++
  ray.origin.set(x,y+5,z)
  let err=Infinity
  for(const a of [-10000,0,10000])for(const b of [-1,0,1]){
   for(const t of index.get(k+a+b)||[]){
    if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))err=Math.min(err,Math.abs(hit.y-y))
   }
  }
  if(err>.045){
   if(bad<4)console.log('outlier',area,x,z,err)
   bad++
  }
  peak=Math.max(peak,err)
 }
 if(area==='d'){
  for(const r of streets){
   for(let s=r.len*.5-Math.floor(r.len/16)*8;s<=r.len;s+=8){
    const x=r.x+r.dx*s,z=r.z+r.dz*s
    check({x,z},ground(x,z))
   }
  }
 }else if(area==='r'){
  for(let s=0;s<TOTAL;s+=2){const p=road(s,1.8);check(p,height(p.z))}
 }else for(let s=-100;s<end+100;s+=3)check(axis(s,1.88),0)
 console.log(area,'samples',tested,'outliers',bad,'peak error',peak)
 total+=tested
 assert.equal(bad,0)
}
assert.ok(count>400000)
console.log('PASS',count,'quads and',total,'contact samples')
