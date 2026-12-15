import * as T from './three.js'
import {tex} from './art.js'
// One set of fixture materials is shared by the streamed blocks.
let fixtures
export function streetlights(){
 if(fixtures)return fixtures
 const pillar=new T.CylinderGeometry(.46,.52,1,7)
 const lantern=new T.CylinderGeometry(.5,.32,1,6)
 const lid=new T.ConeGeometry(.52,1,6)
 const frame=new T.MeshLambertMaterial({vertexColors:true})
 const glass=new T.MeshBasicMaterial({color:0xffe6a3})
 const glint=tex(96,96,x=>{
   const g=x.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#fffac1ef');g.addColorStop(.14,'#ffd56d98');g.addColorStop(.36,'#ff912842');g.addColorStop(.64,'#ff841416');g.addColorStop(1,'#ff6a0000')
   x.fillStyle=g;x.fillRect(0,0,96,96)
 },false)
 const glow=new T.MeshBasicMaterial({map:glint,blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.8})
 glow.cast=false;glass.cast=false
 const plane=new T.PlaneGeometry()
 function lamp(b,x,y,z,yaw=0){
  const put=(g,l,w,h,col,m=frame)=>b.add(g,x,y+l,z,w,h,w,col,m,yaw)
  put(pillar,.31,.265,.75,0x293533)
  put(pillar,2.38,.112,3.54,0x2d393b)
  put(pillar,.75,.19,.15,0x725743)
  put(pillar,4.07,.26,.12,0x2a3235)
  put(lantern,4.46,.63,.69,0xffffff,glass)
  put(lid,4.95,.87,.32,0x273234)
  put(pillar,5.13,.089,.2,0x292f33)
  for(const a of [yaw,yaw+Math.PI/2])b.add(plane,x,y+4.46,z,3.36,3.36,1,0xffffff,glow,a)
 }
 function set(k){
  glass.color.setHex(k===1?0xffefb5:k>=2?0xffdb94:0xeee9cd)
  glow.visible=!!k;glow.opacity=k===3?1:k===1?.94:.49
 }
 return fixtures={lamp,set}
}
