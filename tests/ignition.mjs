import assert from 'node:assert/strict'
import {Car} from '../docs/sim.js'
import {fleet} from '../docs/fleet.js'
for(const model of fleet){
 const c=new Car(0,model)
 function wait(seconds,clutch=1,drop=false){
  for(let n=0;n<seconds*120;n++)c.tick(1/120,{gas:0,brake:0,steer:0,clutch,drop})
 }
 c.motor();assert.equal(c.crank,0);assert(!c.run&&!c.ignition)
 c.contact();assert(c.ignition&&!c.run&&!c.rpm)
 c.motor();assert(!c.crank)
 wait(.25);c.motor();assert(c.crank&&!c.run)
 wait(.18,0,true);assert(!c.crank&&!c.run&&c.ignition)
 wait(.3);c.motor();wait(.26);assert(c.crank&&!c.run)
 c.contact();wait(.6);assert(!c.crank&&!c.run&&!c.ignition&&!c.rpm)
 c.contact();c.motor();wait(1);assert(c.run&&c.rpm>500)
 c.motor();assert(!c.crank&&c.run)
 c.shift(1);assert.equal(c.gear,1)
 wait(1,0,true);assert(c.stall&&!c.run&&c.ignition)
 wait(.25);c.shift(0);c.motor();wait(1);assert(c.run&&!c.stall)
 c.v=3;c.contact();assert(c.run&&c.ignition)
 c.v=0;c.contact();assert(!c.run&&!c.ignition&&!c.rpm)
}
console.log('PASS ignition, clutch interlock, interrupted crank, stall, restart, shutoff on all '+fleet.length+' models')
