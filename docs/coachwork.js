import * as T from './three.js'
import {parts} from './mouldings.js'
import {raw,mesh,cube,post} from './world.js'
const cache=new Map()
export function read(key){
 if(cache.has(key))return cache.get(key)
 const [count,b64]=parts[key],a=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
 const src=new Int16Array(a.buffer),index=new Uint16Array(a.buffer,count*12)
 const v=[],n=[],uv=[],mirror=key.endsWith('Glass'),left=key==='leftGlass'
 for(let i=0;i<6*count;i+=6){
  const x=src[i]*.0001,y=src[i+1]*.0001
  v.push(x,y,src[i+2]*.0001);n.push(src[i+3]/32767,src[i+4]/32767,src[i+5]/32767)
  if(mirror)uv.push((left?.766:.234)-(x-(left?-.814:.826))*1.36,.5+(y+.132)*5.25)
  else uv.push(x,y)
 }
 const g=raw(v,uv,Array.from(index),null,n);cache.set(key,g)
 return g
}
export function furniture(batch,id,x,z,yaw){
 const bench=id===0
 for(const [key,color] of bench?[['timber',0x94613c],['frame',0x30363c]]:[['steel',0x343e45],['band',0xf3eeeb],['cap',0x777e81]]){
  batch.add(read(key),x,.044,z,1,1,1,color,undefined,-yaw)
 }
}
export function trim(scene,mirror){
 const group=new T.Group(),cabin=new T.Group(),front=new T.Group()
 group.add(cabin,front);scene.add(group)
 const glassMap=new T.CanvasTexture(mirror)
 glassMap.colorSpace=T.SRGBColorSpace;glassMap.generateMipmaps=false
 glassMap.minFilter=T.LinearFilter;glassMap.userData.live=true
 const glass=new T.MeshBasicMaterial({map:glassMap,side:T.DoubleSide,color:0xd9e8f4})
 const metal=new T.MeshPhongMaterial({side:T.DoubleSide,specular:0xcccccc,shininess:104,envMap:scene.background,combine:T.MixOperation,reflectivity:.32})
 metal.userData.finish=true
 const lining=new T.MeshPhongMaterial({color:0x3c4047,specular:0x242529,shininess:16,side:T.DoubleSide})
 const dark=new T.MeshPhongMaterial({color:0x13181f,specular:0x14151a,shininess:12,side:T.DoubleSide})
 const trim=new T.MeshLambertMaterial({color:0x949696,side:T.DoubleSide})
 for(const [key,m] of Object.entries({bonnet:metal,gap:dark,gasket:dark,door:dark,lining,piping:trim,mirrorPaint:metal,leftGlass:glass,rightGlass:glass,rubber:dark,dash:lining})){
  const obj=mesh(key==='bonnet'||key==='gap'?front:cabin,read(key),m,false)
  obj.receiveShadow=m===metal
 }
 group.visible=false
 return {
  group,
  reflect(){glassMap.needsUpdate=true},
  set(c,angle,mode){
   group.visible=mode===0||mode===2
   if(!group.visible)return
   const p=c.car
   metal.color.set(p.color).multiplyScalar(.78)
   trim.color.set(p.id>=7?p.color:0x848689)
   cabin.visible=mode===0
   front.scale.set(p.width/1.82,mode===2?p.high/1.48:1+(p.high-1.42)*.21,p.length/4.29)
   front.position.x=mode===0?0:-.294*front.scale.x
   group.rotation.set(angle,-c.a,0,'YXZ')
  }
 }
}
const painted=new Map()
function detail(key,mapping){
 if(painted.has(key))return painted.get(key)
 const g=read(key).clone(),{position,uv}=g.attributes
 for(let j=0;j<position.count;j++)uv.setXY(j,...mapping(position.getX(j),position.getY(j),position.getZ(j),j))
 painted.set(key,g)
 return g
}
function leafClusters(){
 if(painted.has('branches'))return painted.get('branches')
 const v=[],uv=[],ix=[]
 // Curved tufts around the solid crown. Texels at their edges are cut away
 // instead of leaving a sharp polygon against the sky.
 for(let k=0;k<7;k++){
  const phi=k*2.39996,dy=k%3*.079,rad=.102-.18*dy
  const dx=Math.cos(phi),dz=Math.sin(phi),w=.315+.034*Math.sin(phi*4)
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
   const h=j-1,depth=rad+.059*(1-i*i)+.038*(1-h*h),q=v.length/3
   v.push(depth*dx+w*i*dz,.552+dy+.365*h+.035*Math.cos(phi+i),depth*dz-w*i*dx)
   uv.push(.5+.498*i,.148+.424*j)
   if(j&&i>-1)ix.push(q-4,q-3,q,q-4,q,q-1)
  }
 }
 const g=raw(v,uv,ix)
 painted.set('branches',g)
 return g
}
export function deciduous(batch,x,y,z,h,leaves,bark){
 leaves.alphaTest=.58;leaves.alphaToCoverage=true
 const spin=x*.371-z*.157
 const geometry=detail('leaves',(a,b,c,j)=>[.5+a*.82+c*.61,.541+(b-.61)*.90])
 h*=1+.105*Math.sin(spin*3.4)
 const r=h*(1.135+.236*Math.sin(spin))
 const col=[0xffec94,0xffbf79,0xc0e1ae,0xfffad6][Math.abs(Math.floor(spin))%4]
 batch.add(read('bole'),x,y,z,h,h,h,0x645142,bark,spin)
 batch.add(geometry,x,y+h*.041,z,r*.56,h*.76,r*.56,col,leaves,spin)
 batch.add(leafClusters(),x,y,z,r,h,r,col,leaves,spin)
}
export function figure(b,x,z,id,yaw){
 const coat=[0xac8c66,0x517692,0x364459,0x9b3632,0xb7b5af,0x292f43]
 const pants=[0x21344d,0x657d8a,0x242634,0xbfae8a,0x4c5972,0x383440]
 const skin=[0xc68a67,0xd2976b,0x874c32,0xddac8f,0xb8784b,0xc29573]
 for(let j=0;j<([1,4].includes(id)?2:1);j++){
  const k=(id+j*3)%6,s=.927+.061*Math.sin(x*5+z+3*j),step=k%2
  for(const [key,c] of Object.entries({coat:coat[k],jeans:pants[k],shoe:0x272329,face:skin[k],neck:skin[k],hand:skin[k],hair:[0x422a1f,0xe2bc7b,0x241d19,0x7d4827,0x42322b,0xb9b5b4][k],eyes:0x392827,bag:0x202431})){
   if(key==='bag'&&!step)continue
   b.add(read(key+step),x+j*.58*Math.cos(yaw),.035,z+j*.58*Math.sin(yaw),s,s,s,c,undefined,-yaw+(j?1.7:.25))
  }
 }
}
export function prop(b,x,z,id,yaw,items){
 const part=(name,color)=>b.add(read(name),x,.021,z,1,1,1,color,undefined,-yaw)
 if(!id){furniture(b,0,x,z,yaw);return}
 if(id===1){part('bin',0x979998);part('collar',0x252731);part('lid',0xc6c7cb)}
 if(id===2){
  // Cylindrical advertisement column with wrapped print.
  const wrap=detail('advert',(x,y,z,j)=>[.776+.158*Math.cos(j%28*Math.PI*4/28),.575+y*.137])
  b.add(wrap,x,0,z,1,1,1,0xffffff,items,-yaw)
  part('plinth',0x616362);part('canopy',0x464d4b);part('top',0x687571)
 }
 if(id===3){
  for(const f of [-1,1]){
   const ry=-yaw+(f<0?Math.PI:0)
   b.add(readBoard(),x+Math.sin(ry)*.116,.61,z+Math.cos(ry)*.116,.71,1.15,.048,0xffffff,items,ry,-.149)
  }
 }
 if(id===4){
  b.add(post,x,1.58,z,.065,3.24,.065,0x838991)
  b.add(readStop(),x,2.52,z,.748,2.12,.084,0xffffff,items,-yaw)
 }
 if(id===5){
  part('planter',0x364348)
  b.add(detail('herbs',(x,y,z)=>[.835+.115*x,.225+.255*(y-.88)]),x,.02,z,1,1,1,0xffffff,items,-yaw)
 }
}
function cubemap(key,x,y,w,h){
 if(!painted.has(key)){
  const g=cube.clone(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i)*w)/1254,1-(y+h-uv.getY(i)*h)/1254)
  painted.set(key,g)
 }
 return painted.get(key)
}
function readBoard(){return cubemap('board',43,707,340,498)}
function readStop(){return cubemap('stop',528,604,208,433)}
export function bike(b,x,z,yaw){
 for(const [key,color] of Object.entries({tyres:0x202127,spokesBike:0xa3a59f,bike:0x344c61,saddle:0x322622})){
  b.add(read(key),x,.027,z,1,1,1,color,undefined,-yaw)
 }
}
