import assert from 'node:assert/strict'
import {Car,clamp} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
import {catalog,prepare,evaluate} from '../docs/course.js'
import {assessment} from '../docs/assessment.js'
import {point,locate} from '../docs/route.js'
const dt=1/60,{sin,cos,atan2,abs,min,max,sqrt,PI}=Math
const wrap=a=>{while(a>PI)a-=2*PI;while(a< -PI)a+=2*PI;return a}
const driving=assessment(null,catalog.length)
const only=process.argv.slice(2).map(Number)
function bends(r){
 for(const [i,p] of r.pts.entries()){
  let j=i,k=i
  while(j>0&&p.s-r.pts[j].s<9)j--
  while(k<r.pts.length-1&&r.pts[k].s-p.s<9)k++
  const a=r.pts[j],b=r.pts[k]
  p.bend=j===i||k===i?0:abs(wrap(atan2(b.x-p.x,p.z-b.z)-atan2(p.x-a.x,a.z-p.z)))
 }
}
export function run(n,id=0,mistake=null){
 const c=new Car(6,fleet[id],3);prepare(c,n);driving.start(c,false)
 const R=catalog[n-1].rules
 let shift=0,want=0,hold=0,t=0
 const step=k=>{c.tick(dt,{gas:0,clutch:0,steer:0,brake:0,...k});evaluate(c,dt,k.look||0);driving.check(c,0);t+=dt}
 const wait=(s,k)=>{for(let j=0;j<s/dt&&!c.error;j++)step(k)}
 c.contact();wait(.3,{clutch:1});c.motor();wait(.9,{clutch:1});c.shift(1)
 c.blink=-1;c.turn=0;wait(.5,{clutch:1,look:.85});c.park()
 const gearFor=v=>v<4.2?1:v<7.8?2:v<11.5?3:v<16?4:min(c.car.max,5)
 while(!c.done&&!c.error&&t<1800){
  const r=c.route
  if(!r.pts[0].bend&&r.pts[0].bend!==0)bends(r)
  const at=locate(r,c,c.m.k),s=at.s,v=c.v,rest=r.len-s
  const Ld=max(6.5,v*1.25)
  let p=point(r,s+Ld)
  for(let e=Ld;e<Ld+25&&((p.x-c.x)*sin(c.a)-(p.z-c.z)*cos(c.a))<Ld*.6;e+=1)p=point(r,s+e)
  const alpha=wrap(atan2(p.x-c.x,c.z-p.z)-c.a),kappa=2*sin(alpha)/Ld
  const steer=clamp(atan2(kappa*c.car.base,1)/.55*(1+.012*v*v),-1,1)
  let goal=(c.street?.limit||50)/3.6-(R.strict?2.2:1.4)
  for(const q of r.pts){
   const d=q.s-s
   if(d<-9)continue
   if(d>140)break
   const vb=q.bend>1.6?1.9:q.bend>1.2?2.4:q.bend>.6?4:q.bend>.3?7:99
   goal=min(goal,sqrt(vb*vb+2*1.6*max(0,d-6)),d<0?vb:99,sqrt((q.limit/3.6-1.4)**2+2*1.4*max(0,d-25)))
  }
  const L=c.signal
  let near=false
  if(L&&L.signal!=='green'&&L.gap>-.5&&!(L.signal==='amber'&&L.gap<v*v/7))goal=min(goal,sqrt(2*2*max(0,L.gap-3)))
  for(const o of c.flow.cars){const dx=o.x-c.x,dz=o.z-c.z,f=dx*sin(c.a)-dz*cos(c.a),side=abs(dx*cos(c.a)+dz*sin(c.a));if(f>0&&f<28&&side<6&&cos(o.a-c.a)<=.5){goal=0;near=true}
   if(f>0&&f<80&&side<2.2&&cos(o.a-c.a)>.5){goal=min(goal,max(0,o.v+(f-12-1.3*v)*.3),sqrt(2*2.2*max(0,f-11)));if(f<9)near=true}}
  if(R.halt)for(const mark of r.marks)if(!c.m.halted.has(mark))goal=min(goal,mark-s>-20?sqrt(2*1.4*max(0,mark-s)):99)
  goal=min(goal,sqrt(2*1.3*max(0,rest-12)))
  const turn=r.turns.find(u=>u.dir&&u.s>s-4)
  if(turn&&turn.s-s<60&&mistake!=='blink'&&c.blink!==turn.dir){c.blink=turn.dir;c.turn=0}
  const look=turn&&turn.s-s<55?-turn.dir*.85:0
  const stopping=goal<.6
  want=gearFor(v)
  if(stopping&&v<.25){
   hold+=dt
   if(c.gear!==1&&rest>22&&c.clutch>.9)c.shift(1)
   if(rest<22&&c.gear!==0&&c.clutch>.9)c.shift(0)
   if(rest<22&&!c.hand&&hold>.3)c.park()
   step({clutch:1,brake:.5,look});continue
  }
  hold=0
  if(!c.run){if(c.gear)c.shift(0);c.motor();step({clutch:1,brake:.5});continue}
  if(shift<=0&&want!==c.gear&&c.gear>0&&!(want<c.gear&&v>gearFor(v)*4))shift=.45
  if(shift>.15&&shift<.3)c.shift(want)
  if(c.gear===0&&!stopping)c.shift(1)
  const crawl=c.gear===1&&v<2.5
  step({clutch:shift>0||stopping&&v<3?1:0,gas:shift>0||stopping?0:clamp((goal-v)*.45+(crawl?.3:.06),0,R.eco?.45:.75),brake:clamp((v-goal)*.3,0,near?1:.42),steer,look})
  shift-=dt
 }
 return {c,t}
}
const list=only.length?only:catalog.map((_,i)=>i+1).filter(n=>n>20)
let km=0,time=0
for(const n of list){
 const {c,t}=run(n)
 assert(c.done&&!c.error,n+' '+catalog[n-1].name+': '+c.error+' log '+c.m.log.join(',')+' s='+locate(c.route,c,c.m.k).s.toFixed(0)+'/'+c.route.len.toFixed(0)+' tip '+c.m.tip)
 km+=c.dist/1000;time+=t
 console.log('PASS',n,catalog[n-1].name,(c.dist/1000).toFixed(2)+' km',(t/60).toFixed(1)+' min',c.faults+' faute(s)',c.m.log.join(','))
}
if(!only.length){
 const {c}=run(22,0,'blink')
 assert(c.error&&c.m.log.includes('Clignotant oublié'),'blink mistake '+c.error)
 console.log('PASS',list.length,'route lessons,',km.toFixed(1),'km,',(time/60).toFixed(0),'min of driving')
}
{
 const c=new Car(6,fleet[0],3)
 Object.assign(c,{run:true,ignition:true,hand:false,gear:2,v:6,rpm:1600})
 let knocks=0
 for(let i=0;i<60*8&&!c.error;i++){c.tick(dt,{gas:.3,clutch:0,steer:1,brake:0});if(c.knock){knocks++;c.knock=0}}
 assert(!c.error&&c.bumps>0&&knocks>0&&c.faults>=c.bumps,'kerb '+c.error+' '+c.bumps)
 console.log('PASS kerb contact keeps the drive going:',c.bumps,'knock(s),',c.faults,'fault(s)')
}
