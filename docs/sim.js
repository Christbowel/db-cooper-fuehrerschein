import {gradient} from './terrain.js'
import {geoFlow,geoTick} from './geo.js'
import {fleet} from './fleet.js'
import {places,flow,cityTick,locate} from './stadt.js'
export const R=56,L=408,C=Math.PI*R,TOTAL=2*(L+C)
export const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
export const mod=(a,b)=>((a%b)+b)%b
export function road(s,d=0){
 s=mod(s,TOTAL)
 if(s<L)return {x:d,z:-s,a:0}
 if(s<L+C){const a=(s-L)/R;return {x:R-(R-d)*Math.cos(a),z:-L-(R-d)*Math.sin(a),a}}
 if(s<2*L+C)return{x:2*R-d,z:s-2*L-C,a:Math.PI}
 const a=(s-2*L-C)/R+Math.PI;return{x:R-(R-d)*Math.cos(a),z:-(R-d)*Math.sin(a),a}
}
export function local(x,z) {
 const dz=z-clamp(z,-L,0),d=R-Math.hypot(x-R,dz)
 let s,a
 if(z<-L){a=Math.atan2(-dz,R-x);s=L+R*a}
 else if(z>0){a=Math.atan2(-z,R-x)+Math.PI*2;s=2*L+C+(a-Math.PI)*R}
 else if(x<R){s=-z;a=0}
 else {s=2*L+C+z;a=Math.PI}
 return {s,d,a}
}
export const height=z=>{
 let y=clamp((-z-205)/150)
 return 7*y*y*(3-2*y)
}
export const lots=[[119,178],[738,788]]
export const inBay=s=>lots.some(([a,b])=>s>=a&&s<=b)
export const stops=[192,696,935]
export const parked=[[125,5.23],[134,5.23],[169,5.23],[745,5.23],[780,5.23]]
export const lessons=[
 ['Premier démarrage','Démarre, trouve le point de patinage et parcours 20 m en première.',62,1.83,0,20],
 ['Passage en deuxième','Pars en première, passe la deuxième puis stabilise la vitesse entre 24 et 30 km/h.',68,1.83,1,0],
 ['Arrêt au stop','Arrête-toi avant la bande blanche, à moins de 3 m, puis passe au point mort.',143,1.83,2,192],
 ['Démarrage en côte','Utilise le frein à main pour parcourir 15 m en montée sans reculer de plus de 50 cm.',275,1.83,0,15],
 ['Marche arrière','Recule dans la place balisée, immobilise la voiture et serre le frein à main.',160,5.22,0,149],
 ['Conduite libre','Explore la boucle de la Riviera à ton rythme, avec la circulation en sens inverse.',62,1.83,0,0],
 ['Darmstadt','Centre-ville, carrefours, accès à l’A5 et retour en ville.',0,0,0,0]
]
const ratios=[0,3.54,1.98,1.32,.98,.79,.64],step=(a,b,r)=>a+clamp(b-a,-r,r)
export class Car{
 constructor(i=0,car=fleet[0],startIndex=0){
  const [, ,s,d,g]=lessons[i],t=road(s,d)
  Object.assign(this,{i,car,heat:20,wear:0,driveWarn:0,lug:0,grind:0,rough:0,faults:0,startIndex,...t,s,d,gear:g,rpm:g===1?1500:g===2?2050:0,v:g===1?3.3:g===2?8.1:0,run:!!g,ignition:!!g,crank:0,hand:!g,clutch:0,gas:0,brake:0,steer:0,blink:0,time:0,stall:false,stalls:0,stable:0,far:0,done:false,error:'',warn:'',wt:0,acc:0,start:0,dist:0,grade:0,turn:0,stopped:0,legalStop:false,hit:0,rev:192-s-car.length*.5})
  if(i===6){
   Object.assign(this,places[startIndex])
   if(this.real){this.flow=geoFlow(this);geoTick(this,0);return}
   this.flow=flow();this.street=locate(this.x,this.z)
   this.flow.update(this,0)
  }
 }
 notify(msg,t=1.8){this.warn=msg;this.wt=t}
 bump(msg){
  const speed=Math.abs(this.v)
  Object.assign(this,{x:this.px??this.x,z:this.pz??this.z,a:this.pa??this.a,v:-Math.sign(this.v)*Math.min(.5,speed*.12),steer:0})
  if(this.hit<=0){this.knock=Math.min(1,.3+speed/9);this.bumps=(this.bumps||0)+1;this.faults++;this.notify(msg,2.6)}
  this.hit=.7
 }
 contact(){
  if(this.ignition&&Math.abs(this.v)>.2)return this.notify('Immobilise la voiture avant de couper le contact.')
  this.ignition=!this.ignition
  this.run=false;this.stall=false;this.start=0;this.crank=0;this.rpm=0;this.wt=0
 }
 motor(){
  if(!this.ignition)return this.notify('Mets d’abord le contact.')
  if(this.run)return this.notify('Le moteur tourne déjà.')
  if(this.crank)return
  if(this.clutch<.9)return this.notify('Enfonce la pédale d’embrayage à fond.')
  this.crank=.54;this.stall=false;this.wt=0
 }
 shift(g){
  if(g===this.gear)return
  if(g>this.car.max)return this.notify('Cette voiture a seulement '+this.car.max+' vitesses.')
  if(this.clutch<.87){
   if(this.run){this.grind=.34;this.faults++;this.wear+=.8}
   return this.notify(this.run?'La boîte craque ! Débraye à fond avant de changer de rapport.':'Enfonce d’abord l’embrayage à fond.')
  }
  if(g<0&&Math.abs(this.v)>.3||g>0&&this.v<-.5)return this.notify('Immobilise la voiture pour changer de sens.')
  if(g>0&&this.v*ratios[g]*this.car.final*30/(.31*Math.PI)>this.car.line)return this.notify('Vitesse trop élevée pour ce rapport.')
  this.gear=g;this.wt=0
 }
 park(){if(!this.hand&&Math.abs(this.v)>.6)return this.notify('Immobilise la voiture avant de serrer le frein à main.');this.hand=!this.hand;this.wt=0}
 tick(dt,k){
  if(this.done||this.error)return
  let c=this
  c.time+=dt;c.wt-=dt;c.hit-=dt;c.start=Math.max(0,c.start-dt)
  const {power,mass,final,line,base}=c.car
  const speed=Math.abs(c.v),r=c.gear<0?-3.36:ratios[c.gear],rate=r*final/.31
  c.clutch=step(c.clutch,k.clutch,k.clutch>c.clutch?dt*6:dt*(k.drop?7:k.fine?.21:(c.clutch>.68?1.3:c.clutch<.29?1.15:c.gear===-1?.171:.40)))
  if(c.crank>0){
   if(!c.ignition||c.clutch<.86){
    c.crank=0;c.notify('Garde la pédale d’embrayage enfoncée pendant le démarrage.')
   }else{
    c.crank=Math.max(0,c.crank-dt)
    if(!c.crank){c.run=true;c.start=.4;c.rpm=480;c.wt=0}
   }
  }
  c.gas=step(c.gas,k.gas,(c.gas>k.gas?3.4:k.full?1.6:.93)*dt)
  c.brake=step(c.brake,k.brake,dt*(k.brake?2.45:4.6))
  let target=k.steer/(1+.012*speed*speed)
  c.steer=step(c.steer,target,dt*(target?1.2:1.75)/(1+.05*speed))
  const slope=(height(c.z-.6)-height(c.z+.6))/1.2
  c.grade=c.real?gradient(c.x,c.z,c.a):c.i===6?0:slope*Math.cos(c.a)
  const load=clamp((.69-c.clutch)/.56)
  c.bite=load
  const w=c.rpm*Math.PI/30,slip=w-c.v*rate
  const inert=mass/1280
  const idle=clamp((920-c.rpm)*.28,0,87)*inert
  const torqueScale=power*(.9+.1*Math.min(c.rpm/2400,1))
  const loss=1-.68*clamp((c.heat-110)/85)-.12*clamp(c.wear/100)
  c.grind=Math.max(0,c.grind-dt);c.rough=Math.max(0,c.rough-dt*1.35)
  c.driveWarn=c.run&&c.gas>.31&&(!r||c.clutch>.8)?c.driveWarn+dt:0
  c.lug=c.run&&c.gear>1&&c.rpm<1040&&c.clutch<.15&&c.gas>.14?c.lug+dt:0
  const torque=c.run?(c.rpm<line?c.gas*(133+35*Math.sin(c.rpm/1650))*torqueScale:0)+idle+((c.start>0?52:0)-12-.015*c.rpm)*inert:0
  const capacity=r?(220*power+20)*load*load*loss:0, inertia=.25*inert
  const trans=clamp((slip+torque*dt/inertia)/(dt*(1/inertia+rate*rate/mass)),-capacity,capacity)
  const friction=c.run&&r?Math.abs(slip*trans)/1000:0
  c.heat=clamp(c.heat+dt*(friction*1.17-(c.heat-20)*(.072+.002*speed)),20,240)
  c.wear=clamp(c.wear+dt*friction*(c.heat>110?.095:.009),0,100)
  if(c.run&&k.drop&&c.clutch<.49&&Math.abs(slip)>70&&Math.abs(trans)>55)c.rough=1
  const nw=Math.max(0,w+(torque-trans)*dt/inertia)
  c.rpm=c.run?Math.min(line+300,nw*30/Math.PI):c.crank?215+38*Math.sin(c.time*57):step(c.rpm,0,dt*2600)
  if(c.run&&!c.start&&c.rpm<425){
   c.run=false;c.stall=true;c.faults++;c.stalls++;c.gas=0;c.wt=0
  }
  let force=clamp(c.run?trans*rate*.93:0,-mass*6.2,mass*6.2)-.4*c.v*speed-mass*9.81*c.grade
  const grip=c.weather>=2?.78:1
  const resistance=((c.hand?8250:0)+11620*grip*c.brake+153)*inert+(c.run?0:Math.abs(rate)*65*load)
  const old=c.v
  c.v=step(c.v+force*dt/mass,0,resistance*dt/mass)
  if(c.gear<0)c.v=Math.max(-10,c.v)
  const angular=c.v*Math.tan(.55*c.steer)/base
  c.a+=angular*dt
  c.turn+=Math.abs(angular)*dt
  if(c.blink&&c.turn>.52&&Math.abs(c.steer)<.09)c.blink=0
  const beta=Math.atan(.5*Math.tan(.55*c.steer))
  c.px=c.x;c.pz=c.z;c.pa=c.a
  c.x+=Math.sin(c.a+beta)*c.v*dt;c.z-=Math.cos(c.a+beta)*c.v*dt
  c.acc=step(c.acc,(c.v-old)/dt,dt*13);c.dist+=speed*dt
  if(c.i===6){c.stopped=speed<.07?c.stopped+dt:0;cityTick(c,dt);return}
  const {s,d,a}=local(c.x,c.z);c.s=s;c.d=d
  const margin=c.car.width*.5*Math.abs(Math.cos(a-c.a))+c.car.length*.5*Math.abs(Math.sin(a-c.a))
  let impact=Math.abs(d)+margin>(d>0&&inBay(s)?6.55:4.23)
  if(parked.some(([u,l])=>Math.abs(u-s)<3.95&&Math.abs(d-l)<1.76))impact=true
  if(impact&&c.i===5)return c.bump('Choc contre le trottoir. Une faute.')
  if(impact){c.knock=.8;c.error='Tu as touché '+(d>3&&inBay(s)?'un obstacle.':'le trottoir.')+' Reprends la manœuvre plus doucement.';return}
  const dist=s-lessons[c.i][2]
  c.far=Math.max(c.far,dist)
  c.stopped=speed<.07?c.stopped+dt:0
  c.rev=192-s-c.car.length*.5
  if(c.i===0||c.i===3){
   if(c.i===3&&c.far-dist>.5)c.error='La voiture a reculé de plus de 50 cm. Garde le frein à main jusqu’au point de patinage.'
   if(dist>=lessons[c.i][5]&&c.run&&c.gear===1&&c.clutch<.1&&c.d>.85)c.done=true
  }else if(c.i===1){
   c.stable=c.gear===2&&c.run&&c.clutch<.1&&speed>=24/3.6&&speed<=30/3.6?c.stable+dt:0
   if(c.stable>=1.4)c.done=true
  }else if(c.i===2){
   if(c.rev<-.12)c.error='La voiture a franchi la ligne. Commence à freiner plus tôt.'
   else if(c.rev<=3&&c.stopped>.7&&c.gear===0&&c.run&&(c.brake>.15||c.hand))c.done=true
  }else if(c.i===4){
   if(Math.abs(s-149)<1.26&&Math.abs(d-5.22)<.48&&Math.cos(c.a)>.986&&c.gear===0&&c.hand&&c.stopped>.35)c.done=true
   if(s<144)c.error='Tu as dépassé la place. Utilise le frein dès que tu entres dans la zone.'
  }
  if(c.i<5&&c.i!==2&&c.i!==4&&dist>(c.i===1?116:78)&&!c.done)c.error='Fin de la zone d’exercice. Suis les indications du moniteur pour recommencer.'
  if(c.i===5){
   for(const u of stops){
    const gap=u-s-2.05
    if(gap>0&&gap<4&&c.stopped>.45)c.legalStop=true
    if(gap<0&&gap>-.5&&c.v>0&&!c.legalStop)c.notify('Stop franchi sans arrêt complet.',2.5)
    if(gap< -1&&gap> -2)c.legalStop=false
   }
  }
 }
}
