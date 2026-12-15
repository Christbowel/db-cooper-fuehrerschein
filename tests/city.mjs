import {Car} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
import {geoTick,paths,sample,lamps,nearest} from '../docs/geo.js'
import assert from 'node:assert/strict'
for(const car of fleet)for(let start=3;start<=9;start++){
 const c=new Car(6,car,start)
 assert(c.real&&c.street&&c.flow.cars.length>20)
 assert.equal(c.car.id,car.id)
 assert.equal(c.startIndex,start)
 const {r,d}=nearest(c.x,c.z)
 const lane=(d+r.w)*r.n/(2*r.w)
 assert(Math.abs(lane-Math.floor(lane)-.5)<.065,'Off centre at '+start+' '+lane)
 assert(!c.error)
}
for(let n=3;n<10;n++){
 const c=new Car(6,fleet[9],n)
 for(let i=0;i<120*40;i++){
  c.time+=1/120
  geoTick(c,1/120)
  assert.equal(c.error,'','car at rest at start '+n+' at '+c.time)
 }
}
for(let j of [0,1,2]){
 const c=new Car(6,fleet[11],3)
 c.flow.update=()=>{}
 for(let s=0;s<paths[j].l;s+=.5){
  Object.assign(c,sample(j,s));geoTick(c,.1)
  assert.equal(c.error,'','path '+j+' gap at '+s)
 }
}
assert(paths[0].l>4250&&lamps.length>8)
console.log('PASS 7 city starts × 12 vehicles, stationary traffic and all three city routes')
