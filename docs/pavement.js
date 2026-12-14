// Read-only loader for Blender's spatial tiles. No road placement at runtime.
import * as T from './three.js'
import {pavement} from './roadnet.js'
export const districtTiles=Object.keys(pavement.d).map(Number)
const colors=pavement.colors.map(v=>new T.Color(v))
export function pavementLoader(asphalt,world){
 const trim=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 asphalt.color.set(0xffffff);asphalt.vertexColors=false
 asphalt.map.anisotropy=12
 const data=pavement[world]
 function tile(group,k){
  if(!data[k])return
  const i=Math.round(k/10000),x=i*142+71,z=(k-i*10000)*142+71
  const raw=atob(data[k]),bytes=new Uint8Array(raw.length)
  for(let j=0;j<bytes.length;j++)bytes[j]=raw.charCodeAt(j)
  const buffer=new DataView(bytes.buffer)
  const base=buffer.getInt16(0,true),vertices=buffer.getUint16(2,true),faces=buffer.getUint16(4,true)
  const indices=6+vertices*6,tags=indices+faces*8,uv=tags+faces
  const a=(bytes.length-uv)/4
  for(const [lane,count,material] of [[true,a,asphalt],[false,faces-a,trim]]){
   if(!count)continue
   const g=new T.BufferGeometry(),pts=new Float32Array(count*12),aux=new Float32Array(count*(lane?8:12))
   const ix=count*4<65536?new Uint16Array(count*6):new Uint32Array(count*6)
   let n=0
   for(let j=0;j<faces;j++){
    const flags=bytes[tags+j],tag=flags&15
    if(lane!==(tag===0))continue
    const offset=n*4
    for(let b=0;b<4;b++){
     const w=6+buffer.getUint16(indices+j*8+b*2,true)*6,t=(offset+b)*3
     pts[t]=x+buffer.getInt16(w,true)/100
     pts[t+1]=base+buffer.getInt16(w+4,true)/1000
     pts[t+2]=z+buffer.getInt16(w+2,true)/100
     if(!lane)colors[tag].toArray(aux,t)
    }
    if(lane){
     const u=buffer.getUint16(uv+n*4,true)/32768,v=u+buffer.getUint16(uv+n*4+2,true)/32768
     const left=(flags&32)?.5:0,right=(flags&16)?.5:1
     aux.set([left,u,right,u,left,v,right,v],n*8)
    }
    ix.set([offset,offset+1,offset+2,offset+2,offset+1,offset+3],n*6)
    n++
   }
   if(n!==count)throw new Error('Invalid Blender tile '+k)
   g.setAttribute('position',new T.BufferAttribute(pts,3))
   g.setAttribute(lane?'uv':'color',new T.BufferAttribute(aux,lane?2:3))
   g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals()
   const mesh=new T.Mesh(g,material);mesh.receiveShadow=true;mesh.castShadow=false;group.add(mesh)
  }
 }
 return (group,k)=>k===undefined?Object.keys(data).forEach(id=>tile(group,Number(id))):tile(group,k)
}
