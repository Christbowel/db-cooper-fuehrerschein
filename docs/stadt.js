import {realPlaces,guide,geoTick} from './geo.js'
import {parked} from './parking.js'
// Plan de jeu à échelle réduite. Axe local -Z vers l’ouest, +X vers le nord.
const PI=Math.PI, {sin,cos,hypot}=Math
const clip=(v,l=0,h=1)=>Math.max(l,Math.min(v,h))
export const bend=1800,radius=240,end=2*bend+PI*radius
export const rows=[-100,110,310,510],cols=[-200,0,240,480]
const rNames=['Neckarstraße','Kasinostraße','Feldbergstraße','Berliner Allee']
const cNames=['Hügelstraße','Rheinstraße','Bleichstraße','Bismarckstraße']
export const places=[
 {name:'Stadtmitte',desc:'Centre-ville · départ sur la Rheinstraße',x:1.95,z:38,a:0},
 {name:'Hauptbahnhof',desc:'Gare · à proximité de la sortie de ville',x:1.95,z:-433,a:0},
 {name:'Accès à l’A5',desc:'Départ sur la bretelle, avant l’insertion',x:1.95,z:-667,a:0},...realPlaces
]
const smooth=(a,b,v)=>{let t=clip((v-a)/(b-a));return t*t*(3-2*t)}
export function lanes(s){
 const t=Math.min(s,end-s),u=smooth(570,825,t),shift=s<1800?-8*u*(1-smooth(1120,1540,t)):0
 const width=4.64+3.86*u,extra=s<1800?Math.max(0,4.64-shift-width)*(1-smooth(995,1135,t)):0
 return {u,shift,width,extra,limit:t<565?50:t<815?70:t<1120?90:120}
}
export function axis(s,d=0){
 if(s<bend)return {x:lanes(s).shift+d,z:-s,a:0}
 if(s>end-bend)return{x:480-d,z:s-end,a:PI}
 const a=(s-bend)/radius
 return{x:radius-(radius-d)*cos(a),z:-bend-(radius-d)*sin(a),a}
}
export const walk=10.5
export function skipRow(j,d,x){
 if(j===0&&d===1)return Math.abs(x)<35
 if(j===3&&d===-1)return Math.abs(x)<35||x>367
 return cols.some(k=>Math.abs(k-x)<35)
}
export function skipCol(x,d,s){
 if(x===480&&s>420||x===0&&d>0&&s>385&&s<490)return true
 if(x===-200&&d===-1||x===480&&d===1)return false
 return rows.some(y=>Math.abs(s-y)<21)
}
export const backs=[]
for(let x=-174;x<470;x+=20)if(Math.abs(x)>45&&Math.abs(x-388)>24)backs.push([x,152,0])
backs.push([-16,172,0],[4,172,0],[24,172,0])
for(let s=-78;s<533;s+=19.3)backs.push([-250,-s,PI/2])
for(let s=-78;s<420;s+=19.3)backs.push([530,-s,PI/2])
export const controls=[]
for(const [i,t] of rows.entries())for(const [j,x] of cols.entries()){
 const light=i>0&&i<3&&j>0&&j<3||j===1&&i===3
 controls.push({x,z:-t,light,offset:(i*6+j*4)%22})
}
export function phase(j,vertical,time){
 const f=(time+j.offset+(vertical?0:11))%22
 return f<8?'green':f<10?'amber':'red'
}
export function locate(x,z){
 let s=z< -bend?bend+radius*Math.atan2(-z-bend,radius-x):x<240?-z:end+z
 let info=lanes(s),p=axis(s),d=(x-p.x)*cos(p.a)+(z-p.z)*sin(p.a),h=Math.min(s,end-s)
 if(h>530&&z< -530){
  return {...info,s,d,a:p.a,h,inside:d<=info.width+info.extra&&d>=-info.width&&!(info.u>.79&&Math.abs(d)<.71),
  name:h<622?(s<end/2?'Rheinstraße':'Bismarckstraße'):h<1005?'A 672 · Darmstadt':'A 5 · Frankfurt',junction:false}
 }
 let ix=0,iz=0
 for(let j=1;j<4;j++){
  if(Math.abs(x-cols[j])<Math.abs(x-cols[ix]))ix=j
  if(Math.abs(-z-rows[j])<Math.abs(-z-rows[iz]))iz=j
 }
 const dx=x-cols[ix],dz=z+rows[iz],wx=ix===1||ix===3?4.64:4.15
 const vertical=Math.abs(dx)<Math.abs(dz)
 const inside=(Math.abs(dx)<wx&&z<=104.3&&z>=((ix===1||ix===3)?-532:-514.3))||(Math.abs(dz)<4.35&&x>=-204.15&&x<484.48)
 const junction=Math.max(Math.abs(dx),Math.abs(dz))<9
 return {s,d:vertical?dx:dz,h,a:vertical?0:PI/2,u:0,limit:vertical&&(ix===1||ix===3)?50:30,inside,junction,name:vertical?cNames[ix]:rNames[iz]}
}
export function probe(c){
 const road=locate(c.x,c.z),f=cos(c.a-road.a)
 const vertical=Math.abs(cos(c.a))>.707
 const dir=vertical?Math.sign(cos(c.a)):Math.sign(sin(c.a))
 let near=null
 if(road.h<585)for(let j of controls){
  const gap=(vertical?c.z-j.z:j.x-c.x)*dir-9.6
  if(Math.abs(vertical?c.x-j.x:c.z-j.z)>5||gap< -1.5||gap>78||near&&near.gap<gap)continue
  if(j.light||!vertical&&[0,240].includes(j.x))near={gap,j,signal:j.light?phase(j,vertical,c.time):'stop'}
 }
 const against=road.u>.8&&f*road.d<0
 return {road,near,against,forward:f>0}
}
export function cityTick(c,dt){
 if(c.real){
  geoTick(c,dt)
  if(dt&&parked(c.x,c.z,c.a,c.car.length||4.3))c.bump('Choc contre une voiture garée. Garde plus de distance latérale.')
  return
 }
 const r=locate(c.x,c.z);c.s=r.s;c.d=r.d;c.street=r
 const dx=sin(c.a),dz=-cos(c.a)
 let off=!r.inside
 if(!off)for(const l of [-1.77,1.77])for(const w of [-.84,.84]){
  if(!locate(c.x+dx*l-dz*w,c.z+dz*l+dx*w).inside)off=true
 }
 if(off){c.bump(r.h>730?'Choc contre la glissière. Vérifie la trajectoire avant de changer de voie.':'Choc contre le trottoir. Ralentis avant de tourner.');c.flow.update(c,dt);return}
 const {near,against}=probe(c)
 if(against&&c.v>1)c.notify('Contresens sur l’autoroute ! Immobilise-toi.',.8)
 if(near){
  if(near.gap>0&&near.gap<4&&c.stopped>.5)c.obeyed=near.j
  if(near.gap<=0&&near.gap> -1&&c.v>0&&c.passed!==near.j){
   c.passed=near.j
   if(near.signal==='red'||near.signal==='stop'&&c.obeyed!==near.j){
    c.faults++;c.notify(near.signal==='red'?'Feu rouge franchi.':'Stop non marqué.',3)
   }
  }
 }else{c.passed=null;c.obeyed=null}
 c.flow.update(c,dt)
}
export function flow(){
 const cars=[]
 for(let side of [-1,1]){
  for(let i=0;i<18;i++)cars.push({id:cars.length,s:side===1?150+i*221:end-145-i*221,side,lane:i%3===0?0:1,v:7})
 }
 function update(c,dt){
  for(const t of cars){
   const {u,limit}=lanes(t.s),l=t.lane?6.39:2.55
   const dest=t.side*(1.97+(l-1.97)*u)
   t.d=dest
   const p=axis(t.s,t.d),p2=axis(t.s+.7,t.d)
   Object.assign(t,p);t.a=Math.atan2(p2.x-p.x,p.z-p2.z)+(t.side<0?PI:0)
   let speed=limit/3.6*(t.lane?.77:.95)
   if(t.cap)speed=Math.min(speed,t.cap)
   if(limit<=50){
    for(let j of controls)if(j.light&&Math.abs(j.x-p.x)<5){
     const gap=(p.z-j.z)*Math.sign(cos(t.a))-10.3
     if(gap>0&&gap<50&&phase(j,true,c.time)!=='green')speed=Math.min(speed,gap*.86)
    }
   }
   const ahead=(c.x-p.x)*sin(t.a)-(c.z-p.z)*cos(t.a),side=Math.abs((c.x-p.x)*cos(t.a)+(c.z-p.z)*sin(t.a))
   if(ahead>0&&ahead<60&&side<2.1)speed=Math.min(speed,Math.max(0,ahead-6)*.78)
   for(let q of cars)if(q!==t&&q.side===t.side&&(t.lane===q.lane||u<1)){
    const gap=(q.s-t.s)*t.side
    if(gap>0&&gap<60)speed=Math.min(speed,Math.max(0,gap-6)*.75)
   }
   t.braking=speed<t.v-.22||t.v<.35
   t.v+=clip(speed-t.v,-dt*7,dt*2.85)
   t.s+=t.v*t.side*dt
   if(t.s>end+65)t.s=-65
   if(t.s< -65)t.s=end+65
   if(Math.abs(ahead)<4.01&&side<1.78)if(ahead>0)t.v=0;else if(c.v>t.v+.3)c.bump('Contact avec une autre voiture. Vérifie tes rétroviseurs et laisse plus de distance.')
  }
 }
 return{cars,update}
}
export function navigation(c){
 if(c.real)return guide(c)
 const {road:r,near,forward,against}=probe(c),v=c.v*3.6
 if(against)return 'Contresens · Arrête-toi'
 if(near&&near.signal!=='green'&&near.gap>0)return (near.signal==='stop'?'Stop':near.signal==='red'?'Feu rouge':'Feu orange')+' à '+Math.ceil(near.gap)+' m'
 if(v>r.limit+3)return 'Ralentis · Limite de '+r.limit+' km/h'
 if(r.s>765&&r.s<1136&&forward&&r.d>8.3)return 'Insertion · Contrôle et rejoins la voie de gauche si elle est libre.'
 if(r.h>565&&r.h<1020&&!forward&&r.s<end/2)return 'Sortie · Darmstadt Zentrum'
 if(r.s>end-1060&&forward&&r.h>565)return 'Ausfahrt · Darmstadt Zentrum'
 if(r.h>=1090)return 'A 5 · '+(forward?'Retour par Darmstadt Nord':'Retour par Darmstadt Mitte')
 if(r.h>560)return 'A 672 · Direction A 5'
 if(Math.abs(c.x)<6&&cos(c.a)>.7)return 'A 5 · Tout droit sur la Rheinstraße'
 return r.name+' · '+r.limit+' km/h'
}
