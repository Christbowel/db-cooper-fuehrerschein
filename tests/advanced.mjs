import assert from 'node:assert/strict'
import {assessment} from '../docs/assessment.js'
import {Car,clamp} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
import {lanes} from '../docs/stadt.js'
import {catalog,prepare,evaluate} from '../docs/course.js'
const driving=assessment(),dt=1/120
const gearFor=v=>v<4.4?1:v<8.6?2:v<12.2?3:v<17?4:5
function practice(n,id=0,solo=false,mistake=null){
 const c=new Car(catalog[n-1].world,fleet[id]);prepare(c,n);driving.start(c,solo)
 const step=(o={})=>{if(c.done||c.error)return;c.tick(dt,{gas:0,clutch:0,steer:0,brake:0,...o});evaluate(c,dt,o.look||0);driving.check(c,0)}
 const wait=(t,o={})=>{for(let j=0;j<t*120&&!c.done&&!c.error;j++)step(o)}
 const until=(p,t,o)=>{for(let j=0;j<t*120&&!p()&&!c.done&&!c.error;j++)step(o)}
 const down={clutch:1},push=.42*Math.min(1.42,c.car.mass/1280/c.car.power)
 let shift=0,g=c.gear
 function drive(goal,steerTo,o={},limit=2800){
  const ng=limit>4000?c.gear:Math.max(1,Math.min(c.car.max,gearFor(c.v)))
  const high=c.rpm>(limit>4000?3600:2300)&&c.gear<c.car.max
  if(shift<=0&&(ng>c.gear&&c.gear>0||high&&c.gear<4&&c.v>3)&&!o.brake){g=Math.max(c.gear+1,ng);shift=.44}
  if(shift>.1&&shift<.23)c.shift(g)
  step({clutch:shift>.08||goal<1.2?1:0,gas:shift>0?0:clamp((goal-c.v)*.6,0,limit<4000?(c.gear===1?.4:.6):1),brake:clamp((c.v-goal)*.3),steer:clamp((steerTo-c.a)*2.1,-1,1),...o})
  shift-=dt
 }
 if(n===16){
  c.contact();wait(.3,down);c.motor();wait(.85,down);c.shift(1)
  if(mistake!=='blink')c.blink=-1
  wait(.4,{...down,look:mistake==='look'?0:.83})
  c.park();wait(.7,{...down,gas:push})
  for(let i=0;i<120*14&&!c.done&&!c.error;i++){
   const away=c.d>2.05
   drive(5,(away?-.06:0)+(1.95-c.d)*.035,{look:0})
  }
 }else if(n===17){
  for(let i=0;i<120*25&&!c.done&&!c.error&&!(c.stopped>.7);i++){
   const left=-9.6-c.x-1.2,goal=Math.min(mistake==='fast'?10.5:6.9,Math.sqrt(Math.max(0,2.2*left)))
   step({clutch:left<14?1:0,gas:left>14?clamp((goal-c.v)*.6):0,brake:clamp((c.v-goal)*.4+(left<.4?.7:0)),steer:clamp((Math.PI/2+clamp((1.95-c.d)*.03,-.05,.05)-c.a)*2,-1,1)})
  }
  c.shift(1)
  if(mistake!=='look'){wait(.5,{clutch:1,brake:.7,look:.9});wait(.5,{clutch:1,brake:.7,look:-.9})}
  wait(.6,{clutch:1,brake:.3})
  wait(.8,{gas:push})
  for(let i=0;i<120*20&&!c.done&&!c.error;i++)drive(mistake==='fast'?11:7,Math.PI/2+clamp((1.95-c.d)*.04,-.06,.06),{},2600)
 }else if(n===18){
  if(mistake!=='blink')c.blink=1
  wait(.4,{look:-.85})
  for(let i=0;i<120*25&&!c.done&&!c.error;i++){
   const left=(mistake==='late'?320:255)-c.s
   const goal=left<2?0:Math.min(8.33,Math.sqrt(Math.max(0,2.4*(left-2))))
   const target=c.d<3.35?.05:0
   if(c.v<.15&&c.gear!==0&&c.clutch>.9)c.shift(0)
   if(c.v<.1&&c.stopped>.25&&c.gear===0&&!c.hand)c.park()
   step({clutch:goal<3||c.v<3?1:0,gas:goal<3||c.v<3?0:clamp((goal-c.v)*.5),brake:clamp((c.v-goal)*.35+(goal===0?.5:0)),steer:clamp((target+(3.4-c.d)*.03-c.a)*2,-1,1)})
  }
 }else if(n===19){
  for(let i=0;i<120*45&&!c.done&&!c.error;i++){
   const t=c.m.lead,gap=t.s-c.s-4.6,v=c.v*3.6
   const want=mistake==='close'?v*.36:v*.6+4
   const goal=Math.max(0,t.v+(gap-want)*.2)
   step({gas:clamp((goal-c.v)*.5),brake:clamp((c.v-goal)*.12),steer:clamp((clamp((6.43-c.d)*.03,-.04,.04)-c.a)*2.2,-1,1)})
  }
 }else if(n===20){
  wait(.3,down);c.shift(1);c.park();wait(.5,{...down,gas:push})
  for(let i=0;i<120*30&&!c.done&&!c.error;i++)drive(mistake==='rev'?30:15.3,clamp((1.95-c.d)*.03,-.05,.05),{},mistake==='rev'?9000:2800)
 }
 return c
}
const names=['Départ du bord','Stop zone 30','Arrêt au bord','Distance','Rapports']
for(let n=16;n<=20;n++){
 const c=practice(n)
 assert(c.done&&!c.error,names[n-16]+' '+c.error+' s='+c.s?.toFixed(1)+' d='+c.d?.toFixed(2)+' v='+(c.v*3.6).toFixed(1)+' '+c.m.tip)
 assert(driving.finish(c)&&!driving.solo.has(n))
 const solo=practice(n,0,true)
 assert(solo.done&&solo.independent&&driving.finish(solo)&&driving.solo.has(n),'Autonome '+n)
 console.log('PASS',n,catalog[n-1].name,c.time.toFixed(1)+' s')
}
for(const [n,mistake] of [[16,'blink'],[16,'look'],[17,'look'],[17,'fast'],[18,'blink'],[18,'late'],[19,'close'],[20,'rev']]){
 const c=practice(n,0,false,mistake)
 assert(c.error&&!c.done,n+' '+mistake+' '+c.done+' s='+c.s.toFixed(1)+' d='+c.d.toFixed(2)+' '+c.m.tip)
}
for(const car of fleet.slice(1))for(const n of [16,17,18,19,20]){
 const c=practice(n,car.id)
 assert(c.done&&!c.error,car.title+' '+n+' '+c.error+' '+c.m.tip)
}
console.log('PASS 5 advanced lessons, guided and solo, 8 typical mistakes and 12 vehicles')
