import assert from 'node:assert/strict'
import {posts,plates,kinds,names} from '../docs/signs.js'
import {slots,parked} from '../docs/parking.js'
import {streets,nearest} from '../docs/geo.js'
import {keyOf} from '../docs/keyboard.js'
import {chapters,quiz} from '../docs/intro.js'
const count=k=>posts.filter(p=>p.list.includes(k)).length
for(const k of ['yield','stop','priority','zone','zoneEnd','noEntry'])assert(count(k)>10,k)
assert(plates.length>300&&names.length<=320)
for(const p of [...posts,...plates])assert(!nearest(p.x,p.z).inside,'sign on the road')
for(const p of posts)for(const k of p.list)assert(k==='one'||kinds.includes(k),k)
assert(slots.length>1500)
for(const o of slots){
 const {r}=nearest(o.x,o.z)
 for(const q of streets){
  const u=o.x-q.x,v=o.z-q.z,t=Math.max(0,Math.min(q.len,u*q.dx+v*q.dz)),d=Math.hypot(u-q.dx*t,v-q.dz*t)
  assert(d>q.w+.2,'parked car inside '+q.name)
 }
 assert(r&&r.limit<=30)
}
for(const r of streets.filter(r=>!r.fast).slice(0,400)){
 const lane=r.n>1?r.w*(r.n-1)/r.n:r.one?0:r.w*.3
 for(let s=2;s<r.len-2;s+=4){
  const x=r.x+r.dx*s-r.dz*lane,z=r.z+r.dz*s+r.dx*lane
  if(nearest(x,z).r===r)assert(!parked(x,z,r.a),'parked car blocks '+r.name)
 }
}
for(const [code,k] of [['KeyL','l'],['KeyK','k'],['KeyV','v'],['KeyP','p'],['KeyQ','a'],['KeyF','f']])assert.equal(keyOf({code}),k)
const three=s=>s.split('|').length===3
for(const c of chapters){assert(three(c.title)&&three(c.lead));for(const [,term,text] of c.terms)assert(three(term)&&(!text||three(text)),term)}
for(const [q,opts] of quiz){assert(three(q));assert(opts.length===3&&opts.every(three))}
console.log('PASS',posts.length,'sign posts,',plates.length,'street name plates,',slots.length,'parked cars clear of every lane,',chapters.length,'vocabulary chapters,',quiz.length,'quiz questions')
