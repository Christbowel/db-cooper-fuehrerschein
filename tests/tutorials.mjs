import assert from 'node:assert/strict'
import {catalog,prepare} from '../docs/course.js'
import {guides,inputs,starts} from '../docs/lessons.js'
import {tutorSheet,illustration} from '../docs/demonstration.js'
import {Car} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
import {bearing} from '../docs/cinema.js'
import {places} from '../docs/stadt.js'
assert.equal(starts.length,catalog.length)
assert.equal(guides.length,catalog.length)
for (const [i,list] of guides.entries()){
 assert(list.length>=3)
 for (const [j,beat] of list.entries()){
  const [title,desc,kind,keys]=beat
  assert(title&&desc&&kind)
  for(const key of keys)assert(inputs[key],key)
  for(const car of fleet){
   const html=tutorSheet(i+1,j,car,1,false,false,false)
   assert(html.includes(car.title)&&html.includes(title))
   assert.equal((html.match(/data-try=/g)||[]).length,keys.length)
   assert(html.includes('data-next'))
   assert(html.includes('data-skip')===(j<list.length-1))
   assert(!html.includes('undefined')&&!html.includes('NaN'))
   assert(!illustration(kind,car.max,true).includes('animateMotion'))
   const mini=tutorSheet(i+1,j,car,0,true,true,true)
   assert(!mini.includes('data-car')&&!mini.includes('data-sky'))
   assert(mini.includes('Reprendre'))
  }
 }
 const c=new Car(catalog[i].world,fleet[0])
 prepare(c,i+1)
 assert.equal(starts[i].includes('arrêt'),c.v===0)
 assert(Number.isFinite(bearing(c)))
}
for(const [i,p] of places.entries())if(p.real){
 const c=new Car(6,fleet[10],i),angle=bearing(c)
 assert(Math.cos(p.a-angle)>.9)
 c.a+=Math.PI
 assert.equal(bearing(c),angle)
}
console.log('PASS',guides.length,'lessons,',guides.flat().length,'interactive steps,',fleet.length,'cars, orientation and reduced motion')
