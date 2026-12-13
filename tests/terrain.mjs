import assert from 'node:assert/strict'
import {altitude,ground,gradient,soil,aerial} from '../docs/terrain.js'
import {realPlaces,paths,sample,nearest} from '../docs/geo.js'
import {Car} from '../docs/sim.js'
import {buildings,geometry} from '../docs/blocks.js'
import {monuments} from '../docs/monuments.js'
import {crossings,rowsOfTrees} from '../docs/darmstadt-data.js'
let total=0,grade=0
for(let b of buildings){
 const {walls,roofs}=geometry(b)
 assert( Number.isFinite(b.y) && b.y<80 && b.y> -45 )
 for(const w of walls){
  assert(w.p.every(p=>p.every(Number.isFinite)))
  assert(w.hi>w.lo)
 }
 total+=roofs.length
}
assert(buildings.length>8000&&total>10000)
for(let t of monuments)for(let f of t.faces)assert(f.p.every(p=>p.every(Number.isFinite)))
assert(crossings.length>300&&rowsOfTrees.length>500)
assert(Math.hypot(aerial(0,0)[0]-4150,aerial(0,0)[1]-1342)<.1)
for(let s=0;s<paths[0].l;s+=.5){
 const {x,z,a}=sample(0,s)
 grade=Math.max(grade,Math.abs(gradient(x,z,a)))
}
assert(grade<.06)
const deck=sample(0,1750)
assert(ground(deck.x,deck.z)-soil(deck.x,deck.z)>4)
for(const start of realPlaces){
 const {x,z,a}=start
 assert(nearest(x,z).inside)
 assert(altitude(x,z)>100&&altitude(x,z)<185)
 assert(Math.abs(gradient(x,z,a)+gradient(x,z,a+Math.PI))<.00001)
}
const uphill=new Car(6,undefined,7)
assert(uphill.name==='Mathildenhöhe')
const input={gas:0,steer:0,brake:0,clutch:0}
for(let j=0;j<90;j++)uphill.tick(1/120,input)
assert(uphill.v===0)
uphill.park()
for(let j=0;j<100;j++)uphill.tick(1/120,input)
assert(uphill.v<-.1)
console.log('PASS',buildings.length,'model records,',total,'roof facets,',monuments.length,'custom landmarks, main trip peak grade',grade.toFixed(4),'and natural rollback')

