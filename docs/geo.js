import {underlay,annotate} from './ortho.js'
import {town} from './darmstadt-data.js'
const {cos,sin,hypot,atan2,round,min,max,abs}=Math
const clip=(v,l,h)=>max(l,min(h,v))
const grid=new Map
function register(r){
 const x0=Math.floor((min(r.x,r.u)-18)/52),x1=Math.floor((max(r.x,r.u)+18)/52)
 const z0=Math.floor((min(r.z,r.v)-18)/52),z1=Math.floor((max(r.z,r.v)+18)/52)
 for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
  const k=i*10000+j
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(r)
 }
}
export const streets=[]
for(const [name,n,one,limit,fast,coords,measured] of town.roads){
 const w=measured||max(one?2.45:3.34,n*(fast?1.86:1.55)+.51)
 for(let j=1;j<coords.length;j++){
  const [x,z]=coords[j-1],[u,v]=coords[j],len=hypot(u-x,v-z)
  if(len<.1)continue
  let a=atan2(u-x,z-v)
  const r={x,z,u,v,len,a,dx:sin(a),dz:-cos(a),name,n,one,w,fast,limit}
  register(r);streets.push(r)
 }
}
export function nearest(x,z){
 let best,dist=Infinity,inside=false,d=0
 const list=grid.get(Math.floor(x/52)*10000+Math.floor(z/52))
 if(list)for(let r of list){
  const u=x-r.x,v=z-r.z,s=u*r.dx+v*r.dz,t=clip(s,0,r.len)
  const gap=(u-r.dx*t)**2+(v-r.dz*t)**2
  if(gap<(r.w+.33)**2)inside=true
  if(gap<dist){dist=gap;best=r;d=v*r.dx-u*r.dz}
 }
 return {inside,r:best,d}
}
export const paths=town.runs.map((run,id)=>{
 const lights=[],list=[]
 let l=0
 for(let j=0;j<run.length-1;j++){
  let [x,z,hasLight,limit,two]=run[j],[u,v]=run[j+1]
  const len=hypot(u-x,v-z)
  if(len<.05)continue
  const a=atan2(u-x,z-v),r=nearest((x+u)/2,(z+v)/2).r
  const t={x,z,u,v,a,s:l,len,limit,two,n:r?.n||1,w:r?.w||3}
  list.push(t)
  if(hasLight&&id<2)lights.push({...t,offset:(lights.length*7+id*9+2)%22})
  l+=len
 }
 return {list,l,lights}
})
export function sample(index,s,offset=0){
 const {list,l}=paths[index]
 s=clip(s,0,l)
 let lo=0,hi=list.length
 while(lo+1<hi){const j=(lo+hi)>>1;if(list[j].s>s)hi=j;else lo=j}
 const r=list[lo],t=(s-r.s)/r.len
 return {x:r.x+(r.u-r.x)*t+cos(r.a)*offset,z:r.z+(r.v-r.z)*t+sin(r.a)*offset,a:r.a,r}
}
// Blender draws lane boundaries at -w + j * 2w/n. Use the centre of
// the rightmost lane on two-way roads, including four-lane approaches.
function laneOffset(r,two=r.two){
 const n=Math.max(1,r.n)
 return two?r.w*(n-1)/n:n%2?0:r.w/n
}
export const realPlaces=[
 ['Stadtmitte','Mathildenplatz · itinéraire de 4,2 km vers l’A5',0,76],
 ['Rheinstraße','Grande avenue vers l’ouest et l’A 672',0,790],
 ['Hauptbahnhof','Goebelstraße · quartier de la gare',2,27],
 ['A 672','Échangeur de Darmstadt vers l’A5',0,2840]
].map(([name,desc,path,m])=>{
 const {r}=sample(path,m)
 const {x,z,a}=sample(path,m,laneOffset(r))
 return {name,desc,x,z,a,real:true}
})
// Keep the additional viewpoints exactly on their respective street centrelines.
for(const [name,desc,street,px,pz,reverse] of [
 ['Mathildenhöhe','Olbrichweg · montée vers le Hochzeitsturm','Olbrichweg',536,1094,true],
 ['Residenzschloss','Landgraf-Georg-Straße · vers le Schlossgraben','Landgraf-Georg-Straße',135,597,false],
 ['Luisenplatz','Rheinstraße · approche ouest, avant le tunnel','Rheinstraße',34,-160,false]
]){
 let best=null,dist=Infinity
 for(const r of streets)if(r.name===street){
  const u=clip((px-r.x)*r.dx+(pz-r.z)*r.dz,0,r.len)
  const x=r.x+u*r.dx,z=r.z+u*r.dz,d=hypot(px-x,pz-z)
  if(d>=dist||(street==='Rheinstraße'&&r.dz<0))continue
  dist=d
  const side=(reverse?-1:1)*(laneOffset(r,!r.one))
  best={name,desc,x:x-side*r.dz,z:z+side*r.dx,a:r.a+(reverse?Math.PI:0),real:true}
 }
 realPlaces.push(best)
}
export const lamps=paths.flatMap(p=>p.lights)
export const lightColor=(t,time)=>{let u=(time+t.offset)%22;return u<12?'green':u<14?'amber':'red'}
function aheadLight(c){
 let near=Infinity,lamp
 for(let t of lamps){
  const x=t.x-c.x,z=t.z-c.z,fd=x*sin(c.a)-z*cos(c.a)
  if(fd< -1.5||fd>85||fd>near||cos(c.a-t.a)<.46||abs(x*cos(c.a)+z*sin(c.a))>t.w+2)continue
  lamp=t;near=fd
 }
 return lamp?{lamp,gap:near,signal:lightColor(lamp,c.time)}:null
}
export function geoFlow(c){
 const cars=[]
 for(const k of [0,1,2]){
  const path=paths[k]
  for(let s=[96,39,62][k];s<path.l;s+=k===0?119:k===1?138:134){
   const t=sample(k,s)
   if(hypot(t.x-c.x,t.z-c.z)>14)cars.push({s,k,offset:laneOffset(t.r),id:cars.length,v:6,...t})
  }
 }
 function update(c,dt){
  for(const t of cars){
   const path=paths[t.k]
   const {r}=sample(t.k,t.s)
   const preferred=laneOffset(r)
   t.offset+=clip(preferred-t.offset,-dt*1.72,dt*1.72)
   const offset=clip(t.offset,0,r.w-1.11)
   const p=sample(t.k,t.s,offset),f=sample(t.k,t.s+1,offset)
   t.x=p.x;t.z=p.z;t.a=f.x===p.x&&f.z===p.z?p.a:atan2(f.x-p.x,p.z-f.z)
   const dx=c.x-p.x,dz=c.z-p.z,forward=dx*sin(t.a)-dz*cos(t.a),side=abs(dx*cos(t.a)+dz*sin(t.a))
   let target=min(r.limit,t.k===0&&t.s>3560?68:112)*(.71+t.id%4*.048)/3.6
   if(t.k===0&&t.s>545&&t.s<749)target=4.5
   for(let j of path.lights){
    const gap=j.s-t.s
    if(gap>0&&gap<60&&lightColor(j,c.time)!=='green')target=min(target,max(0,(gap-4)*.78))
   }
   if(forward>0&&side<2.24){
    target=min(target,max(0,(forward-6.8)*.72),Math.sqrt(12*max(0,forward-6.1)))
    if(forward>4.5&&forward<7&&cos(c.a-t.a)>.7)t.v=min(t.v,max(0,forward-5))
   }
   for(let other of cars)if(other!==t&&other.k===t.k){
    const gap=other.s-t.s
    if(gap>0&&gap<55)target=min(target,max(0,(gap-6.8)*.75),Math.sqrt(12*max(0,gap-6.3)))
   }
   t.braking=target<t.v-.22||t.v<.35
   t.v+=clip(target-t.v,-dt*8,dt*2.7)
   t.s+=t.v*dt
   if(t.s>=path.l){
    const begin=path.list[0]
    if(hypot(begin.x-c.x,begin.z-c.z)>40)t.s=0
    else t.s=path.l
   }
   if(abs(forward)<3.95&&side<1.78&&dt){if(forward>0)t.v=0;else if(c.v>t.v+.3)c.bump('Contact avec un véhicule. Vérifie la distance et tes rétroviseurs.')}
  }
 }
 return {cars,update}
}
export function geoTick(c,dt){
 const {inside,r,d}=nearest(c.x,c.z)
 if(!inside||!r){if(dt){c.bump('Choc contre la bordure. Reviens sur la chaussée.');c.flow.update(c,dt)}return}
 c.street=r;c.d=d;c.s=c.dist
 c.signal=aheadLight(c)
 if(c.signal?.gap<=1&&c.signal.signal==='red'&&c.signal.lamp!==c.lastRed){
  c.lastRed=c.signal.lamp;c.notify('Feu rouge franchi',2.4);c.faults++
 }
 c.flow.update(c,dt)
}
export function guide(c){
 const {street:r,signal:t}=c
 if(t&&t.signal!=='green'&&t.gap>0)return (t.signal==='amber'?'Feu orange':'Feu rouge')+' à '+Math.ceil(t.gap)+' m'
 if(r.one&&cos(c.a-r.a)<-.4)return 'Sens inverse · '+r.name
 if(c.v*3.6>r.limit+3)return 'Ralentis · '+r.limit+' km/h'
 if(c.z< -3380&&c.x>82)return 'A 5 · Fin du secteur. Choisis un nouveau départ sur la carte.'
 if(r.name==='Bleichstraße'&&c.z< -275)return 'Itinéraire A 5 · À gauche, Kasinostraße'
 if(r.name==='Kasinostraße'&&c.x<130&&c.x>0)return 'Itinéraire A 5 · À droite, Rheinstraße'
 if(r.name==='Goebelstraße'&&c.x< -73)return 'À droite pour la Rheinstraße'
 if(c.z< -2875&&c.z> -3340)return 'Darmstädter Kreuz · Suis la bretelle à droite'
 return r.name+' · '+r.limit+' km/h'
}
export function plan(canvas,c,large=false){
 const x=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const zoom=large&&canvas.localView,scale=large?(zoom?.94:.154):1.04,a=large?Math.PI/2:c.a
 const X=large&&!zoom?0:c.x,Z=large&&!zoom?-1150:c.z
 const point=(u,v)=>[w/2+((u-X)*cos(a)+(v-Z)*sin(a))*scale,h*(large?.5:.66)+((v-Z)*cos(a)-(u-X)*sin(a))*scale]
 x.fillStyle='#19282d';x.fillRect(0,0,w,h)
 if(large)underlay(x,X,Z,scale)
 function path(coords,col,l){
  x.beginPath();for(let [u,v] of coords)x.lineTo(...point(u,v))
  x.strokeStyle=col;x.lineWidth=l;x.lineJoin='round';x.lineCap='round';x.stroke()
 }
 for(let r of streets){
  if(!large&&(abs(r.x-X)>r.len+230||abs(r.z-Z)>r.len+230))continue
  path([[r.x,r.z],[r.u,r.v]],large?(zoom?'#dce1db5c':'#dce1db26'):r.fast?'#74899c':'#56666d',large&&!zoom?1:max(large?1.3:4,2*r.w*scale))
 }
 if(c.route){path(c.route.pts.map(p=>[p.x,p.z]),'#3fa9ff',large?4:6);const e=c.route.pts.at(-1);x.fillStyle='#ff5a4f';x.beginPath();x.arc(...point(e.x,e.z),large?6:8,0,Math.PI*2);x.fill()}
 else path(town.runs[0],'#ffd548',large?4:6)
 if(!large){
  for(let t of c.flow.cars){x.fillStyle='#dee5e8';x.beginPath();x.arc(...point(t.x,t.z),3,0,Math.PI*2);x.fill()}
  for(let t of lamps){x.fillStyle={green:'#4de3a1',amber:'#fa4',red:'#f66'}[lightColor(t,c.time)];x.beginPath();x.arc(...point(t.x,t.z),5,0,Math.PI*2);x.fill()}
 }else{
  annotate(x,point,c,zoom)
 }
 x.save();x.translate(...point(c.x,c.z));x.rotate(c.a-a);x.beginPath();x.moveTo(0,-18);x.lineTo(13,14);x.lineTo(0,8);x.lineTo(-13,14);x.closePath();x.lineWidth=4;x.strokeStyle='#122327';x.stroke();x.fillStyle='#fff';x.fill();x.restore()
}
