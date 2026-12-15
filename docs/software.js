import {paintSunset} from './cinema.js'
import * as T from './three.js'
import {program} from './triangles.js'
// Same scene graph, materials and camera projection as WebGL. Separate CPU
// depth and sunlight passes for embedded browsers without a WebGL context.
export function software(screen){
 const api=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(program),x=>x.charCodeAt(0)))).exports
 const memory=api.memory,base=api.__heap_base.value
 const canvas=()=>document.createElement('canvas'),layer=canvas(),upload=canvas()
 const tx=upload.getContext('2d',{willReadFrequently:true})
 const vp=new T.Matrix4(),mvp=new T.Matrix4(),sunVP=new T.Matrix4(),inverse=new T.Matrix4()
 const frustum=new T.Frustum(),light=new T.OrthographicCamera(-37,37,37,-37,.2,210)
 const dir=new T.Vector3(),target=new T.Vector3(Infinity,0,0),temp=new T.Vector3()
 const n=new T.Matrix3(),up=new T.Vector3()
 let geometries=new WeakMap(),textures=new WeakMap(),top=base,ratio=1,sceneMood=-1,dirty=true,capacity=870000
 function alloc(bytes){
  const pos=top;top=(top+bytes+15)&~15
  if(top>memory.buffer.byteLength)memory.grow(Math.ceil((top-memory.buffer.byteLength)/65536))
  return pos
 }
 function texture(image){
  if(!image||!image.width||!image.height||image.complete===false)return [0,0,0]
  if(textures.has(image))return textures.get(image)
  const scale=Math.min(1,1400/Math.max(image.width,image.height))
  const w=upload.width=Math.max(1,Math.round(image.width*scale)),h=upload.height=Math.max(1,Math.round(image.height*scale))
  tx.drawImage(image,0,0,w,h)
  const ptr=alloc(w*h*4)
  new Uint8Array(memory.buffer,ptr,w*h*4).set(tx.getImageData(0,0,w,h).data)
  const info=[ptr,w,h];textures.set(image,info)
  dirty=true
  return info
 }
 function geometry(g,map){
  if(geometries.has(g))return geometries.get(g)
  const {position,uv,color,normal}=g.attributes
  const count=position.count,len=g.index?.count||count
  const ptr=alloc(44*count),ix=alloc(4*len)
  const pts=new Float32Array(memory.buffer,ptr,count*11),indices=new Uint32Array(memory.buffer,ix,len)
  if(g.index)indices.set(g.index.array)
  else for(let j=0;j<len;j++)indices[j]=j
  for(let j=0,k=0;j<count;j++){
   pts[k++]=position.getX(j);pts[k++]=position.getY(j);pts[k++]=position.getZ(j)
   pts[k++]=uv?uv.getX(j)*(map?.repeat.x??1)+(map?.offset.x||0):0
   pts[k++]=uv?uv.getY(j)*(map?.repeat.y??1)+(map?.offset.y||0):0
   pts[k++]=color?color.getX(j):1;pts[k++]=color?color.getY(j):1;pts[k++]=color?color.getZ(j):1
   pts[k++]=normal?normal.getX(j):0;pts[k++]=normal?normal.getY(j):1;pts[k++]=normal?normal.getZ(j):0
  }
  const info={ptr,ix,count,len};geometries.set(g,info)
  return info
 }
 const opaque=[]
 const water=new T.Color(0x4297ac),transparent=[]
 function renderMaterial(obj,m,g,start=0,len=g.len){
  if(!m.visible||!len)return
  const [ptr,w,h]=texture(m.map?.image)
  if(m.map?.userData.live&&m.map.version!==m.map.userData.version){
   m.map.userData.version=m.map.version
   upload.width=w;upload.height=h;tx.drawImage(m.map.image,0,0)
   new Uint8Array(memory.buffer,ptr,w*h*4).set(tx.getImageData(0,0,w,h).data)
  }
  if(m.map&&!ptr&&m.alphaTest)return
  const fog=renderer.weather,c=m.color||water
  const controls=new Float32Array(memory.buffer,api.uniforms(),27)
  controls.set(mvp.elements)
  n.setFromMatrix4(obj.matrixWorld).transpose()
  temp.copy(dir).applyMatrix3(n).normalize().toArray(controls,16)
  up.set(0,1,0).applyMatrix3(n).normalize().toArray(controls,19)
  const lighting=!m.isMeshBasicMaterial
  const em=m.emissive,amount=em?m.emissiveIntensity:0
  controls[22]=Math.sqrt(c.r+(em?em.r*amount:0))*(lighting&&fog===1?1.095:1)
  controls[23]=Math.sqrt(c.g+(em?em.g*amount:0))
  controls[24]=Math.sqrt(c.b+(em?em.b*amount:0))*(lighting&&fog===1?.87:1)
  const finish=m.userData.finish||(!m.map&&m.envMap&&m.isMeshPhongMaterial)
  const flags=(m.userData.stores?128:0)|(m.userData.body?256:0)|(m.userData.street?1:0)|(m.transparent?2:0)|(lighting?0:4)|(m.side===T.DoubleSide?8:0)|(finish?16:0)|(m.userData.terrain?32:0)|(m.blending===T.AdditiveBlending?64:0)
  if(finish){
   controls[25]=renderer.reflectLine
   controls[26]=renderer.heading
  }
  api.draw(g.ptr,g.count,g.ix+start*4,len,ptr,w,h,flags,m.opacity,m.alphaTest)
 }
 function object(o){
  const g=geometry(o.geometry,o.material.map)
  mvp.multiplyMatrices(vp,o.matrixWorld)
  if(Array.isArray(o.material)){
   for(let p of o.geometry.groups)renderMaterial(o,o.material[p.materialIndex],g,p.start,p.count)
  }else renderMaterial(o,o.material,g)
 }
 function weight(o){
  if(o.material.userData?.finish)return 5
  if(o.material.userData?.street)return -1
  if(o.material.isShaderMaterial||o.geometry.attributes.position.count>29000)return 3
  return o.material.alphaTest?2:1
 }
 function pass(scene,cam,sh,w,h){
  const ptr=api.begin(w,h,renderer.weather,sh)
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp)
  opaque.length=transparent.length=0
  scene.traverseVisible(o=>{
   if(!o.isMesh||sh&&!o.castShadow||!frustum.intersectsObject(o))return
   if(o.material.transparent){if(!sh)transparent.push(o);return}
   opaque.push(o)
  })
  // Draw physical road surfaces first so the depth buffer rejects the
  // underlying terrain and hidden fragments before texture sampling.
  opaque.sort((a,b)=>weight(a)-weight(b))
  for(const o of opaque)object(o)
  for(const o of transparent)object(o)
  return ptr
 }
 const renderer={software:true,shadowMap:{},weather:0,
  setPixelRatio(d){ratio=d},
  setSize(w,h){
   const f=Math.min(ratio,Math.sqrt((this.still?850000:capacity)/(w*h)))
   screen.width=Math.max(1,Math.floor(w*f));screen.height=Math.max(1,Math.floor(h*f))
  },
  overlay(scene,cam,out){
   const w=out.width,h=out.height
   scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
   const saved=dir.clone();dir.set(-.31,.53,.78)
   const ptr=pass(scene,cam,false,w,h)
   const data=new Uint8ClampedArray(memory.buffer,ptr,w*h*4)
   out.getContext('2d').putImageData(new ImageData(data,w,h),0,0)
   dir.copy(saved)
  },
  render(scene,cam,out=screen){
   const rear=out!==screen,start=performance.now()
   if(this.resize&&!rear){this.setSize(innerWidth,innerHeight);this.resize=false}
   const w=out.width,h=out.height,ctx=out.getContext('2d',{alpha:false})
   scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
   if(top>base+134217728){
    top=base;geometries=new WeakMap();textures=new WeakMap();dirty=true
   }
   const sun=scene.children.find(o=>o.isDirectionalLight),k=renderer.weather
   dir.copy(sun.position).sub(sun.target.position).normalize()
   if(k!==2&&!rear&&(dirty||sceneMood!==k||target.distanceToSquared(sun.target.position)>12)){
    dirty=false;sceneMood=k;target.copy(sun.target.position)
    light.position.copy(target).addScaledVector(dir,110);light.lookAt(target);light.updateMatrixWorld(true)
    pass(scene,light,true,0,0)
    sunVP.copy(vp)
   }
   this.reflectLine=.5*(1+cam.projectionMatrix.elements[9]+cam.projectionMatrix.elements[5]*Math.tan(cam.rotation.x))
   this.heading=.5-(cam.rotation.y+scene.backgroundRotation.y)/(2*Math.PI)
   if(!rear)api.sky(...texture(scene.background?.image))
   const ptr=pass(scene,cam,false,w,h)
   // Convert (ndc.x * distance, ndc.y * distance, distance, 1)
   // to homogeneous world coordinates, then to the sunlight projection.
   const m=cam.projectionMatrix.elements
   inverse.set(1/m[0],0,m[8]/m[0],0,0,1/m[5],m[9]/m[5],0,0,0,-1,0,0,0,0,1)
   inverse.premultiply(cam.matrixWorld).premultiply(sunVP)
   new Float32Array(memory.buffer,api.shadowM(),16).set(inverse.elements)
   const horizon=h*this.reflectLine
   const params=new Float32Array(memory.buffer,api.uniforms(),64)
   const a=this.car?.a||0,px=this.car?.x||0,pz=this.car?.z||0
   const frame=new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(-px,-this.floor,-pz))
   frame.multiply(cam.matrixWorld)
   params.set(frame.elements,0)
   params.set([m[0],m[5],m[8],m[9],this.car?.run||this.car?.ignition?1:0,this.car?.brake>.03||this.car?.hand?1:0,this.car?.car.length||4],16)
   api.finish(!rear&&k!==2,horizon,!rear&&this.sunlight?.visible?this.sunlight.x*w:-1)
   ctx.fillStyle=['#bad6ed','#f5c99c','#a1b3c9','#273857'][k];ctx.fillRect(0,0,w,h)
   const sky=scene.background?.image
   if(sky?.width&&k===1){
    paintSunset(ctx,sky,-cam.rotation.y,this.azimuth,.5*h*m[5],horizon,w)
   }else if(sky?.width){
    const sw=Math.max(w*1.52,Math.PI*h*m[5]),sy=horizon-sw*.25
    const a=sw*(.5-(cam.rotation.y+scene.backgroundRotation.y)/(2*Math.PI))-w*.5
    const off=((a%sw)+sw)%sw
    ctx.drawImage(sky,-off,sy,sw,sw*.5);ctx.drawImage(sky,sw-off,sy,sw,sw*.5)
   }
   const buffer=new Uint8ClampedArray(memory.buffer,ptr,w*h*4)
   if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
   layer.getContext('2d').putImageData(new ImageData(buffer,w,h),0,0)
   ctx.drawImage(layer,0,0)
   if(k===3&&!rear){
    // Soft diffusion from luminous windows and brake lamps only.
    const mw=Math.max(2,w>>3),mh=Math.max(2,h>>3)
    const glint=this.glint??=canvas()
    if(glint.width!==mw||glint.height!==mh){glint.width=mw;glint.height=mh}
    const gx=glint.getContext('2d',{willReadFrequently:true})
    gx.drawImage(out,0,0,mw,mh)
    const b=gx.getImageData(0,0,mw,mh),raw=b.data
    for(let i=0;i<raw.length;i+=4){
     const f=Math.max(0,Math.min(1,(Math.max(raw[i],raw[i+1],raw[i+2])-91)/100))
     for(let j=0;j<3;j++)raw[i+j]*=f
    }
    gx.putImageData(b,0,0)
    ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.43
    ctx.filter='blur(7px)';ctx.drawImage(glint,0,0,w,h);ctx.restore()
   }
   if(!rear){
    const ms=performance.now()-start
    this.average=.88*(this.average||30)+.12*Math.min(90,ms)
    if(!this.still&&this.average>44&&capacity>305000&&w*h>305000){
     capacity=Math.max(305000,w*h*.73);this.average=31
     this.resize=true
    }
   }
  }
 }
 return renderer
}
