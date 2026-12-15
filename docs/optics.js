import * as T from './three.js'
import {tex} from './art.js'
// Layered lens response in the depth buffer. The opaque lamp remains
// responsible for its hard outline and the body masks the opposite lamps.
export function lightSpill(parent,rgb,size,locations){
 const light=tex(96,64,g=>{
  g.scale(1.5,1)
  const k=g.createRadialGradient(32,32,1,32,32,32)
  for(const [offset,color] of [[0,'#ffffff95'],[.12,'#ffffff67'],[.42,'#ffffff25'],[.83,'#ffffff08'],[1,'#ffffff00']])k.addColorStop(offset,color)
  g.fillStyle=k;g.fillRect(0,0,64,64)
 },false)
 const material=new T.MeshBasicMaterial({map:light,color:rgb,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 const shape=new T.PlaneGeometry(size,size*.56)
 for(const [x,y,z] of locations){
  const panel=new T.Mesh(shape,material)
  panel.position.set(x,y,z);parent.add(panel)
 }
 return material
}
