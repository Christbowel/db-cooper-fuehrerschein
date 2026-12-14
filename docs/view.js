import {ground,gradient} from './terrain.js'
import {trim} from './coachwork.js'
import {cameraLight} from './cinema.js'
import {lighting} from './light.js'
import {actual} from './actual.js'
import {nearest,streets} from './geo.js'
import {npc} from './traffic.js'
import * as T from './three.js'
import {city3} from './city3.js'
import {makeWorld} from './world.js'
import {clamp,road,height,parked,mod,TOTAL} from './sim.js'
import {tex} from './art.js'
const {cos,sin,PI}=Math
function model(scene,paint,carType=null){
 const car=new T.Group();scene.add(car)
 const phong=(c,k=32,s=0x535456)=>new T.MeshPhongMaterial({color:c,shininess:k,specular:s,side:T.DoubleSide})
 const main=phong(paint,55,0xdbeeff),windowM=phong(0x182b3a,22,0x829caf),rubber=phong(0x151519,9,0x171719),chrome=phong(0xa6acb4),red=phong(0xbb1009),head=phong(0xe4eeed),amber=phong(0xaf5031)
 for(const m of [main,windowM,chrome]){m.envMap=scene.background;m.reflectivity=m===main?.17:m===windowM?.47:.42;m.combine=T.MixOperation}
 function add(g,m,x=0,y=0,z=0){
  const u=new T.Mesh(g,m);u.position.set(x,y,z);u.castShadow=u.receiveShadow=true;car.add(u);return u
 }
 const box=(x,y,z,w,h,b,m)=>add(new T.BoxGeometry(w,h,b),m,x,y,z)
 // Transverse lofted body sections: length, half-width, shoulder and roof heights.
 const rows=[[-2.08,.72,.57,.62,.65],[-1.95,.85,.67,.71,.76],[-1.69,.89,.76,.8,.83],[-1.03,.88,.84,.86,.92],[-.34,.88,.88,1.33,1.43],[.06,.87,.9,1.37,1.48],[.94,.88,.92,1.34,1.44],[1.3,.88,.95,1.25,1.35],[1.79,.885,.94,.99,1.06],[1.99,.84,.85,.92,.95],[2.05,.73,.68,.78,.85]]
 if(carType){
  const n=carType.id
  if(n<5){
   rows[6][0]=1.10;rows[7][0]=1.57;rows[7][3]=1.36;rows[7][4]=1.43;rows[8][0]=1.92
  }else if(n<8){
   rows[6][0]=.62;rows[7][0]=.74;rows[8][0]=1.38;rows[8][3]=.92;rows[8][4]=.96
  }else{
   rows[3][0]=n===8?-.58:-1.27;rows[4][0]=n===8?.10:-.27;rows[6][0]=.59;rows[7][0]=.85;rows[7][3]=1.22;rows[7][4]=1.33
   if(n===8)for(let k of [5,6,7]){rows[k][3]=.94;rows[k][4]=.98}
   if(n===8){rows[4][0]=-.16;box(.33,1.05,.51,.51,.52,.2,rubber);box(-.33,1.05,.51,.51,.52,.2,rubber)}
   for(let j of [0,1,2]){rows[j][3]-=.045;rows[j][4]-=.04}
  }
 }
 const p=[],g=new T.BufferGeometry(),indices=[]
 for(const [z,w,h,t,u] of rows){
  const f=t-h>.22?.82:.94
  for(const [x,y] of [[-.94,.18],[-1,.32],[-1,h*.91],[-.975,h],[-f,t],[-f+.045,u-.03],[-.41,u],[0,u+.012],[.41,u],[f-.045,u-.03],[f,t],[.975,h],[1,h*.91],[1,.32],[.94,.18]])p.push(x*w,y,z)
 }
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<14;i++){
  const a=j*15+i,k=(j===3||j===7)&&i>=4&&i<10||j>=3&&j<=7&&(i===3||i===10)?1:i===0||i===13?2:0
  g.addGroup(indices.length,6,k);indices.push(a,a+15,a+1,a+1,a+15,a+16)
 }
 g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 // Consolidate material groups
 const groups=[[],[],[]];for(const u of g.groups)groups[u.materialIndex].push(...indices.slice(u.start,u.start+6))
 g.clearGroups();g.setIndex(groups.flat());let n=0;groups.forEach((v,i)=>{g.addGroup(n,v.length,i);n+=v.length})
 add(g,[main,windowM,rubber])
 box(0,.41,2,1.48,.47,.12,main);box(0,.69,2.025,1.45,.24,.062,main)
 box(0,.4,-2.015,1.42,.43,.128,main);box(0,.387,-2.09,1.04,.22,.036,rubber)
 box(0,.256,2.067,1.45,.142,.037,rubber);box(0,.65,2.077,1.44,.05,.028,rubber)
 if(!carType||carType.id<5){box(0,1.436,1.58,1.44,.055,.27,main);box(0,1.41,1.72,.56,.035,.014,red)}
 if(carType){
  car.scale.set(carType.width/1.82,carType.high/1.48,carType.length/4.14)

  const id=carType.id
  const bodyMap=new T.TextureLoader().load('./rears.webp');bodyMap.colorSpace=T.SRGBColorSpace;bodyMap.anisotropy=6
  const skin=new T.MeshPhongMaterial({map:bodyMap,alphaTest:.47,side:T.DoubleSide,specular:0x434a58,shininess:62,envMap:scene.background,combine:T.MixOperation,reflectivity:.043})
  const shell=new T.BufferGeometry(),pts=[],uv=[],faces=[]
  const zRoof=id<5?1.635:id===8?.83:id<8?.81:.91
  const zHatch=id<5?1.997:id===8?1.37:id<8?1.62:1.885
  const curved=[[.12,2.067],[.22,2.14],[.44,2.16],[.73,2.155],[.86,2.113],[.96,2.064],[1.035,zHatch],[1.33,zRoof+.068],[1.445,zRoof-.027]]
  if(id===8)curved.splice(7,2,[1.212,.89],[1.405,.39])
  for(let [y,z] of curved){
   for(let j=0;j<=18;j++){
    const f=j/9-1,k=pts.length/3,wide=y<=1.05?.985:.947
    if(j&&k>18)faces.push(k-20,k-19,k-1,k-1,k-19,k)
    pts.push(wide*f,y,z-(.042+.038*(y>1))*f**4)
    uv.push((id%3+.5+f*.498)/3,1-(Math.floor(id/3)+1)/4+.249*y/1.49)
   }
  }
  shell.setAttribute('position',new T.Float32BufferAttribute(pts,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.setIndex(faces);shell.computeVertexNormals();add(shell,skin)
  const glow=new T.MeshBasicMaterial({color:0xff3527})
  const pair=[]
  for(let f of [-1,1]){
   const y=[.84,.85,.85,.92,.89,.82,.84,.83,.76,.80,.808,.85][id],roundLamp=id===11
   const lamp=roundLamp?add(new T.CircleGeometry(.074,20),glow,f*.625,y,2.164):box(.56*f,y,2.161,.282,.038,.012,glow)
   pair.push(lamp)
   if(roundLamp)pair.push(add(new T.CircleGeometry(.065,20),glow,f*.44,y,2.164))
  }
  car.stops=pair
  car.reverseLamps=[-1,1].map(f=>box(f*.508,.721,2.16,.116,.032,.01,new T.MeshBasicMaterial({color:0xfff6df})))
 }
 for(let s of [-1,1]){

  box(s*.662,.625,-2.034,.318,.1,.125,head).rotation.y=-s*.18
  box(s*.717,.72,2.067,.14,.037,.075,amber)
  box(s*.783,1.121,.295,.052,.5,.092,rubber).rotation.z=s*.28
  // The curved trim already contains both mirror housings.
  for(const z of [-1.34,1.32]){
   const wheel=add(new T.CylinderGeometry(.343,.343,.215,40),rubber,s*.819,.34,z);wheel.rotation.z=PI/2
   const rim=add(new T.CylinderGeometry(.221,.221,.218,16),chrome,s*.821,.34,z);rim.rotation.z=PI/2
   const disc=add(new T.CylinderGeometry(.209,.209,.231,28),rubber,s*.821,.34,z);disc.rotation.z=PI/2
   const hub=add(new T.CylinderGeometry(.061,.061,.245,18),chrome,s*.821,.34,z);hub.rotation.z=PI/2
   const group=new T.Group();car.add(group);group.position.set(s*.941,.34,z);(car.spokes??=[]).push(group)
   const rays=carType.id>6?10:7
   for(let j=0;j<rays;j++){
    let q=j*2*PI/rays
    const spoke=box(0,sin(q)*.136,cos(q)*.136,.012,.024,.17,chrome)
    spoke.rotation.x=-q+.09;group.add(spoke)
   }
  }
  box(s*.886,.782,.06,.02,.036,.158,chrome)
 }
 const shade=new T.MeshBasicMaterial({map:tex(64,128,c=>{c.filter='blur(5px)';c.fillStyle='rgba(12,9,18,.75)';c.fillRect(7,8,50,112)},false),transparent:true,depthWrite:false})
 const sh=add(new T.PlaneGeometry(2.42,4.92),shade,0,.03,0);sh.rotation.x=-PI/2;sh.castShadow=false
 car.lights=(brk,rev)=>{for(let p of car.stops||[])p.visible=brk;for(let p of car.reverseLamps||[])p.visible=rev;red.emissive.setHex(brk?0xee1500:0x230000);amber.emissive.setHex(rev?0xfffedd:0)}
 return car
}
function pose(o,x,z,a,flat=false,real=false){
 if(real){
  o.position.set(x,ground(x,z)+.045,z)
  o.rotation.set(Math.atan(gradient(x,z,a,1.42)),-a,Math.atan(gradient(x,z,a+PI/2,.83)),'YXZ')
  return
 }
 if(flat){o.position.set(x,.018,z);o.rotation.set(0,-a,0);return}
 o.position.set(x,height(z)+.018,z)
 const slope=Math.atan((height(z-1)-height(z+1))/2)
 o.rotation.set(slope*cos(a),-a,slope*sin(a),'YXZ')
}
export function initView(screen,mirror,override=null){
 const renderer=override||new T.WebGLRenderer({canvas:screen,antialias:true,powerPreference:'high-performance',alpha:false})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.065,1250),rear=new T.PerspectiveCamera(23,3.8,.15,820)
 const ambient=new T.HemisphereLight(0xfff7f0,0xd2c7d0,1.86),sun=new T.DirectionalLight(0xffeed3,2.42)
 scene.add(ambient,sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-41,right:41,bottom:-41,top:41,near:.5,far:170})
 sun.shadow.normalBias=.027;sun.shadow.bias=-.0002;sun.shadow.camera.updateProjectionMatrix()
 const {water,marks}=makeWorld(scene)
 const lights=lighting(renderer,scene,camera,ambient,sun)
 let player,chosen=-1,stadt,real,flowPool=[]
 const traffic=[0xd5dfe6,0xc83518,0x252833,0x77aab8,0xf6f5f2,0xaec5d9,0xb73924].map((c,i)=>({mesh:npc(scene,i),s:132+164*i,v:7.8}))
 parked.forEach(([s,d],i)=>{let o=road(s,d);pose(npc(scene,12+i),o.x,o.z,o.a)})
 const coast=scene.children.filter(n=>!n.isLight&&n!==sun.target)
 const mc=mirror.getContext('2d',{alpha:false});mirror.width=536;mirror.height=136
 const interior=trim(scene,mirror),film=cameraLight(renderer,scene,camera)
 let lastKey=null,lastScene=-10
 let now=0,camPitch=0,camRoll=0,nod=0,previousCar=null,glance=0
 let w,h,asp,tick=0,ox=-1111,oz=0,ratio=1
 const resize=()=>{
  w=innerWidth;h=innerHeight;asp=w/h;ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(2050000/(w*h)))
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=asp;camera.updateProjectionMatrix()
 }
 resize()
 function simulate(c,dt){
  if(c.i!==5)return
  for(const t of traffic){
   const f=mod(t.s-c.s,TOTAL)
   const blocking=c.d<-.14&&f<22
   t.s=mod(t.s-(blocking?Math.max(0,Math.min(t.v,(f-5)*.8)):t.v)*dt,TOTAL)
   if(Math.min(f,TOTAL-f)<4.03&&Math.abs(c.d+1.9)<1.76)c.error='Contact avec une autre voiture. Reste sur la voie de droite.'
  }
 }
 function render(c,mode,time,look=0){
  if(renderer.software){
   const still=Math.abs(c.v)<.033&&Math.abs(c.acc)<.18&&Math.abs(look-glance)<.003
   const key=[mode,c.weather,c.hand,c.run,c.gear,innerWidth,innerHeight].join()
   if(still!==renderer.still){renderer.still=still;renderer.resize=true}
   else if(still&&time-lastScene<.165&&c===previousCar&&lastKey===key)return
   lastKey=key;lastScene=time
  }
  tick++
  const urban=c.i===6
  const glHeight=c.real?(z,x)=>ground(x,z):urban?()=>0:height
  if(chosen!==c.car.id){
   if(player){
    scene.remove(player);const mats=new Set()
    player.traverse(n=>{if(n.isMesh){n.geometry.dispose();for(let m of [].concat(n.material))mats.add(m)}})
    mats.forEach(m=>{m.map?.dispose();m.dispose()})
   }
   player=model(scene,c.car.color,c.car);chosen=c.car.id;ox=-1111
  }
  if(urban&&c.real&&!real){
   real=actual(scene,renderer.software?340:451)
   for(const [dist,id] of [[1124,1],[1132,3],[1157,0]]){
    const t=streets.find(r=>r.name==='Olbrichweg'&&r.z>=dist&&r.v<=dist)
    if(!t)continue
    const l=(dist-t.z)/t.dz,side=t.w+1.39
    const px=t.x+t.dx*l-t.dz*side,pz=t.z+t.dz*l+t.dx*side
    if(nearest(px,pz).inside)continue
    const vehicle=npc(scene,24+id)
    real.group.add(vehicle)
    pose(vehicle,px,pz,t.a,false,true)
    vehicle.position.y+=.01
   }
  }
  if(urban&&!c.real&&!stadt)stadt=city3(scene)
  if(stadt)stadt.group.visible=urban&&!c.real
  if(real)real.group.visible=!!(urban&&c.real)
  if(stadt||real){
   for(let n of coast)n.visible=!urban
   for(let v of flowPool)if(v)v.visible=false
   if(urban){
    ;(c.real?real:stadt).update(c)
    for(let [j,t] of c.flow.cars.entries()){
     if(Math.hypot(t.x-c.x,t.z-c.z)>215)continue
     const key=t.id??j,v=flowPool[key]??(flowPool[key]=npc(scene,key))
     v.visible=true;pose(v,t.x,t.z,t.a,true,c.real)
     v.brakeLights.visible=!!t.braking
    }
   }
  }
  if(lights.prepare(c))ox=-1111
  if(w!==innerWidth||h!==innerHeight)resize()
  traffic.forEach(t=>{let o=road(t.s,-1.9);t.mesh.visible=c.i===5;if(t.mesh.visible)pose(t.mesh,o.x,o.z,o.a+PI)})
  marks.visible=c.i===4
  water.uniforms.time.value=time
  const postcard=mode===1&&c.postcard&&asp>1.08?Math.max(0,1-Math.abs(c.v)/15):0
  const rearview=mode===3,third=mode===1, driver=mode===0
  const {x,z,a}=c,up=glHeight(z,x),v=Math.abs(c.v),lateral=driver?-.29:-1.48*postcard,dx=sin(a),dz=-cos(a),back=third?(asp<1?8.3:6.95-.85*postcard):driver?.18:rearview?2.08:.18
  const slope=c.real?Math.atan(gradient(x,z,a,3.8)):Math.atan((glHeight(z-1)-glHeight(z+1))*.5)*cos(a)
  const elevation=third?2.38-1.11*postcard:driver?1.27+(c.car.high-1.42)*.74:rearview?1.13:1.18
  // Follow the average grade under the wheels. Body pitch and head movement
  // have separate damping so a road seam never jerks the horizon.
  const dt=Math.max(.001,Math.min(.25,time-now)),snap=c!==previousCar
  const settle=rate=>snap?1:1-Math.exp(-rate*dt)
  now=time;previousCar=c
  camPitch+=(slope-camPitch)*settle(13)
  camRoll+=(-c.steer*Math.min(.033,v*.005)-camRoll)*settle(8)
  nod+=(clamp(c.acc*.003,-.023,.014)-nod)*settle(10)
  glance+=(look-glance)*settle(16)
  const jiggle=c.run?.0011*sin(time*76)*(c.rpm<670||c.lug>.25?8:1):0
  const atx=x-back*dx+lateral*cos(a),atz=z-back*dz+lateral*sin(a)
  camera.position.set(atx,glHeight(atz,atx)+elevation+jiggle,atz)
  camera.fov=third?52-5*postcard:rearview?58:clamp(2*Math.atan(Math.tan(.814)/asp)*180/PI,46,78)+Math.min(3,v*.13)
  interior.set(c,slope,mode)
  interior.group.position.set(atx,glHeight(atz,atx)+elevation,atz)
  if(mode===2){
   camera.position.x+=dx*.794;camera.position.z+=dz*.794
   camera.position.y+=.103+.794*slope
  }
  camera.rotation.set(rearview?-camPitch-.265:camPitch+(third?-.186+.115*postcard:driver?-.053:-.098)+nod+c.rough*.014*sin(time*31),-a+(rearview?PI:glance-.092*postcard),camRoll,'YXZ')
  camera.setViewOffset(w,h,0,driver?h*(asp<1?.095:.055):0,w,h)
  pose(player,x,z,a,urban,c.real);player.lights(c.brake>.03||c.hand,c.gear<0)
  player.visible=third
  if(third)for(let spoke of player.spokes||[])spoke.rotation.x=-c.dist/.342
  if(Math.hypot(x-ox,z-oz)>6||tick===1||(third||c.i>=5)&&tick%5===1){
   ox=x;oz=z;sun.target.position.set(x+dx*16,up,z+dz*16)
   lights.sunPosition();renderer.shadowMap.needsUpdate=true
  }
  film.position(c)
  if(renderer.software)renderer.weather=c.weather||0
  if(driver&&(tick%4===1||tick<3||snap)){
   interior.group.visible=false
   rear.position.set(x-1.6*dx,glHeight(z-1.6*dz,x-1.6*dx)+1.4,z-1.6*dz)
   rear.rotation.set(-slope-.083,-a+PI,0,'YXZ')
   if(renderer.software)renderer.render(scene,rear,mirror)
   else{
    renderer.setViewport(0,0,Math.min(w,480),Math.min(w,480)/3.94)
    renderer.render(scene,rear)
    let r=Math.round(Math.min(w,480)*ratio)
    mc.drawImage(screen,0,screen.height-Math.floor(r/3.94),r,Math.floor(r/3.94),0,0,536,136)
    renderer.setViewport(0,0,w,h)
   }
   interior.reflect();interior.group.visible=true
  }
  if(!renderer.software){
   const keep=interior.group.visible
   interior.group.visible=false
   lights.shine(c,time,w,h)
   interior.group.visible=keep
  }
  film.draw(c)
 }
 return {simulate,render,renderer,sunlight:film.data}
}
