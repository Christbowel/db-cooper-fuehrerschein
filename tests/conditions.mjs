import assert from 'node:assert/strict'
import {Car} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
import {nearest} from '../docs/geo.js'
import {locals,props,streetTrees,avenues,motorwayTrees} from '../docs/district.js'

function stoppingDistance(model,mode){
 const c=new Car(5,model)
 Object.assign(c,{hand:false,v:50/3.6,weather:mode})
 for(let i=0;i<720&&c.v>0;i++)c.tick(1/120,{brake:1,gas:0,clutch:0,steer:0})
 assert.equal(c.error,'')
 assert.equal(c.v,0)
 assert(c.dist>0)
 return c.dist
}
for(const model of fleet){
 const day=stoppingDistance(model,0)
 assert.equal(stoppingDistance(model,1),day)
 assert(stoppingDistance(model,2)>day)
 assert.equal(stoppingDistance(model,3),stoppingDistance(model,2))
}
for(const [x,z] of [...locals,...props,...streetTrees,...avenues,...motorwayTrees])assert(!nearest(x,z).inside)
console.log('OK',fleet.length,'cars, dry/dusk/rain. Off-road placements:',props.length,'objects and',locals.length,'groups.')
