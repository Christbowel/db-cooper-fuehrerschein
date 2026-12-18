import * as T from './three.js'
import {GLTFLoader} from './gltf.js'
import {MeshoptDecoder} from './meshopt.js'
import {tex} from './art.js'

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const files={},sheets={}
let shapes=null,on=false
export const useModels=v=>{on=v}
export const modelsOn=()=>on

export const traffic=[
 {name:'hatch',paint:0xc4c8cc,sheet:'carsA.webp',rear:[.1188,.4203,.7536,.988],front:[.5774,.8764,.7536,.9841]},
 {name:'estate',paint:0x7a1c26,sheet:'carsA.webp',rear:[.114,.429,.5016,.7376],front:[.5638,.8852,.5024,.736]},
 {name:'sedan',paint:0x1b1e22,sheet:'carsA.webp',rear:[.114,.4322,.2544,.4888],front:[.5598,.89,.2544,.4888]},
 {name:'suv',paint:0xe6e7e8,sheet:'carsA.webp',rear:[.122,.4219,.0048,.2392],front:[.571,.8844,.0048,.2392]}
]
const rears=[[.0231,.3134,.7512,.9848],[.3533,.6459,.752,.9841],[.6834,.9801,.7512,.9833],[.0215,.3166,.5016,.7344],[.3517,.6483,.5016,.7321],[.6818,.9833,.5016,.7344],[.0223,.3142,.256,.4848],[.3493,.6499,.256,.4864],[.6842,.9848,.256,.4753],[.0128,.3222,.012,.2289],[.3453,.6547,.0128,.2352],[.6746,.9888,.0128,.2281]]
const forms=['hatch','city','hatch','city','hatch','sedan','sedan','sedan','roadster','super','sport','super']
const plates=['WOB GO 704','GG OC 345','K CO 1726','K GR 2024','IN A3 7205','S C 2603','M SY 3201','M M3 5301','S LK 2001','IN R8 5700','S PO 911','F F430']
export function playerLook(car){
 return {name:forms[car.id],paint:car.color,sheet:'rears.webp',rear:rears[car.id],plate:plates[car.id]}
}

function file(name){
 shapes??=fetch('./cars/shapes.json').then(r=>r.json())
 return files[name]??=Promise.all([loader.loadAsync('./cars/'+name+'.glb'),shapes]).then(([g,s])=>{
  g.scene.updateMatrixWorld(true)
  g.scene.traverse(o=>{if(o.isMesh)o.geometry.userData.shared=true})
  return {scene:g.scene,shape:s[name.replace('-far','')]}
 })
}
function sheet(src){
 if(!sheets[src]){
  const clones=[],t=new T.TextureLoader().load('./'+src,()=>{for(const c of clones)c.needsUpdate=true})
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;sheets[src]={t,clones}
 }
 return sheets[src]
}
function photo(src,[l,r,g,t],sign,shape){
 const s=sheet(src),m=s.t.clone()
 s.clones.push(m)
 m.wrapS=m.wrapT=T.ClampToEdgeWrapping
 m.repeat.set(sign*(r-l)/shape.W,(t-g)/shape.H);m.offset.set((l+r)/2,g)
 m.needsUpdate=true
 return m
}
const plateCache={}
function plateTexture(text){
 return plateCache[text]??=tex(256,56,c=>{
  c.fillStyle='#fbfbf8';c.fillRect(0,0,256,56);c.fillStyle='#123f9e';c.fillRect(0,0,22,56)
  c.fillStyle='#16191d';c.font='bold 40px Arial';c.textBaseline='middle';c.fillText(text,30,30,218)
 })
}
const looks=new Map
function palette(scene,look,shape){
 const key=look.name+'|'+look.paint+'|'+(look.rear||'')+'|'+(look.plate||'')
 if(looks.has(key))return looks.get(key)
 const env=scene.background?.isTexture?scene.background:null
 const S=(o)=>new T.MeshStandardMaterial(o)
 const paint=new T.MeshPhysicalMaterial({color:look.paint,metalness:.42,roughness:.3,clearcoat:1,clearcoatRoughness:.12,envMap:env,envMapIntensity:.95})
 paint.userData.finish=true
 const m={
  paint,
  glass:S({color:0x0a0e13,metalness:0,roughness:.04,envMap:env,envMapIntensity:1.3}),
  trim:S({color:0x141517,roughness:.62}),
  trim2:S({color:0x1d1f22,metalness:.3,roughness:.4,envMap:env,envMapIntensity:.5}),
  gap:S({color:0x050505,roughness:.9}),
  liner:S({color:0x0c0c0d,roughness:.95}),
  rubber:S({color:0x19191b,roughness:.86}),
  alloy:S({color:0xa9acb1,metalness:.9,roughness:.3,envMap:env}),
  disc:S({color:0x3c3c3f,metalness:.8,roughness:.45,envMap:env}),
  caliper:S({color:0x232326,roughness:.5}),
  chrome:S({color:0xd8dadd,metalness:1,roughness:.12,envMap:env}),
  head:S({color:0x5c6064,metalness:.85,roughness:.15,envMap:env}),
  lamp:S({color:0xe7e7e2,metalness:1,roughness:.15,envMap:env}),
  drl:new T.MeshBasicMaterial({color:0xe6eef8}),
  amber:S({color:0xc8620e,roughness:.25,emissive:0x3a1400}),
  cabin:S({color:0x1a1a1c,roughness:.9}),
  plate:new T.MeshBasicMaterial({map:look.plate?plateTexture(look.plate):null,color:0xffffff}),
  tail:S({color:0x3a0508,roughness:.15,envMap:env,envMapIntensity:.6}),
  brake:S({color:0x7a0a07,roughness:.2,envMap:env,envMapIntensity:.6})
 }
 for(const k of ['front','rear'])if(look[k])m[k]=S({map:photo(look.sheet,look[k],k==='front'?-1:1,shape),alphaTest:.47,roughness:.5,envMap:env,envMapIntensity:.3})
 looks.set(key,m)
 return m
}
const under=(o,name)=>{for(let p=o;p;p=p.parent)if(p.name===name)return true;return false}
function keep(o,look){
 if(under(o,'kit'))return !look.front
 if(under(o,'front'))return !!look.front
 if(under(o,'rear'))return !!look.rear
 return true
}
const shade=()=>tex(64,128,c=>{c.filter='blur(5px)';c.fillStyle='rgba(8,9,16,.8)';c.fillRect(7,9,50,110)},false)
let blob
function shadowMesh(shape){
 blob??=new T.MeshBasicMaterial({map:shade(),transparent:true,depthWrite:false})
 const s=new T.Mesh(new T.PlaneGeometry(shape.W*1.3,shape.L*1.16),blob)
 s.rotation.x=-Math.PI/2;s.position.y=.035;s.renderOrder=-1
 return s
}
export function carModel(scene,look,far=false){
 return file(look.name+(far?'-far':'')).then(({scene:src,shape})=>{
  const mats=palette(scene,look,shape),root=src.clone(true),wheels=[]
  root.traverse(o=>{
   if(o.isMesh){
    const name=o.material.name
    o.visible=keep(o,look)
    o.material=mats[name]||o.material
    o.castShadow=name!=='front'&&name!=='rear'
    o.receiveShadow=name==='paint'
   }
  })
  for(const o of [...root.children])if(o.name.startsWith('wheel')){
   const hub=new T.Group();hub.position.copy(o.position);o.position.set(0,0,0)
   root.add(hub);hub.add(o);wheels.push({hub,o,front:o.name[5]==='F'})
  }
  root.add(shadowMesh(shape))
  return {root,wheels,shape,mats}
 })
}
const v=new T.Vector3,n=new T.Vector3
function merge(parts){
 const pos=[],nor=[],uv=[],idx=[]
 const nm=new T.Matrix3
 for(const [g,mat] of parts){
  const o=pos.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv
  nm.getNormalMatrix(mat)
  for(let i=0;i<P.count;i++){
   v.fromBufferAttribute(P,i).applyMatrix4(mat);pos.push(v.x,v.y,v.z)
   if(N){n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor.push(n.x,n.y,n.z)}else nor.push(0,1,0)
   uv.push(U?U.getX(i):0,U?U.getY(i):0)
  }
  const I=g.index
  if(I)for(let i=0;i<I.count;i++)idx.push(I.getX(i)+o);else for(let i=0;i<P.count;i++)idx.push(i+o)
  if(mat.determinant()<0)for(let i=idx.length-(I?I.count:P.count);i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1))
 g.computeBoundingSphere()
 return g
}
export function carBatches(scene,look,far,scale){
 return file(look.name+(far?'-far':'')).then(({scene:src,shape})=>{
  const mats=palette(scene,look,shape),groups=new Map
  const s=new T.Matrix4().makeScale(scale[0]/shape.W,scale[1]/shape.H,scale[2]/shape.L)
  src.traverse(o=>{
   if(!o.isMesh||!keep(o,look))return
   const name=o.material.name
   if(far&&(name==='cabin'||name==='disc'||name==='caliper'))return
   if(!groups.has(name))groups.set(name,[])
   groups.get(name).push([o.geometry,new T.Matrix4().multiplyMatrices(s,o.matrixWorld)])
  })
  const list=[...groups].map(([name,parts])=>[merge(parts),mats[name]||new T.MeshStandardMaterial(),new T.Matrix4()])
  const sh=shadowMesh({W:scale[0],L:scale[2]});sh.updateMatrix()
  list.push([sh.geometry,sh.material,sh.matrix.clone()])
  return list
 })
}
export function fixtures(){
 return file('street').then(({scene})=>{
  const map={}
  scene.traverse(o=>{
   if(!o.isMesh)return
   let n=o;while(n.parent&&n.name!=='manhole'&&n.name!=='gully')n=n.parent
   ;(map[n.name]??=[]).push([o.geometry,o.material,o.matrixWorld.clone()])
  })
  return map
 })
}
