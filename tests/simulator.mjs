import {assessment} from '../docs/assessment.js'
const driving=assessment()
import {Car,clamp} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
import {axis,lanes,locate,probe,end} from '../docs/stadt.js'
import {catalog,prepare,evaluate} from '../docs/course.js'
import assert from 'node:assert/strict'
const dt=1/120
function practice(n,id=0,solo=false){
 const c=new Car(catalog[n-1].world,fleet[id]);prepare(c,n);driving.start(c,solo)
 function step(opts={}){if(c.done||c.error)return;c.tick(dt,{gas:0,clutch:0,steer:0,brake:0,...opts});evaluate(c,dt,opts.look||0);driving.check(c,0)}
 function wait(t,opts={}){for(let j=0;j<t*120;j++)step(opts)}
 function until(pred,t,opts){for(let j=0;j<t*120&&!pred()&&!c.done&&!c.error;j++)step(opts)}
 let down={clutch:1},gas={gas:.42*Math.min(1.42,c.car.mass/1280/c.car.power)}
 if([1,4,5].includes(n)){
  c.contact();wait(.3,down);c.motor();wait(.85,down);c.shift(n===5?-1:1)
  if(n===4){wait(1,{...down,...gas});if(solo)wait(.73,gas);else wait(1,{...gas,clutch:.47})}
  c.park()
  if(n===5){
   until(()=>c.s<150.25,19);wait(1,{...down,brake:.6});c.shift(0);c.park();wait(1)
  }else{if(n!==4)wait(.7,{...down,...gas});wait(19,gas)}
 }else if(n===2){
  until(()=>c.v*3.6>18.8,14,gas)
  wait(.5,down);c.shift(2);wait(.9);wait(18,gas)
 }else if(n===3){
  until(()=>c.rev<22,12,{gas:.24});until(()=>c.rev<7.7,10,down)
  wait(3,{...down,brake:.55});c.shift(0);wait(1,{brake:.55})
 }else if(n===6){wait(2.5);wait(.5,down);c.shift(2);wait(3.3,{gas:.13})}
 else if(n===7){for(let i=0;i<1800;i++)step({gas:c.v<6.9?.42:.1})}
 else if(n===8){until(()=>c.m.alert,6,{gas:.26});wait(.39);wait(2,{...down,brake:1})}
 else if(n===9){
  until(()=>c.s>91.5,6,{gas:.255})
  wait(1.5,{clutch:1,brake:.45});c.shift(1)
  until(()=>c.time>12.1,10,{clutch:1,brake:.45});wait(10,{gas:.46})
 }else if(n===10||n===11){
  const f=n===10?1:-1;c.blink=f
  until(()=>c.s>=(f===1?102.35:105.62),12,{gas:.204})
  until(()=>c.a*f>1.07,5,{steer:f,gas:.2})
  for(let i=0;i<450&&!c.done&&!c.error;i++)step({steer:clamp((f*Math.PI/2-c.a)*1.8,-1,1),gas:.2})
 }else if(n===12||n===13){
  c.blink=-1
  for(let i=0;i<2000&&!c.done&&!c.error;i++){
   let goal=n===12?2.54:-1.6
   if(n===13&&c.v<15.65)goal=1.95
   const aim=clamp((goal-c.x)*.052,-.15,.15)
   step({look:i<60?.83:0,steer:clamp((aim-c.a)*2.1,-1,1),gas:n===12?.49:.92})
  }
 }else if(n===14){
  c.blink=1
  for(let i=0;i<4700&&!c.done&&!c.error;i++){
   let dist=end-c.s
   const goal=480-(1.96+4.41*lanes(c.s+18).u)
   step({gas:c.v>12.7?0:.55,brake:c.v>13.3?.09:0,steer:clamp(((c.x-goal)*.042+Math.PI-c.a)*2,-1,1)})
  }
 }else if(n===15){
  c.contact();wait(.3,down);c.motor();wait(.8,down);c.shift(1);c.park();wait(.65,{...down,gas:.38})
  let shift=0,g=1
  for(let i=0;i<22500&&!c.error&&!c.done;i++){
   const {near,road}=probe(c)
   let goal=road.limit/3.6-1.6
   if(near&&near.signal!=='green'&&near.gap>.05)goal=Math.min(goal,Math.sqrt(Math.max(0,4.2*(near.gap-2))))
   for(const t of c.flow.cars)if(t.side===1&&t.s>c.s&&Math.abs(t.d-c.d)<2.2)goal=Math.min(goal,Math.max(0,t.s-c.s-9)*.58)
   if(c.s>760)c.blink=-1
   const gx=c.s<872?1.95:-1.6
   let aim=clamp((gx-c.x)*.046,-.1,.1)
   const ng=c.v<5.55?1:c.v<10.5?2:c.v<16.75?3:c.v<24.6?4:5
   if(shift<=0&&ng!==c.gear){g=ng;shift=.44}
   if(shift>.1&&shift<.23)c.shift(g)
   step({clutch:shift>.08||goal<1.6?1:0,look:c.s>761?.82:0,gas:shift>0?0:clamp((goal-c.v)*.62),brake:clamp((c.v-goal)*.28),steer:clamp((aim-c.a)*2.1,-1,1)})
   shift-=dt
  }
 }
 if(!c.done||c.error)console.log('FAIL',n,id,c.error, 's',c.s.toFixed(2),'x',c.x.toFixed(2),'z',c.z.toFixed(2),'a',c.a.toFixed(2),'v',c.v.toFixed(2),c.gear,'stall',c.stall,'t',c.time.toFixed(1),c.m.tip)
 else if(!id)console.log('PASS',n,c.time.toFixed(2))
 return c
}
for(let n=1;n<=15;n++){
 const guided=practice(n)
 assert(driving.finish(guided)&&!driving.solo.has(n),'Assistée '+n)
 const solo=practice(n,0,true)
 assert(solo.independent&&driving.finish(solo)&&driving.solo.has(n),'Autonome '+n)
}
console.log('PASS 15 guided and 15 independent runs')
for(let i=1;i<12;i++)for(let n of [1,2,4,5])assert.ok(practice(n,i).done,'Départ '+i+' '+n)
for(const car of fleet){
 const c=new Car(0,car)
 const drive=(duration,gas=0,clutch=0,drop=false)=>{
  for(let i=0;i<120*duration;i++)c.tick(dt,{gas,clutch,drop,steer:0,brake:0})
 }
 c.contact();drive(.25,0,1);c.motor();drive(.85,0,1);drive(2,.8)
 assert.equal(c.v,0);assert.ok(c.rpm>2200)
 c.shift(2);assert.equal(c.gear,0);assert.ok(c.grind>0)
 drive(3,0,1);c.shift(1);drive(.5,0,0,true)
 assert.ok(c.stall,car.title+' calage')
 drive(.5,0,1);c.motor();drive(.85,0,1);assert.equal(c.stall,false)
 drive(6,.92,.44)
 assert.ok(c.heat>45,car.title+' chauffe')
}
for(let s=-79;s<end+78;s+=.9){
 const lane=lanes(s)
 const {x,z}=axis(s,1.9+lane.u*4.5)
 assert.ok(locate(x,z).inside,'Continuité autoroute '+s)
}
console.log('PASS 12 véhicules, défauts de conduite et continuité de la carte')
